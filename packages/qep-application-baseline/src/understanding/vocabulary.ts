/**
 * AB-02.3-B — frozen content-understanding vocabulary.
 * These are not condition labels and not authority states.
 */
export const CONTENT_UNDERSTANDING_STATES = [
  "registered_not_content_understood",
  "metadata_understood",
  "content_understood",
] as const;
export type ContentUnderstandingState = (typeof CONTENT_UNDERSTANDING_STATES)[number];

export const EXTRACTION_METHODS = [
  "none",
  "metadata_only",
  "utf8_text",
  "markdown",
  "json",
  "yaml",
] as const;
export type ExtractionMethod = (typeof EXTRACTION_METHODS)[number];

/**
 * Why APZQEP could not claim content_understood.
 * These are understanding limitations, never documentation-quality judgements.
 */
export const EXTRACTION_UNAVAILABILITY_REASONS = [
  "locator_only",
  "extractor_unavailable",
  "bytes_unavailable",
  "not_utf8",
  "parse_failed",
] as const;
export type ExtractionUnavailabilityReason =
  (typeof EXTRACTION_UNAVAILABILITY_REASONS)[number];

export function isContentUnderstandingState(
  value: string,
): value is ContentUnderstandingState {
  return (CONTENT_UNDERSTANDING_STATES as readonly string[]).includes(value);
}

export function isExtractionMethod(value: string): value is ExtractionMethod {
  return (EXTRACTION_METHODS as readonly string[]).includes(value);
}

export function isExtractionUnavailabilityReason(
  value: string,
): value is ExtractionUnavailabilityReason {
  return (EXTRACTION_UNAVAILABILITY_REASONS as readonly string[]).includes(value);
}
