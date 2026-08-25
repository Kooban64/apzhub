import type { EvidenceDto, EvidenceRelationshipDto } from "@apzhub/qep-evidence";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/qep/qep-evidence-api", () => ({
  listEvidence: vi.fn(),
  getEvidenceRelationships: vi.fn(),
}));

import { getEvidenceRelationships, listEvidence } from "@/lib/qep/qep-evidence-api";
import {
  QepApplicationProvider,
  useQepApplicationContext,
} from "@/lib/qep/qep-application-context";
import {
  EVIDENCE_EMPTY,
  EVIDENCE_QUESTION,
  EVIDENCE_ROLE,
} from "@/lib/qep/qep-evidence-model";
import { QepEvidenceView } from "./qep-evidence-view";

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

function evidence(overrides: Partial<EvidenceDto> = {}): EvidenceDto {
  return {
    id: "ev_1",
    tenantId: "tenant_a",
    projectId: "PAY",
    status: "captured",
    sourceKind: "execution",
    classification: "screenshot",
    sealed: false,
    legalHold: false,
    retentionClass: "standard",
    title: "Login screenshot",
    tags: [],
    version: 1,
    revision: 1,
    ownerId: "user_1",
    createdAt: "2026-08-18T10:00:00.000Z",
    updatedAt: "2026-08-18T12:00:00.000Z",
    availableActions: [],
    ...overrides,
  };
}

function relationship(
  overrides: Partial<EvidenceRelationshipDto> = {},
): EvidenceRelationshipDto {
  return {
    id: "rel_1",
    tenantId: "tenant_a",
    evidenceId: "ev_1",
    targetCapability: "test-execution",
    targetId: "EXE-1",
    relationType: "supports",
    createdAt: "2026-08-18T12:00:00.000Z",
    createdBy: "user_1",
    ...overrides,
  };
}

describe("QepEvidenceView", () => {
  beforeEach(() => {
    vi.mocked(listEvidence).mockResolvedValue({ items: [] });
    vi.mocked(getEvidenceRelationships).mockResolvedValue([]);
  });

  it("does not launch Evidence Management and asks the QE question", async () => {
    render(wrap(<QepEvidenceView />));
    expect(await screen.findByTestId("qep-evidence-constrained")).toBeTruthy();
    expect(screen.getByTestId("qep-evidence-question").textContent).toBe(
      EVIDENCE_QUESTION,
    );
    expect(screen.queryByText("Evidence Management workbench")).toBeNull();
    expect(screen.queryByText(/proof score/i)).toBeNull();
    expect(screen.queryByText(/assurance score/i)).toBeNull();
    expect(screen.queryByText(/completeness/i)).toBeNull();
    expect(screen.queryByText(/evidence-gap count/i)).toBeNull();
    expect(screen.queryByText(/QXT/i)).toBeNull();
    expect(screen.getByTestId("qep-evidence-constrained").textContent).toContain(
      EVIDENCE_ROLE.proof,
    );
    expect(screen.getByTestId("qep-evidence-constrained").textContent).toContain(
      EVIDENCE_ROLE.documentation,
    );
    expect(screen.getByTestId("qep-evidence-constrained").textContent).toContain(
      EVIDENCE_ROLE.authority,
    );
  });

  it("does not invent proof when no Application is selected", async () => {
    render(wrap(<QepEvidenceView />));
    expect(await screen.findByTestId("qep-evidence-choose-application")).toBeTruthy();
    expect(screen.queryByTestId("qep-evidence-proof")).toBeNull();
    expect(screen.getByTestId("qep-evidence-application").textContent).toMatch(
      /Choose an Application/i,
    );
    expect(screen.getByTestId("qep-evidence-choose-application").textContent).toMatch(
      /does not invent proof/,
    );
    expect(vi.mocked(listEvidence)).not.toHaveBeenCalled();
  });

  it("states empty recorded proof as factual absence only", async () => {
    render(wrap(<QepEvidenceView />, payments));
    expect(await screen.findByTestId("qep-evidence-proof-empty")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-evidence-application").textContent).toContain(
        "Payments",
      );
    });
    expect(screen.getByTestId("qep-evidence-proof-empty").textContent).toContain(
      EVIDENCE_EMPTY.noProof,
    );
    expect(screen.getByTestId("qep-evidence-proof-empty").textContent).toMatch(
      /factual absence only/,
    );
    expect(screen.getByTestId("qep-evidence-proof-empty").textContent).toMatch(
      /does not mean documentation is missing/,
    );
    expect(screen.queryByText(/proof score/i)).toBeNull();
    expect(screen.queryByText(/evidence-gap count/i)).toBeNull();
  });

  it("shows associated proof and associations, and hides unassociated tenant evidence", async () => {
    vi.mocked(listEvidence).mockImplementation(async (params) => {
      if (params?.projectId === "OTHER") {
        return { items: [evidence({ id: "ev_other", title: "Other tenant proof" })] };
      }
      return {
        items: [
          evidence(),
          evidence({
            id: "ev_2",
            title: "Sealed run log",
            status: "sealed",
            sealed: true,
            classification: "log",
          }),
          evidence({
            id: "ev_other",
            projectId: "OTHER",
            title: "Unassociated tenant proof",
          }),
        ],
      };
    });
    vi.mocked(getEvidenceRelationships).mockImplementation(async (id) => {
      if (id === "ev_1") return [relationship()];
      return [];
    });

    render(wrap(<QepEvidenceView />, payments));

    expect(await screen.findByTestId("qep-evidence-proof-state")).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByTestId("qep-evidence-proof-state").textContent).toMatch(
        /2 evidence records/,
      );
    });
    expect(screen.getAllByText("Login screenshot").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sealed run log").length).toBeGreaterThan(0);
    expect(screen.queryByText("Unassociated tenant proof")).toBeNull();
    expect(screen.queryByText("Other tenant proof")).toBeNull();
    expect(await screen.findByTestId("qep-evidence-association-list")).toBeTruthy();
    expect(screen.getByTestId("qep-evidence-association-list").textContent).toMatch(
      /supports · test-execution EXE-1/,
    );
    expect(screen.getByTestId("qep-evidence-association-list").textContent).toMatch(
      /not currently associated with another capability/,
    );
    expect(screen.getByTestId("qep-evidence-specialist")).toBeTruthy();
    expect(screen.getByTestId("qep-evidence-open-explorer")).toBeTruthy();
    expect(screen.getByTestId("qep-evidence-open-collections")).toBeTruthy();
    expect(screen.getByTestId("qep-evidence-open-capture")).toBeTruthy();
    expect(vi.mocked(listEvidence).mock.calls.every((call) => call[0]?.projectId)).toBe(
      true,
    );
  });

  it("does not query tenant-wide evidence without a projectId", async () => {
    render(wrap(<QepEvidenceView />, payments));
    await screen.findByTestId("qep-evidence-proof");
    expect(vi.mocked(listEvidence)).toHaveBeenCalled();
    for (const call of vi.mocked(listEvidence).mock.calls) {
      expect(call[0]?.projectId).toBeTruthy();
    }
  });
});
