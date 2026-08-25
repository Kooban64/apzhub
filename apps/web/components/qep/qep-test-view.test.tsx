import type { TestExecutionDto } from "@apzhub/qep-test-execution";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/qep/qep-test-management-api", () => ({
  listTestCases: vi.fn(),
  listTestSuites: vi.fn(),
  listTestPlans: vi.fn(),
}));

vi.mock("@/lib/qep/qep-phase4-executions-api", () => ({
  listPresentedExecutions: vi.fn(),
}));

vi.mock("@/lib/qep/qep-test-execution-api", () => ({
  listAssignedExecutions: vi.fn(),
}));

vi.mock("@/lib/qep/qep-experience-api", () => ({
  listExploratorySessions: vi.fn(),
}));

import { listExploratorySessions } from "@/lib/qep/qep-experience-api";
import { listPresentedExecutions } from "@/lib/qep/qep-phase4-executions-api";
import { listAssignedExecutions } from "@/lib/qep/qep-test-execution-api";
import {
  listTestCases,
  listTestPlans,
  listTestSuites,
} from "@/lib/qep/qep-test-management-api";
import {
  QepApplicationProvider,
  useQepApplicationContext,
} from "@/lib/qep/qep-application-context";
import {
  TEST_BAND,
  TEST_EMPTY,
  TEST_QUESTION,
  TEST_ROLE,
} from "@/lib/qep/qep-test-model";
import { QepTestView } from "./qep-test-view";

const payments = [{ id: "qapp-1", name: "Payments", projectRefs: ["qapp-1", "PAY"] }];

function SeedApplications({
  apps,
}: {
  readonly apps: readonly {
    readonly id: string;
    readonly name: string;
    readonly projectRefs?: readonly string[];
  }[];
}) {
  const { setApplications } = useQepApplicationContext();
  useEffect(() => {
    setApplications(apps);
  }, [apps, setApplications]);
  return null;
}

function wrap(
  children: ReactNode,
  apps?: readonly {
    readonly id: string;
    readonly name: string;
    readonly projectRefs?: readonly string[];
  }[],
) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <QepApplicationProvider>
        {apps ? <SeedApplications apps={apps} /> : null}
        {children}
      </QepApplicationProvider>
    </QueryClientProvider>
  );
}

function assigned(overrides: Partial<TestExecutionDto> = {}): TestExecutionDto {
  return {
    id: "exec_1",
    executionNumber: "TE-001",
    tenantId: "tenant_a",
    projectId: "PAY",
    workspaceId: "ws_1",
    status: "in_progress",
    mode: "manual",
    outcome: null,
    revision: 1,
    assignment: { ownerId: "user_1", executorId: "user_1" },
    manifest: null,
    steps: [],
    observations: [],
    evidenceReferences: [],
    review: null,
    createdAt: "2026-08-18T10:00:00.000Z",
    createdBy: "user_2",
    updatedAt: "2026-08-18T11:00:00.000Z",
    updatedBy: "user_1",
    availableActions: [],
    ...overrides,
  };
}

