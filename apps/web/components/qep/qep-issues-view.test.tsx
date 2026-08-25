import type { DefectNode } from "@apzhub/qep-defects";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@apzhub/auth", () => ({
  useSession: () => ({
    data: { user: { id: "user_1", name: "QEP Master", email: "qep@example.com" } },
  }),
}));

vi.mock("@/lib/qep/qep-defects-api", () => ({
  listDefects: vi.fn(),
}));

vi.mock("@/lib/qep/qep-assurance-api", () => ({
  listQualityRisks: vi.fn(),
}));

import { listQualityRisks } from "@/lib/qep/qep-assurance-api";
import { listDefects } from "@/lib/qep/qep-defects-api";
import {
  QepApplicationProvider,
  useQepApplicationContext,
} from "@/lib/qep/qep-application-context";
import { ISSUES_EMPTY, ISSUES_QUESTION, ISSUES_ROLE } from "@/lib/qep/qep-issues-model";
import { QepIssuesView } from "./qep-issues-view";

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

function defect(overrides: Partial<DefectNode> = {}): DefectNode {
  return {
    defectId: "DEF-901",
    tenantId: "tenant_a",
    projectId: "PAY",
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

describe("QepIssuesView", () => {
  beforeEach(() => {
    vi.mocked(listDefects).mockResolvedValue({ items: [] });
    vi.mocked(listQualityRisks).mockResolvedValue([]);
  });

  it("does not launch Defect Management and asks the QE question", async () => {
    render(wrap(<QepIssuesView />));
    expect(await screen.findByTestId("qep-issues")).toBeTruthy();
    expect(screen.getByTestId("qep-issues-question").textContent).toBe(ISSUES_QUESTION);
    expect(screen.queryByText("Defect Management")).toBeNull();
    expect(screen.queryByText(/issue health/i)).toBeNull();
    expect(screen.queryByText(/risk score/i)).toBeNull();
    expect(screen.queryByText(/completeness/i)).toBeNull();
    expect(screen.queryByText(/Application health/i)).toBeNull();
    expect(screen.queryByText(/QXT/i)).toBeNull();
  });

  it("does not invent defects or risks when no Application is selected", async () => {
    render(wrap(<QepIssuesView />));
    expect(await screen.findByTestId("qep-issues-choose-application")).toBeTruthy();
    expect(screen.queryByTestId("qep-issues-defects")).toBeNull();
    expect(screen.queryByTestId("qep-issues-risk")).toBeNull();
    expect(screen.getByTestId("qep-issues-application").textContent).toMatch(
      /Choose an Application/i,
    );
    expect(screen.getByTestId("qep-issues-choose-application").textContent).toMatch(
      /No known defects is not the same as no quality problems/,
    );
  });

  it("keeps defects, risks and attention distinct and uses real SoR records", async () => {
    vi.mocked(listDefects).mockImplementation(async (params) => {
      if (params?.assigneeId === "user_1") {
        return {
          items: [
            defect({
              defectId: "DEF-910",
              title: "Assigned checkout",
              severity: "major",
            }),
            defect({
              defectId: "DEF-999",
              projectId: "OTHER",
              title: "Other app defect",
            }),
          ],
        };
      }
      return {
        items: [
          defect(),
          defect({
            defectId: "DEF-902",
            title: "Retry settlement",
            status: "ready_for_retest",
            severity: "major",
          }),
          defect({
            defectId: "DEF-903",
            projectId: "OTHER",
            title: "Unassociated",
          }),
        ],
      };
    });
    vi.mocked(listQualityRisks).mockResolvedValue([
      {
        id: "risk-1",
        number: "QR-1",
        title: "Settlement window risk",
        status: "open",
        severity: "high",
      },
    ] as never);

    render(wrap(<QepIssuesView />, payments));

    expect(await screen.findByTestId("qep-issues-defects")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-issues-application").textContent).toContain(
        "Payments",
      );
    });
    expect(screen.getByText(ISSUES_ROLE.defects)).toBeTruthy();
    expect(screen.getByText(ISSUES_ROLE.risk)).toBeTruthy();
    expect(screen.getByTestId("qep-issues-attention").textContent).toContain(
      ISSUES_ROLE.attention,
    );
    expect(screen.getByTestId("qep-issues-defects-state").textContent).toMatch(
      /2 defects recorded/,
    );
    expect(screen.getAllByText(/DEF-901/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/DEF-902/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Unassociated/)).toBeNull();
    expect(screen.queryByText(/Other app defect/)).toBeNull();
    expect(screen.getByTestId("qep-issues-risk-state").textContent).toMatch(
      /1 quality risk recorded/,
    );
    expect(screen.getByText(/QR-1/)).toBeTruthy();
    expect(screen.getByTestId("qep-issues-attention-list").textContent).toMatch(
      /DEF-901/,
    );
    expect(screen.getByTestId("qep-issues-attention-state").textContent).toMatch(
      /ready for retest/i,
    );
    expect(screen.getByTestId("qep-issues-attention-list").textContent).toMatch(
      /Retest required/,
    );
    expect(screen.getByTestId("qep-issues-attention-list").textContent).toMatch(
      /DEF-910/,
    );
    expect(screen.getByTestId("qep-issues-open-defects")).toBeTruthy();
    expect(screen.getByTestId("qep-issues-open-risk")).toBeTruthy();
    expect(screen.queryByText(/uncovered requirement/i)).toBeNull();
    expect(screen.queryByText(/assigned execution/i)).toBeNull();
    expect(screen.queryByText(/Evidence/)).toBeNull();
    expect(screen.queryByText(/Gates/)).toBeNull();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.queryByText(/issue health/i)).toBeNull();
    expect(screen.queryByText(/QXT/i)).toBeNull();
  });

  it("states missing defects and risks as facts, not failed quality", async () => {
    render(wrap(<QepIssuesView />, payments));
    expect(await screen.findByTestId("qep-issues-defects-empty")).toBeTruthy();
    expect(screen.getByTestId("qep-issues-defects-empty").textContent).toBe(
      ISSUES_EMPTY.noDefects,
    );
    expect(screen.getByTestId("qep-issues-risk-empty").textContent).toBe(
      ISSUES_EMPTY.noRisks,
    );
    expect(screen.getByTestId("qep-issues-attention-state").textContent).toBe(
      ISSUES_EMPTY.noAttention,
    );
    expect(screen.queryByTestId("qep-issues-attention-list")).toBeNull();
    expect(screen.getByTestId("qep-issues-defects-empty").textContent).toMatch(
      /does not establish/,
    );
  });
});
