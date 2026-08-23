import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("QXT-007 Playwright in-process live is architecturally disabled", () => {
  it("does not launch Chromium inside the Playwright automation provider", () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(dir, "playwright-provider.ts"), "utf8");
    expect(source).not.toContain("chromium.launch");
    expect(source).toContain("INPROCESS_LIVE_DISABLED");
    expect(source).toContain("refuseInProcessLive");
  });
});
