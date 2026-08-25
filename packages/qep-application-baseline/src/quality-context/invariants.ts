import type { QualityContextRef } from "../models";
import type { AuthorityState } from "../vocabulary";
import { isQualityContextKind, type QualityContextKind } from "./vocabulary";

export function assertQualityContextKind(value: string): QualityContextKind {
  const kind = value.trim();
  if (!isQualityContextKind(kind)) {
    throw new Error("application_baseline.quality_context.kind_invalid");
  }
  return kind;
}

export function assertQualityContextObjectId(value: string): string {
  const objectId = value.trim();
  if (!objectId) {
    throw new Error("application_baseline.quality_context.object_required");
  }
  return objectId;
}

export function qualityContextRefKey(
  kind: QualityContextKind,
  objectId: string,
): string {
  return `${kind}:${objectId}`;
}

export function assertQualityContextAuthorityMatchesObjects(
  authority: AuthorityState,
  objects: readonly QualityContextRef[],
): void {
  if (authority === "known" || authority === "provisional") {
    if (objects.length === 0) {
      throw new Error("application_baseline.quality_context.objects_required");
    }
  }
}

export function assertHumanMayBindQualityContext(actorKind: string): void {
  if (actorKind === "ai") {
    throw new Error("application_baseline.quality_context.ai_cannot_bind");
  }
}

export function findQualityContextObject(
  objects: readonly QualityContextRef[],
  kind: QualityContextKind,
  objectId: string,
): QualityContextRef | undefined {
  const key = qualityContextRefKey(kind, objectId);
  return objects.find((row) => qualityContextRefKey(row.kind, row.objectId) === key);
}

export function upsertQualityContextObject(
  objects: readonly QualityContextRef[],
  next: QualityContextRef,
): readonly QualityContextRef[] {
  const key = qualityContextRefKey(next.kind, next.objectId);
  const without = objects.filter(
    (row) => qualityContextRefKey(row.kind, row.objectId) !== key,
  );
  return [...without, next];
}

export function removeQualityContextObject(
  objects: readonly QualityContextRef[],
  kind: QualityContextKind,
  objectId: string,
): readonly QualityContextRef[] {
  const key = qualityContextRefKey(kind, objectId);
  const next = objects.filter(
    (row) => qualityContextRefKey(row.kind, row.objectId) !== key,
  );
  if (next.length === objects.length) {
    throw new Error("application_baseline.quality_context.not_bound");
  }
  return next;
}
