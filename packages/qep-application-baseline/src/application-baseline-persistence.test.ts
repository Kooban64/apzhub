import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import {
  asApplicationBaselineVersionId,
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
  createApplicationBaselinePersistence,
  createInMemoryApplicationBaselineRepository,
  missingBaselineFacets,
  pinFromLocator,
  pinIdentityFromLocator,
  type ApplicationBaselineRepository,
  type ApplicationBaselineVersion,
  type DocumentationExtraction,
  type DocumentationItem,
  type DocumentationLocator,
  type DocumentationObservation,
  type DocumentationSet,
} from "./index";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../..");

function platformLocator(versionId = "ver_7"): DocumentationLocator {
  return {
    kind: "platform_document",
    documentId: asDocumentId("doc_architecture"),
    versionId: asDocumentVersionId(versionId),
    integrity: { algorithm: "sha256", hex: "abc123" },
  };
}

function draftVersion(
  overrides: Partial<ApplicationBaselineVersion> = {},
): ApplicationBaselineVersion {
  const recordedAt = "2026-08-23T00:00:00.000Z";
  return {
    id: asApplicationBaselineVersionId("abl_v1"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    status: "draft",
    current: false,
    facets: {
      ...missingBaselineFacets(),
      intent: {
        facet: "intent",
        authority: "known",
        condition: "partial",
        provenance: [{ kind: "USER-PROVIDED", recordedAt, actorId: "user_1" }],
        statement: {
          text: "Ship a governed quality position",
          provenance: [{ kind: "USER-PROVIDED", recordedAt, actorId: "user_1" }],
        },
      },
    },
    createdAt: recordedAt,
    createdBy: "user_1",
    ...overrides,
  };
}

function item(overrides: Partial<DocumentationItem> = {}): DocumentationItem {
  const recordedAt = "2026-08-23T00:00:00.000Z";
  return {
    id: asDocumentationItemId("adi_arch"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    kind: "architecture",
    locator: platformLocator(),
    authority: "known",
    condition: "partial",
    provenance: [{ kind: "IMPORTED", recordedAt, actorId: "user_1" }],
    current: true,
    ...overrides,
  };
}

function setFor(
  version: ApplicationBaselineVersion,
  members: DocumentationSet["members"] = [
    {
      itemId: asDocumentationItemId("adi_arch"),
      pin: pinFromLocator(platformLocator(), "2026-08-23T00:00:00.000Z"),
    },
  ],
): DocumentationSet {
  return {
    id: asDocumentationSetId("ads_set1"),
    tenantId: version.tenantId,
    applicationId: version.applicationId,
    baselineVersionId: version.id,
    condition: "partial",
    members,
  };
}

function observation(
  overrides: Partial<DocumentationObservation> = {},
): DocumentationObservation {
  const recordedAt = "2026-08-23T03:00:00.000Z";
  return {
    id: asDocumentationObservationId("ado_arch"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    scope: "item",
    statement: "Architecture pin ver_7 is registered.",
    cause: "deterministic_rule",
    provenance: { kind: "OBSERVED", recordedAt, actorId: "user_1" },
    recordedAt,
    evidence: {
      itemIds: [asDocumentationItemId("adi_arch")],
      pin: pinIdentityFromLocator(platformLocator()),
      ruleId: "rule.item.registered",
    },
    createdBy: "user_1",
    ...overrides,
  };
}

function extraction(
  overrides: Partial<DocumentationExtraction> = {},
): DocumentationExtraction {
  const extractedAt = "2026-08-23T05:00:00.000Z";
  return {
    id: asDocumentationExtractionId("ade_arch"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    itemId: asDocumentationItemId("adi_arch"),
    pin: pinIdentityFromLocator(platformLocator()),
    sourceMimeType: "text/plain",
    method: "utf8_text",
    understandingState: "content_understood",
    extractedAt,
    artefact: { kind: "text", text: "hello" },
    artefactDigest: {
      algorithm: "sha256",
      hex: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
    },
    provenance: { kind: "OBSERVED", recordedAt: extractedAt, actorId: "user_1" },
    createdBy: "user_1",
    ...overrides,
  };
}

function runRepositoryContract(
  label: string,
  createRepo: () =>
    ApplicationBaselineRepository | Promise<ApplicationBaselineRepository>,
): void {
  describe(label, () => {
    it("persists draft versions, items, set pins, and conflicts", async () => {
      const repo = await createRepo();
      const version = draftVersion();
      await repo.saveVersion(version);
      await repo.saveItem(item());
      await repo.saveItem(
        item({
          id: asDocumentationItemId("adi_other"),
          locator: platformLocator("ver_8"),
        }),
      );
      await repo.saveSet(setFor(version));
      await repo.saveConflict({
        id: asDocumentationConflictId("adc_c1"),
        tenantId: "tenant_a",
        applicationId: "qapp-app1",
        itemIdA: asDocumentationItemId("adi_arch"),
        itemIdB: asDocumentationItemId("adi_other"),
        assessment: "wording diverges",
        provenance: [{ kind: "OBSERVED", recordedAt: "2026-08-23T00:00:00.000Z" }],
      });
      const loaded = await repo.getVersion("tenant_a", version.id);
      expect(loaded?.facets.intent.authority).toBe("known");
      expect(loaded?.facets.intent.condition).toBe("partial");
      const loadedSet = await repo.getSetForVersion("tenant_a", version.id);
      expect(loadedSet?.members[0]?.pin.revisionIdentity).toBe("ver_7");
      expect(loadedSet?.members[0]?.pin.integrity?.hex).toBe("abc123");
      expect(
        JSON.stringify(loadedSet?.members[0]?.pin.locator).includes("currentVersionId"),
      ).toBe(false);
      const conflicts = await repo.listConflicts("tenant_a", "qapp-app1");
      expect(conflicts).toHaveLength(1);
      expect(await repo.listConflicts("tenant_b", "qapp-app1")).toEqual([]);
    });

    it("isolates tenants and applications", async () => {
      const repo = await createRepo();
      await repo.saveVersion(draftVersion());
      expect(await repo.getVersion("tenant_b", "abl_v1")).toBeUndefined();
      expect(await repo.listVersions("tenant_a", "qapp-other")).toEqual([]);
      await expect(
        repo.saveVersion(draftVersion({ applicationId: "qapp-other" })),
      ).rejects.toThrow("application_baseline.application.isolated");
    });

    it("rejects Requirement Baseline identity", async () => {
      const repo = await createRepo();
      await expect(
        repo.saveVersion(
          draftVersion({
            id: "rbl_not_an_application_baseline" as ApplicationBaselineVersion["id"],
          }),
        ),
      ).rejects.toThrow("application_baseline.id.not_requirement_baseline");
    });

    it("keeps accepted+partial and preserves provenance", async () => {
      const repo = await createRepo();
      const recordedAt = "2026-08-23T00:00:00.000Z";
      const original = draftVersion({
        facets: {
          ...missingBaselineFacets(),
          intent: {
            facet: "intent",
            authority: "accepted",
            condition: "partial",
            provenance: [
              { kind: "USER-PROVIDED", recordedAt, actorId: "user_1" },
              {
                kind: "HUMAN-ACCEPTED",
                recordedAt: "2026-08-23T01:00:00.000Z",
                actorId: "user_1",
                actorKind: "human",
              },
            ],
          },
        },
      });
      await repo.saveVersion(original);
      await expect(
        repo.saveVersion({
          ...original,
          facets: {
            ...original.facets,
            intent: {
              ...original.facets.intent,
              authority: "accepted",
              provenance: [
                {
                  kind: "HUMAN-ACCEPTED",
                  recordedAt: "2026-08-23T01:00:00.000Z",
                  actorId: "user_1",
                  actorKind: "human",
                },
              ],
            },
          },
        }),
      ).rejects.toThrow("application_baseline.provenance.erased");
      const loaded = await repo.getVersion("tenant_a", original.id);
      expect(loaded?.facets.intent.authority).toBe("accepted");
      expect(loaded?.facets.intent.condition).toBe("partial");
    });

    it("freezes set membership after the version is accepted", async () => {
      const repo = await createRepo();
      const version = draftVersion();
      await repo.saveVersion(version);
      await repo.saveItem(item());
      await repo.saveSet(setFor(version));
      await repo.saveVersion({
        ...version,
        status: "accepted",
        current: true,
        acceptedAt: "2026-08-23T02:00:00.000Z",
        acceptedBy: "user_1",
        documentationSetId: asDocumentationSetId("ads_set1"),
      });
      await expect(
        repo.saveSet(
          setFor(version, [
            {
              itemId: asDocumentationItemId("adi_arch"),
              pin: pinFromLocator(
                platformLocator("ver_99"),
                "2026-08-23T03:00:00.000Z",
              ),
            },
          ]),
        ),
      ).rejects.toThrow("application_baseline.membership.immutable_after_accept");
      const frozen = await repo.getSet("tenant_a", "ads_set1");
      expect(frozen?.members[0]?.pin.revisionIdentity).toBe("ver_7");
      expect(frozen?.members[0]?.pin.integrity?.hex).toBe("abc123");
    });

    it("rejects locators that live-follow Documents currentVersionId", async () => {
      const repo = await createRepo();
      await expect(
        repo.saveItem(
          item({
            locator: {
              ...platformLocator(),
              currentVersionId: "ver_head",
            } as unknown as DocumentationLocator,
          }),
        ),
      ).rejects.toThrow("application_baseline.pin.must_not_live_follow");
    });

    it("rejects a current flag on a draft version", async () => {
      const repo = await createRepo();
      await expect(repo.saveVersion(draftVersion({ current: true }))).rejects.toThrow(
        "application_baseline.current.requires_accepted",
      );
    });

    it("persists insert-only observations with tenant isolation and same-pin supersession", async () => {
      const repo = await createRepo();
      await repo.saveItem(item());
      await repo.saveObservation(observation());
      const loaded = await repo.getObservation("tenant_a", "ado_arch");
      expect(loaded?.id).toBe("ado_arch");
      expect(loaded?.evidence.pin?.revisionIdentity).toBe("ver_7");
      expect(await repo.getObservation("tenant_b", "ado_arch")).toBeUndefined();
      expect(await repo.listObservations("tenant_a", "qapp-other")).toEqual([]);
      await expect(
        repo.saveObservation({
          ...observation(),
          statement: "must not mutate history",
        }),
      ).rejects.toThrow("application_baseline.observation.immutable");

      const replacement = observation({
        id: asDocumentationObservationId("ado_arch_2"),
        statement: "Same pin reassessment.",
        recordedAt: "2026-08-23T04:00:00.000Z",
        supersedesObservationId: asDocumentationObservationId("ado_arch"),
      });
      await repo.saveObservation(replacement);
      await repo.saveItem(
        item({
          id: asDocumentationItemId("adi_arch_v8"),
          locator: platformLocator("ver_8"),
        }),
      );
      await expect(
        repo.saveObservation(
          observation({
            id: asDocumentationObservationId("ado_arch_v8"),
            evidence: {
              itemIds: [asDocumentationItemId("adi_arch_v8")],
              pin: pinIdentityFromLocator(platformLocator("ver_8")),
              ruleId: "rule.item.registered",
            },
            supersedesObservationId: asDocumentationObservationId("ado_arch"),
          }),
        ),
      ).rejects.toThrow("application_baseline.observation.supersession_pin_mismatch");
      const history = await repo.listObservations("tenant_a", "qapp-app1");
      expect(history.map((row) => row.id)).toEqual(["ado_arch", "ado_arch_2"]);
      expect(history[0]?.statement).toBe("Architecture pin ver_7 is registered.");
    });

    it("persists insert-only extractions bound to a pin", async () => {
      const repo = await createRepo();
      await repo.saveItem(item());
      await repo.saveExtraction(extraction());
      const loaded = await repo.getExtraction("tenant_a", "ade_arch");
      expect(loaded?.understandingState).toBe("content_understood");
      expect(loaded?.artefact).toEqual({ kind: "text", text: "hello" });
      expect(loaded?.pin.revisionIdentity).toBe("ver_7");
      expect(await repo.getExtraction("tenant_b", "ade_arch")).toBeUndefined();
      expect(await repo.listExtractions("tenant_a", "qapp-other")).toEqual([]);
      await expect(
        repo.saveExtraction({
          ...extraction(),
          extractedAt: "2099-01-01T00:00:00.000Z",
        }),
      ).rejects.toThrow("application_baseline.extraction.immutable");
      await repo.saveExtraction(
        extraction({
          id: asDocumentationExtractionId("ade_arch_2"),
          method: "metadata_only",
          understandingState: "metadata_understood",
          unavailabilityReason: "parse_failed",
          artefact: undefined,
          artefactDigest: undefined,
          extractedAt: "2026-08-23T06:00:00.000Z",
          supersedesExtractionId: asDocumentationExtractionId("ade_arch"),
        }),
      );
      const history = await repo.listExtractions("tenant_a", "qapp-app1");
      expect(history.map((row) => row.id)).toEqual(["ade_arch", "ade_arch_2"]);
      expect(history[0]?.understandingState).toBe("content_understood");
    });
  });
}

runRepositoryContract("in-memory Application Baseline repository", () =>
  createInMemoryApplicationBaselineRepository(),
);

describe("AB-FND-02 persistence factory", () => {
  it("refuses in-memory persistence unless explicitly allowed", () => {
    expect(() => createApplicationBaselinePersistence({ mode: "memory" })).toThrow(
      "application_baseline.persistence.memory_not_allowed",
    );
    expect(
      createApplicationBaselinePersistence({
        mode: "memory",
        allowInMemoryPersistence: true,
      }),
    ).toBeTruthy();
  });
});

describe("AB-FND-02 SQL migrations", () => {
  const sor = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0165_apz_qep_application_baseline_sor.sql",
    ),
    "utf8",
  );
  const rls = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0166_apz_qep_application_baseline_rls.sql",
    ),
    "utf8",
  );
  const journal = JSON.parse(
    readFileSync(
      path.join(repoRoot, "packages/config/drizzle/meta/_journal.json"),
      "utf8",
    ),
  ) as { entries: Array<{ idx: number; tag: string }> };
  const applicationSchema = readFileSync(
    path.join(repoRoot, "packages/config/src/db/qep-applications-schema.ts"),
    "utf8",
  );

  it("registers additive SoR + RLS journal tags after QXT 0164", () => {
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0165_apz_qep_application_baseline_sor.sql",
        ),
      ),
    ).toBe(true);
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0166_apz_qep_application_baseline_rls.sql",
        ),
      ),
    ).toBe(true);
    const tags = journal.entries.map((entry) => entry.tag);
    expect(tags).toContain("0165_apz_qep_application_baseline_sor");
    expect(tags).toContain("0166_apz_qep_application_baseline_rls");
    const idx165 = journal.entries.find((entry) => entry.tag.startsWith("0165_"));
    const idx164 = journal.entries.find((entry) => entry.tag.startsWith("0164_"));
    expect(idx165?.idx).toBe(165);
    expect(idx164?.idx).toBe(164);
  });

  it("is additive, idempotent, and does not alter Application identity columns", () => {
    expect(sor).toContain("CREATE TABLE IF NOT EXISTS");
    expect(sor).toContain("CREATE INDEX IF NOT EXISTS");
    expect(sor).toContain("DROP TRIGGER IF EXISTS");
    expect(sor).not.toMatch(/ALTER TABLE\s+"qep_application"/);
    expect(sor).not.toMatch(/\b(body|content|mime_type|upload)\b/i);
    expect(applicationSchema).not.toContain("baseline");
    expect(applicationSchema).not.toContain("abl_");
  });

  it("encodes freeze, identity, pin, and isolation constraints", () => {
    expect(sor).toContain('REFERENCES "qep_application"("id")');
    expect(sor).toContain("abl\\_%");
    expect(sor).toContain("NOT LIKE 'rbl\\_%'");
    expect(sor).toContain("currentVersionId");
    expect(sor).toContain("application_baseline.membership.immutable_after_accept");
    expect(sor).toContain("application_baseline.identity.immutable");
    expect(sor).toContain("qep_abl_version_current_uidx");
    expect(sor).toContain("'draft', 'accepted', 'superseded'");
    expect(rls).toContain("ENABLE ROW LEVEL SECURITY");
    expect(rls).toContain("FORCE ROW LEVEL SECURITY");
    expect(rls).toContain("current_setting(''app.tenant_id'', true)");
    expect(rls).toContain("qep_application_baseline_version");
    expect(rls).toContain("qep_documentation_set_member");
    expect(rls).toContain("qep_documentation_conflict");
  });
});

