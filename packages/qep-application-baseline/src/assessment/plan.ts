import type { DocumentationExtraction } from "../models";
import { observationPinIdentityKey } from "../observations/invariants";
import type { ObservationPinIdentity } from "../models";
import type { DocumentationItem, DocumentationSet } from "../models";
import {
  ASSESSMENT_RULE_IDS,
  isItemUnderstandingRule,
  isKindIdentificationRule,
} from "./vocabulary";
import { differingLiteralPaths } from "./literals";

export type PlannedAssessmentObservation = {
  readonly subjectKey: string;
  readonly scope: "item" | "kind_group" | "set" | "facet";
  readonly statement: string;
  readonly ruleId: string;
  readonly itemIds?: readonly string[];
  readonly documentationSetId?: string;
  readonly kindGroup?: string;
  readonly facet?: "documentation";
  readonly pin?: ObservationPinIdentity;
  readonly extractionId?: string;
  readonly conflictKey?: string;
};

export type PlannedAssessmentConflict = {
  readonly key: string;
  readonly itemIdA: string;
  readonly itemIdB: string;
  readonly assessment: string;
  readonly kindGroup: string;
  readonly pinA: ObservationPinIdentity;
  readonly pinB: ObservationPinIdentity;
  readonly extractionIdA: string;
  readonly extractionIdB: string;
};

export type DocumentationAssessmentPlan = {
  readonly observations: readonly PlannedAssessmentObservation[];
  readonly conflicts: readonly PlannedAssessmentConflict[];
  readonly setCondition?: "absent";
  readonly documentationFacetCondition?: "absent";
};

function latestExtractionForPin(
  extractions: readonly DocumentationExtraction[],
  itemId: string,
  pin: ObservationPinIdentity,
): DocumentationExtraction | undefined {
  const pinKey = observationPinIdentityKey(pin);
  return [...extractions]
    .filter(
      (row) => row.itemId === itemId && observationPinIdentityKey(row.pin) === pinKey,
    )
    .sort(
      (a, b) => a.extractedAt.localeCompare(b.extractedAt) || a.id.localeCompare(b.id),
    )
    .at(-1);
}

function conflictKey(itemIdA: string, itemIdB: string): string {
  return [itemIdA, itemIdB].sort().join("::");
}

function structuredValue(extraction: DocumentationExtraction): unknown | undefined {
  if (extraction.understandingState !== "content_understood") return undefined;
  if (extraction.artefact?.kind === "json" || extraction.artefact?.kind === "yaml") {
    return extraction.artefact.value;
  }
  return undefined;
}

