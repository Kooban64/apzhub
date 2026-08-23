import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("BetterAuth production cutover pack", () => {
  const example = readFileSync(
    resolve(process.cwd(), ".env.production.example"),
    "utf8",
  );

  it("points production auth URLs at app.apzhub.com and does not set a parent-domain cookie", () => {
    expect(example).toMatch(/APP_URL=https:\/\/app\.apzhub\.com/);
    expect(example).toMatch(/NEXT_PUBLIC_APP_URL=https:\/\/app\.apzhub\.com/);
    expect(example).toMatch(/BETTER_AUTH_URL=https:\/\/app\.apzhub\.com/);
    expect(example).toMatch(/BETTER_AUTH_TRUSTED_ORIGINS=https:\/\/app\.apzhub\.com/);
    expect(example).not.toMatch(/BETTER_AUTH_URL=https:\/\/auth\.apzhub\.com/);
    expect(example).not.toMatch(/^[^#]*Domain=\.apzhub\.com/m);
    expect(example).not.toMatch(/app\.apzqep\.com|app\.apzprd\.com|app\.apzpen\.com/);
  });
});
