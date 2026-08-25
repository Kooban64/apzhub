import {
  getDatabaseExecutor,
  qepApplicationBaselineFacet,
  qepApplicationBaselineVersion,
  qepDocumentationConflict,
  qepDocumentationExtraction,
  qepDocumentationItem,
  qepDocumentationObservation,
  qepDocumentationSet,
  qepDocumentationSetMember,
  type DatabaseExecutor,
} from "@apzhub/config";
import { and, desc, eq, ne } from "drizzle-orm";

import { BASELINE_FACET_IDS } from "../../vocabulary";
import { assertProvenanceNotErased } from "../../guards";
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
} from "../../application/persistence-invariants";
import type { ApplicationBaselineRepository } from "../../application/repository";
import {
  artefactToStored,
  assembleFacets,
  evidenceToStored,
  facetRowId,
  locatorToRecord,
  memberLocatorKind,
  memberRowId,
  parseLocator,
  payloadFromFacet,
  pinIntegrity,
  provenanceToStored,
  toConflict,
  toExtraction,
  toItem,
  toMember,
  toObservation,
  toSet,
  toVersion,
} from "../../application/mapping";
import {
  assertObservationImmutable,
  assertObservationPersistable,
  assertSamePinSupersession,
  observationPinIdentityKey,
} from "../../observations/invariants";
import {
  assertExtractionImmutable,
  assertExtractionPersistable,
  assertSamePinExtractionSupersession,
} from "../../understanding/invariants";
import type { ApplicationBaselineVersion } from "../../models";

function actorStamp(
  provenance: readonly { readonly actorId?: string; readonly recordedAt: string }[],
): {
  at: Date;
  by: string;
} {
  const first = provenance[0];
  return {
    at: new Date(first?.recordedAt ?? new Date().toISOString()),
    by: first?.actorId ?? "system",
  };
}

