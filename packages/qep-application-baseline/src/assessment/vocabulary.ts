/**
 * AB-02.3-C — deterministic assessment rule identities (C8).
 * These are not condition labels and not document-requirement templates.
 */
export const ASSESSMENT_RULE_IDS = {
  setNoItemsIdentified: "rule.assessment.set.no_items_identified",
  facetNoItemsIdentified: "rule.assessment.facet.no_items_identified",
  kindIdentified: "rule.assessment.kind.identified",
  kindNotIdentified: "rule.assessment.kind.not_identified",
  itemUnderstandingNotEstablished: "rule.assessment.item.understanding_not_established",
  itemRegisteredNotUnderstood: "rule.assessment.item.registered_not_content_understood",
  itemMetadataUnderstood: "rule.assessment.item.metadata_understood",
  itemContentUnderstood: "rule.assessment.item.content_understood",
  duplicateIntegrity: "rule.assessment.duplicate.integrity",
  multiplePinsSameDocument: "rule.assessment.document.multiple_pins",
  extractedLiteralConflict: "rule.assessment.conflict.extracted_literal",
} as const;

export type AssessmentRuleId =
  (typeof ASSESSMENT_RULE_IDS)[keyof typeof ASSESSMENT_RULE_IDS];

export const ASSESSMENT_RULE_ID_PREFIX = "rule.assessment." as const;

export function isAssessmentRuleId(value: string): value is AssessmentRuleId {
  return (Object.values(ASSESSMENT_RULE_IDS) as readonly string[]).includes(value);
}

export function isItemUnderstandingRule(ruleId: string): boolean {
  return (
    ruleId === ASSESSMENT_RULE_IDS.itemUnderstandingNotEstablished ||
    ruleId === ASSESSMENT_RULE_IDS.itemRegisteredNotUnderstood ||
    ruleId === ASSESSMENT_RULE_IDS.itemMetadataUnderstood ||
    ruleId === ASSESSMENT_RULE_IDS.itemContentUnderstood
  );
}

export function isKindIdentificationRule(ruleId: string): boolean {
  return (
    ruleId === ASSESSMENT_RULE_IDS.kindIdentified ||
    ruleId === ASSESSMENT_RULE_IDS.kindNotIdentified
  );
}
