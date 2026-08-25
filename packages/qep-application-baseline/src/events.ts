/**
 * Event contract keys (Document 029). Publishers are AB-FND-03.
 * Stubs live under `events/qep/`.
 */

export const APPLICATION_BASELINE_EVENT_KEYS = {
  draftCreated: "qep.application_baseline.draft_created",
  facetRecorded: "qep.application_baseline.facet_recorded",
  itemAssociated: "qep.documentation_item.associated",
  membershipPinned: "qep.documentation_set.membership_pinned",
  conflictRecorded: "qep.documentation_conflict.recorded",
  observationRecorded: "qep.documentation_observation.recorded",
  extractionRecorded: "qep.documentation_extraction.recorded",
  assessmentCompleted: "qep.documentation_assessment.completed",
  humanAccepted: "qep.application_baseline.human_accepted",
  intentAccepted: "qep.application_intent.accepted",
  documentationAccepted: "qep.application_documentation.accepted",
  qualityContextAccepted: "qep.application_quality_context.accepted",
  superseded: "qep.application_baseline.superseded",
} as const;

export type ApplicationBaselineEventKey =
  (typeof APPLICATION_BASELINE_EVENT_KEYS)[keyof typeof APPLICATION_BASELINE_EVENT_KEYS];

export const APPLICATION_BASELINE_EVENT_MANIFEST_IDS = [
  "qep-application-baseline-draft-created",
  "qep-application-baseline-facet-recorded",
  "qep-documentation-item-associated",
  "qep-documentation-set-membership-pinned",
  "qep-documentation-conflict-recorded",
  "qep-documentation-observation-recorded",
  "qep-documentation-extraction-recorded",
  "qep-documentation-assessment-completed",
  "qep-application-baseline-human-accepted",
  "qep-application-intent-accepted",
  "qep-application-documentation-accepted",
  "qep-application-quality-context-accepted",
  "qep-application-baseline-superseded",
] as const;
