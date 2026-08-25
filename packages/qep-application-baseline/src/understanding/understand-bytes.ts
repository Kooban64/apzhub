import { createHash } from "node:crypto";
import { parse as parseYaml } from "yaml";

import type {
  ContentUnderstandingState,
  ExtractionMethod,
  ExtractionUnavailabilityReason,
} from "./vocabulary";

const TEXT_MIME = new Set(["text/plain"]);
const MARKDOWN_MIME = new Set(["text/markdown", "text/x-markdown"]);
const JSON_MIME = new Set(["application/json"]);
const YAML_MIME = new Set(["application/yaml", "text/yaml", "application/x-yaml"]);
const IMAGE_MIME = new Set(["image/png", "image/jpeg", "image/svg+xml"]);
const OPAQUE_CAPTURE_MIME = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/html",
]);

export type DeterministicExtractionArtefact =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "json"; readonly value: unknown }
  | { readonly kind: "yaml"; readonly value: unknown };

export type DeterministicUnderstanding = {
  readonly method: ExtractionMethod;
  readonly understandingState: ContentUnderstandingState;
  readonly artefact?: DeterministicExtractionArtefact;
  readonly artefactDigestHex?: string;
  readonly unavailabilityReason?: ExtractionUnavailabilityReason;
};

function sha256Utf8(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function decodeUtf8(
  bytes: Uint8Array,
): { readonly text: string } | { readonly invalid: true } {
  try {
    return { text: new TextDecoder("utf-8", { fatal: true }).decode(bytes) };
  } catch {
    return { invalid: true };
  }
}

function metadataOnly(
  reason: ExtractionUnavailabilityReason,
  method: ExtractionMethod = "metadata_only",
): DeterministicUnderstanding {
  return {
    method,
    understandingState: "metadata_understood",
    unavailabilityReason: reason,
  };
}

/**
 * Deterministic understanding of already-retrieved bytes.
 * HTML/PDF/DOCX/images have no authorised extractor in this slice.
 */
export function understandRetrievedBytes(
  mimeType: string | undefined,
  bytes: Uint8Array,
): DeterministicUnderstanding {
  const mime = mimeType?.split(";")[0]?.trim().toLowerCase() ?? "";

  if (IMAGE_MIME.has(mime)) {
    return metadataOnly("extractor_unavailable");
  }
  if (OPAQUE_CAPTURE_MIME.has(mime)) {
    return metadataOnly("extractor_unavailable");
  }

  if (TEXT_MIME.has(mime)) {
    const decoded = decodeUtf8(bytes);
    if ("invalid" in decoded) {
      return metadataOnly("not_utf8", "utf8_text");
    }
    return {
      method: "utf8_text",
      understandingState: "content_understood",
      artefact: { kind: "text", text: decoded.text },
      artefactDigestHex: sha256Utf8(decoded.text),
    };
  }

  if (MARKDOWN_MIME.has(mime)) {
    const decoded = decodeUtf8(bytes);
    if ("invalid" in decoded) {
      return metadataOnly("not_utf8", "markdown");
    }
    return {
      method: "markdown",
      understandingState: "content_understood",
      artefact: { kind: "text", text: decoded.text },
      artefactDigestHex: sha256Utf8(decoded.text),
    };
  }

  if (JSON_MIME.has(mime)) {
    const decoded = decodeUtf8(bytes);
    if ("invalid" in decoded) {
      return metadataOnly("not_utf8", "json");
    }
    try {
      const value: unknown = JSON.parse(decoded.text);
      return {
        method: "json",
        understandingState: "content_understood",
        artefact: { kind: "json", value },
        artefactDigestHex: sha256Utf8(JSON.stringify(value)),
      };
    } catch {
      return metadataOnly("parse_failed", "json");
    }
  }

  if (YAML_MIME.has(mime)) {
    const decoded = decodeUtf8(bytes);
    if ("invalid" in decoded) {
      return metadataOnly("not_utf8", "yaml");
    }
    try {
      const value: unknown = parseYaml(decoded.text) ?? null;
      return {
        method: "yaml",
        understandingState: "content_understood",
        artefact: { kind: "yaml", value },
        artefactDigestHex: sha256Utf8(JSON.stringify(value)),
      };
    } catch {
      return metadataOnly("parse_failed", "yaml");
    }
  }

  if (mime.length > 0) {
    return metadataOnly("extractor_unavailable");
  }
  const decoded = decodeUtf8(bytes);
  if ("invalid" in decoded) {
    return metadataOnly("not_utf8", "utf8_text");
  }
  return metadataOnly("extractor_unavailable");
}

export function htmlExtractorAvailable(): boolean {
  return false;
}
