import {
  assertEnvironmentCannotImpersonateProduction,
  safetyClassForEnvironmentCategory,
} from "../guards";
import type { EnvironmentContextRef } from "../models";
import {
  isApplicationEnvironmentCategory,
  type ApplicationEnvironmentCategory,
  type AuthorityState,
  type EnvironmentSafetyClass,
} from "../vocabulary";

export function assertEnvironmentBindIdentity(value: string): string {
  const applicationEnvironmentId = value.trim();
  if (!applicationEnvironmentId) {
    throw new Error("application_baseline.environments.environment_required");
  }
  return applicationEnvironmentId;
}

export function assertEnvironmentCategory(
  value: string,
): ApplicationEnvironmentCategory {
  const category = value.trim();
  if (!isApplicationEnvironmentCategory(category)) {
    throw new Error("application_baseline.environments.category_invalid");
  }
  return category;
}

export function assertEnvironmentsAuthorityMatchesMembers(
  authority: AuthorityState,
  environments: readonly EnvironmentContextRef[],
): void {
  if (authority === "known" || authority === "provisional") {
    if (environments.length === 0) {
      throw new Error("application_baseline.environments.environments_required");
    }
  }
}

export function assertHumanMayBindEnvironments(actorKind: string): void {
  if (actorKind === "ai") {
    throw new Error("application_baseline.environments.ai_cannot_bind");
  }
}

export function safetyClassSnapshotForBind(
  category: ApplicationEnvironmentCategory,
): EnvironmentSafetyClass | undefined {
  assertEnvironmentCannotImpersonateProduction(category);
  return safetyClassForEnvironmentCategory(category) ?? undefined;
}

export function environmentContextRefKey(row: {
  readonly applicationEnvironmentId: string;
}): string {
  return row.applicationEnvironmentId;
}

export function upsertEnvironmentContext(
  environments: readonly EnvironmentContextRef[],
  next: EnvironmentContextRef,
): readonly EnvironmentContextRef[] {
  const key = environmentContextRefKey(next);
  const without = environments.filter((row) => environmentContextRefKey(row) !== key);
  return [...without, next];
}

export function removeEnvironmentContext(
  environments: readonly EnvironmentContextRef[],
  applicationEnvironmentId: string,
): readonly EnvironmentContextRef[] {
  const key = environmentContextRefKey({ applicationEnvironmentId });
  const next = environments.filter((row) => environmentContextRefKey(row) !== key);
  if (next.length === environments.length) {
    throw new Error("application_baseline.environments.not_bound");
  }
  return next;
}
