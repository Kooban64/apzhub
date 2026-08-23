import { describe, expect, it } from "vitest";

import {
  getQualityRunner,
  listQualityRunnersForComponent,
  QEP_COMPONENT_PROFILES,
  QEP_QUALITY_RUNNERS,
} from "./quality-runner-catalogue";

describe("QEP quality runner catalogue (component slices)", () => {
  it("maps every runner to a sellable QEP component profile", () => {
    for (const runner of QEP_QUALITY_RUNNERS) {
      expect(runner.composeProfile).toBe(QEP_COMPONENT_PROFILES[runner.component]);
      expect(runner.containerName.startsWith("apzqep-testing-")).toBe(true);
      expect(runner.artefactDir.startsWith("quality/out/")).toBe(true);
    }
  });

  it("keeps Playwright on the e2e slice, not mixed with PEN or PDF", () => {
    const playwright = getQualityRunner("playwright");
    expect(playwright?.component).toBe("e2e");
    expect(playwright?.composeProfile).toBe("qep-e2e");
    expect(listQualityRunnersForComponent("e2e").map((r) => r.id)).toEqual(
      expect.arrayContaining(["playwright", "cypress", "selenium"]),
    );
  });

  it("does not place Typst/PDF on a QEP quality runner", () => {
    expect(QEP_QUALITY_RUNNERS.some((runner) => /typst|pdf/i.test(runner.id))).toBe(
      false,
    );
  });
});
