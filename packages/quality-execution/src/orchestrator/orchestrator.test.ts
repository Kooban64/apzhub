import { describe, expect, it } from "vitest";

import { createMemoryDispatchStore, hashCallbackToken } from "../dispatch/store";
import { qualityResultFromOutcome } from "../domain/failure";
import { assertNoRawSecretsInRecord } from "../domain/secrets";
import { assertCallbackIsolation } from "../ingest/callback-guard";
import { createQualityExecutionOrchestrator } from "./orchestrator";
import type { ExecutionAdapter } from "../domain/types";

function stubAdapter(
  adapterId: string,
  result: Partial<Awaited<ReturnType<ExecutionAdapter["execute"]>>> = {},
): ExecutionAdapter {
  return {
    adapterId,
    adapterVersion: "test",
    async health() {
      return { ok: true, detail: "ok" };
    },
    async execute() {
      return {
        dispatchStatus: "completed",
        qualitySignal: "fail",
        summary: `${adapterId} completed`,
        diagnostics: {},
        evidence: [
          {
            title: `${adapterId} evidence`,
            mediaType: "application/json",
            body: JSON.stringify({ adapterId, ok: false }),
          },
        ],
        engine: adapterId,
        engineVersion: "1.0.0-test",
        ...result,
      };
    },
  };
}

function group(
  id: string,
  capability:
    | "browser_automation"
    | "api_verification"
    | "accessibility"
    | "unit_component"
    | "performance"
    | "dast",
  targetType: "managed_runner" | "apzpen" | "ci_pipeline",
  targetId: string,
) {
  return {
    id,
    tenantId: "tenant_a",
    applicationId: "app_1",
    planId: "plan_1",
    name: id,
    verificationCapability: capability,
    infrastructureTargetType: targetType,
    infrastructureTargetId: targetId,
    environmentId: "env_1",
    sequence: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    createdBy: "user_1",
    updatedAt: "2026-01-01T00:00:00.000Z",
    updatedBy: "user_1",
  };
}