export function createPostgresApplicationBaselineRepository(
  db: DatabaseExecutor,
): ApplicationBaselineRepository {
  const exec = () => getDatabaseExecutor(db);

  async function loadFacets(versionId: string) {
    return exec()
      .select()
      .from(qepApplicationBaselineFacet)
      .where(eq(qepApplicationBaselineFacet.baselineVersionId, versionId));
  }

  async function loadVersion(
    tenantId: string,
    versionId: string,
  ): Promise<ApplicationBaselineVersion | undefined> {
    const rows = await exec()
      .select()
      .from(qepApplicationBaselineVersion)
      .where(
        and(
          eq(qepApplicationBaselineVersion.tenantId, tenantId),
          eq(qepApplicationBaselineVersion.id, versionId),
        ),
      )
      .limit(1);
    const row = rows[0];
    if (!row) return undefined;
    const facetRows = await loadFacets(row.id);
    return toVersion({
      ...row,
      facets: assembleFacets(
        facetRows.map((facet) => ({
          facet: facet.facet,
          authority: facet.authority,
          condition: facet.condition,
          provenanceJson: facet.provenanceJson,
          payloadJson: facet.payloadJson,
        })),
      ),
    });
  }

  async function insertFacets(version: ApplicationBaselineVersion): Promise<void> {
    for (const facetId of BASELINE_FACET_IDS) {
      const facet = version.facets[facetId];
      await exec()
        .insert(qepApplicationBaselineFacet)
        .values({
          id: facetRowId(version.id, facetId),
          tenantId: version.tenantId,
          applicationId: version.applicationId,
          baselineVersionId: version.id,
          facet: facetId,
          authority: facet.authority,
          condition: facet.condition ?? null,
          provenanceJson: provenanceToStored(facet.provenance),
          payloadJson: payloadFromFacet(facet),
        });
    }
  }

  async function replaceFacets(version: ApplicationBaselineVersion): Promise<void> {
    await exec()
      .delete(qepApplicationBaselineFacet)
      .where(eq(qepApplicationBaselineFacet.baselineVersionId, version.id));
    await insertFacets(version);
  }

  async function loadSetBy(where: ReturnType<typeof and>) {
    const setRows = await exec()
      .select()
      .from(qepDocumentationSet)
      .where(where)
      .limit(1);
    const set = setRows[0];
    if (!set) return undefined;
    const memberRows = await exec()
      .select()
      .from(qepDocumentationSetMember)
      .where(eq(qepDocumentationSetMember.documentationSetId, set.id));
    return toSet({
      ...set,
      members: memberRows.map((row) =>
        toMember({
          itemId: row.itemId,
          locatorJson: row.locatorJson,
          revisionIdentity: row.revisionIdentity,
          integrityAlgorithm: row.integrityAlgorithm,
          integrityHex: row.integrityHex,
          pinnedAt: row.pinnedAt,
        }),
      ),
    });
  }

  return {
    async getVersion(tenantId, versionId) {
      return loadVersion(tenantId, String(versionId));
    },
    async listVersions(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepApplicationBaselineVersion)
        .where(
          and(
            eq(qepApplicationBaselineVersion.tenantId, tenantId),
            eq(qepApplicationBaselineVersion.applicationId, applicationId),
          ),
        )
        .orderBy(desc(qepApplicationBaselineVersion.createdAt));
      const result: ApplicationBaselineVersion[] = [];
      for (const row of rows) {
        const loaded = await loadVersion(tenantId, row.id);
        if (loaded) result.push(loaded);
      }
      return result;
    },
    async getCurrentVersion(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepApplicationBaselineVersion)
        .where(
          and(
            eq(qepApplicationBaselineVersion.tenantId, tenantId),
            eq(qepApplicationBaselineVersion.applicationId, applicationId),
            eq(qepApplicationBaselineVersion.current, true),
          ),
        )
        .limit(1);
      return rows[0] ? loadVersion(tenantId, rows[0].id) : undefined;
    },
    async saveVersion(version) {
      assertVersionPersistable(version);
      const existingById = await exec()
        .select()
        .from(qepApplicationBaselineVersion)
        .where(eq(qepApplicationBaselineVersion.id, version.id))
        .limit(1);
      const existingRow = existingById[0];
      if (existingRow && existingRow.tenantId !== version.tenantId) {
        throw new Error("application_baseline.tenant.isolated");
      }
      const existing = existingRow
        ? await loadVersion(existingRow.tenantId, existingRow.id)
        : undefined;
      if (existing) {
        assertFrozenVersionWrite(existing, version);
        assertFacetProvenancePreserved(existing, version);
      }
      if (version.current) {
        await exec()
          .update(qepApplicationBaselineVersion)
          .set({ current: false })
          .where(
            and(
              eq(qepApplicationBaselineVersion.tenantId, version.tenantId),
              eq(qepApplicationBaselineVersion.applicationId, version.applicationId),
              eq(qepApplicationBaselineVersion.current, true),
              ne(qepApplicationBaselineVersion.id, version.id),
            ),
          );
      }
      const values = {
        id: version.id,
        tenantId: version.tenantId,
        applicationId: version.applicationId,
        status: version.status,
        current: version.current,
        documentationSetId: version.documentationSetId ?? null,
        createdAt: new Date(version.createdAt),
        createdBy: version.createdBy,
        acceptedAt: version.acceptedAt ? new Date(version.acceptedAt) : null,
        acceptedBy: version.acceptedBy ?? null,
        supersededAt: version.supersededAt ? new Date(version.supersededAt) : null,
      };
      if (existingRow) {
        if (existing?.status === "draft") {
          await replaceFacets(version);
        }
        await exec()
          .update(qepApplicationBaselineVersion)
          .set({
            status: values.status,
            current: values.current,
            documentationSetId: values.documentationSetId,
            acceptedAt: values.acceptedAt,
            acceptedBy: values.acceptedBy,
            supersededAt: values.supersededAt,
          })
          .where(eq(qepApplicationBaselineVersion.id, version.id));
      } else {
        await exec().insert(qepApplicationBaselineVersion).values(values);
        await insertFacets(version);
      }
    },
    async getItem(tenantId, itemId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationItem)
        .where(
          and(
            eq(qepDocumentationItem.tenantId, tenantId),
            eq(qepDocumentationItem.id, String(itemId)),
          ),
        )
        .limit(1);
      return rows[0] ? toItem(rows[0]) : undefined;
    },
    async listItems(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationItem)
        .where(
          and(
            eq(qepDocumentationItem.tenantId, tenantId),
            eq(qepDocumentationItem.applicationId, applicationId),
          ),
        );
      return rows.map(toItem);
    },
    async saveItem(item) {
      assertItemPersistable(item);
      parseLocator(locatorToRecord(item.locator));
      const existingRows = await exec()
        .select()
        .from(qepDocumentationItem)
        .where(eq(qepDocumentationItem.id, item.id))
        .limit(1);
      const existingRow = existingRows[0];
      if (existingRow && existingRow.tenantId !== item.tenantId) {
        throw new Error("application_baseline.tenant.isolated");
      }
      if (existingRow) {
        const existing = toItem(existingRow);
        assertTenantApplicationMatch(existing, item);
        assertProvenanceNotErased(existing.provenance, item.provenance);
      }
      const stamp = actorStamp(item.provenance);
      const values = {
        id: item.id,
        tenantId: item.tenantId,
        applicationId: item.applicationId,
        kind: item.kind,
        locatorKind: item.locator.kind,
        locatorJson: locatorToRecord(item.locator),
        authority: item.authority,
        condition: item.condition ?? null,
        provenanceJson: provenanceToStored(item.provenance),
        claims: item.claims ?? null,
        origin: item.origin ?? null,
        supersedesItemId: item.supersedesItemId ?? null,
        current: item.current,
        createdAt: existingRow?.createdAt ?? stamp.at,
        createdBy: existingRow?.createdBy ?? stamp.by,
        updatedAt: new Date(),
        updatedBy: item.provenance[item.provenance.length - 1]?.actorId ?? stamp.by,
      };
      if (existingRow) {
        await exec()
          .update(qepDocumentationItem)
          .set({
            kind: values.kind,
            locatorKind: values.locatorKind,
            locatorJson: values.locatorJson,
            authority: values.authority,
            condition: values.condition,
            provenanceJson: values.provenanceJson,
            claims: values.claims,
            origin: values.origin,
            supersedesItemId: values.supersedesItemId,
            current: values.current,
            updatedAt: values.updatedAt,
            updatedBy: values.updatedBy,
          })
          .where(eq(qepDocumentationItem.id, item.id));
        return;
      }
      await exec().insert(qepDocumentationItem).values(values);
    },
    async getSet(tenantId, setId) {
      return loadSetBy(
        and(
          eq(qepDocumentationSet.tenantId, tenantId),
          eq(qepDocumentationSet.id, String(setId)),
        ),
      );
    },
    async getSetForVersion(tenantId, versionId) {
      return loadSetBy(
        and(
          eq(qepDocumentationSet.tenantId, tenantId),
          eq(qepDocumentationSet.baselineVersionId, String(versionId)),
        ),
      );
    },
    async saveSet(set) {
      assertSetPersistable(set);
      const version = await loadVersion(set.tenantId, set.baselineVersionId);
      if (!version) {
        throw new Error("application_baseline.version.not_found");
      }
      const existing = await loadSetBy(
        and(
          eq(qepDocumentationSet.tenantId, set.tenantId),
          eq(qepDocumentationSet.id, set.id),
        ),
      );
      if (existing) {
        assertTenantApplicationMatch(existing, set);
      }
      assertSetMutationAllowed(version, existing, set);
      if (
        (version.status === "accepted" || version.status === "superseded") &&
        existing &&
        membersEquivalent(existing.members, set.members)
      ) {
        return;
      }
      for (const member of set.members) {
        const itemRows = await exec()
          .select()
          .from(qepDocumentationItem)
          .where(
            and(
              eq(qepDocumentationItem.tenantId, set.tenantId),
              eq(qepDocumentationItem.id, member.itemId),
              eq(qepDocumentationItem.applicationId, set.applicationId),
            ),
          )
          .limit(1);
        if (!itemRows[0]) {
          throw new Error("application_baseline.item.not_found");
        }
      }
      const stamp = actorStamp([]);
      if (existing) {
        await exec()
          .update(qepDocumentationSet)
          .set({
            condition: set.condition ?? null,
            baselineVersionId: set.baselineVersionId,
          })
          .where(eq(qepDocumentationSet.id, set.id));
        await exec()
          .delete(qepDocumentationSetMember)
          .where(eq(qepDocumentationSetMember.documentationSetId, set.id));
      } else {
        await exec()
          .insert(qepDocumentationSet)
          .values({
            id: set.id,
            tenantId: set.tenantId,
            applicationId: set.applicationId,
            baselineVersionId: set.baselineVersionId,
            condition: set.condition ?? null,
            createdAt: stamp.at,
            createdBy: stamp.by,
          });
      }
      for (const member of set.members) {
        const integrity = pinIntegrity(member.pin);
        await exec()
          .insert(qepDocumentationSetMember)
          .values({
            id: memberRowId(set.id, member.itemId),
            tenantId: set.tenantId,
            applicationId: set.applicationId,
            documentationSetId: set.id,
            itemId: member.itemId,
            locatorKind: memberLocatorKind(member),
            locatorJson: locatorToRecord(member.pin.locator),
            revisionIdentity: member.pin.revisionIdentity,
            integrityAlgorithm: integrity.integrityAlgorithm,
            integrityHex: integrity.integrityHex,
            pinnedAt: new Date(member.pin.pinnedAt),
          });
      }
    },
    async getConflict(tenantId, conflictId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationConflict)
        .where(
          and(
            eq(qepDocumentationConflict.tenantId, tenantId),
            eq(qepDocumentationConflict.id, String(conflictId)),
          ),
        )
        .limit(1);
      return rows[0] ? toConflict(rows[0]) : undefined;
    },
    async listConflicts(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationConflict)
        .where(
          and(
            eq(qepDocumentationConflict.tenantId, tenantId),
            eq(qepDocumentationConflict.applicationId, applicationId),
          ),
        );
      return rows.map(toConflict);
    },
    async saveConflict(conflict) {
      assertConflictPersistable(conflict);
      const existingRows = await exec()
        .select()
        .from(qepDocumentationConflict)
        .where(eq(qepDocumentationConflict.id, conflict.id))
        .limit(1);
      const existingRow = existingRows[0];
      if (existingRow && existingRow.tenantId !== conflict.tenantId) {
        throw new Error("application_baseline.tenant.isolated");
      }
      if (existingRow) {
        assertTenantApplicationMatch(toConflict(existingRow), conflict);
      }
      for (const itemId of [conflict.itemIdA, conflict.itemIdB]) {
        const itemRows = await exec()
          .select()
          .from(qepDocumentationItem)
          .where(
            and(
              eq(qepDocumentationItem.tenantId, conflict.tenantId),
              eq(qepDocumentationItem.id, itemId),
              eq(qepDocumentationItem.applicationId, conflict.applicationId),
            ),
          )
          .limit(1);
        if (!itemRows[0]) {
          throw new Error("application_baseline.item.not_found");
        }
      }
      const stamp = actorStamp(conflict.provenance);
      const values = {
        id: conflict.id,
        tenantId: conflict.tenantId,
        applicationId: conflict.applicationId,
        itemIdA: conflict.itemIdA,
        itemIdB: conflict.itemIdB,
        assessment: conflict.assessment,
        provenanceJson: provenanceToStored(conflict.provenance),
        createdAt: existingRow?.createdAt ?? stamp.at,
        createdBy: existingRow?.createdBy ?? stamp.by,
      };
      if (existingRow) {
        await exec()
          .update(qepDocumentationConflict)
          .set({
            assessment: values.assessment,
            provenanceJson: values.provenanceJson,
          })
          .where(eq(qepDocumentationConflict.id, conflict.id));
        return;
      }
      await exec().insert(qepDocumentationConflict).values(values);
    },
    async getObservation(tenantId, observationId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationObservation)
        .where(
          and(
            eq(qepDocumentationObservation.tenantId, tenantId),
            eq(qepDocumentationObservation.id, String(observationId)),
          ),
        )
        .limit(1);
      return rows[0] ? toObservation(rows[0]) : undefined;
    },
    async listObservations(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationObservation)
        .where(
          and(
            eq(qepDocumentationObservation.tenantId, tenantId),
            eq(qepDocumentationObservation.applicationId, applicationId),
          ),
        )
        .orderBy(
          qepDocumentationObservation.recordedAt,
          qepDocumentationObservation.id,
        );
      return rows.map(toObservation);
    },
    async saveObservation(observation) {
      assertObservationPersistable(observation);
      const existingRows = await exec()
        .select()
        .from(qepDocumentationObservation)
        .where(eq(qepDocumentationObservation.id, observation.id))
        .limit(1);
      const existingRow = existingRows[0];
      if (existingRow) {
        if (existingRow.tenantId !== observation.tenantId) {
          throw new Error("application_baseline.tenant.isolated");
        }
        assertObservationImmutable(toObservation(existingRow), observation);
        return;
      }
      if (observation.supersedesObservationId) {
        const priorRows = await exec()
          .select()
          .from(qepDocumentationObservation)
          .where(
            and(
              eq(qepDocumentationObservation.tenantId, observation.tenantId),
              eq(qepDocumentationObservation.id, observation.supersedesObservationId),
            ),
          )
          .limit(1);
        const prior = priorRows[0] ? toObservation(priorRows[0]) : undefined;
        if (!prior) {
          throw new Error("application_baseline.observation.not_found");
        }
        assertSamePinSupersession(prior, observation);
      }
      if (observation.evidence.itemIds) {
        for (const itemId of observation.evidence.itemIds) {
          const itemRows = await exec()
            .select()
            .from(qepDocumentationItem)
            .where(
              and(
                eq(qepDocumentationItem.tenantId, observation.tenantId),
                eq(qepDocumentationItem.id, itemId),
                eq(qepDocumentationItem.applicationId, observation.applicationId),
              ),
            )
            .limit(1);
          if (!itemRows[0]) {
            throw new Error("application_baseline.item.not_found");
          }
        }
      }
      if (observation.evidence.documentationSetId) {
        const setRows = await exec()
          .select()
          .from(qepDocumentationSet)
          .where(
            and(
              eq(qepDocumentationSet.tenantId, observation.tenantId),
              eq(qepDocumentationSet.id, observation.evidence.documentationSetId),
              eq(qepDocumentationSet.applicationId, observation.applicationId),
            ),
          )
          .limit(1);
        if (!setRows[0]) {
          throw new Error("application_baseline.set.not_found");
        }
      }
      if (observation.evidence.conflictId) {
        const conflictRows = await exec()
          .select()
          .from(qepDocumentationConflict)
          .where(
            and(
              eq(qepDocumentationConflict.tenantId, observation.tenantId),
              eq(qepDocumentationConflict.id, observation.evidence.conflictId),
              eq(qepDocumentationConflict.applicationId, observation.applicationId),
            ),
          )
          .limit(1);
        if (!conflictRows[0]) {
          throw new Error("application_baseline.conflict.not_found");
        }
      }
      if (observation.evidence.extractionId) {
        const extractionRows = await exec()
          .select()
          .from(qepDocumentationExtraction)
          .where(
            and(
              eq(qepDocumentationExtraction.tenantId, observation.tenantId),
              eq(qepDocumentationExtraction.id, observation.evidence.extractionId),
              eq(qepDocumentationExtraction.applicationId, observation.applicationId),
            ),
          )
          .limit(1);
        if (!extractionRows[0]) {
          throw new Error("application_baseline.extraction.not_found");
        }
        const extraction = toExtraction(extractionRows[0]);
        if (
          observation.evidence.pin &&
          observationPinIdentityKey(extraction.pin) !==
            observationPinIdentityKey(observation.evidence.pin)
        ) {
          throw new Error("application_baseline.observation.extraction_pin_mismatch");
        }
      }
      await exec()
        .insert(qepDocumentationObservation)
        .values({
          id: observation.id,
          tenantId: observation.tenantId,
          applicationId: observation.applicationId,
          scope: observation.scope,
          statement: observation.statement,
          cause: observation.cause,
          provenanceKind: observation.provenance.kind,
          provenanceJson: provenanceToStored([observation.provenance])[0]!,
          recordedAt: new Date(observation.recordedAt),
          evidenceJson: evidenceToStored(observation.evidence),
          pinRevisionIdentity: observation.evidence.pin?.revisionIdentity ?? null,
          pinLocatorJson: observation.evidence.pin
            ? locatorToRecord(observation.evidence.pin.locator)
            : null,
          pinIntegrityAlgorithm: observation.evidence.pin?.integrity?.algorithm ?? null,
          pinIntegrityHex: observation.evidence.pin?.integrity?.hex ?? null,
          documentationSetId: observation.evidence.documentationSetId ?? null,
          supersedesObservationId: observation.supersedesObservationId ?? null,
          createdAt: new Date(observation.recordedAt),
          createdBy: observation.createdBy,
        });
    },
    async getExtraction(tenantId, extractionId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationExtraction)
        .where(
          and(
            eq(qepDocumentationExtraction.tenantId, tenantId),
            eq(qepDocumentationExtraction.id, String(extractionId)),
          ),
        )
        .limit(1);
      return rows[0] ? toExtraction(rows[0]) : undefined;
    },
    async listExtractions(tenantId, applicationId) {
      const rows = await exec()
        .select()
        .from(qepDocumentationExtraction)
        .where(
          and(
            eq(qepDocumentationExtraction.tenantId, tenantId),
            eq(qepDocumentationExtraction.applicationId, applicationId),
          ),
        )
        .orderBy(qepDocumentationExtraction.extractedAt, qepDocumentationExtraction.id);
      return rows.map(toExtraction);
    },
    async saveExtraction(extraction) {
      assertExtractionPersistable(extraction);
      const existingRows = await exec()
        .select()
        .from(qepDocumentationExtraction)
        .where(eq(qepDocumentationExtraction.id, extraction.id))
        .limit(1);
      const existingRow = existingRows[0];
      if (existingRow) {
        if (existingRow.tenantId !== extraction.tenantId) {
          throw new Error("application_baseline.tenant.isolated");
        }
        assertExtractionImmutable(toExtraction(existingRow), extraction);
        return;
      }
      const itemRows = await exec()
        .select()
        .from(qepDocumentationItem)
        .where(
          and(
            eq(qepDocumentationItem.tenantId, extraction.tenantId),
            eq(qepDocumentationItem.id, extraction.itemId),
            eq(qepDocumentationItem.applicationId, extraction.applicationId),
          ),
        )
        .limit(1);
      if (!itemRows[0]) {
        throw new Error("application_baseline.item.not_found");
      }
      if (extraction.supersedesExtractionId) {
        const priorRows = await exec()
          .select()
          .from(qepDocumentationExtraction)
          .where(
            and(
              eq(qepDocumentationExtraction.tenantId, extraction.tenantId),
              eq(qepDocumentationExtraction.id, extraction.supersedesExtractionId),
            ),
          )
          .limit(1);
        const prior = priorRows[0] ? toExtraction(priorRows[0]) : undefined;
        if (!prior) {
          throw new Error("application_baseline.extraction.not_found");
        }
        assertSamePinExtractionSupersession(prior, extraction);
      }
      await exec()
        .insert(qepDocumentationExtraction)
        .values({
          id: extraction.id,
          tenantId: extraction.tenantId,
          applicationId: extraction.applicationId,
          itemId: extraction.itemId,
          pinRevisionIdentity: extraction.pin.revisionIdentity,
          pinLocatorJson: locatorToRecord(extraction.pin.locator),
          pinIntegrityAlgorithm: extraction.pin.integrity?.algorithm ?? null,
          pinIntegrityHex: extraction.pin.integrity?.hex ?? null,
          sourceMimeType: extraction.sourceMimeType ?? null,
          displayFilename: extraction.displayFilename ?? null,
          byteLength: extraction.byteLength ?? null,
          method: extraction.method,
          understandingState: extraction.understandingState,
          extractedAt: new Date(extraction.extractedAt),
          artefactJson: artefactToStored(extraction.artefact),
          artefactDigestHex: extraction.artefactDigest?.hex ?? null,
          unavailabilityReason: extraction.unavailabilityReason ?? null,
          supersedesExtractionId: extraction.supersedesExtractionId ?? null,
          provenanceJson: provenanceToStored([extraction.provenance])[0]!,
          createdAt: new Date(extraction.extractedAt),
          createdBy: extraction.createdBy,
        });
    },
  };
}