export function planDocumentationAssessment(input: {
  readonly documentationSet: DocumentationSet;
  readonly items: readonly DocumentationItem[];
  readonly extractions: readonly DocumentationExtraction[];
  readonly kindGroup?: string;
}): DocumentationAssessmentPlan {
  const itemsById = new Map(input.items.map((item) => [item.id, item]));
  const members = input.documentationSet.members.map((member) => {
    const item = itemsById.get(member.itemId);
    const pin: ObservationPinIdentity = {
      locator: member.pin.locator,
      revisionIdentity: member.pin.revisionIdentity,
      ...(member.pin.integrity ? { integrity: member.pin.integrity } : {}),
    };
    return { member, item, pin };
  });
  const observations: PlannedAssessmentObservation[] = [];
  const conflicts: PlannedAssessmentConflict[] = [];

  if (members.length === 0) {
    observations.push({
      subjectKey: `set:${input.documentationSet.id}:${ASSESSMENT_RULE_IDS.setNoItemsIdentified}`,
      scope: "set",
      statement:
        "No governed documentation items have been identified in this documentation set.",
      ruleId: ASSESSMENT_RULE_IDS.setNoItemsIdentified,
      documentationSetId: input.documentationSet.id,
    });
    observations.push({
      subjectKey: `facet:documentation:${ASSESSMENT_RULE_IDS.facetNoItemsIdentified}`,
      scope: "facet",
      statement:
        "No governed documentation items have been identified for the documentation facet.",
      ruleId: ASSESSMENT_RULE_IDS.facetNoItemsIdentified,
      facet: "documentation",
    });
    const kindGroup = input.kindGroup?.trim();
    if (kindGroup) {
      observations.push({
        subjectKey: `kind:${kindGroup}:${ASSESSMENT_RULE_IDS.kindNotIdentified}`,
        scope: "kind_group",
        statement: `No ${kindGroup} documentation has been identified in the governed documentation set.`,
        ruleId: ASSESSMENT_RULE_IDS.kindNotIdentified,
        kindGroup,
        documentationSetId: input.documentationSet.id,
      });
    }
    return {
      observations,
      conflicts,
      setCondition: "absent",
      documentationFacetCondition: "absent",
    };
  }

  const presentKinds = new Set(
    members
      .map((row) => row.item?.kind)
      .filter((kind): kind is string => Boolean(kind)),
  );
  for (const kind of [...presentKinds].sort()) {
    observations.push({
      subjectKey: `kind:${kind}:${ASSESSMENT_RULE_IDS.kindIdentified}`,
      scope: "kind_group",
      statement: `${kind} documentation has been identified in the governed documentation set.`,
      ruleId: ASSESSMENT_RULE_IDS.kindIdentified,
      kindGroup: kind,
      documentationSetId: input.documentationSet.id,
    });
  }
  const requestedKind = input.kindGroup?.trim();
  if (requestedKind && !presentKinds.has(requestedKind)) {
    observations.push({
      subjectKey: `kind:${requestedKind}:${ASSESSMENT_RULE_IDS.kindNotIdentified}`,
      scope: "kind_group",
      statement: `No ${requestedKind} documentation has been identified in the governed documentation set.`,
      ruleId: ASSESSMENT_RULE_IDS.kindNotIdentified,
      kindGroup: requestedKind,
      documentationSetId: input.documentationSet.id,
    });
  }

  for (const row of members) {
    if (!row.item) continue;
    const extraction = latestExtractionForPin(input.extractions, row.item.id, row.pin);
    if (!extraction) {
      observations.push({
        subjectKey: `item-understanding:${row.item.id}:${observationPinIdentityKey(row.pin)}`,
        scope: "item",
        statement:
          "This documentation pin is registered. Content understanding has not been established.",
        ruleId: ASSESSMENT_RULE_IDS.itemUnderstandingNotEstablished,
        itemIds: [row.item.id],
        pin: row.pin,
      });
      continue;
    }
    if (extraction.understandingState === "registered_not_content_understood") {
      observations.push({
        subjectKey: `item-understanding:${row.item.id}:${observationPinIdentityKey(row.pin)}`,
        scope: "item",
        statement:
          "APZQEP has registered this documentation pin but has not understood its content. That is not a judgement that the document is poor.",
        ruleId: ASSESSMENT_RULE_IDS.itemRegisteredNotUnderstood,
        itemIds: [row.item.id],
        pin: row.pin,
        extractionId: extraction.id,
      });
      continue;
    }
    if (extraction.understandingState === "metadata_understood") {
      observations.push({
        subjectKey: `item-understanding:${row.item.id}:${observationPinIdentityKey(row.pin)}`,
        scope: "item",
        statement:
          "APZQEP can establish metadata for this documentation pin but has not understood its substantive content.",
        ruleId: ASSESSMENT_RULE_IDS.itemMetadataUnderstood,
        itemIds: [row.item.id],
        pin: row.pin,
        extractionId: extraction.id,
      });
      continue;
    }
    observations.push({
      subjectKey: `item-understanding:${row.item.id}:${observationPinIdentityKey(row.pin)}`,
      scope: "item",
      statement:
        "APZQEP understood extractable content from this documentation pin. That does not mean the content is correct, complete, current, consistent, authoritative, or accepted.",
      ruleId: ASSESSMENT_RULE_IDS.itemContentUnderstood,
      itemIds: [row.item.id],
      pin: row.pin,
      extractionId: extraction.id,
    });
  }

  const byIntegrity = new Map<string, typeof members>();
  for (const row of members) {
    const hex = row.pin.integrity?.hex ?? row.item?.locator.integrity?.hex;
    if (!hex) continue;
    const list = byIntegrity.get(hex) ?? [];
    list.push(row);
    byIntegrity.set(hex, list);
  }
  for (const [hex, group] of [...byIntegrity.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const uniqueItems = [
      ...new Set(group.map((row) => row.item?.id).filter(Boolean)),
    ] as string[];
    if (uniqueItems.length < 2) continue;
    observations.push({
      subjectKey: `duplicate:${hex}`,
      scope: "set",
      statement:
        "Multiple governed documentation items share the same integrity pin. Duplicate governed material has been identified; this is not a quality score.",
      ruleId: ASSESSMENT_RULE_IDS.duplicateIntegrity,
      documentationSetId: input.documentationSet.id,
      itemIds: uniqueItems.sort(),
    });
  }

  const byDocumentId = new Map<string, typeof members>();
  for (const row of members) {
    if (row.pin.locator.kind !== "platform_document") continue;
    const list = byDocumentId.get(row.pin.locator.documentId) ?? [];
    list.push(row);
    byDocumentId.set(row.pin.locator.documentId, list);
  }
  for (const [documentId, group] of [...byDocumentId.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const versionIds = new Set(
      group.flatMap((row) =>
        row.pin.locator.kind === "platform_document" ? [row.pin.locator.versionId] : [],
      ),
    );
    if (versionIds.size < 2) continue;
    const itemIds = [
      ...new Set(group.flatMap((row) => (row.item ? [row.item.id] : []))),
    ].sort();
    observations.push({
      subjectKey: `multi-pin:${documentId}`,
      scope: "set",
      statement:
        "Multiple pins of the same platform document are present in the governed documentation set. The existence of more than one pin does not by itself mean a document is outdated.",
      ruleId: ASSESSMENT_RULE_IDS.multiplePinsSameDocument,
      documentationSetId: input.documentationSet.id,
      itemIds,
    });
  }

  const structured = members
    .map((row) => {
      if (!row.item) return undefined;
      const extraction = latestExtractionForPin(
        input.extractions,
        row.item.id,
        row.pin,
      );
      if (!extraction) return undefined;
      const value = structuredValue(extraction);
      if (value === undefined) return undefined;
      return { row, extraction, value };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  for (let i = 0; i < structured.length; i += 1) {
    for (let j = i + 1; j < structured.length; j += 1) {
      const left = structured[i]!;
      const right = structured[j]!;
      if (left.row.item?.kind !== right.row.item?.kind) continue;
      const paths = differingLiteralPaths(left.value, right.value);
      if (paths.length === 0) continue;
      const shown = paths.slice(0, 5).join(", ");
      const key = conflictKey(left.row.item!.id, right.row.item!.id);
      conflicts.push({
        key,
        itemIdA: left.row.item!.id,
        itemIdB: right.row.item!.id,
        kindGroup: left.row.item!.kind,
        pinA: left.row.pin,
        pinB: right.row.pin,
        extractionIdA: left.extraction.id,
        extractionIdB: right.extraction.id,
        assessment: `Extracted literals differ at ${shown}. APZQEP records the disagreement and does not decide which document is correct.`,
      });
      observations.push({
        subjectKey: `conflict:${key}`,
        scope: "kind_group",
        statement: `Deterministic extracted literals for ${left.row.item!.kind} documentation disagree. This records a conflict; it does not choose a winner.`,
        ruleId: ASSESSMENT_RULE_IDS.extractedLiteralConflict,
        kindGroup: left.row.item!.kind,
        itemIds: [left.row.item!.id, right.row.item!.id].sort(),
        conflictKey: key,
        documentationSetId: input.documentationSet.id,
      });
    }
  }

  return { observations, conflicts };
}

export function pinKeysEqual(
  left?: ObservationPinIdentity,
  right?: ObservationPinIdentity,
): boolean {
  if (!left && !right) return true;
  if (!left || !right) return false;
  return observationPinIdentityKey(left) === observationPinIdentityKey(right);
}

export function observationMatchesPlan(
  observation: {
    readonly scope: PlannedAssessmentObservation["scope"];
    readonly statement: string;
    readonly evidence: {
      readonly ruleId?: string;
      readonly itemIds?: readonly string[];
      readonly documentationSetId?: string;
      readonly kindGroup?: string;
      readonly facet?: string;
      readonly pin?: ObservationPinIdentity;
      readonly extractionId?: string;
    };
  },
  planned: PlannedAssessmentObservation,
): boolean {
  return (
    observation.scope === planned.scope &&
    observation.statement === planned.statement &&
    observation.evidence.ruleId === planned.ruleId &&
    (observation.evidence.extractionId ?? null) === (planned.extractionId ?? null) &&
    (observation.evidence.kindGroup ?? null) === (planned.kindGroup ?? null) &&
    (observation.evidence.facet ?? null) === (planned.facet ?? null) &&
    (observation.evidence.documentationSetId ?? null) ===
      (planned.documentationSetId ?? null) &&
    JSON.stringify([...(observation.evidence.itemIds ?? [])].sort()) ===
      JSON.stringify([...(planned.itemIds ?? [])].sort()) &&
    pinKeysEqual(observation.evidence.pin, planned.pin)
  );
}

export function observationSameSubject(
  observation: {
    readonly scope: PlannedAssessmentObservation["scope"];
    readonly evidence: {
      readonly ruleId?: string;
      readonly itemIds?: readonly string[];
      readonly documentationSetId?: string;
      readonly kindGroup?: string;
      readonly facet?: string;
      readonly pin?: ObservationPinIdentity;
    };
  },
  planned: PlannedAssessmentObservation,
): boolean {
  if (isItemUnderstandingRule(planned.ruleId)) {
    return (
      isItemUnderstandingRule(observation.evidence.ruleId ?? "") &&
      observation.scope === "item" &&
      pinKeysEqual(observation.evidence.pin, planned.pin) &&
      observation.evidence.itemIds?.[0] === planned.itemIds?.[0]
    );
  }
  if (isKindIdentificationRule(planned.ruleId)) {
    return (
      isKindIdentificationRule(observation.evidence.ruleId ?? "") &&
      observation.scope === "kind_group" &&
      (observation.evidence.kindGroup ?? null) === (planned.kindGroup ?? null) &&
      (observation.evidence.documentationSetId ?? null) ===
        (planned.documentationSetId ?? null)
    );
  }
  return (
    observation.scope === planned.scope &&
    observation.evidence.ruleId === planned.ruleId &&
    (observation.evidence.kindGroup ?? null) === (planned.kindGroup ?? null) &&
    (observation.evidence.facet ?? null) === (planned.facet ?? null) &&
    (observation.evidence.documentationSetId ?? null) ===
      (planned.documentationSetId ?? null) &&
    JSON.stringify([...(observation.evidence.itemIds ?? [])].sort()) ===
      JSON.stringify([...(planned.itemIds ?? [])].sort()) &&
    pinKeysEqual(observation.evidence.pin, planned.pin)
  );
}

export function plannedObservationReuseKey(
  planned: PlannedAssessmentObservation,
): string {
  return JSON.stringify({
    subjectKey: planned.subjectKey,
    statement: planned.statement,
    ruleId: planned.ruleId,
    extractionId: planned.extractionId ?? null,
    conflictKey: planned.conflictKey ?? null,
    itemIds: planned.itemIds ?? null,
  });
}

export { isItemUnderstandingRule };
