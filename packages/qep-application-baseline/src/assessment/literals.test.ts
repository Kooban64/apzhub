import { describe, expect, it } from "vitest";

import { differingLiteralPaths, flattenLiterals } from "./literals";

describe("AB-02.3-C extracted literals", () => {
  it("compares intersecting paths only and does not treat different wording shapes as automatic conflict", () => {
    expect(differingLiteralPaths({ db: "postgres" }, { db: "mysql" })).toEqual([
      "$.db",
    ]);
    expect(differingLiteralPaths({ db: "postgres" }, { database: "postgres" })).toEqual(
      [],
    );
    expect([...flattenLiterals({ a: { b: 1 } }).keys()]).toEqual(["$.a.b"]);
  });
});
