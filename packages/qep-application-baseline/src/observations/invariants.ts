import {
  asDocumentationConflictId,
  asDocumentationExtractionId,
  asDocumentationItemId,
  asDocumentationObservationId,
  asDocumentationSetId,
} from "../identifiers";
import { assertLocatorDoesNotLiveFollow } from "../guards";
import {
  pinFollowsLiveDocumentHead,
  revisionIdentityForLocator,
  type DocumentationLocator,
} from "../locators";
import type {
  DocumentationObservation,
  DocumentationObservationEvidence,
  ObservationPinIdentity,
} from "../models";
import {
  isBaselineFacetId,
  isObservationCause,
  isObservationProvenanceKind,
  isObservationScope,
  type ObservationCause,
  type ObservationProvenanceKind,
} from "../vocabulary";

export function observationPinIdentityKey(pin: ObservationPinIdentity): string {
  return JSON.stringify({
    kind: pin.locator.kind,
    locator: pin.locator,
    revisionIdentity: pin.revisionIdentity,
    integrity: pin.integrity ?? null,
  });
}

export function pinIdentityFromLocator(
  locator: DocumentationLocator,
  revisionIdentity?: string,
): ObservationPinIdentity {
  if (locator.kind === "platform_document" && pinFollowsLiveDocumentHead(locator)) {
    throw new Error("application_baseline.pin.must_not_live_follow");
  }
  assertLocatorDoesNotLiveFollow(locator);
  const derived = revisionIdentityForLocator(locator);
  const revision = revisionIdentity?.trim() || derived;
  if (revision !== derived) {
    throw new Error("application_baseline.observation.pin_revision_mismatch");
  }
  return {
    locator,
    revisionIdentity: revision,
    ...("integrity" in locator && locator.integrity
      ? { integrity: locator.integrity }
      : {}),
  };
}

function requireNonEmpty(value: string | undefined, code: string): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    throw new Error(code);
  }
  return trimmed;
}

function assertCauseMatchesProvenance(
  cause: ObservationCause,
  kind: ObservationProvenanceKind,
): void {
  if (cause === "human" && kind !== "USER-PROVIDED") {
    throw new Error("application_baseline.observation.provenance_cause_mismatch");
  }
  if (cause === "deterministic_rule" && kind !== "OBSERVED") {
    throw new Error("application_baseline.observation.provenance_cause_mismatch");
  }
  if (cause === "heuristic" && kind !== "INFERRED") {
    throw new Error("application_baseline.observation.provenance_cause_mismatch");
  }
  if (cause === "ai_proposal" && kind !== "AI-PROPOSED") {
    throw new Error("application_baseline.observation.provenance_cause_mismatch");
  }
}

export function assertObservationProvenanceKind(
  kind: string,
): ObservationProvenanceKind {
  if (kind === "HUMAN-ACCEPTED") {
    throw new Error("application_baseline.observation.human_accepted_forbidden");
  }
  if (kind === "IMPORTED") {
    throw new Error("application_baseline.observation.imported_not_observation");
  }
  if (!isObservationProvenanceKind(kind)) {
    throw new Error("application_baseline.observation.provenance_invalid");
  }
  return kind;
}

export function assertObservationEvidenceEnvelope(
  observation: Pick<
    DocumentationObservation,
    "scope" | "statement" | "cause" | "provenance" | "evidence" | "recordedAt"
  >,
): void {
  requireNonEmpty(
    observation.statement,
    "application_baseline.observation.statement_required",
  );
  if (!isObservationScope(observation.scope)) {
    throw new Error("application_baseline.observation.scope_invalid");
  }
  if (!isObservationCause(observation.cause)) {
    throw new Error("application_baseline.observation.cause_invalid");
  }
  const provenanceKind = assertObservationProvenanceKind(observation.provenance.kind);
  assertCauseMatchesProvenance(observation.cause, provenanceKind);
  requireNonEmpty(
    observation.recordedAt,
    "application_baseline.observation.recorded_at_required",
  );

  const evidence = observation.evidence;
  if (evidence.extractionId) {
    asDocumentationExtractionId(evidence.extractionId);
  }
  if (evidence.conflictId) {
    asDocumentationConflictId(evidence.conflictId);
  }

  if (observation.cause === "human") {
    requireNonEmpty(
      observation.provenance.actorId,
      "application_baseline.observation.actor_required",
    );
  }
  if (observation.cause === "deterministic_rule") {
    requireNonEmpty(evidence.ruleId, "application_baseline.observation.rule_required");
  }
  if (observation.cause === "heuristic") {
    if (!evidence.ruleId?.trim() && !evidence.classifierId?.trim()) {
      throw new Error("application_baseline.observation.classifier_required");
    }
  }
  if (observation.cause === "ai_proposal") {
    requireNonEmpty(
      evidence.aiModel,
      "application_baseline.observation.ai_model_required",
    );
    requireNonEmpty(
      evidence.aiRunId,
      "application_baseline.observation.ai_run_required",
    );
  }

  if (observation.scope === "item") {
    if (!evidence.itemIds || evidence.itemIds.length < 1) {
      throw new Error("application_baseline.observation.item_required");
    }
    for (const itemId of evidence.itemIds) {
      asDocumentationItemId(itemId);
    }
    if (!evidence.pin) {
      throw new Error("application_baseline.observation.pin_required");
    }
  }
  if (observation.scope === "kind_group") {
    requireNonEmpty(
      evidence.kindGroup,
      "application_baseline.observation.kind_group_required",
    );
  }
  if (observation.scope === "set") {
    if (!evidence.documentationSetId) {
      throw new Error("application_baseline.observation.set_required");
    }
    asDocumentationSetId(evidence.documentationSetId);
  }
  if (observation.scope === "facet") {
    if (!evidence.facet || !isBaselineFacetId(evidence.facet)) {
      throw new Error("application_baseline.observation.facet_required");
    }
  }

  if (evidence.pin) {
    if (evidence.pin.locator.kind === "platform_document") {
      if (pinFollowsLiveDocumentHead(evidence.pin.locator)) {
        throw new Error("application_baseline.pin.must_not_live_follow");
      }
    }
    assertLocatorDoesNotLiveFollow(evidence.pin.locator);
    const derived = revisionIdentityForLocator(evidence.pin.locator);
    if (evidence.pin.revisionIdentity !== derived) {
      throw new Error("application_baseline.observation.pin_revision_mismatch");
    }
  }
}

