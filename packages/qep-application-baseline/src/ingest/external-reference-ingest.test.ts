import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  INGEST_ERROR_CODES,
  registerExternalReference,
  type BaselineActorContext,
} from "../index";

const HUMAN: BaselineActorContext = {
  tenantId: "tenant_a",
  actorId: "user_1",
  actorKind: "human",
  permissions: ["qep.baseline.read", "qep.baseline.draft", "qep.baseline.accept"],
};

const SPEC_HASH = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const OTHER_HASH = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

function runtime() {
  const repository = createInMemoryApplicationBaselineRepository();
  const audit = createInMemoryBaselineAudit();
  const service = createApplicationBaselineService({
    repository,
    actor: HUMAN,
    audit,
    events: createInMemoryBaselineEvents(),
    applications: { exists: async () => true },
  });
  return { service, repository, audit };
}

function command(
  overrides: Partial<Parameters<typeof registerExternalReference>[0]["command"]> = {},
) {
  return {
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    actorId: "user_1",
    correlationId: "corr-ext",
    system: "confluence",
    reference: "https://docs.example.com/architecture",
    ...overrides,
  };
}

describe("AB-02.2-D governed external references", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("registers a valid external reference without fetching or accepting", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { service, audit } = runtime();
    const result = await registerExternalReference({
      service,
      actor: HUMAN,
      audit,
      command: command({ displayName: "Architecture", kindHint: "architecture" }),
    });
    expect(result.outcome).toBe("registered");
    expect(result.fetched).toBe(false);
    expect(result.contentInspected).toBe(false);
    expect(result.contentMatched).toBe(false);
    expect(result.pinClass).toBe("locator_only");
    expect(result.mutable).toBe(true);
    expect(result.item.authority).toBe("known");
    expect(result.item.authority).not.toBe("accepted");
    expect(result.item.origin).toBe("qep.ingest.external_reference");
    expect(result.item.locator).toMatchObject({
      kind: "external_reference",
      system: "confluence",
      reference: "https://docs.example.com/architecture",
    });
    expect(
      result.item.locator.kind === "external_reference" && result.item.locator.revision,
    ).toBe(undefined);
    expect(result.item.claims).toContain("pinClass=locator_only");
    expect(result.item.claims).toContain("mutable=true");
    expect(result.item.claims).toContain("fetched=false");
    expect(result.baselineVersion.status).toBe("draft");
    expect(result.createdDraft).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(audit.records.some((row) => row.outcome === "succeeded")).toBe(true);
  });

  it("records revision-pinned identity honestly", async () => {
    const { service } = runtime();
    const result = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ revision: "v3.2" }),
    });
    expect(result.pinClass).toBe("revision_pinned");
    expect(result.mutable).toBe(false);
    expect(
      result.item.locator.kind === "external_reference" && result.item.locator.revision,
    ).toBe("v3.2");
    expect(result.item.claims).toContain("mutable=false");
  });

  it("records hash-pinned identity only when a valid hash is supplied", async () => {
    const { service } = runtime();
    const result = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        integrity: { algorithm: "sha256", hex: SPEC_HASH.toUpperCase() },
      }),
    });
    expect(result.pinClass).toBe("hash_pinned");
    expect(result.mutable).toBe(false);
    expect(
      result.item.locator.kind === "external_reference" &&
        result.item.locator.integrity?.hex,
    ).toBe(SPEC_HASH);
    expect(
      result.item.locator.kind === "external_reference" && result.item.locator.revision,
    ).toBeUndefined();
  });

  it("records revision-and-hash identity without inventing missing pins", async () => {
    const { service } = runtime();
    const result = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        revision: "rev-9",
        integrity: { algorithm: "sha256", hex: SPEC_HASH },
      }),
    });
    expect(result.pinClass).toBe("revision_and_hash_pinned");
    expect(result.mutable).toBe(false);
  });

  it("reuses exact pinned identity instead of creating a second Item", async () => {
    const { service } = runtime();
    const first = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ revision: "v3.2" }),
    });
    const second = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ revision: "v3.2", correlationId: "corr-dup" }),
    });
    expect(second.outcome).toBe("duplicate_reused");
    expect(second.item.id).toBe(first.item.id);
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(1);
  });

  it("does not treat a locator-only registration as the same identity as a revision pin", async () => {
    const { service } = runtime();
    const locatorOnly = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command(),
    });
    const pinned = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ revision: "v3.2", correlationId: "corr-rev" }),
    });
    expect(pinned.item.id).not.toBe(locatorOnly.item.id);
    expect(locatorOnly.mutable).toBe(true);
    expect(pinned.mutable).toBe(false);
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(2);
  });

  it("does not reuse merely by display name or title", async () => {
    const { service } = runtime();
    const first = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        displayName: "Architecture",
        reference: "https://docs.example.com/a",
      }),
    });
    const second = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        displayName: "Architecture",
        reference: "https://docs.example.com/b",
        correlationId: "corr-title",
      }),
    });
    expect(second.item.id).not.toBe(first.item.id);
  });

  it("does not reuse a different hash of the same locator", async () => {
    const { service } = runtime();
    await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ integrity: { algorithm: "sha256", hex: SPEC_HASH } }),
    });
    const second = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        integrity: { algorithm: "sha256", hex: OTHER_HASH },
        correlationId: "corr-hash",
      }),
    });
    expect(second.outcome).toBe("registered");
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(2);
  });

  it("rejects unsafe schemes and loopback locators", async () => {
    const { service, audit } = runtime();
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        audit,
        command: command({ reference: "file:///etc/passwd" }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalUnsafeLocator);
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        audit,
        command: command({
          reference: "https://127.0.0.1/spec",
          correlationId: "corr-loop",
        }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalUnsafeLocator);
    expect(
      audit.records.filter((row) => row.outcome === "rejected").length,
    ).toBeGreaterThan(0);
    expect(
      audit.records.some((row) => String(row.payload.reference).includes("passwd")),
    ).toBe(false);
  });

  it("rejects credential-bearing locators without persisting secrets", async () => {
    const { service, audit } = runtime();
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        audit,
        command: command({
          reference: "https://user:secret@docs.example.com/spec",
        }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalCredentials);
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        audit,
        command: command({
          reference: "https://docs.example.com/spec?access_token=abc",
          correlationId: "corr-token",
        }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalCredentials);
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(0);
    expect(JSON.stringify(audit.records)).not.toContain("secret");
    expect(JSON.stringify(audit.records)).not.toContain("access_token=abc");
  });

  it("rejects invented or malformed hashes", async () => {
    const { service } = runtime();
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        command: command({ integrity: { algorithm: "sha256", hex: "not-a-hash" } }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalHashInvalid);
    await expect(
      registerExternalReference({
        service,
        actor: HUMAN,
        command: command({ integrity: { algorithm: "md5", hex: SPEC_HASH } }),
      }),
    ).rejects.toThrowError(INGEST_ERROR_CODES.externalHashInvalid);
  });

  it("fail-closes cross-application isolation", async () => {
    const { service } = runtime();
    const first = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command(),
    });
    const other = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ applicationId: "qapp-app2", correlationId: "corr-app2" }),
    });
    expect(other.item.id).not.toBe(first.item.id);
    expect(await service.listItems("tenant_a", "qapp-app1")).toHaveLength(1);
    expect(await service.listItems("tenant_a", "qapp-app2")).toHaveLength(1);
  });

  it("creates a new draft after accept and never mutates accepted history", async () => {
    const { service } = runtime();
    const first = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command(),
    });
    await service.putIntentStatement({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.baselineVersion.id,
      actorId: "user_1",
      text: "Governed quality workspace.",
    });
    await service.recordHumanAcceptanceOfIntent({
      tenantId: "tenant_a",
      applicationId: "qapp-app1",
      baselineVersionId: first.baselineVersion.id,
      actorId: "user_1",
      actorKind: "human",
    });
    const acceptedSetId = first.documentationSet.id;
    const second = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({
        reference: "https://docs.example.com/later",
        correlationId: "corr-after",
      }),
    });
    expect(second.createdDraft).toBe(true);
    expect(second.baselineVersion.status).toBe("draft");
    expect(second.item.authority).not.toBe("accepted");
    const frozen = await service.getSetForVersion(
      "tenant_a",
      "qapp-app1",
      first.baselineVersion.id,
    );
    expect(frozen.id).toBe(acceptedSetId);
    expect(frozen.members).toHaveLength(1);
    await expect(
      service.addItemToSet("tenant_a", acceptedSetId, second.item.id, "user_1"),
    ).rejects.toThrow("application_baseline.membership.immutable_after_accept");
  });

  it("allows an opaque system key without treating it as a URL fetch", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const { service } = runtime();
    const result = await registerExternalReference({
      service,
      actor: HUMAN,
      command: command({ system: "policy-store", reference: "POL/ARCH-001" }),
    });
    expect(result.item.locator).toMatchObject({
      kind: "external_reference",
      system: "policy-store",
      reference: "POL/ARCH-001",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
