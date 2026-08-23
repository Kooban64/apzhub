import { beforeEach, describe, expect, it } from "vitest";

import {
  addScopeTarget,
  approveRulesOfEngagement,
  createEngagement,
  dispatchSecurityTool,
} from "@/lib/apzpen/service";
import { resetApzpenStoreForTests } from "@/lib/apzpen/store";
import { createQualityExecutionPenPort } from "@/lib/qep/quality-execution-pen-port";

const live = process.env.QUALITY_EXECUTION_LIVE === "1";

describe.skipIf(!live)("QXT-026 APZPEN live + fail-closed", () => {
  beforeEach(() => {
    resetApzpenStoreForTests();
  });

  it("fails closed without approved RoE and does not become Passed", async () => {
    const eng = createEngagement({
      tenantId: "t-qxt",
      customerName: "APZ",
      applicationName: "QA",
      title: "Toolchain RoE deny",
      environment: "qa",
      createdBy: "lead@apz.test",
    });
    addScopeTarget("t-qxt", eng.engagementId, {
      kind: "web_application",
      label: "Example",
      identifier: "https://example.com",
      environment: "qa",
    });
    const port = createQualityExecutionPenPort();
    const denied = await port.dispatch({
      tenantId: "t-qxt",
      applicationId: "app-1",
      engagementId: eng.engagementId,
      actorId: "user-1",
      permissions: ["qep.execution.create", "apzpen.test"],
      pentestEntitled: true,
      capability: "dast",
      target: "https://example.com",
      timeoutMs: 10_000,
    });
    expect(denied.ok).toBe(false);
    expect(denied.failureClass).toBe("roe_rejected");
  });

  it("fails closed without apzpen.test even when RoE is approved", async () => {
    const eng = createEngagement({
      tenantId: "t-qxt",
      customerName: "APZ",
      applicationName: "QA",
      title: "Toolchain authz deny",
      environment: "qa",
      createdBy: "lead@apz.test",
    });
    addScopeTarget("t-qxt", eng.engagementId, {
      kind: "web_application",
      label: "Example",
      identifier: "https://example.com",
      environment: "qa",
    });
    approveRulesOfEngagement("t-qxt", eng.engagementId, "lead@apz.test");
    const port = createQualityExecutionPenPort();
    const denied = await port.dispatch({
      tenantId: "t-qxt",
      applicationId: "app-1",
      engagementId: eng.engagementId,
      actorId: "user-1",
      permissions: ["qep.execution.create"],
      pentestEntitled: true,
      capability: "dast",
      target: "https://example.com",
      timeoutMs: 10_000,
    });
    expect(denied.ok).toBe(false);
    expect(denied.failureClass).toBe("authorization_rejected");
  });

  it("fails closed for an out-of-scope target", async () => {
    const eng = createEngagement({
      tenantId: "t-qxt",
      customerName: "APZ",
      applicationName: "QA",
      title: "Toolchain scope deny",
      environment: "qa",
      createdBy: "lead@apz.test",
    });
    addScopeTarget("t-qxt", eng.engagementId, {
      kind: "web_application",
      label: "Example",
      identifier: "https://example.com",
      environment: "qa",
    });
    approveRulesOfEngagement("t-qxt", eng.engagementId, "lead@apz.test");
    const port = createQualityExecutionPenPort();
    const denied = await port.dispatch({
      tenantId: "t-qxt",
      applicationId: "app-1",
      engagementId: eng.engagementId,
      actorId: "user-1",
      permissions: ["apzpen.test"],
      pentestEntitled: true,
      capability: "dast",
      target: "https://out-of-scope.example",
      timeoutMs: 10_000,
    });
    expect(denied.ok).toBe(false);
    expect(denied.failureClass).toBe("scope_rejected");
  });

  it("dispatches an actual APZPEN engine when RoE and scope are valid", async () => {
    const eng = createEngagement({
      tenantId: "t-qxt",
      customerName: "APZ",
      applicationName: "QA",
      title: "Toolchain live DAST",
      environment: "qa",
      createdBy: "lead@apz.test",
    });
    addScopeTarget("t-qxt", eng.engagementId, {
      kind: "web_application",
      label: "Example",
      identifier: "https://example.com",
      environment: "qa",
    });
    approveRulesOfEngagement("t-qxt", eng.engagementId, "lead@apz.test");
    const result = await dispatchSecurityTool({
      tenantId: "t-qxt",
      engagementId: eng.engagementId,
      createdBy: "tester@apz.test",
      tool: "zap",
      target: "https://example.com",
      timeoutMs: 180_000,
    });
    expect(["succeeded", "failed", "skipped"]).toContain(result.job.status);
    expect(result.job.dryRun).toBe(false);
    expect(result.job.commandPreview.length).toBeGreaterThan(0);
  }, 200_000);
});
