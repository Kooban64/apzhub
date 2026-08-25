import type { SourceContextRef } from "../models";
import type { AuthorityState } from "../vocabulary";

const HONEST_REVISION_SHA = /^[0-9a-f]{7,64}$/i;

export type SourceContextBindIdentity = {
  readonly scmRepositoryId?: string;
  readonly applicationRepositoryId?: string;
};

export function assertSourceContextBindIdentity(input: {
  readonly scmRepositoryId?: string;
  readonly applicationRepositoryId?: string;
}): SourceContextBindIdentity {
  const scmRepositoryId = input.scmRepositoryId?.trim() || undefined;
  const applicationRepositoryId = input.applicationRepositoryId?.trim() || undefined;
  if (!scmRepositoryId && !applicationRepositoryId) {
    throw new Error("application_baseline.source_context.repository_required");
  }
  return {
    ...(scmRepositoryId ? { scmRepositoryId } : {}),
    ...(applicationRepositoryId ? { applicationRepositoryId } : {}),
  };
}

/**
 * A revision pin is a git commit SHA only. Branch names, `HEAD`,
 * `defaultBranch`, and provider placeholders are not pins.
 */
export function isHonestRevisionIdentity(value: string): boolean {
  const identity = value.trim();
  if (!identity) return false;
  if (identity.toUpperCase() === "HEAD") return false;
  return HONEST_REVISION_SHA.test(identity);
}

export function honestRevisionIdentity(value: string | undefined): string | undefined {
  if (!value) return undefined;
  return isHonestRevisionIdentity(value) ? value.trim().toLowerCase() : undefined;
}

export function sourceContextRefKey(row: { readonly scmRepositoryId: string }): string {
  return row.scmRepositoryId;
}

export function assertSourceContextAuthorityMatchesRepositories(
  authority: AuthorityState,
  repositories: readonly SourceContextRef[],
): void {
  if (authority === "known" || authority === "provisional") {
    if (repositories.length === 0) {
      throw new Error("application_baseline.source_context.repositories_required");
    }
  }
}

export function assertHumanMayBindSourceContext(actorKind: string): void {
  if (actorKind === "ai") {
    throw new Error("application_baseline.source_context.ai_cannot_bind");
  }
}

function matchesBindIdentity(
  row: SourceContextRef,
  identity: SourceContextBindIdentity,
): boolean {
  if (identity.scmRepositoryId && identity.applicationRepositoryId) {
    return (
      row.scmRepositoryId === identity.scmRepositoryId &&
      row.applicationRepositoryId === identity.applicationRepositoryId
    );
  }
  if (identity.scmRepositoryId) {
    return row.scmRepositoryId === identity.scmRepositoryId;
  }
  return row.applicationRepositoryId === identity.applicationRepositoryId;
}

export function findSourceContextRepository(
  repositories: readonly SourceContextRef[],
  identity: SourceContextBindIdentity,
): SourceContextRef | undefined {
  return repositories.find((row) => matchesBindIdentity(row, identity));
}

export function upsertSourceContextRepository(
  repositories: readonly SourceContextRef[],
  next: SourceContextRef,
): readonly SourceContextRef[] {
  const key = sourceContextRefKey(next);
  const without = repositories.filter((row) => sourceContextRefKey(row) !== key);
  return [...without, next];
}

export function removeSourceContextRepository(
  repositories: readonly SourceContextRef[],
  identity: SourceContextBindIdentity,
): readonly SourceContextRef[] {
  const found = findSourceContextRepository(repositories, identity);
  if (!found) {
    throw new Error("application_baseline.source_context.not_bound");
  }
  const key = sourceContextRefKey(found);
  return repositories.filter((row) => sourceContextRefKey(row) !== key);
}
