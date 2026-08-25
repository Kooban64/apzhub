import { describe, expect, it } from "vitest";

import { INGEST_ERROR_CODES } from "./errors";
import { matchDefaultExclusionPolicy } from "./exclusion-policy";
import {
  inspectSingleFile,
  inspectionPermitsDocumentationUse,
  QEP_SINGLE_FILE_MAX_BYTES,
  sha256Hex,
} from "./inspect";

const markdown = new TextEncoder().encode("# Intent\n");

describe("AB-02.2-A inspect and default exclusion policy", () => {
  it("releases an allowed markdown file with sha-256", () => {
    const inspection = inspectSingleFile({
      filename: "README.md",
      declaredMimeType: "text/markdown",
      bytes: markdown,
    });
    expect(inspection.status).toBe("released");
    if (inspection.status === "released") {
      expect(inspection.mimeType).toBe("text/markdown");
      expect(inspection.checksumHex).toBe(sha256Hex(markdown));
      expect(inspectionPermitsDocumentationUse(inspection)).toBe(true);
    }
  });

  it("rejects unsupported MIME and does not release", () => {
    const inspection = inspectSingleFile({
      filename: "payload.exe",
      declaredMimeType: "application/x-msdownload",
      bytes: markdown,
    });
    expect(inspection.status).toBe("rejected");
    if (inspection.status === "rejected") {
      expect(inspection.code).toBe(INGEST_ERROR_CODES.unsupportedMime);
    }
    expect(inspectionPermitsDocumentationUse(inspection)).toBe(false);
  });

  it("rejects oversize content", () => {
    const inspection = inspectSingleFile({
      filename: "spec.md",
      declaredMimeType: "text/markdown",
      bytes: new Uint8Array(QEP_SINGLE_FILE_MAX_BYTES + 1),
    });
    expect(inspection.status).toBe("rejected");
    if (inspection.status === "rejected") {
      expect(inspection.code).toBe(INGEST_ERROR_CODES.oversize);
    }
  });

  it("rejects archives in this slice", () => {
    const inspection = inspectSingleFile({
      filename: "docs.zip",
      declaredMimeType: "application/zip",
      bytes: markdown,
    });
    expect(inspection.status).toBe("rejected");
    if (inspection.status === "rejected") {
      expect(inspection.code).toBe(INGEST_ERROR_CODES.archiveNotAuthorised);
    }
  });

  it("applies default exclusion without being a closed blacklist", () => {
    expect(matchDefaultExclusionPolicy(".env").excluded).toBe(true);
    expect(matchDefaultExclusionPolicy("node_modules/pkg/README.md").excluded).toBe(
      true,
    );
    expect(matchDefaultExclusionPolicy("unusual-but-legitimate-spec.md").excluded).toBe(
      false,
    );
  });

  it("releases excluded names only when override is explicit", () => {
    const blocked = inspectSingleFile({
      filename: ".env",
      declaredMimeType: "text/plain",
      bytes: markdown,
    });
    expect(blocked.status).toBe("rejected");
    const released = inspectSingleFile({
      filename: ".env",
      declaredMimeType: "text/plain",
      bytes: markdown,
      overrideDefaultExclusion: true,
    });
    expect(released.status).toBe("released");
    if (released.status === "released") {
      expect(released.exclusionOverridden).toBe(true);
    }
  });
});