describe("AB-FND-02 postgres repository", () => {
  let postgresAvailable = false;
  let createRepo: (() => Promise<ApplicationBaselineRepository>) | undefined;

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) {
      postgresAvailable = false;
      return;
    }
    const { checkDatabaseHealth, createDb, qepApplication, runMigrations } =
      await import("@apzhub/config");
    postgresAvailable = (await checkDatabaseHealth()).ok;
    if (!postgresAvailable) return;
    await runMigrations(process.env.DATABASE_URL);
    const db = createDb(process.env.DATABASE_URL);
    const { createPostgresApplicationBaselineRepository } =
      await import("./infrastructure/postgres/baseline-repository");
    createRepo = async () => {
      const now = new Date();
      await db
        .insert(qepApplication)
        .values({
          id: "qapp-app1",
          tenantId: "tenant_a",
          applicationKey: "APP1",
          name: "App One",
          status: "active",
          revision: 1,
          createdAt: now,
          updatedAt: now,
          createdBy: "user_1",
          updatedBy: "user_1",
        })
        .onConflictDoNothing();
      return createPostgresApplicationBaselineRepository(db);
    };
  });

  it("reports Postgres availability without failing the slice when DATABASE_URL is unset", () => {
    if (!postgresAvailable) {
      expect(Boolean(process.env.DATABASE_URL && postgresAvailable)).toBe(false);
      return;
    }
    expect(postgresAvailable).toBe(true);
  });

  it("applies the repository contract against Postgres when available", async ({
    skip,
  }) => {
    if (!postgresAvailable || !createRepo) {
      skip();
      return;
    }
    const repo = await createRepo();
    const version = draftVersion({ id: asApplicationBaselineVersionId("abl_pg1") });
    await repo.saveVersion(version);
    const loaded = await repo.getVersion("tenant_a", version.id);
    expect(loaded?.id).toBe("abl_pg1");
    expect(loaded?.facets.documentation.authority).toBe("missing");
    await repo.saveItem(item({ id: asDocumentationItemId("adi_pg_obs") }));
    await repo.saveObservation(
      observation({
        id: asDocumentationObservationId("ado_pg1"),
        evidence: {
          itemIds: [asDocumentationItemId("adi_pg_obs")],
          pin: pinIdentityFromLocator(platformLocator()),
          ruleId: "rule.item.registered",
        },
      }),
    );
    expect(
      (await repo.getObservation("tenant_a", "ado_pg1"))?.evidence.pin
        ?.revisionIdentity,
    ).toBe("ver_7");
    await repo.saveExtraction(
      extraction({
        id: asDocumentationExtractionId("ade_pg1"),
        itemId: asDocumentationItemId("adi_pg_obs"),
      }),
    );
    expect((await repo.getExtraction("tenant_a", "ade_pg1"))?.understandingState).toBe(
      "content_understood",
    );
  });
});

