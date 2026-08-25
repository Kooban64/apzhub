import { describe, expect, it } from "vitest";

import {
  ISSUES_EMPTY,
  ISSUES_QUESTION,
  ISSUES_ROLE,
  attentionCounts,
  defectsBelongingToApplication,
  formatAttentionLine,
  formatDefectStateLine,
  formatRiskStateLine,
  isOpenDefectStatus,
  mustNotShowIssuesScore,
} from "./qep-issues-model";

describe("qep-issues-model", () => {
  it("keeps the Quality Engineering question and three distinct roles", () => {
    expect(ISSUES_QUESTION).toMatch(/problems and quality risks/);
    expect(ISSUES_QUESTION).toMatch(/requires attention/);
    expect(ISSUES_ROLE.defects).toMatch(/observed problems/);
    expect(ISSUES_ROLE.risk).toMatch(/not inferred/);
    expect(ISSUES_ROLE.attention).toMatch(/critical defects/);
    expect(Object.values(ISSUES_ROLE).join(" ")).not.toMatch(/application health/i);
    expect(Object.values(ISSUES_ROLE).join(" ")).not.toMatch(/issue health/i);
  });

  it("does not treat missing defects as no quality problems", () => {
    expect(formatDefectStateLine([])).toBe(ISSUES_EMPTY.noDefects);
    expect(ISSUES_EMPTY.noDefects).toMatch(/does not establish/);
    expect(ISSUES_EMPTY.noDefects).toMatch(/no quality problems/);
    expect(
      formatDefectStateLine([{ status: "new" }, { status: "ready_for_retest" }]),
    ).toBe("2 defects recorded · 1 new · 1 ready for retest");
    expect(mustNotShowIssuesScore(formatDefectStateLine([{ status: "new" }]))).toBe(
      true,
    );
  });

  it("does not infer quality risks from empty or present defects", () => {
    expect(formatRiskStateLine([])).toBe(ISSUES_EMPTY.noRisks);
    expect(ISSUES_EMPTY.noRisks).toMatch(/not inferred from defects/);
    expect(formatRiskStateLine([{ status: "open" }, { status: "accepted" }])).toBe(
      "2 quality risks recorded · 1 accepted · 1 open",
    );
  });

  it("scopes defects by Application association and ignores unassociated rows", () => {
    const scoped = defectsBelongingToApplication(
      [
        { defectId: "D1", projectId: "PAY" },
        { defectId: "D2", projectId: "OTHER" },
        { defectId: "D3" },
      ],
      (id) => id === "PAY",
    );
    expect(scoped.map((row) => row.defectId)).toEqual(["D1"]);
  });

  it("treats closed, archived and verified as not open", () => {
    expect(isOpenDefectStatus("new")).toBe(true);
    expect(isOpenDefectStatus("ready_for_retest")).toBe(true);
    expect(isOpenDefectStatus("closed")).toBe(false);
    expect(isOpenDefectStatus("archived")).toBe(false);
    expect(isOpenDefectStatus("verified")).toBe(false);
  });

  it("states attention as real signals, not a health judgement", () => {
    expect(
      formatAttentionLine(attentionCounts({ critical: [], retest: [], assigned: [] })),
    ).toBe(ISSUES_EMPTY.noAttention);
    expect(
      formatAttentionLine(
        attentionCounts({
          critical: [1, 2],
          retest: [1],
          assigned: [1],
        }),
      ),
    ).toBe("2 critical open defects · 1 defect ready for retest · 1 assigned defect");
    expect(
      mustNotShowIssuesScore(
        formatAttentionLine(
          attentionCounts({ critical: [1], retest: [], assigned: [] }),
        ),
      ),
    ).toBe(true);
  });

  it("rejects score theatre vocabulary", () => {
    expect(mustNotShowIssuesScore("2 defects recorded · 1 new")).toBe(true);
    expect(mustNotShowIssuesScore("issue health")).toBe(false);
    expect(mustNotShowIssuesScore("risk score 80%")).toBe(false);
    expect(mustNotShowIssuesScore("defect density")).toBe(false);
    expect(mustNotShowIssuesScore("Application health")).toBe(false);
    expect(mustNotShowIssuesScore("weighted severity")).toBe(false);
    expect(mustNotShowIssuesScore("completeness")).toBe(false);
  });
});
