import type { DefectNode } from "@apzhub/qep-defects";
import type { TestExecutionDto } from "@apzhub/qep-test-execution";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@apzhub/auth", () => ({
  useSession: () => ({
    data: { user: { id: "user_1", name: "QEP Master", email: "qep@example.com" } },
  }),
}));

vi.mock("@/lib/qep/qep-defects-api", () => ({
  listDefects: vi.fn(),
}));

vi.mock("@/lib/qep/qep-test-execution-api", () => ({
  listAssignedExecutions: vi.fn(),
}));

vi.mock("@/lib/qep/qep-enterprise-requirements-api", () => ({
  getCoverageDashboard: vi.fn(),
}));

vi.mock("@/lib/qep/qep-assurance-api", () => ({
  getReadiness: vi.fn(),
}));

vi.mock("@/lib/qep/qep-applications-api", () => ({
  listApplicationRepositories: vi.fn(),
  listApplicationEnvironments: vi.fn(),
}));

vi.mock("@/lib/qep/qep-application-baseline-api", () => ({
  resolveOverviewBaselineVersion: vi.fn(),
  getApplicationBaselineIntent: vi.fn(),
  listApplicationDocumentationItems: vi.fn(),
  listApplicationDocumentationObservations: vi.fn(),
  listApplicationDocumentationExtractions: vi.fn(),
  getApplicationDocumentationAssessment: vi.fn(),
}));

import { listDefects } from "@/lib/qep/qep-defects-api";
import { getCoverageDashboard } from "@/lib/qep/qep-enterprise-requirements-api";
import { listAssignedExecutions } from "@/lib/qep/qep-test-execution-api";
import { getReadiness } from "@/lib/qep/qep-assurance-api";
import {
  listApplicationEnvironments,
  listApplicationRepositories,
} from "@/lib/qep/qep-applications-api";
import {
  getApplicationBaselineIntent,
  getApplicationDocumentationAssessment,
  listApplicationDocumentationExtractions,
  listApplicationDocumentationItems,
  listApplicationDocumentationObservations,
  resolveOverviewBaselineVersion,
} from "@/lib/qep/qep-application-baseline-api";

import { QepHomeRouterView } from "./qep-home-views";
import {
  QepApplicationProvider,
  useQepApplicationContext,
} from "@/lib/qep/qep-application-context";
import { useEffect } from "react";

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

function defect(overrides: Partial<DefectNode> = {}): DefectNode {
  return {
    defectId: "DEF-901",
    tenantId: "tenant_a",
    title: "Login fails on submit",
    description: "Form posts and returns 500",
    status: "new",
    severity: "critical",
    priority: "p0",
    reporterId: "user_2",
    assigneeId: "user_1",
    evidenceRefs: [],
    relationships: [],
    tags: [],
    createdAt: "2026-08-18T10:00:00.000Z",
    createdBy: "user_2",
    updatedAt: "2026-08-18T12:00:00.000Z",
    updatedBy: "user_1",
    revision: 1,
    customMetadata: {},
    ...overrides,
  };
}

