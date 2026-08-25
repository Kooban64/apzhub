import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createApplicationBaselineService,
  createInMemoryApplicationBaselineRepository,
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
  createInMemoryQualityContextLookup,
  createInMemorySourceContextLookup,
  createInMemoryEnvironmentContextLookup,
} from "@apzhub/qep-application-baseline";
import { createQepApplicationRegistry } from "@apzhub/qep-applications";

import type { PlatformApiRequestContext } from "../auth/with-platform-api-auth";
import { PlatformApiHttpError } from "../errors";
import {
  API_TEST_TENANT_A,
  API_TEST_TENANT_B,
  API_TEST_USER_ID,
  buildMockSession,
  buildTestServiceContext,
} from "../testing/fixtures";
import { QEP_CUSTOMER_IA_HEADING_LABELS } from "@/lib/workbench/compose-qep-sidebars";
import {
  resetApplicationBaselineRuntimeForTests,
  setQualityContextLookupForTests,
  setSourceContextLookupForTests,
  setEnvironmentContextLookupForTests,
} from "@/lib/qep/application-baseline-runtime";
import { setPinnedDocumentBytesForTests } from "@/lib/qep/governed-document-content";
import { pinnedDocumentContentKey } from "@apzhub/qep-application-baseline";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";
import { baselineActorFromAuthenticatedContext } from "@/lib/qep/application-baseline-actor";

vi.mock("@/lib/commercial/require-product-access", () => ({
  requireProductAccess: () => undefined,
}));

vi.mock("@/lib/api/v1/auth/authenticate", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/api/v1/auth/authenticate")>();
  return {
    ...actual,
    authenticatePlatformApiRequest: vi.fn(async () => ({
      authenticated: false,
      session: null,
    })),
  };
});

const apps = createQepApplicationRegistry();

vi.mock("@/lib/qep/application-runtime", () => ({
  getApplicationService: () => apps.service,
}));

