import { describe, expect, it } from "vitest";

import {
  TEST_BAND,
  TEST_EMPTY,
  TEST_QUESTION,
  TEST_ROLE,
  executionsBelongingToApplication,
  formatCaseStateLine,
  formatExecutionStateLine,
  formatExploreLine,
  formatPlanStateLine,
  formatSuiteStateLine,
  inFlightExecutions,
  mustNotShowTestScore,
} from "./qep-test-model";

describe("qep-test-model", () => {
  it("keeps the Quality Engineering question and distinct roles", () => {
    expect(TEST_QUESTION).toMatch(/verifying this Application/);
    expect(TEST_QUESTION).toMatch(/in progress or recorded/);
    expect(TEST_ROLE.cases).toMatch(/reusable verification/);
    expect(TEST_ROLE.suites).toMatch(/group cases/);
    expect(TEST_ROLE.plans).toMatch(/will be executed/);
    expect(TEST_ROLE.executions).toMatch(/actually ran/);
    expect(TEST_ROLE.explore).toMatch(/specialist/);
    expect(TEST_BAND.definition).toBe("Verification definition");
    expect(TEST_BAND.activity).toBe("Verification activity");
    expect(Object.values(TEST_ROLE).join(" ")).not.toMatch(/testing status/i);
  });

  it("reports real case, suite and plan state without scores", () => {
    expect(formatCaseStateLine([])).toBe(TEST_EMPTY.noCases);
    expect(
      formatCaseStateLine([
        { status: "ready" },
        { status: "draft" },
        { status: "ready" },
      ]),
    ).toBe("3 cases defined · 1 draft · 2 ready");
    expect(formatSuiteStateLine([])).toBe(TEST_EMPTY.noSuites);
    expect(
      formatSuiteStateLine([
        { status: "active", memberCount: 2 },
        { status: "active", memberCount: 1 },
      ]),
    ).toMatch(/2 suites recorded · 3 grouped cases/);
    expect(formatPlanStateLine([])).toBe(TEST_EMPTY.noPlans);
    expect(formatPlanStateLine([{ status: "draft" }])).toBe("1 plan defined · 1 draft");
    expect(mustNotShowTestScore(formatCaseStateLine([{ status: "ready" }]))).toBe(true);
  });

  it("does not treat missing executions as failed quality", () => {
    expect(formatExecutionStateLine({ state: "ok", items: [] })).toBe(
      TEST_EMPTY.noExecutions,
    );
    expect(formatExecutionStateLine({ state: "unavailable", items: [] })).toBe(
      TEST_EMPTY.executionsUnavailable,
    );
    expect(
      formatExecutionStateLine({
        state: "ok",
        items: [{ status: "in_progress" }, { status: "completed" }],
      }),
    ).toBe("2 executions recorded · 1 completed · 1 in progress");
    expect(
      mustNotShowTestScore(
        formatExecutionStateLine({
          state: "ok",
          items: [{ status: "completed" }],
        }),
      ),
    ).toBe(true);
  });

  it("does not manufacture Explore failure from unused sessions", () => {
    expect(formatExploreLine({ state: "ok", sessionCount: 0 })).toBe(
      TEST_EMPTY.noExplore,
    );
    expect(formatExploreLine({ state: "ok", sessionCount: 2 })).toBe(
      "2 exploratory sessions recorded.",
    );
  });

  it("scopes assigned executions to the Application and names in-flight work", () => {
    const scoped = executionsBelongingToApplication(
      [
        { id: "e1", projectId: "PAY", status: "in_progress" },
        { id: "e2", projectId: "OTHER", status: "assigned" },
        { id: "e3", projectId: "PAY", status: "completed" },
      ],
      (id) => id === "PAY",
    );
    expect(scoped.map((row) => row.id)).toEqual(["e1", "e3"]);
    expect(inFlightExecutions(scoped).map((row) => row.id)).toEqual(["e1"]);
  });

  it("rejects score theatre vocabulary", () => {
    expect(mustNotShowTestScore("2 cases defined · 1 ready")).toBe(true);
    expect(mustNotShowTestScore("pass rate 80%")).toBe(false);
    expect(mustNotShowTestScore("verification completeness")).toBe(false);
    expect(mustNotShowTestScore("Testing status")).toBe(false);
    expect(mustNotShowTestScore("average progress")).toBe(false);
  });
});
