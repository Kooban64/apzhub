import { describe, expect, it } from "vitest";

import {
  EVIDENCE_EMPTY,
  EVIDENCE_QUESTION,
  EVIDENCE_ROLE,
  associatedProjectIds,
  evidenceBelongingToApplication,
  formatAssociationLine,
  formatProofStateLine,
  mustNotShowEvidenceScore,
  uniqueEvidenceById,
} from "./qep-evidence-model";

describe("qep-evidence-model", () => {
  it("keeps the Quality Engineering question and three distinct planes", () => {
    expect(EVIDENCE_QUESTION).toMatch(/proof is recorded/);
    expect(EVIDENCE_QUESTION).toMatch(/actually associated with/);
    expect(EVIDENCE_ROLE.proof).toMatch(/proof produced or captured/);
    expect(EVIDENCE_ROLE.documentation).toMatch(/Application knowledge/);
    expect(EVIDENCE_ROLE.documentation).toMatch(/not proof/);
    expect(EVIDENCE_ROLE.authority).toMatch(/human acceptance/);
    expect(EVIDENCE_ROLE.authority).toMatch(/does not establish/);
    expect(EVIDENCE_ROLE.association).toMatch(/not a quality conclusion/);
  });

  it("treats missing proof as factual absence only", () => {
    expect(formatProofStateLine([])).toBe(EVIDENCE_EMPTY.noProof);
    expect(EVIDENCE_EMPTY.noProofSense).toMatch(/factual absence only/);
    expect(EVIDENCE_EMPTY.noProofSense).toMatch(
      /does not mean documentation is missing/,
    );
    expect(EVIDENCE_EMPTY.noProofSense).toMatch(
      /evidence gap has been authoritatively established/,
    );
    expect(mustNotShowEvidenceScore(EVIDENCE_EMPTY.noProofSense)).toBe(true);
    expect(formatProofStateLine([{ status: "captured" }, { status: "sealed" }])).toBe(
      "2 evidence records · 1 captured · 1 sealed",
    );
    expect(
      mustNotShowEvidenceScore(formatProofStateLine([{ status: "captured" }])),
    ).toBe(true);
  });

  it("states association as recorded links, not a quality conclusion", () => {
    expect(formatAssociationLine([])).toBe(EVIDENCE_EMPTY.noAssociation);
    expect(
      formatAssociationLine([
        {
          targetCapability: "test-execution",
          targetId: "EXE-1",
          relationType: "supports",
        },
      ]),
    ).toBe("supports · test-execution EXE-1");
    expect(mustNotShowEvidenceScore(formatAssociationLine([]))).toBe(true);
  });

  it("scopes evidence by existing project association and ignores unassociated rows", () => {
    const scoped = evidenceBelongingToApplication(
      [
        { id: "ev-1", projectId: "PAY" },
        { id: "ev-2", projectId: "OTHER" },
        { id: "ev-3" },
      ],
      (id) => id === "PAY",
    );
    expect(scoped.map((row) => row.id)).toEqual(["ev-1"]);
  });

  it("uses projectRefs when present and does not invent applicationId", () => {
    expect(associatedProjectIds({ id: "qapp-1", projectRefs: ["PAY", "PAY"] })).toEqual(
      ["PAY"],
    );
    expect(associatedProjectIds({ id: "qapp-1" })).toEqual(["qapp-1"]);
    expect(associatedProjectIds({ id: "qapp-1", projectRefs: [] })).toEqual([]);
  });

  it("deduplicates evidence by id", () => {
    expect(
      uniqueEvidenceById([{ id: "ev-1" }, { id: "ev-1" }, { id: "ev-2" }]).map(
        (row) => row.id,
      ),
    ).toEqual(["ev-1", "ev-2"]);
  });

  it("rejects score theatre vocabulary", () => {
    expect(mustNotShowEvidenceScore("2 evidence records · 1 captured")).toBe(true);
    expect(mustNotShowEvidenceScore("3 evidence gaps")).toBe(false);
    expect(mustNotShowEvidenceScore("evidence-gap count")).toBe(false);
    expect(mustNotShowEvidenceScore("proof score 80%")).toBe(false);
    expect(mustNotShowEvidenceScore("assurance score")).toBe(false);
    expect(mustNotShowEvidenceScore("completeness")).toBe(false);
    expect(mustNotShowEvidenceScore("readiness")).toBe(false);
    expect(mustNotShowEvidenceScore("quality passed")).toBe(false);
  });
});
