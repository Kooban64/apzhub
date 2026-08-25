import type { DocumentationKind } from "../vocabulary";
import { isDocumentationKind } from "../vocabulary";
import { originalFilename } from "./inspect";

/**
 * Filename/path heuristic only. Not AB-02.3 classification and not acceptance.
 */
export function suggestDocumentationKind(
  filename: string,
  mimeType?: string,
): DocumentationKind {
  const lower = originalFilename(filename).toLowerCase();
  if (lower.includes("openapi") || lower.includes("swagger")) {
    return "api_interface";
  }
  if (lower.startsWith("adr") || lower.includes("architecture")) {
    return "architecture";
  }
  if (lower.startsWith("readme")) {
    return "product_description";
  }
  if (mimeType === "application/json" && lower.includes("api")) {
    return "api_interface";
  }
  return "other";
}

export function resolveIngestKind(
  filename: string,
  mimeType: string,
  kindHint?: string,
): DocumentationKind {
  if (kindHint && isDocumentationKind(kindHint)) {
    return kindHint.trim();
  }
  return suggestDocumentationKind(filename, mimeType);
}