describe("QepTestView", () => {
  beforeEach(() => {
    vi.mocked(listTestCases).mockResolvedValue([]);
    vi.mocked(listTestSuites).mockResolvedValue([]);
    vi.mocked(listTestPlans).mockResolvedValue([]);
    vi.mocked(listPresentedExecutions).mockResolvedValue([]);
    vi.mocked(listAssignedExecutions).mockResolvedValue({ items: [] });
    vi.mocked(listExploratorySessions).mockResolvedValue([]);
  });

  it("does not launch a Cases catalogue and asks the QE question", async () => {
    render(wrap(<QepTestView />));
    expect(await screen.findByTestId("qep-test")).toBeTruthy();
    expect(screen.getByTestId("qep-test-question").textContent).toBe(TEST_QUESTION);
    expect(
      screen.queryByText(
        "Cases, suites, plans, executions, and specialist verification.",
      ),
    ).toBeNull();
    expect(screen.queryByText(/pass rate/i)).toBeNull();
    expect(screen.queryByText(/completeness/i)).toBeNull();
    expect(screen.queryByText(/health score/i)).toBeNull();
    expect(screen.queryByText(/Testing status/i)).toBeNull();
    expect(screen.queryByText(/QXT/i)).toBeNull();
  });

  it("does not invent verification when no Application is selected", async () => {
    render(wrap(<QepTestView />));
    expect(await screen.findByTestId("qep-test-choose-application")).toBeTruthy();
    expect(screen.queryByTestId("qep-test-cases")).toBeNull();
    expect(screen.queryByTestId("qep-test-executions")).toBeNull();
    expect(screen.getByTestId("qep-test-application").textContent).toMatch(
      /Choose an Application/i,
    );
  });

  it("keeps definition distinct from activity and uses real SoR records", async () => {
    vi.mocked(listTestCases).mockResolvedValue([
      {
        id: "case-1",
        number: "TC-1",
        title: "Settle same day",
        status: "ready",
        lastResult: "pass",
        progressPercent: 80,
      },
    ] as never);
    vi.mocked(listTestSuites).mockResolvedValue([
      { id: "suite-1", name: "Payments suite", status: "active", memberCount: 1 },
    ] as never);
    vi.mocked(listTestPlans).mockResolvedValue([
      {
        id: "plan-1",
        number: "TP-1",
        title: "Release plan",
        status: "draft",
        progress: {
          planned: 10,
          executed: 8,
          passed: 7,
          failed: 1,
          remaining: 2,
          percent: 80,
        },
      },
    ] as never);
    vi.mocked(listPresentedExecutions).mockResolvedValue([
      {
        id: "tex_1",
        name: "TE-1",
        status: "completed",
        result: "fail",
        progressPercent: 100,
      },
    ] as never);
    vi.mocked(listAssignedExecutions).mockResolvedValue({
      items: [
        assigned(),
        assigned({ id: "exec_other", projectId: "OTHER", executionNumber: "TE-999" }),
      ],
    });
    vi.mocked(listExploratorySessions).mockResolvedValue([
      { id: "exp-1", progress: { completed: 1, total: 2, percent: 50 } },
    ] as never);

    render(wrap(<QepTestView />, payments));

    expect(await screen.findByTestId("qep-test-definition")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-test-application").textContent).toContain(
        "Payments",
      );
    });
    expect(screen.getByTestId("qep-test-definition").textContent).toContain(
      TEST_BAND.definitionSense,
    );
    expect(screen.getByTestId("qep-test-activity").textContent).toContain(
      TEST_BAND.activitySense,
    );
    expect(screen.getByText(TEST_ROLE.cases)).toBeTruthy();
    expect(screen.getByText(TEST_ROLE.executions)).toBeTruthy();
    expect(screen.getByTestId("qep-test-cases-state").textContent).toMatch(
      /1 case defined/,
    );
    expect(screen.getByText(/TC-1/)).toBeTruthy();
    expect(screen.getByTestId("qep-test-plans-state").textContent).toMatch(
      /1 plan defined/,
    );
    expect(screen.getByTestId("qep-test-executions-state").textContent).toMatch(
      /1 execution recorded/,
    );
    expect(screen.getByTestId("qep-test-inflight").textContent).toMatch(/TE-001/);
    expect(screen.queryByText(/TE-999/)).toBeNull();
    expect(screen.getByTestId("qep-test-explore-state").textContent).toBe(
      "1 exploratory session recorded.",
    );
    expect(screen.getByTestId("qep-test-open-cases")).toBeTruthy();
    expect(screen.getByTestId("qep-test-open-suites")).toBeTruthy();
    expect(screen.getByTestId("qep-test-open-plans")).toBeTruthy();
    expect(screen.getByTestId("qep-test-open-executions")).toBeTruthy();
    expect(screen.getByTestId("qep-test-open-explore")).toBeTruthy();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/pass rate/i)).toBeNull();
    expect(screen.queryByText(/80%/)).toBeNull();
    expect(screen.queryByText(/Continue Testing/i)).toBeNull();
    expect(screen.queryByText(/QXT/i)).toBeNull();
    expect(screen.getByTestId("qep-test-environment").textContent).toMatch(
      /not execution permission/,
    );
  });

  it("states missing plans and executions as facts, not failed quality", async () => {
    render(wrap(<QepTestView />, payments));
    expect(await screen.findByTestId("qep-test-cases-empty")).toBeTruthy();
    expect(screen.getByTestId("qep-test-cases-empty").textContent).toBe(
      TEST_EMPTY.noCases,
    );
    expect(screen.getByTestId("qep-test-plans-empty").textContent).toBe(
      TEST_EMPTY.noPlans,
    );
    expect(screen.getByTestId("qep-test-executions-state").textContent).toBe(
      TEST_EMPTY.noExecutions,
    );
    expect(screen.getByTestId("qep-test-explore-state").textContent).toBe(
      TEST_EMPTY.noExplore,
    );
    expect(screen.queryByTestId("qep-test-inflight")).toBeNull();
    expect(screen.queryByText(/inadequate/i)).toBeNull();
    expect(screen.queryByText(/failed quality/i)).toBeNull();
  });
});