import { GET as listBaselinesUnauthenticated } from "@/app/api/v1/qep/applications/[applicationId]/baselines/route";
import {
  PATCH as patchDocumentationObservations,
  DELETE as deleteDocumentationObservations,
} from "@/app/api/v1/qep/applications/[applicationId]/documentation-observations/route";
import {
  PATCH as patchDocumentationExtractions,
  DELETE as deleteDocumentationExtractions,
} from "@/app/api/v1/qep/applications/[applicationId]/documentation-extractions/route";
import {
  PATCH as patchDocumentationAssessments,
  DELETE as deleteDocumentationAssessments,
} from "@/app/api/v1/qep/applications/[applicationId]/documentation-assessments/route";
import {
  POST as postApplicationBaselineIntent,
  PATCH as patchApplicationBaselineIntent,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/route";
import {
  GET as getApplicationBaselineIntentAccept,
  PUT as putApplicationBaselineIntentAccept,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/accept/route";
import {
  GET as getApplicationBaselineQualityContextObjects,
  PUT as putApplicationBaselineQualityContextObjects,
  PATCH as patchApplicationBaselineQualityContextObjects,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/quality-context/objects/route";
import {
  GET as getApplicationBaselineDocumentationAccept,
  PUT as putApplicationBaselineDocumentationAccept,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/documentation/accept/route";
import {
  GET as getApplicationBaselineQualityContextAccept,
  PUT as putApplicationBaselineQualityContextAccept,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/quality-context/accept/route";
import {
  GET as getApplicationBaselineSourceContextRepositories,
  PUT as putApplicationBaselineSourceContextRepositories,
  PATCH as patchApplicationBaselineSourceContextRepositories,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/source-context/repositories/route";
import {
  GET as getApplicationBaselineEnvironmentContext,
  PUT as putApplicationBaselineEnvironmentContext,
  PATCH as patchApplicationBaselineEnvironmentContext,
} from "@/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/environments/environments/route";
import {
  handleAcceptApplicationBaseline,
  handleAddApplicationBaselineSetMember,
  handleCreateApplicationBaselineDraft,
  handleCreateApplicationDocumentationItem,
  handleGetApplicationBaselineSnapshot,
  handleGetApplicationBaselineVersion,
  handleGetCurrentApplicationBaseline,
  handleListApplicationBaselines,
  handleListApplicationDocumentationConflicts,
  handleListApplicationDocumentationItems,
  handleGetApplicationDocumentationObservation,
  handleListApplicationDocumentationObservations,
  handleGetApplicationDocumentationExtraction,
  handleListApplicationDocumentationExtractions,
  handleUnderstandApplicationDocumentationItem,
  handleAssessApplicationDocumentation,
  handleGetApplicationDocumentationAssessment,
  handlePatchApplicationBaselineFacets,
  handleGetApplicationBaselineIntent,
  handlePutApplicationBaselineIntent,
  handleClearApplicationBaselineIntent,
  handleAcceptApplicationBaselineIntent,
  handleAcceptApplicationBaselineDocumentation,
  handleAcceptApplicationBaselineQualityContext,
  handleBindApplicationBaselineQualityContextObject,
  handleGetApplicationBaselineQualityContext,
  handleUnbindApplicationBaselineQualityContextObject,
  handleBindApplicationBaselineSourceContextRepository,
  handleGetApplicationBaselineSourceContext,
  handleUnbindApplicationBaselineSourceContextRepository,
  handleBindApplicationBaselineEnvironmentContext,
  handleGetApplicationBaselineEnvironments,
  handleUnbindApplicationBaselineEnvironmentContext,
  handleRecordApplicationDocumentationConflict,
  handleRecordApplicationDocumentationObservation,
} from "./qep-application-baselines";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../../..");

const READ = ["qep.baseline.read"] as const;
const DRAFT = ["qep.baseline.read", "qep.baseline.draft"] as const;
const ACCEPT = [
  "qep.baseline.read",
  "qep.baseline.draft",
  "qep.baseline.accept",
] as const;

function makeRequest(url: string, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  if (!headers.has("content-type") && init?.body) {
    headers.set("content-type", "application/json");
  }
  return new NextRequest(new URL(url, "http://localhost"), {
    ...init,
    headers,
  } as ConstructorParameters<typeof NextRequest>[1]);
}

function makeContext(
  permissions: readonly string[],
  tenantId = API_TEST_TENANT_A,
): PlatformApiRequestContext {
  return {
    tracing: {
      requestId: "req-test-abl",
      correlationId: "corr-test-abl",
      timestamp: "2026-08-23T17:00:00.000Z",
    },
    session: buildMockSession({
      userId: API_TEST_USER_ID,
      tenantId,
    }) as unknown as PlatformApiRequestContext["session"],
    serviceContext: buildTestServiceContext({
      tenantId,
      userId: API_TEST_USER_ID,
      permissions: [...permissions],
    }),
  };
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

const locator = {
  kind: "platform_document" as const,
  documentId: "doc_architecture",
  versionId: "ver_pinned_7",
  integrity: { algorithm: "sha256" as const, hex: "abc123" },
};

async function createApp(tenantId = API_TEST_TENANT_A) {
  return apps.service.create({
    tenantId,
    name: `Baseline ${Math.random().toString(36).slice(2, 8)}`,
    key: `B${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    actorId: API_TEST_USER_ID,
  });
}

async function json(response: Response) {
  return (await response.json()) as {
    data?: Record<string, unknown> & {
      versions?: Array<Record<string, unknown>>;
      version?: Record<string, unknown> & {
        id?: string;
        status?: string;
        current?: boolean;
        facets?: Record<
          string,
          {
            authority?: string;
            condition?: string;
            provenance?: Array<{ kind: string }>;
            statement?: { text?: string; provenance?: Array<{ kind: string }> };
            objects?: Array<{
              kind?: string;
              objectId?: string;
              pin?: { identity?: string; pinnedAt?: string };
            }>;
            repositories?: Array<{
              scmRepositoryId?: string;
              applicationRepositoryId?: string;
              pin?: { identity?: string; pinnedAt?: string };
            }>;
            environments?: Array<{
              applicationEnvironmentId?: string;
              category?: string;
              safetyClass?: string;
              baseUrl?: string;
            }>;
          }
        >;
        documentationSetId?: string;
      };
      item?: { id?: string; authority?: string };
      items?: Array<{ id: string }>;
      sourceContext?: {
        authority?: string;
        repositories?: Array<{
          scmRepositoryId?: string;
          applicationRepositoryId?: string;
          pin?: { identity?: string; pinnedAt?: string };
        }>;
      };
      environmentContext?: {
        authority?: string;
        environments?: Array<{
          applicationEnvironmentId?: string;
          category?: string;
          safetyClass?: string;
          baseUrl?: string;
        }>;
      };
      documentationSet?: { members?: Array<{ pin?: { revisionIdentity?: string } }> };
      acceptance?: {
        acceptedBy?: string;
        acceptedFacetIds?: string[];
        overallPositionEligible?: boolean;
      };
      conflicts?: unknown[];
      conflict?: { id?: string };
      observations?: Array<Record<string, unknown>>;
      observation?: {
        id?: string;
        scope?: string;
        statement?: string;
        provenance?: { kind?: string };
        evidence?: { pin?: { revisionIdentity?: string }; extractionId?: string };
        supersedesObservationId?: string;
      };
      extractions?: Array<Record<string, unknown>>;
      extraction?: {
        id?: string;
        understandingState?: string;
        method?: string;
        unavailabilityReason?: string;
        artefact?: { kind?: string; text?: string; value?: unknown };
        pin?: { revisionIdentity?: string };
      };
      assessment?: {
        baselineStatus?: string;
        documentationFacetAuthority?: string;
        setCondition?: string;
        observations?: Array<{ statement?: string; evidence?: { ruleId?: string } }>;
        conflicts?: Array<{ id?: string; assessment?: string }>;
      };
      intent?: {
        authority?: string;
        statement?: { text?: string; provenance?: Array<{ kind: string }> };
        description?: string;
        applicationDescription?: string;
      };
      qualityContext?: {
        authority?: string;
        objects?: Array<{
          kind?: string;
          objectId?: string;
          pin?: { identity?: string; pinnedAt?: string };
          title?: string;
        }>;
      };
    };
    error?: { code?: string; message?: string };
  };
}

describe("AB-FND-04 Application-child Baseline APIs", () => {
  beforeEach(() => {
    process.env.APZQEP_CORE_QE_PERSISTENCE_MODE = "memory";
    resetApplicationBaselineRuntimeForTests();
  });

  afterEach(() => {
    resetApplicationBaselineRuntimeForTests();
  });

  it("rejects unauthenticated requests at the route boundary", async () => {
    const response = await listBaselinesUnauthenticated(
      makeRequest("/api/v1/qep/applications/qapp-x/baselines"),
      { params: Promise.resolve({ applicationId: "qapp-x" }) },
    );
    expect(response.status).toBe(401);
    const body = await json(response);
    expect(body.error?.code).toBe("AUTHENTICATION_REQUIRED");
  });

  it("allows entitled authorised read of Application-child baselines", async () => {
    const app = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(created.status).toBe(201);
    const listed = await handleListApplicationBaselines(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect(listed.status).toBe(200);
    const body = await json(listed);
    expect(body.data?.versions?.length).toBe(1);
    expect(body.data?.versions?.[0]?.applicationId).toBe(app.id);
  });

  it("rejects missing qep.baseline.read", async () => {
    const app = await createApp();
    await expect(
      handleListApplicationBaselines(
        makeRequest(`/api/v1/qep/applications/${app.id}/baselines`),
        makeContext(["qep.portfolio.read"]),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
  });

  it("fail-closes cross-tenant without leaking existence", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    const ctxA = makeContext(ACCEPT, API_TEST_TENANT_A);
    await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctxA,
      routeContext({ applicationId: app.id }),
    );
    try {
      await handleListApplicationBaselines(
        makeRequest(`/api/v1/qep/applications/${app.id}/baselines`),
        makeContext(READ, API_TEST_TENANT_B),
        routeContext({ applicationId: app.id }),
      );
      expect.fail("expected cross-tenant rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(PlatformApiHttpError);
      const denied = error as PlatformApiHttpError;
      expect(denied.status).toBe(404);
      expect(denied.body.code).toBe("NOT_FOUND");
      expect(denied.body.message).toBe("Not found");
    }
  });

  it("fail-closes cross-Application child scoping", async () => {
    const appA = await createApp();
    const appB = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${appA.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: appA.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    try {
      await handleGetApplicationBaselineVersion(
        makeRequest(`/api/v1/qep/applications/${appB.id}/baselines/${versionId}`),
        makeContext(READ),
        routeContext({ applicationId: appB.id, baselineVersionId: versionId }),
      );
      expect.fail("expected cross-application rejection");
    } catch (error) {
      expect((error as PlatformApiHttpError).status).toBe(404);
      expect((error as PlatformApiHttpError).body.message).toBe("Not found");
    }
  });

  it("requires draft authority for draft operations", async () => {
    const app = await createApp();
    await expect(
      handleCreateApplicationBaselineDraft(
        makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
          method: "POST",
          body: JSON.stringify({}),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
  });

  it("requires accept authority for governed acceptance", async () => {
    const app = await createApp();
    const draftCtx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      draftCtx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await expect(
      handleAcceptApplicationBaseline(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/accept`,
          {
            method: "POST",
            body: JSON.stringify({}),
          },
        ),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
  });

  it("rejects client-manufactured actorKind on the acceptance body", async () => {
    const app = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await expect(
      handleAcceptApplicationBaseline(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/accept`,
          {
            method: "POST",
            body: JSON.stringify({
              actorKind: "human",
              actorId: "spoofed",
              tenantId: API_TEST_TENANT_B,
            }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleAcceptApplicationBaseline(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/accept`,
          {
            method: "POST",
            body: JSON.stringify({ actorKind: "ai" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    const actor = baselineActorFromAuthenticatedContext(ctx);
    expect(actor.actorKind).toBe("human");
    expect(actor.actorId).toBe(API_TEST_USER_ID);
  });

  it("keeps AI/non-human acceptance impossible at the frozen service", async () => {
    const repository = createInMemoryApplicationBaselineRepository();
    const ai = createApplicationBaselineService({
      repository,
      actor: {
        tenantId: API_TEST_TENANT_A,
        actorId: API_TEST_USER_ID,
        actorKind: "ai",
        permissions: [...ACCEPT],
      },
      audit: createInMemoryBaselineAudit(),
      events: createInMemoryBaselineEvents(),
      applications: { exists: async () => true },
    });
    await expect(
      ai.recordHumanAcceptance({
        tenantId: API_TEST_TENANT_A,
        applicationId: "qapp-x",
        baselineVersionId: "abl_x" as never,
        actorId: API_TEST_USER_ID,
        actorKind: "human",
      }),
    ).rejects.toThrow("application_baseline.human_acceptance.retired");
  });

  it("keeps condition independent from authority and preserves provenance on accept", async () => {
    const app = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await handlePutApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PUT",
        body: JSON.stringify({ text: "Deliver a governed quality workspace." }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    await handlePatchApplicationBaselineFacets(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`, {
        method: "PATCH",
        body: JSON.stringify({
          facet: "intent",
          condition: "partial",
        }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const accepted = await handleAcceptApplicationBaselineIntent(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      ),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(accepted.status).toBe(200);
    const snapshot = await handleGetApplicationBaselineSnapshot(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/snapshot`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const body = await json(snapshot);
    const intent = body.data?.version?.facets?.intent;
    expect(body.data?.version?.status).toBe("accepted");
    expect(body.data?.version?.current).toBe(true);
    expect(intent?.authority).toBe("accepted");
    expect(intent?.condition).toBe("partial");
    expect(intent?.provenance?.some((entry) => entry.kind === "USER-PROVIDED")).toBe(
      true,
    );
    expect(intent?.provenance?.some((entry) => entry.kind === "HUMAN-ACCEPTED")).toBe(
      true,
    );
    const current = await handleGetCurrentApplicationBaseline(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/current`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect((await json(current)).data?.version?.id).toBe(versionId);
  });

  it("refuses to rewrite accepted Set membership or historical pins", async () => {
    const app = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const itemRes = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({ kind: "architecture", locator }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const itemBody = await json(itemRes);
    const itemId = String(itemBody.data?.item?.id);
    expect(itemBody.data?.item?.authority).not.toBe("accepted");
    const pinned = await handleAddApplicationBaselineSetMember(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation-set/members`,
        { method: "POST", body: JSON.stringify({ itemId }) },
      ),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(pinned.status).toBe(201);
    const pinnedBody = await json(pinned);
    expect(pinnedBody.data?.documentationSet?.members?.[0]?.pin?.revisionIdentity).toBe(
      "ver_pinned_7",
    );
    await handlePutApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PUT",
        body: JSON.stringify({ text: "Deliver a governed quality workspace." }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    await handleAcceptApplicationBaselineIntent(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
        {
          method: "POST",
          body: JSON.stringify({}),
        },
      ),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const second = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({
          kind: "api_interface",
          locator: { ...locator, documentId: "doc_api", versionId: "ver_other" },
        }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const secondId = String((await json(second)).data?.item?.id);
    await expect(
      handleAddApplicationBaselineSetMember(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation-set/members`,
          { method: "POST", body: JSON.stringify({ itemId: secondId }) },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({
      status: 409,
      body: { code: "CONFLICT", message: "Historical baseline state is immutable" },
    });
    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "intent", authority: "known" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 409, body: { code: "CONFLICT" } });
  });

  it("records documentation conflicts without silently merging them", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const first = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({ kind: "architecture", locator }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const second = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({
          kind: "architecture",
          locator: { ...locator, versionId: "ver_other" },
        }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const itemIdA = String((await json(first)).data?.item?.id);
    const itemIdB = String((await json(second)).data?.item?.id);
    const recorded = await handleRecordApplicationDocumentationConflict(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-conflicts`, {
        method: "POST",
        body: JSON.stringify({
          itemIdA,
          itemIdB,
          assessment: "two surviving descriptions",
        }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(recorded.status).toBe(201);
    const listed = await handleListApplicationDocumentationConflicts(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-conflicts`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect((await json(listed)).data?.conflicts).toHaveLength(1);
    const items = await handleListApplicationDocumentationItems(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect((await json(items)).data?.items).toHaveLength(2);
  });

  it("rejects live-follow locators and does not change QEP navigation", async () => {
    const app = await createApp();
    await expect(
      handleCreateApplicationDocumentationItem(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
          method: "POST",
          body: JSON.stringify({
            kind: "architecture",
            locator: { ...locator, currentVersionId: "ver_head" },
          }),
        }),
        makeContext(DRAFT),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    expect([...QEP_CUSTOMER_IA_HEADING_LABELS]).toEqual([
      "Overview",
      "Define",
      "Test",
      "Issues",
      "Evidence",
      "Release",
    ]);
    const sidebar = readFileSync(
      path.join(repoRoot, "apps/web/lib/workbench/compose-qep-sidebars.ts"),
      "utf8",
    );
    expect(sidebar).not.toMatch(/id: "qep-baseline"/);
    expect(sidebar).not.toContain('label: "Baseline"');
    const handler = readFileSync(
      path.join(__dirname, "qep-application-baselines.ts"),
      "utf8",
    );
    expect(handler).toContain("createRequestApplicationBaselineService");
    expect(handler).toContain('actorKind: "human"');
    expect(handler).not.toContain("body.actorKind");
    expect(handler).not.toContain("qep-application-baseline-ui");
  });

  it("records documentation observations without accepting a Baseline or adding a seventh heading", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const itemRes = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({ kind: "architecture", locator }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const itemId = String((await json(itemRes)).data?.item?.id);
    const recorded = await handleRecordApplicationDocumentationObservation(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
        method: "POST",
        body: JSON.stringify({
          scope: "item",
          statement: "Architecture pin ver_pinned_7 is registered.",
          cause: "deterministic_rule",
          provenanceKind: "OBSERVED",
          itemIds: [itemId],
          ruleId: "rule.item.registered",
        }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(recorded.status).toBe(201);
    const recordedBody = await json(recorded);
    expect(String(recordedBody.data?.observation?.id)).toMatch(/^ado_/);
    expect(recordedBody.data?.observation?.evidence?.pin?.revisionIdentity).toBe(
      "ver_pinned_7",
    );
    const listed = await handleListApplicationDocumentationObservations(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect(listed.status).toBe(200);
    expect((await json(listed)).data?.observations).toHaveLength(1);
    const loaded = await handleGetApplicationDocumentationObservation(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/documentation-observations/${recordedBody.data?.observation?.id}`,
      ),
      makeContext(READ),
      routeContext({
        applicationId: app.id,
        observationId: String(recordedBody.data?.observation?.id),
      }),
    );
    expect(loaded.status).toBe(200);
    const version = await handleGetApplicationBaselineVersion(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const versionBody = await json(version);
    expect(versionBody.data?.version?.status).toBe("draft");
    expect(versionBody.data?.version?.facets?.documentation?.authority).not.toBe(
      "accepted",
    );
  });

  it("rejects observation misuse, missing draft permission, and mutating methods", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    await expect(
      handleRecordApplicationDocumentationObservation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
          method: "POST",
          body: JSON.stringify({
            scope: "facet",
            statement: "Must not accept documentation.",
            cause: "human",
            provenanceKind: "USER-PROVIDED",
            facet: "documentation",
            authority: "accepted",
            actorKind: "human",
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleRecordApplicationDocumentationObservation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
          method: "POST",
          body: JSON.stringify({
            scope: "kind_group",
            statement: "HUMAN-ACCEPTED is forbidden.",
            cause: "deterministic_rule",
            provenanceKind: "HUMAN-ACCEPTED",
            kindGroup: "architecture",
            ruleId: "rule.kind",
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleRecordApplicationDocumentationObservation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
          method: "POST",
          body: JSON.stringify({
            scope: "kind_group",
            statement: "Extraction is not available in AB-02.3-A.",
            cause: "heuristic",
            provenanceKind: "INFERRED",
            kindGroup: "architecture",
            classifierId: "classifier.kind.architecture",
            extractionId: "ade_not_available",
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { code: "NOT_FOUND" } });
    await expect(
      handleRecordApplicationDocumentationObservation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
          method: "POST",
          body: JSON.stringify({
            scope: "kind_group",
            statement: "Reader cannot write.",
            cause: "heuristic",
            provenanceKind: "INFERRED",
            kindGroup: "architecture",
            classifierId: "classifier.kind.architecture",
          }),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
    const patch = await patchDocumentationObservations(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
        method: "PATCH",
      }),
    );
    expect(patch.status).toBe(405);
    const removed = await deleteDocumentationObservations(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
        method: "DELETE",
      }),
    );
    expect(removed.status).toBe(405);
  });

  it("fail-closes cross-tenant observation reads without leaking existence", async () => {
    const app = await createApp(API_TEST_TENANT_A);
    const ctxA = makeContext(DRAFT, API_TEST_TENANT_A);
    const recorded = await handleRecordApplicationDocumentationObservation(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`, {
        method: "POST",
        body: JSON.stringify({
          scope: "kind_group",
          statement: "Tenant-owned observation.",
          cause: "heuristic",
          provenanceKind: "INFERRED",
          kindGroup: "architecture",
          classifierId: "classifier.kind.architecture",
        }),
      }),
      ctxA,
      routeContext({ applicationId: app.id }),
    );
    expect(recorded.status).toBe(201);
    try {
      await handleListApplicationDocumentationObservations(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-observations`),
        makeContext(READ, API_TEST_TENANT_B),
        routeContext({ applicationId: app.id }),
      );
      expect.fail("expected cross-tenant rejection");
    } catch (error) {
      expect(error).toBeInstanceOf(PlatformApiHttpError);
      const denied = error as PlatformApiHttpError;
      expect(denied.status).toBe(404);
      expect(denied.body.code).toBe("NOT_FOUND");
    }
  });

  it("understands governed text without accepting or assessing, and rejects extraction mutation", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    setPinnedDocumentBytesForTests(
      new Map([
        [
          pinnedDocumentContentKey({
            kind: "platform_document",
            documentId: asDocumentId("doc_architecture"),
            versionId: asDocumentVersionId("ver_pinned_7"),
          }),
          { bytes: new TextEncoder().encode("hello world"), mimeType: "text/plain" },
        ],
      ]),
    );
    const itemRes = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({ kind: "architecture", locator }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(itemRes.status).toBe(201);
    const itemBody = await json(itemRes);
    const understood = await handleUnderstandApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
        method: "POST",
        body: JSON.stringify({ itemId: itemBody.data?.item?.id }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(understood.status).toBe(201);
    const understoodBody = await json(understood);
    expect(understoodBody.data?.extraction?.id?.startsWith("ade_")).toBe(true);
    expect(understoodBody.data?.extraction?.understandingState).toBe(
      "content_understood",
    );
    expect(understoodBody.data?.extraction?.method).toBe("utf8_text");
    expect(understoodBody.data?.extraction?.artefact).toEqual({
      kind: "text",
      text: "hello world",
    });
    const listed = await handleListApplicationDocumentationExtractions(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect(listed.status).toBe(200);
    const listedBody = await json(listed);
    expect(listedBody.data?.extractions).toHaveLength(1);
    const got = await handleGetApplicationDocumentationExtraction(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/documentation-extractions/${understoodBody.data?.extraction?.id}`,
      ),
      makeContext(READ),
      routeContext({
        applicationId: app.id,
        extractionId: String(understoodBody.data?.extraction?.id),
      }),
    );
    expect(got.status).toBe(200);
    const again = await handleUnderstandApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
        method: "POST",
        body: JSON.stringify({ itemId: itemBody.data?.item?.id }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(again.status).toBe(201);
    expect((await json(again)).data?.extraction?.id).toBe(
      understoodBody.data?.extraction?.id,
    );
    await expect(
      handleUnderstandApplicationDocumentationItem(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
          method: "POST",
          body: JSON.stringify({
            itemId: itemBody.data?.item?.id,
            authority: "accepted",
            condition: "complete",
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleUnderstandApplicationDocumentationItem(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
          method: "POST",
          body: JSON.stringify({ itemId: itemBody.data?.item?.id }),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
    const patch = await patchDocumentationExtractions(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
        method: "PATCH",
      }),
    );
    expect(patch.status).toBe(405);
    const del = await deleteDocumentationExtractions(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-extractions`, {
        method: "DELETE",
      }),
    );
    expect(del.status).toBe(405);
  });

  it("assesses governed documentation without scores or acceptance, and rejects assessment mutation", async () => {
    const app = await createApp();
    const ctx = makeContext(DRAFT);
    await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const assessed = await handleAssessApplicationDocumentation(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`, {
        method: "POST",
        body: JSON.stringify({ kindGroup: "architecture" }),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    expect(assessed.status).toBe(201);
    const assessedBody = await json(assessed);
    expect(assessedBody.data?.assessment?.baselineStatus).toBe("draft");
    expect(assessedBody.data?.assessment?.documentationFacetAuthority).toBe("missing");
    expect(assessedBody.data?.assessment?.setCondition).toBe("absent");
    expect(
      assessedBody.data?.assessment?.observations?.some(
        (row) =>
          row.statement ===
          "No architecture documentation has been identified in the governed documentation set.",
      ),
    ).toBe(true);
    expect(JSON.stringify(assessedBody.data?.assessment)).not.toMatch(
      /completenessPercent|healthScore|qualityScore/,
    );
    const listed = await handleGetApplicationDocumentationAssessment(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`),
      makeContext(READ),
      routeContext({ applicationId: app.id }),
    );
    expect(listed.status).toBe(200);
    await expect(
      handleAssessApplicationDocumentation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`, {
          method: "POST",
          body: JSON.stringify({
            kindGroup: "architecture",
            authority: "accepted",
            score: 80,
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    await expect(
      handleAssessApplicationDocumentation(
        makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`, {
          method: "POST",
          body: JSON.stringify({}),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });
    const patch = await patchDocumentationAssessments(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`, {
        method: "PATCH",
      }),
    );
    expect(patch.status).toBe(405);
    const del = await deleteDocumentationAssessments(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-assessments`, {
        method: "DELETE",
      }),
    );
    expect(del.status).toBe(405);
  });

  it("states, copies, clears, and reads Intent without accepting or exposing description", async () => {
    const app = await apps.service.create({
      tenantId: API_TEST_TENANT_A,
      name: `Intent ${Math.random().toString(36).slice(2, 8)}`,
      key: `I${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      actorId: API_TEST_USER_ID,
      description: "Catalogue blurb is not Intent.",
    });
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const missing = await handleGetApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const missingBody = await json(missing);
    expect(missingBody.data?.intent?.authority).toBe("missing");
    expect(missingBody.data?.intent?.statement).toBeUndefined();
    expect(missingBody.data?.intent).not.toHaveProperty("description");
    expect(missingBody.data).not.toHaveProperty("applicationDescription");

    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "intent", authority: "known" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const copied = await handlePutApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PUT",
        body: JSON.stringify({ source: "application_description" }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(copied.status).toBe(200);
    const copiedBody = await json(copied);
    expect(copiedBody.data?.version?.status).toBe("draft");
    expect(copiedBody.data?.version?.facets?.intent?.authority).toBe("known");
    expect(copiedBody.data?.version?.facets?.intent?.statement?.text).toBe(
      "Catalogue blurb is not Intent.",
    );
    expect(
      copiedBody.data?.version?.facets?.intent?.statement?.provenance?.some(
        (entry) => entry.kind === "IMPORTED",
      ),
    ).toBe(true);
    expect(copiedBody.data?.version?.facets?.documentation?.authority).toBe("missing");

    await apps.service.update(API_TEST_TENANT_A, app.id, API_TEST_USER_ID, {
      description: "Later catalogue edit must not mutate Intent.",
    });
    const afterDescriptionEdit = await handleGetApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect((await json(afterDescriptionEdit)).data?.intent?.statement?.text).toBe(
      "Catalogue blurb is not Intent.",
    );

    const written = await handlePutApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PUT",
        body: JSON.stringify({ text: "Deliver a governed quality workspace." }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect((await json(written)).data?.version?.facets?.intent?.statement?.text).toBe(
      "Deliver a governed quality workspace.",
    );

    const cleared = await handleClearApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "DELETE",
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect((await json(cleared)).data?.version?.facets?.intent?.authority).toBe(
      "missing",
    );

    const post = await postApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
    );
    expect(post.status).toBe(405);
    const patch = await patchApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PATCH",
        body: JSON.stringify({ text: "no" }),
      }),
    );
    expect(patch.status).toBe(405);
  });

  it("accepts Intent only through POST /intent/accept without manufacturing completeness", async () => {
    const app = await apps.service.create({
      tenantId: API_TEST_TENANT_A,
      name: `Intent Accept ${Math.random().toString(36).slice(2, 8)}`,
      key: `IA${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      actorId: API_TEST_USER_ID,
    });
    const draftCtx = makeContext(DRAFT);
    const acceptCtx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      draftCtx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);

    await expect(
      handleAcceptApplicationBaselineIntent(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
          { method: "POST", body: JSON.stringify({}) },
        ),
        acceptCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await handlePutApplicationBaselineIntent(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`, {
        method: "PUT",
        body: JSON.stringify({ text: "Deliver a governed quality workspace." }),
      }),
      draftCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "environments", authority: "known" }),
          },
        ),
        draftCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });
    const recorded = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Staging",
      category: "staging",
      actorId: API_TEST_USER_ID,
    });
    await handleBindApplicationBaselineEnvironmentContext(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/environments/environments`,
        {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: recorded.id }),
        },
      ),
      draftCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );

    await expect(
      handleAcceptApplicationBaselineIntent(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
          { method: "POST", body: JSON.stringify({}) },
        ),
        draftCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });

    await expect(
      handleAcceptApplicationBaselineIntent(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
          {
            method: "POST",
            body: JSON.stringify({
              actorKind: "human",
              actorId: "spoofed",
              tenantId: API_TEST_TENANT_B,
            }),
          },
        ),
        acceptCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const accepted = await handleAcceptApplicationBaselineIntent(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
        { method: "POST", body: JSON.stringify({}) },
      ),
      acceptCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(accepted.status).toBe(200);
    const acceptedBody = await json(accepted);
    expect(acceptedBody.data?.acceptance?.acceptedFacetIds).toEqual(["intent"]);
    expect(acceptedBody.data?.acceptance?.overallPositionEligible).toBe(true);
    expect(acceptedBody.data).not.toHaveProperty("completenessPercent");

    const loaded = await handleGetApplicationBaselineVersion(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const version = (await json(loaded)).data?.version;
    expect(version?.status).toBe("accepted");
    expect(version?.current).toBe(true);
    expect(version?.facets?.intent?.authority).toBe("accepted");
    expect(version?.facets?.documentation?.authority).toBe("missing");
    expect(version?.facets?.source_context?.authority).toBe("missing");
    expect(version?.facets?.environments?.authority).toBe("known");
    expect(version?.facets?.environments?.environments).toEqual([
      expect.objectContaining({
        category: "staging",
        safetyClass: "STAGING",
      }),
    ]);
    expect(JSON.stringify(version?.facets?.environments)).not.toContain("baseUrl");
    expect(version?.facets?.quality_context?.authority).toBe("missing");
    expect(version).not.toHaveProperty("completenessPercent");

    await expect(
      handlePutApplicationBaselineIntent(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent`,
          {
            method: "PUT",
            body: JSON.stringify({ text: "Must not patch accepted Intent." }),
          },
        ),
        draftCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 409, body: { code: "CONFLICT" } });

    const getAccept = await getApplicationBaselineIntentAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
      ),
    );
    expect(getAccept.status).toBe(405);
    const putAccept = await putApplicationBaselineIntentAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/intent/accept`,
        { method: "PUT", body: JSON.stringify({}) },
      ),
    );
    expect(putAccept.status).toBe(405);
  });

  it("binds Quality Context as known with pins and never accepted", async () => {
    const app = await createApp();
    setQualityContextLookupForTests(
      createInMemoryQualityContextLookup([
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          kind: "requirement_baseline",
          objectId: "rbl_alpha",
          pinIdentity: "sha256:abc",
        },
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          kind: "defect",
          objectId: "def-1",
        },
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: "qapp-other",
          kind: "evidence",
          objectId: "ev_other",
        },
      ]),
    );
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const objectsPath = `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/objects`;

    await expect(
      handleBindApplicationBaselineQualityContextObject(
        makeRequest(objectsPath, {
          method: "POST",
          body: JSON.stringify({ kind: "requirement_baseline", objectId: "rbl_alpha" }),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });

    await expect(
      handleBindApplicationBaselineQualityContextObject(
        makeRequest(objectsPath, {
          method: "POST",
          body: JSON.stringify({ kind: "coverage_metric", objectId: "x" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handleBindApplicationBaselineQualityContextObject(
        makeRequest(objectsPath, {
          method: "POST",
          body: JSON.stringify({ kind: "defect", objectId: "missing" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { code: "NOT_FOUND" } });

    await expect(
      handleBindApplicationBaselineQualityContextObject(
        makeRequest(objectsPath, {
          method: "POST",
          body: JSON.stringify({ kind: "evidence", objectId: "ev_other" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "quality_context", authority: "known" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const bound = await handleBindApplicationBaselineQualityContextObject(
      makeRequest(objectsPath, {
        method: "POST",
        body: JSON.stringify({ kind: "requirement_baseline", objectId: "rbl_alpha" }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(bound.status).toBe(200);
    const boundBody = await json(bound);
    expect(boundBody.data?.version?.status).toBe("draft");
    expect(boundBody.data?.version?.facets?.quality_context?.authority).toBe("known");
    expect(boundBody.data?.version?.facets?.quality_context?.authority).not.toBe(
      "accepted",
    );
    expect(
      JSON.stringify(boundBody.data?.version?.facets?.quality_context),
    ).not.toContain("title");

    const listed = await handleGetApplicationBaselineQualityContext(
      makeRequest(objectsPath),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(listed.status).toBe(200);
    const listedBody = await json(listed);
    expect(listedBody.data?.qualityContext?.authority).toBe("known");
    expect(listedBody.data?.qualityContext?.objects).toEqual([
      expect.objectContaining({
        kind: "requirement_baseline",
        objectId: "rbl_alpha",
        pin: expect.objectContaining({ identity: "sha256:abc" }),
      }),
    ]);
    expect(listedBody.data?.qualityContext?.objects?.[0]?.pin?.pinnedAt).toBeTruthy();
    expect(JSON.stringify(listedBody.data?.qualityContext)).not.toContain("title");

    await handleBindApplicationBaselineQualityContextObject(
      makeRequest(objectsPath, {
        method: "POST",
        body: JSON.stringify({ kind: "defect", objectId: "def-1" }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const unbound = await handleUnbindApplicationBaselineQualityContextObject(
      makeRequest(`${objectsPath}?kind=defect&objectId=def-1`, { method: "DELETE" }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(
      (await json(unbound)).data?.version?.facets?.quality_context?.authority,
    ).toBe("known");

    const cleared = await handleUnbindApplicationBaselineQualityContextObject(
      makeRequest(`${objectsPath}?kind=requirement_baseline&objectId=rbl_alpha`, {
        method: "DELETE",
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const clearedBody = await json(cleared);
    expect(clearedBody.data?.version?.facets?.quality_context?.authority).toBe(
      "missing",
    );
    expect(clearedBody.data?.version?.facets?.quality_context?.objects).toEqual([]);

    const put = await putApplicationBaselineQualityContextObjects(
      makeRequest(objectsPath, { method: "PUT", body: JSON.stringify({}) }),
    );
    expect(put.status).toBe(405);
    const patch = await patchApplicationBaselineQualityContextObjects(
      makeRequest(objectsPath, { method: "PATCH", body: JSON.stringify({}) }),
    );
    expect(patch.status).toBe(405);
    const getUnauth = await getApplicationBaselineQualityContextObjects(
      makeRequest(objectsPath),
    );
    expect(getUnauth.status).toBe(401);
  });

  it("binds a linked Application repository as Source Context without accepting it", async () => {
    const app = await createApp();
    const other = await createApp();
    const linked = await apps.service.attachRepository(
      API_TEST_TENANT_A,
      app.id,
      "scm_alpha",
      API_TEST_USER_ID,
    );
    await apps.service.attachRepository(
      API_TEST_TENANT_A,
      other.id,
      "scm_other",
      API_TEST_USER_ID,
    );
    const honestSha = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    setSourceContextLookupForTests(
      createInMemorySourceContextLookup([
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          scmRepositoryId: "scm_alpha",
          applicationRepositoryId: linked.id,
          pinIdentity: honestSha,
        },
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: other.id,
          scmRepositoryId: "scm_other",
        },
      ]),
    );
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const repositoriesPath = `/api/v1/qep/applications/${app.id}/baselines/${versionId}/source-context/repositories`;

    await expect(
      handleBindApplicationBaselineSourceContextRepository(
        makeRequest(repositoriesPath, {
          method: "POST",
          body: JSON.stringify({ scmRepositoryId: "scm_alpha" }),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });

    await expect(
      handleBindApplicationBaselineSourceContextRepository(
        makeRequest(repositoriesPath, {
          method: "POST",
          body: JSON.stringify({}),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handleBindApplicationBaselineSourceContextRepository(
        makeRequest(repositoriesPath, {
          method: "POST",
          body: JSON.stringify({ scmRepositoryId: "missing" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { code: "NOT_FOUND" } });

    await expect(
      handleBindApplicationBaselineSourceContextRepository(
        makeRequest(repositoriesPath, {
          method: "POST",
          body: JSON.stringify({ scmRepositoryId: "scm_other" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "source_context", authority: "known" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const bound = await handleBindApplicationBaselineSourceContextRepository(
      makeRequest(repositoriesPath, {
        method: "POST",
        body: JSON.stringify({ scmRepositoryId: "scm_alpha" }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(bound.status).toBe(200);
    const boundBody = await json(bound);
    expect(boundBody.data?.version?.status).toBe("draft");
    expect(boundBody.data?.version?.facets?.source_context?.authority).toBe("known");
    expect(boundBody.data?.version?.facets?.source_context?.authority).not.toBe(
      "accepted",
    );
    expect(boundBody.data?.version?.facets?.intent?.authority).toBe("missing");
    expect(boundBody.data?.version?.facets?.source_context?.repositories).toEqual([
      expect.objectContaining({
        scmRepositoryId: "scm_alpha",
        applicationRepositoryId: linked.id,
        pin: expect.objectContaining({ identity: honestSha }),
      }),
    ]);
    expect(
      JSON.stringify(boundBody.data?.version?.facets?.source_context),
    ).not.toContain("main");

    const listed = await handleGetApplicationBaselineSourceContext(
      makeRequest(repositoriesPath),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(listed.status).toBe(200);
    const listedBody = await json(listed);
    expect(listedBody.data?.sourceContext?.authority).toBe("known");
    expect(listedBody.data?.sourceContext?.repositories?.[0]?.pin?.identity).toBe(
      honestSha,
    );

    const cleared = await handleUnbindApplicationBaselineSourceContextRepository(
      makeRequest(`${repositoriesPath}?scmRepositoryId=scm_alpha`, {
        method: "DELETE",
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const clearedBody = await json(cleared);
    expect(clearedBody.data?.version?.facets?.source_context?.authority).toBe(
      "missing",
    );
    expect(clearedBody.data?.version?.facets?.source_context?.repositories).toEqual([]);

    const put = await putApplicationBaselineSourceContextRepositories(
      makeRequest(repositoriesPath, { method: "PUT", body: JSON.stringify({}) }),
    );
    expect(put.status).toBe(405);
    const patch = await patchApplicationBaselineSourceContextRepositories(
      makeRequest(repositoriesPath, { method: "PATCH", body: JSON.stringify({}) }),
    );
    expect(patch.status).toBe(405);
    const getUnauth = await getApplicationBaselineSourceContextRepositories(
      makeRequest(repositoriesPath),
    );
    expect(getUnauth.status).toBe(401);
  });

  it("binds an Application-linked repository through the production lookup without fabricating a pin", async () => {
    const app = await createApp();
    await apps.service.attachRepository(
      API_TEST_TENANT_A,
      app.id,
      "scm_linked",
      API_TEST_USER_ID,
    );
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const repositoriesPath = `/api/v1/qep/applications/${app.id}/baselines/${versionId}/source-context/repositories`;
    const bound = await handleBindApplicationBaselineSourceContextRepository(
      makeRequest(repositoriesPath, {
        method: "POST",
        body: JSON.stringify({ scmRepositoryId: "scm_linked" }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(bound.status).toBe(200);
    const boundBody = await json(bound);
    expect(boundBody.data?.version?.facets?.source_context?.authority).toBe("known");
    expect(boundBody.data?.version?.facets?.source_context?.repositories).toEqual([
      expect.objectContaining({ scmRepositoryId: "scm_linked" }),
    ]);
    expect(
      boundBody.data?.version?.facets?.source_context?.repositories?.[0]?.pin,
    ).toBeUndefined();
    expect(
      JSON.stringify(boundBody.data?.version?.facets?.source_context),
    ).not.toContain("defaultBranch");
  });

  it("binds a recorded Application environment as Environments without accepting it", async () => {
    const app = await createApp();
    const other = await createApp();
    const staging = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Staging",
      category: "staging",
      actorId: API_TEST_USER_ID,
    });
    const custom = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Lab",
      category: "custom",
      actorId: API_TEST_USER_ID,
      baseUrl: "https://lab.example",
    });
    const foreign = await apps.service.createEnvironment(API_TEST_TENANT_A, other.id, {
      name: "Other",
      category: "production",
      actorId: API_TEST_USER_ID,
    });
    setEnvironmentContextLookupForTests(
      createInMemoryEnvironmentContextLookup([
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          applicationEnvironmentId: staging.id,
          category: "staging",
        },
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          applicationEnvironmentId: custom.id,
          category: "custom",
        },
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: other.id,
          applicationEnvironmentId: foreign.id,
          category: "production",
        },
      ]),
    );
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const environmentsPath = `/api/v1/qep/applications/${app.id}/baselines/${versionId}/environments/environments`;

    await expect(
      handleBindApplicationBaselineEnvironmentContext(
        makeRequest(environmentsPath, {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: staging.id }),
        }),
        makeContext(READ),
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });

    await expect(
      handleBindApplicationBaselineEnvironmentContext(
        makeRequest(environmentsPath, {
          method: "POST",
          body: JSON.stringify({}),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handleBindApplicationBaselineEnvironmentContext(
        makeRequest(environmentsPath, {
          method: "POST",
          body: JSON.stringify({
            applicationEnvironmentId: staging.id,
            category: "production",
            safetyClass: "PRODUCTION",
            baseUrl: "https://lab.example",
          }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handleBindApplicationBaselineEnvironmentContext(
        makeRequest(environmentsPath, {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: "missing" }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 404, body: { code: "NOT_FOUND" } });

    await expect(
      handleBindApplicationBaselineEnvironmentContext(
        makeRequest(environmentsPath, {
          method: "POST",
          body: JSON.stringify({ applicationEnvironmentId: foreign.id }),
        }),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await expect(
      handlePatchApplicationBaselineFacets(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`,
          {
            method: "PATCH",
            body: JSON.stringify({ facet: "environments", authority: "known" }),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const bound = await handleBindApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath, {
        method: "POST",
        body: JSON.stringify({ applicationEnvironmentId: staging.id }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(bound.status).toBe(200);
    const boundBody = await json(bound);
    expect(boundBody.data?.version?.status).toBe("draft");
    expect(boundBody.data?.version?.facets?.environments?.authority).toBe("known");
    expect(boundBody.data?.version?.facets?.environments?.authority).not.toBe(
      "accepted",
    );
    expect(boundBody.data?.version?.facets?.environments?.environments).toEqual([
      {
        applicationEnvironmentId: staging.id,
        category: "staging",
        safetyClass: "STAGING",
      },
    ]);
    expect(JSON.stringify(boundBody.data?.version?.facets?.environments)).not.toContain(
      "baseUrl",
    );
    expect(JSON.stringify(boundBody.data?.version?.facets?.environments)).not.toContain(
      "https://lab.example",
    );

    await handleBindApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath, {
        method: "POST",
        body: JSON.stringify({ applicationEnvironmentId: custom.id }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const listed = await handleGetApplicationBaselineEnvironments(
      makeRequest(environmentsPath),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(listed.status).toBe(200);
    const listedBody = await json(listed);
    expect(listedBody.data?.environmentContext?.authority).toBe("known");
    expect(
      listedBody.data?.environmentContext?.environments?.find(
        (row) => row.applicationEnvironmentId === custom.id,
      ),
    ).toEqual({
      applicationEnvironmentId: custom.id,
      category: "custom",
    });
    expect(JSON.stringify(listedBody.data?.environmentContext)).not.toContain(
      "PRODUCTION",
    );

    const clearedCustom = await handleUnbindApplicationBaselineEnvironmentContext(
      makeRequest(`${environmentsPath}?applicationEnvironmentId=${custom.id}`, {
        method: "DELETE",
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(
      (await json(clearedCustom)).data?.version?.facets?.environments?.authority,
    ).toBe("known");
    const cleared = await handleUnbindApplicationBaselineEnvironmentContext(
      makeRequest(`${environmentsPath}?applicationEnvironmentId=${staging.id}`, {
        method: "DELETE",
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const clearedBody = await json(cleared);
    expect(clearedBody.data?.version?.facets?.environments?.authority).toBe("missing");
    expect(clearedBody.data?.version?.facets?.environments?.environments).toEqual([]);

    const put = await putApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath, { method: "PUT", body: JSON.stringify({}) }),
    );
    expect(put.status).toBe(405);
    const patch = await patchApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath, { method: "PATCH", body: JSON.stringify({}) }),
    );
    expect(patch.status).toBe(405);
    const getUnauth = await getApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath),
    );
    expect(getUnauth.status).toBe(401);
  });

  it("binds a recorded environment through the production lookup without copying operational fields", async () => {
    const app = await createApp();
    const recorded = await apps.service.createEnvironment(API_TEST_TENANT_A, app.id, {
      name: "Production",
      category: "production",
      actorId: API_TEST_USER_ID,
      baseUrl: "https://prod.example",
    });
    const ctx = makeContext(DRAFT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    const environmentsPath = `/api/v1/qep/applications/${app.id}/baselines/${versionId}/environments/environments`;
    const bound = await handleBindApplicationBaselineEnvironmentContext(
      makeRequest(environmentsPath, {
        method: "POST",
        body: JSON.stringify({ applicationEnvironmentId: recorded.id }),
      }),
      ctx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(bound.status).toBe(200);
    const boundBody = await json(bound);
    expect(boundBody.data?.version?.facets?.environments?.authority).toBe("known");
    expect(boundBody.data?.version?.facets?.environments?.environments).toEqual([
      {
        applicationEnvironmentId: recorded.id,
        category: "production",
        safetyClass: "PRODUCTION",
      },
    ]);
    expect(JSON.stringify(boundBody.data?.version?.facets?.environments)).not.toContain(
      "baseUrl",
    );
    expect(JSON.stringify(boundBody.data?.version?.facets?.environments)).not.toContain(
      "https://prod.example",
    );
    expect(JSON.stringify(boundBody.data?.version)).not.toContain("Not Ready");
  });

  it("fails closed the retired all-five POST /accept path", async () => {
    const app = await createApp();
    const ctx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      ctx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await expect(
      handleAcceptApplicationBaseline(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/accept`,
          {
            method: "POST",
            body: JSON.stringify({}),
          },
        ),
        ctx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({
      status: 409,
      body: { code: "CONFLICT", message: "All-facet baseline acceptance is retired" },
    });
    const loaded = await handleGetApplicationBaselineVersion(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect((await json(loaded)).data?.version?.status).toBe("draft");
  });

  it("accepts Documentation through POST /documentation/accept without freezing the version", async () => {
    const app = await createApp();
    const draftCtx = makeContext(DRAFT);
    const acceptCtx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      draftCtx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await expect(
      handleAcceptApplicationBaselineDocumentation(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation/accept`,
          { method: "POST", body: JSON.stringify({}) },
        ),
        acceptCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    const itemRes = await handleCreateApplicationDocumentationItem(
      makeRequest(`/api/v1/qep/applications/${app.id}/documentation-items`, {
        method: "POST",
        body: JSON.stringify({ kind: "architecture", locator }),
      }),
      draftCtx,
      routeContext({ applicationId: app.id }),
    );
    const itemId = String((await json(itemRes)).data?.item?.id);
    await handleAddApplicationBaselineSetMember(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation-set/members`,
        { method: "POST", body: JSON.stringify({ itemId }) },
      ),
      draftCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    await handlePatchApplicationBaselineFacets(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}/facets`, {
        method: "PATCH",
        body: JSON.stringify({ facet: "documentation", condition: "partial" }),
      }),
      draftCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );

    await expect(
      handleAcceptApplicationBaselineDocumentation(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation/accept`,
          { method: "POST", body: JSON.stringify({}) },
        ),
        draftCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 403, body: { code: "FORBIDDEN" } });

    const accepted = await handleAcceptApplicationBaselineDocumentation(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation/accept`,
        { method: "POST", body: JSON.stringify({}) },
      ),
      acceptCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(accepted.status).toBe(200);
    const body = await json(accepted);
    expect(body.data?.acceptance?.acceptedFacetIds).toEqual(["documentation"]);
    expect(body.data?.acceptance?.overallPositionEligible).toBe(false);
    const loaded = await handleGetApplicationBaselineVersion(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const version = (await json(loaded)).data?.version;
    expect(version?.status).toBe("draft");
    expect(version?.facets?.documentation?.authority).toBe("accepted");
    expect(version?.facets?.documentation?.condition).toBe("partial");
    expect(version?.facets?.intent?.authority).toBe("missing");
    const getAccept = await getApplicationBaselineDocumentationAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation/accept`,
      ),
    );
    expect(getAccept.status).toBe(405);
    const putAccept = await putApplicationBaselineDocumentationAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/documentation/accept`,
        { method: "PUT", body: JSON.stringify({}) },
      ),
    );
    expect(putAccept.status).toBe(405);
  });

  it("accepts Quality Context through POST /quality-context/accept without copying QE state", async () => {
    const app = await createApp();
    setQualityContextLookupForTests(
      createInMemoryQualityContextLookup([
        {
          tenantId: API_TEST_TENANT_A,
          applicationId: app.id,
          kind: "defect",
          objectId: "def-accept",
          pinIdentity: "rev-keep",
        },
      ]),
    );
    const draftCtx = makeContext(DRAFT);
    const acceptCtx = makeContext(ACCEPT);
    const created = await handleCreateApplicationBaselineDraft(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines`, {
        method: "POST",
        body: JSON.stringify({}),
      }),
      draftCtx,
      routeContext({ applicationId: app.id }),
    );
    const versionId = String((await json(created)).data?.version?.id);
    await expect(
      handleAcceptApplicationBaselineQualityContext(
        makeRequest(
          `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/accept`,
          { method: "POST", body: JSON.stringify({}) },
        ),
        acceptCtx,
        routeContext({ applicationId: app.id, baselineVersionId: versionId }),
      ),
    ).rejects.toMatchObject({ status: 400, body: { code: "VALIDATION_FAILED" } });

    await handleBindApplicationBaselineQualityContextObject(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/objects`,
        {
          method: "POST",
          body: JSON.stringify({ kind: "defect", objectId: "def-accept" }),
        },
      ),
      draftCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const accepted = await handleAcceptApplicationBaselineQualityContext(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/accept`,
        { method: "POST", body: JSON.stringify({}) },
      ),
      acceptCtx,
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect(accepted.status).toBe(200);
    const body = await json(accepted);
    expect(body.data?.acceptance?.acceptedFacetIds).toEqual(["quality_context"]);
    expect(body.data?.acceptance?.overallPositionEligible).toBe(false);
    const loaded = await handleGetApplicationBaselineQualityContext(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/objects`,
      ),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    const qualityContext = (await json(loaded)).data?.qualityContext;
    expect(qualityContext?.authority).toBe("accepted");
    expect(qualityContext?.objects?.[0]?.pin?.identity).toBe("rev-keep");
    const versionRes = await handleGetApplicationBaselineVersion(
      makeRequest(`/api/v1/qep/applications/${app.id}/baselines/${versionId}`),
      makeContext(READ),
      routeContext({ applicationId: app.id, baselineVersionId: versionId }),
    );
    expect((await json(versionRes)).data?.version?.status).toBe("draft");
    const getAccept = await getApplicationBaselineQualityContextAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/accept`,
      ),
    );
    expect(getAccept.status).toBe(405);
    const putAccept = await putApplicationBaselineQualityContextAccept(
      makeRequest(
        `/api/v1/qep/applications/${app.id}/baselines/${versionId}/quality-context/accept`,
        { method: "PUT", body: JSON.stringify({}) },
      ),
    );
    expect(putAccept.status).toBe(405);
  });

  it("ships Application-child routes behind withPlatformApiAuth", () => {
    const routes = [
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/current/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/accept/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/documentation-observations/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/documentation-observations/[observationId]/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/documentation-extractions/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/documentation-extractions/[extractionId]/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/documentation-assessments/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/intent/accept/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/documentation/accept/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/quality-context/objects/route.ts",
      "apps/web/app/api/v1/qep/applications/[applicationId]/baselines/[baselineVersionId]/quality-context/accept/route.ts",
    ];
    for (const relative of routes) {
      const source = readFileSync(path.join(repoRoot, relative), "utf8");
      expect(source).toContain("withPlatformApiAuth");
      expect(source).not.toContain("actorKind");
    }
  });
});
