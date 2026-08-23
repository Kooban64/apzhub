import { describe, expect, it } from "vitest";

import {
  durableRowsOrFallback,
  postgresProductAccessSoREnabled,
} from "./product-access-durable";

describe("C5 Product Access SoR", () => {
  it("treats a successful empty Postgres result as empty, not a file fallback", () => {
    expect(durableRowsOrFallback([], [{ id: "file" }])).toEqual([]);
  });

  it("falls back to file only when the Postgres query failed", () => {
    expect(durableRowsOrFallback(null, [{ id: "file" }])).toEqual([{ id: "file" }]);
  });

  it("keeps Vitest on the file ledger unless APZHUB_PRODUCT_ACCESS_TEST_PG is set", () => {
    expect(postgresProductAccessSoREnabled()).toBe(false);
  });
});