export function assertSamePinSupersession(
  prior: DocumentationObservation,
  next: DocumentationObservation,
): void {
  if (prior.tenantId !== next.tenantId) {
    throw new Error("application_baseline.tenant.isolated");
  }
  if (prior.applicationId !== next.applicationId) {
    throw new Error("application_baseline.application.isolated");
  }
  if (prior.scope !== next.scope) {
    throw new Error("application_baseline.observation.supersession_scope_mismatch");
  }
  const priorPin = prior.evidence.pin;
  const nextPin = next.evidence.pin;
  if (priorPin || nextPin) {
    if (!priorPin || !nextPin) {
      throw new Error("application_baseline.observation.supersession_pin_mismatch");
    }
    if (observationPinIdentityKey(priorPin) !== observationPinIdentityKey(nextPin)) {
      throw new Error("application_baseline.observation.supersession_pin_mismatch");
    }
    return;
  }
  if (
    prior.scope === "kind_group" &&
    prior.evidence.kindGroup !== next.evidence.kindGroup
  ) {
    throw new Error("application_baseline.observation.supersession_scope_mismatch");
  }
  if (
    prior.scope === "set" &&
    prior.evidence.documentationSetId !== next.evidence.documentationSetId
  ) {
    throw new Error("application_baseline.observation.supersession_scope_mismatch");
  }
  if (prior.scope === "facet" && prior.evidence.facet !== next.evidence.facet) {
    throw new Error("application_baseline.observation.supersession_scope_mismatch");
  }
}

export function assertObservationImmutable(
  existing: DocumentationObservation,
  next: DocumentationObservation,
): void {
  if (existing.id !== next.id) {
    throw new Error("application_baseline.identity.immutable");
  }
  if (JSON.stringify(existing) !== JSON.stringify(next)) {
    throw new Error("application_baseline.observation.immutable");
  }
}

export function assertObservationPersistable(
  observation: DocumentationObservation,
): void {
  asDocumentationObservationId(observation.id);
  if (observation.supersedesObservationId) {
    asDocumentationObservationId(observation.supersedesObservationId);
    if (observation.supersedesObservationId === observation.id) {
      throw new Error("application_baseline.observation.supersession_self");
    }
  }
  assertObservationEvidenceEnvelope(observation);
}

export function evidenceFromFields(input: {
  readonly itemIds?: DocumentationObservationEvidence["itemIds"];
  readonly documentationSetId?: DocumentationObservationEvidence["documentationSetId"];
  readonly kindGroup?: string;
  readonly facet?: DocumentationObservationEvidence["facet"];
  readonly pin?: ObservationPinIdentity;
  readonly conflictId?: DocumentationObservationEvidence["conflictId"];
  readonly extractionId?: DocumentationObservationEvidence["extractionId"];
  readonly ruleId?: string;
  readonly classifierId?: string;
  readonly aiProposalId?: string;
  readonly aiProvider?: string;
  readonly aiModel?: string;
  readonly aiRunId?: string;
}): DocumentationObservationEvidence {
  return {
    ...(input.itemIds && input.itemIds.length > 0 ? { itemIds: input.itemIds } : {}),
    ...(input.documentationSetId
      ? { documentationSetId: input.documentationSetId }
      : {}),
    ...(input.kindGroup?.trim() ? { kindGroup: input.kindGroup.trim() } : {}),
    ...(input.facet ? { facet: input.facet } : {}),
    ...(input.pin ? { pin: input.pin } : {}),
    ...(input.conflictId ? { conflictId: input.conflictId } : {}),
    ...(input.extractionId ? { extractionId: input.extractionId } : {}),
    ...(input.ruleId?.trim() ? { ruleId: input.ruleId.trim() } : {}),
    ...(input.classifierId?.trim() ? { classifierId: input.classifierId.trim() } : {}),
    ...(input.aiProposalId?.trim() ? { aiProposalId: input.aiProposalId.trim() } : {}),
    ...(input.aiProvider?.trim() ? { aiProvider: input.aiProvider.trim() } : {}),
    ...(input.aiModel?.trim() ? { aiModel: input.aiModel.trim() } : {}),
    ...(input.aiRunId?.trim() ? { aiRunId: input.aiRunId.trim() } : {}),
  };
}
