import {
  requiredPermissionFor,
  type ProductionProtectionPermission,
  type ProductionProtectionPermissionOperation,
} from "../permissions";
import { productionProtectionError } from "../errors";
import type { ActorKind } from "../vocabulary";
import type { ProductionProtectionActorContext } from "./ports";

export function hasProductionProtectionPermission(
  granted: readonly string[],
  required: ProductionProtectionPermission,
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

export function assertProductionProtectionPermission(
  actor: ProductionProtectionActorContext,
  operation: ProductionProtectionPermissionOperation,
): ProductionProtectionPermission {
  const required = requiredPermissionFor(operation);
  if (!hasProductionProtectionPermission(actor.permissions, required)) {
    throw productionProtectionError("production_protection.permission_required");
  }
  return required;
}

export function assertActorTenant(
  actor: ProductionProtectionActorContext,
  tenantId: string,
): void {
  if (actor.tenantId !== tenantId) {
    throw productionProtectionError("production_protection.tenant.isolated");
  }
}

export function assertActorIdentity(
  actor: ProductionProtectionActorContext,
  actorId: string,
): void {
  if (actor.actorId !== actorId) {
    throw productionProtectionError("production_protection.actor.mismatch");
  }
}

export function assertHumanGrantor(actorKind: ActorKind): void {
  if (actorKind !== "human") {
    throw productionProtectionError("production_protection.ai_cannot_grant");
  }
}