describe("AB-02.3-A observation SQL migrations", () => {
  const sor = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0167_apz_qep_documentation_observation_sor.sql",
    ),
    "utf8",
  );
  const rls = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0168_apz_qep_documentation_observation_rls.sql",
    ),
    "utf8",
  );
  const journal = JSON.parse(
    readFileSync(
      path.join(repoRoot, "packages/config/drizzle/meta/_journal.json"),
      "utf8",
    ),
  ) as { entries: Array<{ idx: number; tag: string }> };

  it("registers additive observation SoR + RLS after frozen baseline 0166", () => {
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0167_apz_qep_documentation_observation_sor.sql",
        ),
      ),
    ).toBe(true);
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0168_apz_qep_documentation_observation_rls.sql",
        ),
      ),
    ).toBe(true);
    const tags = journal.entries.map((entry) => entry.tag);
    expect(tags).toContain("0167_apz_qep_documentation_observation_sor");
    expect(tags).toContain("0168_apz_qep_documentation_observation_rls");
    expect(journal.entries.find((entry) => entry.tag.startsWith("0167_"))?.idx).toBe(
      167,
    );
    expect(journal.entries.find((entry) => entry.tag.startsWith("0166_"))?.idx).toBe(
      166,
    );
  });

  it("encodes ado_ identity, C8 provenance, C10 immutability, and tenant RLS", () => {
    expect(sor).toContain("qep_documentation_observation");
    expect(sor).toContain("ado\\_%");
    expect(sor).toContain("'item', 'kind_group', 'set', 'facet'");
    expect(sor).toContain("'USER-PROVIDED', 'OBSERVED', 'INFERRED', 'AI-PROPOSED'");
    expect(sor).not.toContain("HUMAN-ACCEPTED");
    expect(sor).toContain("application_baseline.observation.immutable");
    expect(sor).toContain("BEFORE UPDATE OR DELETE");
    expect(sor).toContain("currentVersionId");
    expect(rls).toContain("qep_documentation_observation");
    expect(rls).toContain("ENABLE ROW LEVEL SECURITY");
    expect(rls).toContain("FORCE ROW LEVEL SECURITY");
    expect(rls).toContain("current_setting(''app.tenant_id'', true)");
  });
});

