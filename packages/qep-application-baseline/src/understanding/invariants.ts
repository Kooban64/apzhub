import { asDocumentationExtractionId, asDocumentationItemId } from "../identifiers";
import type { DocumentationExtraction } from "../models";
import { observationPinIdentityKey } from "../observations/invariants";
import {
  isContentUnderstandingState,
  isExtractionMethod,
  isExtractionUnavailabilityReason,
} from "./vocabulary";

export function extractionReuseKey(extraction: DocumentationExtraction): string {
  return JSON.stringify({
    itemId: extraction.itemId,
    pin: observationPinIdentityKey(extraction.pin),
    understandingState: extraction.understandingState,
    method: extraction.method,
    artefactDigest: extraction.artefactDigest ?? null,
    unavailabilityReason: extraction.unavailabilityReason ?? null,
  });
}

export function assertExtractionPersistable(extraction: DocumentationExtraction): void {
  asDocumentationExtractionId(extraction.id);
  asDocumentationItemId(extraction.itemId);
  if (!isExtractionMethod(extraction.method)) {
    throw new Error("application_baseline.extraction.method_invalid");
  }
  if (!isContentUnderstandingState(extraction.understandingState)) {
    throw new Error("application_baseline.extraction.state_invalid");
  }
  if (
    extraction.unavailabilityReason &&
    !isExtractionUnavailabilityReason(extraction.unavailabilityReason)
  ) {
    throw new Error("application_baseline.extraction.reason_invalid");
  }
  if (extraction.understandingState === "content_understood") {
    if (!extraction.artefact || !extraction.artefactDigest?.hex) {
      throw new Error("application_baseline.extraction.content_requires_artefact");
    }
    if (extraction.unavailabilityReason) {
      throw new Error("application_baseline.extraction.content_has_no_failure");
    }
  } else if (extraction.artefact) {
    throw new Error("application_baseline.extraction.artefact_implies_content");
  }
  if (extraction.understandingState === "registered_not_content_understood") {
    if (
      extraction.unavailabilityReason &&
      extraction.unavailabilityReason === "parse_failed"
    ) {
      throw new Error("application_baseline.extraction.registered_not_parse_failure");
    }
  }
  if (extraction.supersedesExtractionId) {
    asDocumentationExtractionId(extraction.supersedesExtractionId);
    if (extraction.supersedesExtractionId === extraction.id) {
      throw new Error("application_baseline.extraction.supersession_self");
    }
  }
}

export function assertExtractionImmutable(
  existing: DocumentationExtraction,
  next: DocumentationExtraction,
): void {
  if (existing.id !== next.id) {
    throw new Error("application_baseline.identity.immutable");
  }
  if (JSON.stringify(existing) !== JSON.stringify(next)) {
    throw new Error("application_baseline.extraction.immutable");
  }
}

export function assertSamePinExtractionSupersession(
  prior: DocumentationExtraction,
  next: DocumentationExtraction,
): void {
  if (prior.tenantId !== next.tenantId) {
    throw new Error("application_baseline.tenant.isolated");
  }
  if (prior.applicationId !== next.applicationId) {
    throw new Error("application_baseline.application.isolated");
  }
  if (prior.itemId !== next.itemId) {
    throw new Error("application_baseline.extraction.supersession_item_mismatch");
  }
  if (observationPinIdentityKey(prior.pin) !== observationPinIdentityKey(next.pin)) {
    throw new Error("application_baseline.extraction.supersession_pin_mismatch");
  }
}