function execution(overrides: Partial<TestExecutionDto> = {}): TestExecutionDto {
  return {
    id: "exec_1",
    executionNumber: "TE-001",
    tenantId: "tenant_a",
    projectId: "proj_1",
    workspaceId: "ws_1",
    status: "assigned",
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

const payments = [{ id: "qapp-1", name: "Payments", projectRefs: ["qapp-1", "PAY"] }];

describe("QEP-UX-02 Overview", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
    vi.mocked(listDefects).mockImplementation(async (params) => {
      if (params?.severity === "critical") {
        return { items: [defect()] };
      }
      if (params?.status === "ready_for_retest") {
        return { items: [defect({ defectId: "DEF-902", status: "ready_for_retest" })] };
      }
      if (params?.assigneeId === "user_1") {
        return { items: [defect({ defectId: "DEF-910", status: "assigned" })] };
      }
      return {
        items: [defect(), defect({ defectId: "DEF-902", status: "ready_for_retest" })],
      };
    });
    vi.mocked(listAssignedExecutions).mockResolvedValue({ items: [execution()] });
    vi.mocked(getCoverageDashboard).mockResolvedValue({
      items: [],
      summary: { total: 10, uncovered: 3, highRiskGaps: 1, averageCoverage: 0.7 },
    });
    vi.mocked(getReadiness).mockRejectedValue(new Error("no snapshot"));
    vi.mocked(listApplicationRepositories).mockResolvedValue({ items: [] });
    vi.mocked(listApplicationEnvironments).mockResolvedValue({ items: [] });
    vi.mocked(resolveOverviewBaselineVersion).mockResolvedValue({ status: "none" });
    vi.mocked(getApplicationBaselineIntent).mockResolvedValue({ status: "absent" });
    vi.mocked(listApplicationDocumentationItems).mockResolvedValue({
      status: "ok",
      data: { items: [] },
    });
    vi.mocked(listApplicationDocumentationObservations).mockResolvedValue({
      status: "ok",
      data: { observations: [] },
    });
    vi.mocked(listApplicationDocumentationExtractions).mockResolvedValue({
      status: "ok",
      data: { extractions: [] },
    });
    vi.mocked(getApplicationDocumentationAssessment).mockResolvedValue({
      status: "absent",
    });
  });

  it("leaves the Command Centre behind and does not invent scores", async () => {
    render(wrap(<QepHomeRouterView />));
    expect(await screen.findByTestId("qep-overview")).toBeTruthy();
    expect(screen.queryByText("Quality Command Centre")).toBeNull();
    expect(screen.queryByText(/Helpful links/)).toBeNull();
    expect(screen.queryByText(/Quality at a glance/)).toBeNull();
    expect(screen.queryByText(/completeness/i)).toBeNull();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/health score/i)).toBeNull();
    expect(screen.queryByText(/Continue testing/)).toBeNull();
  });

  it("does not invent baseline, environment or release without an Application", async () => {
    render(wrap(<QepHomeRouterView />));
    expect(await screen.findByTestId("qep-overview-choose-application")).toBeTruthy();
    expect(screen.queryByTestId("qep-overview-baseline")).toBeNull();
    expect(screen.queryByTestId("qep-overview-release")).toBeNull();
    expect(screen.getByTestId("qep-overview-application").textContent).toMatch(
      /Choose an Application/i,
    );
  });

  it("renders missing Baseline facets honestly when an Application is selected", async () => {
    render(wrap(<QepHomeRouterView />, payments));
    expect(await screen.findByTestId("qep-overview-baseline")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-overview-application").textContent).toContain(
        "Payments",
      );
    });
    expect(screen.getByTestId("qep-overview-cue").textContent).toMatch(
      /not yet authoritative/,
    );
    expect(screen.getByTestId("qep-overview-facet-intent").textContent).toMatch(
      /missing/i,
    );
    expect(screen.getByTestId("qep-overview-facet-intent").textContent).toMatch(
      /This remains unknown/,
    );
    expect(screen.getByTestId("qep-overview-facet-source_context").textContent).toMatch(
      /not understood/,
    );
    expect(
      screen.getByTestId("qep-overview-facet-quality_context").textContent,
    ).toMatch(/not inferred/);
    expect(screen.queryByText("This product is ready to ship")).toBeNull();
  });

  it("shows Intent statement and never Application description", async () => {
    const intent = {
      facet: "intent" as const,
      authority: "known" as const,
      provenance: [],
      statement: {
        text: "Settle same-day payments for retail merchants.",
        provenance: [
          { kind: "USER-PROVIDED" as const, recordedAt: "2026-08-24T08:00:00.000Z" },
        ],
      },
    };
    vi.mocked(resolveOverviewBaselineVersion).mockResolvedValue({
      status: "ok",
      version: {
        id: "abv_1",
        tenantId: "tenant_a",
        applicationId: "qapp-1",
        status: "draft",
        current: false,
        facets: {
          intent,
          documentation: {
            facet: "documentation",
            authority: "missing",
            provenance: [],
          },
          source_context: {
            facet: "source_context",
            authority: "missing",
            provenance: [],
            repositories: [],
          },
          environments: {
            facet: "environments",
            authority: "missing",
            provenance: [],
            environments: [],
          },
          quality_context: {
            facet: "quality_context",
            authority: "missing",
            provenance: [],
            objects: [],
          },
        },
        createdAt: "2026-08-24T08:00:00.000Z",
        createdBy: "user_1",
      } as never,
    });
    vi.mocked(getApplicationBaselineIntent).mockResolvedValue({
      status: "ok",
      data: { intent: intent as never },
    });
    render(
      wrap(<QepHomeRouterView />, [
        { id: "qapp-1", name: "Payments", projectRefs: ["qapp-1"] },
      ]),
    );
    expect(
      await screen.findByText("Settle same-day payments for retail merchants."),
    ).toBeTruthy();
    expect(screen.queryByText("A payments platform for retailers")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("treats Application repository links as setup, not understood source", async () => {
    vi.mocked(listApplicationRepositories).mockResolvedValue({
      items: [
        {
          id: "repo_1",
          tenantId: "tenant_a",
          applicationId: "qapp-1",
          scmRepositoryId: "scm_1",
          createdAt: "2026-08-24T08:00:00.000Z",
          createdBy: "user_1",
          state: "linked",
          sourceAccess: "available",
        },
      ],
    });
    render(wrap(<QepHomeRouterView />, payments));
    const source = await screen.findByTestId("qep-overview-facet-source_context");
    await waitFor(() => {
      expect(source.textContent).toMatch(/Application setup/);
    });
    expect(source.textContent).toMatch(/not understood/);
    expect(source.textContent).not.toMatch(/Source is understood/);
  });

  it("keeps PRODUCTION explicit and does not claim protection", async () => {
    vi.mocked(listApplicationEnvironments).mockResolvedValue({
      items: [
        {
          id: "env_prod",
          tenantId: "tenant_a",
          applicationId: "qapp-1",
          name: "Live",
          category: "production",
          status: "active",
          createdAt: "2026-08-24T08:00:00.000Z",
          updatedAt: "2026-08-24T08:00:00.000Z",
          createdBy: "user_1",
          updatedBy: "user_1",
        },
      ],
    });
    render(wrap(<QepHomeRouterView />, payments));
    const env = await screen.findByTestId("qep-overview-facet-environments");
    await waitFor(() => {
      expect(env.textContent).toMatch(/PRODUCTION/);
    });
    expect(env.textContent).toMatch(/safety policy is not in force/);
    expect(env.textContent).not.toMatch(/protected/);
  });

  it("uses real attention only and does not fake evidence-gap counts", async () => {
    render(wrap(<QepHomeRouterView />));
    expect(await screen.findByTestId("qep-overview-attention")).toBeTruthy();
    expect(
      (await screen.findAllByText(/Login fails on submit/)).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/3 uncovered requirements/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Evidence gaps/)).toBeNull();
    expect(screen.queryByText(/averageCoverage/)).toBeNull();
  });

  it("omits coverage attention when the dashboard cannot be read", async () => {
    vi.mocked(getCoverageDashboard).mockRejectedValue(new Error("forbidden"));
    render(wrap(<QepHomeRouterView />));
    expect(await screen.findByTestId("qep-overview-attention")).toBeTruthy();
    expect(screen.queryByText(/uncovered requirement/)).toBeNull();
  });

  it("does not default Continue work to Continue testing", async () => {
    vi.mocked(listAssignedExecutions).mockResolvedValue({ items: [] });
    render(wrap(<QepHomeRouterView />));
    expect(await screen.findByTestId("qep-overview-continue-work")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-overview-continue").textContent).toMatch(
        /DEF-910/,
      );
    });
    expect(screen.getByTestId("qep-overview-continue").textContent).not.toMatch(
      /Continue testing/,
    );
  });

  it("omits Release when no readiness snapshot exists", async () => {
    render(wrap(<QepHomeRouterView />, payments));
    expect(await screen.findByTestId("qep-overview-baseline")).toBeTruthy();
    expect(screen.queryByTestId("qep-overview-release")).toBeNull();
    expect(screen.queryByText(/Release 3\.4/)).toBeNull();
  });
});
