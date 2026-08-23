import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { resolveSharedPdfDir, resolveTypstBinary } from "./typst-binary";

describe("shared Typst PDF binary", () => {
  it("resolves APZTOOLS shared/pdf/typst before the repo tooling copy", () => {
    const root = mkdtempSync(join(tmpdir(), "apztools-pdf-"));
    const pdfDir = join(root, "shared", "pdf");
    mkdirSync(pdfDir, { recursive: true });
    const sharedBin = join(pdfDir, "typst");
    writeFileSync(sharedBin, "#!/bin/sh\n");

    expect(resolveSharedPdfDir({ APZTOOLS_ROOT: root })).toBe(pdfDir);
    expect(
      resolveTypstBinary({
        APZTOOLS_ROOT: root,
        APZHUB_TYPST_BIN: undefined,
      }),
    ).toBe(sharedBin);
  });

  it("honours APZHUB_TYPST_BIN when the path exists", () => {
    const root = mkdtempSync(join(tmpdir(), "apztools-pdf-env-"));
    const override = join(root, "custom-typst");
    writeFileSync(override, "#!/bin/sh\n");
    expect(
      resolveTypstBinary({
        APZTOOLS_ROOT: root,
        APZHUB_TYPST_BIN: override,
      }),
    ).toBe(override);
  });
});
