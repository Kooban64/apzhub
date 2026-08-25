import { describe, expect, it } from "vitest";

import { htmlExtractorAvailable, understandRetrievedBytes } from "./understand-bytes";

function utf8(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

describe("AB-02.3-B deterministic understanding", () => {
  it("extracts plain text and Markdown as content_understood", () => {
    const text = understandRetrievedBytes("text/plain", utf8("hello"));
    expect(text.understandingState).toBe("content_understood");
    expect(text.method).toBe("utf8_text");
    expect(text.artefact).toEqual({ kind: "text", text: "hello" });
    const markdown = understandRetrievedBytes("text/markdown", utf8("# Title\n\nBody"));
    expect(markdown.understandingState).toBe("content_understood");
    expect(markdown.method).toBe("markdown");
    expect(markdown.artefact?.kind).toBe("text");
  });

  it("preserves JSON structure and records parse failure without judging quality", () => {
    const ok = understandRetrievedBytes("application/json", utf8('{"db":"postgres"}'));
    expect(ok.understandingState).toBe("content_understood");
    expect(ok.artefact).toEqual({ kind: "json", value: { db: "postgres" } });
    const invalid = understandRetrievedBytes("application/json", utf8("{"));
    expect(invalid.understandingState).toBe("metadata_understood");
    expect(invalid.unavailabilityReason).toBe("parse_failed");
    expect(invalid.artefact).toBeUndefined();
  });

  it("preserves YAML structure and records invalid YAML as an understanding limit", () => {
    const ok = understandRetrievedBytes(
      "application/yaml",
      utf8("db: postgres\nport: 5432\n"),
    );
    expect(ok.understandingState).toBe("content_understood");
    expect(ok.artefact).toEqual({
      kind: "yaml",
      value: { db: "postgres", port: 5432 },
    });
    const invalid = understandRetrievedBytes("text/yaml", utf8("foo: [1,"));
    expect(invalid.understandingState).toBe("metadata_understood");
    expect(invalid.unavailabilityReason).toBe("parse_failed");
  });

  it("does not claim content_understood for images, PDF, DOCX or HTML", () => {
    expect(htmlExtractorAvailable()).toBe(false);
    for (const mime of [
      "image/png",
      "image/jpeg",
      "image/svg+xml",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/html",
    ]) {
      const result = understandRetrievedBytes(mime, utf8("not-content"));
      expect(result.understandingState).toBe("metadata_understood");
      expect(result.unavailabilityReason).toBe("extractor_unavailable");
      expect(result.artefact).toBeUndefined();
    }
  });
});
