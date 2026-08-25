import type { CoverageSnapshot } from "@apzhub/qep-requirements-traceability";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/qep/qep-definition-api", () => ({
  listDefinitionRequirements: vi.fn(),
}));

vi.mock("@/lib/qep/qep-traceability-api", () => ({
  listTraceLinks: vi.fn(),
}));

vi.mock("@/lib/qep/qep-enterprise-requirements-api", () => ({
  getCoverageDashboard: vi.fn(),
}));

vi.mock("@/lib/qep/qep-application-baseline-api", () => ({
  resolveOverviewBaselineVersion: vi.fn(),
  getApplicationBaselineIntent: vi.fn(),
}));

import { listDefinitionRequirements } from "@/lib/qep/qep-definition-api";
import { listTraceLinks } from "@/lib/qep/qep-traceability-api";
import { getCoverageDashboard } from "@/lib/qep/qep-enterprise-requirements-api";
import {
  getApplicationBaselineIntent,
  resolveOverviewBaselineVersion,
} from "@/lib/qep/qep-application-baseline-api";
import {
  QepApplicationProvider,
  useQepApplicationContext,
} from "@/lib/qep/qep-application-context";
import { DEFINE_EMPTY, DEFINE_QUESTION, DEFINE_ROLE } from "@/lib/qep/qep-define-model";
import { QepDefineView } from "./qep-define-view";
import type { QepRequirementDto } from "@apzhub/qep-contracts";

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

function requirement(overrides: Partial<QepRequirementDto> = {}): QepRequirementDto {
  return {
    id: "req-1",
    tenantId: "tenant_a",
    projectId: "PAY",
    key: "PAY-1",
    title: "Same-day settlement",
    type: "functional",
    status: "approved",
    priority: "p1",
    approvalState: "approved",
    versionMajor: 1,
    versionMinor: 0,
    versionPatch: 0,
    attributes: { tags: [], custom: {} },
    references: [],
    createdAt: "2026-08-24T08:00:00.000Z",
    updatedAt: "2026-08-24T08:00:00.000Z",
    createdBy: "user_1",
    updatedBy: "user_1",
    revision: 1,
    ...overrides,
  };
}

describe("QepDefineView", () => {
  beforeEach(() => {
    vi.mocked(listDefinitionRequirements).mockResolvedValue({ items: [] });
    vi.mocked(listTraceLinks).mockResolvedValue({ items: [] });
    vi.mocked(getCoverageDashboard).mockResolvedValue({
      items: [],
      summary: { total: 0, uncovered: 0, highRiskGaps: 0, averageCoverage: 42 },
    });
    vi.mocked(resolveOverviewBaselineVersion).mockResolvedValue({ status: "none" });
    vi.mocked(getApplicationBaselineIntent).mockResolvedValue({ status: "absent" });
  });

  it("does not launch a Requirements product and asks the QE question", async () => {
    render(wrap(<QepDefineView />));
    expect(await screen.findByTestId("qep-define")).toBeTruthy();
    expect(screen.getByTestId("qep-define-question").textContent).toBe(DEFINE_QUESTION);
    expect(
      screen.queryByText("Quality Engineering Platform requirements catalogue."),
    ).toBeNull();
    expect(screen.queryByText(/completeness/i)).toBeNull();
    expect(screen.queryByText(/health score/i)).toBeNull();
    expect(screen.queryByText(/definition health/i)).toBeNull();
    expect(screen.queryByText(/42%/)).toBeNull();
  });

  it("does not invent definition when no Application is selected", async () => {
    render(wrap(<QepDefineView />));
    expect(await screen.findByTestId("qep-define-choose-application")).toBeTruthy();
    expect(screen.queryByTestId("qep-define-intent")).toBeNull();
    expect(screen.getByTestId("qep-define-application").textContent).toMatch(
      /Choose an Application/i,
    );
  });

  it("composes Intent, requirements, traceability and coverage honestly", async () => {
    vi.mocked(listDefinitionRequirements).mockResolvedValue({
      items: [
        { requirement: requirement() },
        {
          requirement: requirement({
            id: "req-2",
            projectId: "OTHER",
            key: "OTH-1",
            title: "Other app",
          }),
        },
      ],
    } as never);
    vi.mocked(getCoverageDashboard).mockResolvedValue({
      items: [
        { requirementId: "ent-1", uncovered: true } as CoverageSnapshot,
        { requirementId: "ent-2", uncovered: false } as CoverageSnapshot,
      ],
      summary: { total: 2, uncovered: 1, highRiskGaps: 0, averageCoverage: 0.5 },
    });
    vi.mocked(resolveOverviewBaselineVersion).mockResolvedValue({
      status: "ok",
      version: {
        id: "abv_1",
        facets: { intent: { facet: "intent", authority: "known", provenance: [] } },
      },
    } as never);
    vi.mocked(getApplicationBaselineIntent).mockResolvedValue({
      status: "ok",
      data: {
        intent: {
          facet: "intent",
          authority: "known",
          provenance: [],
          statement: {
            text: "Settle payments on the same day.",
            provenance: [
              { kind: "USER-PROVIDED", recordedAt: "2026-08-24T08:00:00.000Z" },
            ],
          },
        },
      },
    } as never);

    render(wrap(<QepDefineView />, payments));

    expect(await screen.findByTestId("qep-define-intent")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-define-application").textContent).toContain(
        "Payments",
      );
    });
    expect(screen.getByTestId("qep-define-intent-text").textContent).toBe(
      "Settle payments on the same day.",
    );
    expect(screen.getByTestId("qep-define-intent").textContent).toMatch(/read-only/i);
    expect(screen.getByTestId("qep-define-intent").textContent).not.toMatch(
      /This product is ready to ship/,
    );
    expect(screen.getByText(DEFINE_ROLE.intent)).toBeTruthy();
    expect(screen.getByText(DEFINE_ROLE.requirements)).toBeTruthy();
    expect(screen.getByText(DEFINE_ROLE.traceability)).toBeTruthy();
    expect(screen.getByText(DEFINE_ROLE.coverage)).toBeTruthy();
    expect(screen.getByTestId("qep-define-requirements-state").textContent).toMatch(
      /1 requirement defined/,
    );
    expect(screen.getByText(/PAY-1/)).toBeTruthy();
    expect(screen.queryByText(/OTH-1/)).toBeNull();
    expect(screen.getByTestId("qep-define-traceability-state").textContent).toBe(
      DEFINE_EMPTY.noTraceability,
    );
    expect(screen.getByTestId("qep-define-coverage-state").textContent).toMatch(
      /1 of 2/,
    );
    expect(screen.getByTestId("qep-define-uncovered")).toBeTruthy();
    expect(screen.getByTestId("qep-define-open-requirements")).toBeTruthy();
    expect(screen.getByTestId("qep-define-open-traceability")).toBeTruthy();
    expect(screen.getByTestId("qep-define-open-coverage")).toBeTruthy();
    expect(screen.queryByText(/0\.5/)).toBeNull();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("states missing Intent without substituting Application description", async () => {
    render(
      wrap(<QepDefineView />, [
        {
          id: "qapp-1",
          name: "This product is ready to ship",
          projectRefs: ["PAY"],
        },
      ]),
    );
    expect(await screen.findByTestId("qep-define-intent-text")).toBeTruthy();
    expect(screen.getByTestId("qep-define-intent-text").textContent).toBe(
      DEFINE_EMPTY.noIntent,
    );
    expect(screen.getByTestId("qep-define-requirements-empty").textContent).toBe(
      DEFINE_EMPTY.noRequirements,
    );
  });
});