describe("QXT-001/003 orchestrator", () => {
  it("fans out every automated strategy group and does not take only the first", async () => {
    const seen: string[] = [];
    const adapters = {
      playwright: stubAdapter("playwright", { qualitySignal: "pass" }),
      newman: stubAdapter("newman", { qualitySignal: "pass" }),
      axe: stubAdapter("axe", { qualitySignal: "fail", failureClass: "test_failure" }),
      "qep-unit": stubAdapter("qep-unit", { qualitySignal: "pass" }),
      k6: stubAdapter("k6", { qualitySignal: "pass" }),
    };
    const wrapped: typeof adapters = Object.fromEntries(
      Object.entries(adapters).map(([key, adapter]) => [
        key,
        {
          ...adapter,
          async execute(request: Parameters<ExecutionAdapter["execute"]>[0]) {
            seen.push(adapter.adapterId);
            return adapter.execute(request);
          },
        },
      ]),
    ) as typeof adapters;
    const orch = createQualityExecutionOrchestrator({
      store: createMemoryDispatchStore(),
      adapters: wrapped,
    });
    const result = await orch.startPlan({
      tenantId: "tenant_a",
      applicationId: "app_1",
      planId: "plan_1",
      actorId: "user_1",
      permissions: ["qep.execution.create"],
      pentestEntitled: false,
      testExecutionId: "tex_1",
      correlationId: "corr_1",
      idempotencyKey: "start_1",
      strategyGroups: [
        group("g1", "browser_automation", "managed_runner", "t_pw"),
        group("g2", "api_verification", "managed_runner", "t_api"),
        group("g3", "accessibility", "managed_runner", "t_a11y"),
        group("g4", "unit_component", "managed_runner", "t_unit"),
        group("g5", "performance", "managed_runner", "t_k6"),
      ],
      environments: [
        {
          id: "env_1",
          applicationId: "app_1",
          name: "QA",
          baseUrl: "https://qa.example",
          status: "active",
        },
      ],
      targets: [
        {
          id: "t_pw",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "pw",
          config: {},
        },
        {
          id: "t_api",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "api",
          config: {},
        },
        {
          id: "t_a11y",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "a11y",
          config: {},
        },
        {
          id: "t_unit",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "unit",
          config: {},
        },
        {
          id: "t_k6",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "k6",
          config: {},
        },
      ],
    });
    expect(result.dispatches).toHaveLength(5);
    expect(seen.sort()).toEqual(
      ["axe", "k6", "newman", "playwright", "qep-unit"].sort(),
    );
    expect(result.overallQualityResult).toBe("fail");
    expect(result.dispatches.some((row) => row.qualityResult === "pass")).toBe(true);
  });

  it("does not map dispatch completed to pass when quality signal is unknown", () => {
    expect(
      qualityResultFromOutcome({
        dispatchStatus: "completed",
        qualitySignal: "unknown",
      }),
    ).toBe("blocked");
  });

  it("is idempotent on the same start key", async () => {
    const orch = createQualityExecutionOrchestrator({
      store: createMemoryDispatchStore(),
      adapters: { playwright: stubAdapter("playwright", { qualitySignal: "pass" }) },
    });
    const input = {
      tenantId: "tenant_a",
      applicationId: "app_1",
      planId: "plan_1",
      actorId: "user_1",
      permissions: ["qep.execution.create"],
      pentestEntitled: false,
      testExecutionId: "tex_1",
      correlationId: "corr_1",
      idempotencyKey: "start_dup",
      strategyGroups: [group("g1", "browser_automation", "managed_runner", "t_pw")],
      environments: [
        {
          id: "env_1",
          applicationId: "app_1",
          name: "QA",
          baseUrl: "https://qa.example",
          status: "active",
        },
      ],
      targets: [
        {
          id: "t_pw",
          applicationId: "app_1",
          targetType: "managed_runner",
          name: "pw",
          config: {},
        },
      ],
    };
    const first = await orch.startPlan(input);
    const second = await orch.startPlan(input);
    expect(second.dispatches[0]?.id).toBe(first.dispatches[0]?.id);
  });

  it("rejects APZPEN when RoE port fail-closes and does not mark Passed", async () => {
    const orch = createQualityExecutionOrchestrator({
      store: createMemoryDispatchStore(),
      adapters: {
        "apzpen-execution": {
          adapterId: "apzpen-execution",
          adapterVersion: "test",
          async health() {
            return { ok: true, detail: "ok" };
          },
          async execute() {
            return {
              dispatchStatus: "rejected",
              failureClass: "roe_rejected",
              qualitySignal: "unknown",
              summary: "Rules of Engagement must be approved",
              diagnostics: {},
              evidence: [
                {
                  title: "fail-closed",
                  mediaType: "application/json",
                  body: JSON.stringify({ executed: false }),
                },
              ],
            };
          },
        },
      },
    });
    const result = await orch.startPlan({
      tenantId: "tenant_a",
      applicationId: "app_1",
      planId: "plan_1",
      actorId: "user_1",
      permissions: ["qep.execution.create", "apzpen.test"],
      pentestEntitled: true,
      testExecutionId: "tex_1",
      correlationId: "corr_pen",
      idempotencyKey: "pen_1",
      strategyGroups: [group("g_dast", "dast", "apzpen", "t_pen")],
      environments: [
        {
          id: "env_1",
          applicationId: "app_1",
          name: "QA",
          baseUrl: "https://qa.example",
          status: "active",
        },
      ],
      targets: [
        {
          id: "t_pen",
          applicationId: "app_1",
          targetType: "apzpen",
          name: "PEN",
          config: { engagementId: "eng_1" },
        },
      ],
    });
    expect(result.dispatches[0]?.qualityResult).toBe("blocked");
    expect(result.dispatches[0]?.failureClass).toBe("roe_rejected");
    expect(result.overallQualityResult).not.toBe("pass");
  });
});

describe("QXT-015/017 isolation and secrets", () => {
  it("rejects cross-tenant and cross-application callbacks", () => {
    const dispatch = {
      id: "d1",
      tenantId: "tenant_a",
      applicationId: "app_1",
      planId: "plan_1",
      strategyGroupId: "g1",
      testExecutionId: "tex_1",
      correlationId: "corr_1",
      idempotencyKey: "k",
      callbackTokenHash: hashCallbackToken("token"),
      verificationCapability: "browser_automation" as const,
      infrastructureTargetType: "managed_runner" as const,
      providerId: "playwright" as const,
      adapterId: "playwright",
      adapterVersion: "1",
      dispatchStatus: "running" as const,
      qualityResult: "not_run" as const,
      strategySnapshot: {},
      inputProvenance: {},
      evidenceIds: [],
      createdAt: "",
      updatedAt: "",
      createdBy: "u",
      updatedBy: "u",
    };
    expect(
      assertCallbackIsolation({
        dispatch,
        callback: {
          tenantId: "tenant_b",
          applicationId: "app_1",
          planId: "plan_1",
          dispatchId: "d1",
          testExecutionId: "tex_1",
          correlationId: "corr_1",
          callbackToken: "token",
        },
      }),
    ).toBe("cross_tenant");
    expect(
      assertCallbackIsolation({
        dispatch,
        callback: {
          tenantId: "tenant_a",
          applicationId: "app_2",
          planId: "plan_1",
          dispatchId: "d1",
          testExecutionId: "tex_1",
          correlationId: "corr_1",
          callbackToken: "token",
        },
      }),
    ).toBe("cross_application");
  });

  it("rejects raw secrets on dispatch provenance", () => {
    expect(() => assertNoRawSecretsInRecord({ token: "abc" }, "dispatch")).toThrow(
      /raw_secret_forbidden/,
    );
  });
});
