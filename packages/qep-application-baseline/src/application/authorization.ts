import {
  requiredPermissionFor,
  type ApplicationBaselinePermission,
  type ApplicationBaselinePermissionOperation,
} from "../permissions";
import type { ActorKind } from "../vocabulary";
import type { BaselineActorContext } from "./ports";

export function hasBaselinePermission(
  granted: readonly string[],
  required: ApplicationBaselinePermission,
): boolean {
  if (
    granted.includes(required) ||
    granted.includes("qep.*") ||
    granted.includes("*")
  ) {
    return true;
  }
  return false;
}

export function assertBaselinePermission(
  actor: BaselineActorContext,
  operation: ApplicationBaselinePermissionOperation,
): ApplicationBaselinePermission {
  const required = requiredPermissionFor(operation);
  if (!hasBaselinePermission(actor.permissions, required)) {
    if (required === "qep.baseline.accept") {
      throw new Error("application_baseline.accepted.permission_required");
    }
    throw new Error("application_baseline.permission_required");
  }
  return required;
}

/** Inspect is allowed with any explicit baseline permission — not operator/reader. */
export function assertBaselineInspect(actor: BaselineActorContext): void {
  if (
    hasBaselinePermission(actor.permissions, "qep.baseline.read") ||
    hasBaselinePermission(actor.permissions, "qep.baseline.draft") ||
    hasBaselinePermission(actor.permissions, "qep.baseline.accept")
  ) {
    return;
  }
  throw new Error("application_baseline.permission_required");
}

export function assertActorTenant(actor: BaselineActorContext, tenantId: string): void {
  if (actor.tenantId !== tenantId) {
    throw new Error("application_baseline.tenant.isolated");
  }
}

export function assertActorIdentity(
  actor: BaselineActorContext,
  actorId: string,
): void {
  if (actor.actorId !== actorId) {
    throw new Error("application_baseline.actor.mismatch");
  }
}

export function assertHumanActor(actorKind: ActorKind): void {
  if (actorKind !== "human") {
    throw new Error("application_baseline.accepted.human_only");
  }
}