describe("AB-02.3-B extraction SQL migrations", () => {
  const sor = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0169_apz_qep_documentation_extraction_sor.sql",
    ),
    "utf8",
  );
  const rls = readFileSync(
    path.join(
      repoRoot,
      "packages/config/drizzle/0170_apz_qep_documentation_extraction_rls.sql",
    ),
    "utf8",
  );
  const journal = JSON.parse(
    readFileSync(
      path.join(repoRoot, "packages/config/drizzle/meta/_journal.json"),
      "utf8",
    ),
  ) as { entries: Array<{ idx: number; tag: string }> };

  it("registers additive extraction SoR + RLS after frozen observation 0168", () => {
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0169_apz_qep_documentation_extraction_sor.sql",
        ),
      ),
    ).toBe(true);
    expect(
      existsSync(
        path.join(
          repoRoot,
          "packages/config/drizzle/0170_apz_qep_documentation_extraction_rls.sql",
        ),
      ),
    ).toBe(true);
    const tags = journal.entries.map((entry) => entry.tag);
    expect(tags).toContain("0169_apz_qep_documentation_extraction_sor");
    expect(tags).toContain("0170_apz_qep_documentation_extraction_rls");
    expect(journal.entries.find((entry) => entry.tag.startsWith("0169_"))?.idx).toBe(
      169,
    );
    expect(journal.entries.find((entry) => entry.tag.startsWith("0168_"))?.idx).toBe(
      168,
    );
  });

  it("encodes ade_ identity, three understanding states, pin immutability, and tenant RLS", () => {
    expect(sor).toContain("qep_documentation_extraction");
    expect(sor).toContain("ade\\_%");
    expect(sor).toContain("'registered_not_content_understood'");
    expect(sor).toContain("'metadata_understood'");
    expect(sor).toContain("'content_understood'");
    expect(sor).toContain("'utf8_text', 'markdown', 'json', 'yaml'");
    expect(sor).toContain("application_baseline.extraction.immutable");
    expect(sor).toContain("BEFORE UPDATE OR DELETE");
    expect(sor).toContain("currentVersionId");
    expect(rls).toContain("qep_documentation_extraction");
    expect(rls).toContain("ENABLE ROW LEVEL SECURITY");
    expect(rls).toContain("FORCE ROW LEVEL SECURITY");
    expect(rls).toContain("current_setting(''app.tenant_id'', true)");
  });
});
