import type {
  ApplicationBaselineVersion,
  DocumentationConflict,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  DocumentationSet,
} from "../models";
import { assertProvenanceNotErased } from "../guards";
import {
  assertConflictPersistable,
  assertFacetProvenancePreserved,
  assertFrozenVersionWrite,
  assertItemPersistable,
  assertSetMutationAllowed,
  assertSetPersistable,
  assertTenantApplicationMatch,
  assertVersionPersistable,
  membersEquivalent,
} from "./persistence-invariants";
import type { ApplicationBaselineRepository } from "./repository";
import {
  assertObservationImmutable,
  assertObservationPersistable,
  assertSamePinSupersession,
} from "../observations/invariants";
import {
  assertExtractionImmutable,
  assertExtractionPersistable,
  assertSamePinExtractionSupersession,
} from "../understanding/invariants";
import { observationPinIdentityKey } from "../observations/invariants";

export function createInMemoryApplicationBaselineRepository(): ApplicationBaselineRepository {
  const versions = new Map<string, ApplicationBaselineVersion>();
  const items = new Map<string, DocumentationItem>();
  const sets = new Map<string, DocumentationSet>();
  const conflicts = new Map<string, DocumentationConflict>();
  const observations = new Map<string, DocumentationObservation>();
  const extractions = new Map<string, DocumentationExtraction>();

  const getVersionRecord = (id: string) => versions.get(id);

  return {
    async getVersion(tenantId, versionId) {
      const row = getVersionRecord(String(versionId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listVersions(tenantId, applicationId) {
      return [...versions.values()]
        .filter(
          (row) => row.tenantId === tenantId && row.applicationId === applicationId,
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async getCurrentVersion(tenantId, applicationId) {
      return [...versions.values()].find(
        (row) =>
          row.tenantId === tenantId &&
          row.applicationId === applicationId &&
          row.current,
      );
    },
    async saveVersion(version) {
      assertVersionPersistable(version);
      const existing = getVersionRecord(version.id);
      if (existing) {
        assertFrozenVersionWrite(existing, version);
        assertFacetProvenancePreserved(existing, version);
      }
      if (version.current) {
        for (const [id, row] of versions) {
          if (
            row.tenantId === version.tenantId &&
            row.applicationId === version.applicationId &&
            row.current &&
            row.id !== version.id
          ) {
            versions.set(id, { ...row, current: false });
          }
        }
      }
      versions.set(version.id, version);
    },
    async getItem(tenantId, itemId) {
      const row = items.get(String(itemId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listItems(tenantId, applicationId) {
      return [...items.values()].filter(
        (row) => row.tenantId === tenantId && row.applicationId === applicationId,
      );
    },
    async saveItem(item) {
      assertItemPersistable(item);
      const existing = items.get(item.id);
      if (existing) {
        assertTenantApplicationMatch(existing, item);
        assertProvenanceNotErased(existing.provenance, item.provenance);
      }
      items.set(item.id, item);
    },
    async getSet(tenantId, setId) {
      const row = sets.get(String(setId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async getSetForVersion(tenantId, versionId) {
      return [...sets.values()].find(
        (row) => row.tenantId === tenantId && row.baselineVersionId === versionId,
      );
    },
    async saveSet(set) {
      assertSetPersistable(set);
      const version = getVersionRecord(set.baselineVersionId);
      if (!version || version.tenantId !== set.tenantId) {
        throw new Error("application_baseline.version.not_found");
      }
      const existing = sets.get(set.id);
      if (existing) {
        assertTenantApplicationMatch(existing, set);
      }
      assertSetMutationAllowed(version, existing, set);
      if (version.status === "accepted" || version.status === "superseded") {
        if (existing && membersEquivalent(existing.members, set.members)) {
          return;
        }
      }
      for (const member of set.members) {
        const item = items.get(member.itemId);
        if (
          !item ||
          item.tenantId !== set.tenantId ||
          item.applicationId !== set.applicationId
        ) {
          throw new Error("application_baseline.item.not_found");
        }
      }
      sets.set(set.id, set);
    },
    async getConflict(tenantId, conflictId) {
      const row = conflicts.get(String(conflictId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listConflicts(tenantId, applicationId) {
      return [...conflicts.values()].filter(
        (row) => row.tenantId === tenantId && row.applicationId === applicationId,
      );
    },
    async saveConflict(conflict) {
      assertConflictPersistable(conflict);
      const existing = conflicts.get(conflict.id);
      if (existing) {
        assertTenantApplicationMatch(existing, conflict);
      }
      const itemA = items.get(conflict.itemIdA);
      const itemB = items.get(conflict.itemIdB);
      if (
        !itemA ||
        !itemB ||
        itemA.tenantId !== conflict.tenantId ||
        itemB.tenantId !== conflict.tenantId ||
        itemA.applicationId !== conflict.applicationId ||
        itemB.applicationId !== conflict.applicationId
      ) {
        throw new Error("application_baseline.item.not_found");
      }
      conflicts.set(conflict.id, conflict);
    },
    async getObservation(tenantId, observationId) {
      const row = observations.get(String(observationId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listObservations(tenantId, applicationId) {
      return [...observations.values()]
        .filter(
          (row) => row.tenantId === tenantId && row.applicationId === applicationId,
        )
        .sort(
          (a, b) =>
            a.recordedAt.localeCompare(b.recordedAt) || a.id.localeCompare(b.id),
        );
    },
    async saveObservation(observation) {
      assertObservationPersistable(observation);
      const existing = observations.get(observation.id);
      if (existing) {
        assertTenantApplicationMatch(existing, observation);
        assertObservationImmutable(existing, observation);
        return;
      }
      if (observation.supersedesObservationId) {
        const prior = observations.get(observation.supersedesObservationId);
        if (!prior || prior.tenantId !== observation.tenantId) {
          throw new Error("application_baseline.observation.not_found");
        }
        assertSamePinSupersession(prior, observation);
      }
      if (observation.evidence.itemIds) {
        for (const itemId of observation.evidence.itemIds) {
          const item = items.get(itemId);
          if (
            !item ||
            item.tenantId !== observation.tenantId ||
            item.applicationId !== observation.applicationId
          ) {
            throw new Error("application_baseline.item.not_found");
          }
        }
      }
      if (observation.evidence.documentationSetId) {
        const set = sets.get(observation.evidence.documentationSetId);
        if (
          !set ||
          set.tenantId !== observation.tenantId ||
          set.applicationId !== observation.applicationId
        ) {
          throw new Error("application_baseline.set.not_found");
        }
      }
      if (observation.evidence.conflictId) {
        const conflict = conflicts.get(observation.evidence.conflictId);
        if (
          !conflict ||
          conflict.tenantId !== observation.tenantId ||
          conflict.applicationId !== observation.applicationId
        ) {
          throw new Error("application_baseline.conflict.not_found");
        }
      }
      if (observation.evidence.extractionId) {
        const extraction = extractions.get(observation.evidence.extractionId);
        if (
          !extraction ||
          extraction.tenantId !== observation.tenantId ||
          extraction.applicationId !== observation.applicationId
        ) {
          throw new Error("application_baseline.extraction.not_found");
        }
        if (
          observation.evidence.pin &&
          observationPinIdentityKey(extraction.pin) !==
            observationPinIdentityKey(observation.evidence.pin)
        ) {
          throw new Error("application_baseline.observation.extraction_pin_mismatch");
        }
      }
      observations.set(observation.id, observation);
    },
    async getExtraction(tenantId, extractionId) {
      const row = extractions.get(String(extractionId));
      return row?.tenantId === tenantId ? row : undefined;
    },
    async listExtractions(tenantId, applicationId) {
      return [...extractions.values()]
        .filter(
          (row) => row.tenantId === tenantId && row.applicationId === applicationId,
        )
        .sort(
          (a, b) =>
            a.extractedAt.localeCompare(b.extractedAt) || a.id.localeCompare(b.id),
        );
    },
    async saveExtraction(extraction) {
      assertExtractionPersistable(extraction);
      const existing = extractions.get(extraction.id);
      if (existing) {
        assertTenantApplicationMatch(existing, extraction);
        assertExtractionImmutable(existing, extraction);
        return;
      }
      const item = items.get(extraction.itemId);
      if (
        !item ||
        item.tenantId !== extraction.tenantId ||
        item.applicationId !== extraction.applicationId
      ) {
        throw new Error("application_baseline.item.not_found");
      }
      if (extraction.supersedesExtractionId) {
        const prior = extractions.get(extraction.supersedesExtractionId);
        if (!prior || prior.tenantId !== extraction.tenantId) {
          throw new Error("application_baseline.extraction.not_found");
        }
        assertSamePinExtractionSupersession(prior, extraction);
      }
      extractions.set(extraction.id, extraction);
    },
  };
}
