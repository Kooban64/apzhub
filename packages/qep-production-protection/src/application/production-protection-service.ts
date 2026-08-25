import { PRODUCTION_PROTECTION_EVENT_KEYS } from "../events";
import { productionProtectionError } from "../errors";
import {
  asProductionAuthorisationId,
  type ProductionAuthorisationId,
} from "../identifiers";
import type {
  AssertQualityExecutionPlanStartAllowedInput,
  GrantProductionAuthorisationCommand,
  ProductionAuthorisation,
  ProductionAuthorisationProvenance,
  RevokeProductionAuthorisationCommand,
} from "../models";
import { MAX_UNUSED_LIFETIME_MS } from "../vocabulary";
import {
  assertActorIdentity,
  assertActorTenant,
  assertHumanGrantor,
  assertProductionProtectionPermission,
} from "./authorization";
import type {
  ApplicationIdentityLookup,
  ProductionEnvironmentLookup,
  ProductionProtectionActorContext,
  ProductionProtectionAuditSink,
  ProductionProtectionClock,
  ProductionProtectionEventPublisher,
  ProductionProtectionIdFactory,
  ProductionProtectionRepository,
} from "./ports";
import {
  correlationIdFor,
  createProductionProtectionClock,
  createProductionProtectionIdFactory,
  productionProtectionEvent,
} from "./runtime-support";

export type CreateProductionProtectionServiceInput = {
  readonly repository: ProductionProtectionRepository;
  readonly actor: ProductionProtectionActorContext;
  readonly audit: ProductionProtectionAuditSink;
  readonly events: ProductionProtectionEventPublisher;
  readonly environments: ProductionEnvironmentLookup;
  readonly applications: ApplicationIdentityLookup;
  readonly now?: () => Date;
  readonly ids?: ProductionProtectionIdFactory;
  readonly clock?: ProductionProtectionClock;
};

export type ProductionProtectionService = {
  grant(command: GrantProductionAuthorisationCommand): Promise<ProductionAuthorisation>;
  revoke(
    command: RevokeProductionAuthorisationCommand,
  ): Promise<ProductionAuthorisation>;
  get(
    tenantId: string,
    applicationId: string,
    authorisationId: string,
  ): Promise<ProductionAuthorisation>;
  list(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly ProductionAuthorisation[]>;
  listProvenance(
    tenantId: string,
    applicationId: string,
    authorisationId: string,
  ): Promise<readonly ProductionAuthorisationProvenance[]>;
  assertQualityExecutionPlanStartAllowed(
    input: AssertQualityExecutionPlanStartAllowedInput,
  ): Promise<{
    readonly consumedAuthorisationIds: readonly ProductionAuthorisationId[];
  }>;
};

function trimOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function parseExpiresAt(raw: string | undefined, grantedAt: Date): Date {
  if (!raw) {
    return new Date(grantedAt.getTime() + MAX_UNUSED_LIFETIME_MS);
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw productionProtectionError("production_protection.expires_at_invalid");
  }
  if (parsed.getTime() <= grantedAt.getTime()) {
    throw productionProtectionError("production_protection.expires_at_invalid");
  }
  if (parsed.getTime() - grantedAt.getTime() > MAX_UNUSED_LIFETIME_MS) {
    throw productionProtectionError("production_protection.lifetime_exceeded");
  }
  return parsed;
}

export function createProductionProtectionService(
  input: CreateProductionProtectionServiceInput,
): ProductionProtectionService {
  const ids = input.ids ?? createProductionProtectionIdFactory();
  const clock = input.clock ?? createProductionProtectionClock(input.now);
  const { repository, actor, audit, events, environments, applications } = input;

  async function requireApplication(
    tenantId: string,
    applicationId: string,
  ): Promise<void> {
    const exists = await applications.exists(tenantId, applicationId);
    if (!exists) {
      throw productionProtectionError("production_protection.application_not_found");
    }
  }

  async function resolveProductionEnvironment(
    tenantId: string,
    applicationId: string,
    applicationEnvironmentId: string,
  ) {
    const resolved = await environments.resolve({
      tenantId,
      applicationId,
      applicationEnvironmentId,
    });
    if (resolved.status === "not_associated") {
      throw productionProtectionError("production_protection.not_associated");
    }
    if (resolved.status === "not_found" || resolved.status === "unreadable") {
      throw productionProtectionError("production_protection.environment_unproven");
    }
    return resolved;
  }

  async function appendProvenance(
    record: ProductionAuthorisationProvenance,
  ): Promise<void> {
    await repository.appendProvenance(record);
  }

  return {
    async grant(command) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertProductionProtectionPermission(actor, "authorise");
      try {
        assertHumanGrantor(actor.actorKind);
      } catch (error) {
        audit.record({
          action: "production_authorisation.grant",
          tenantId: command.tenantId,
          applicationId: command.applicationId,
          actorId: command.actorId,
          actorKind: actor.actorKind,
          outcome: "rejected",
          reason: "production_protection.ai_cannot_grant",
          payload: { applicationEnvironmentId: command.applicationEnvironmentId },
        });
        throw error;
      }
      await requireApplication(command.tenantId, command.applicationId);
      const env = await resolveProductionEnvironment(
        command.tenantId,
        command.applicationId,
        command.applicationEnvironmentId,
      );
      if (env.category !== "production") {
        throw productionProtectionError(
          "production_protection.environment_not_production",
        );
      }
      const grantedAt = clock.now();
      const expiresAt = parseExpiresAt(command.expiresAt, grantedAt);
      const correlationId = correlationIdFor(command.correlationId);
      const authorisation: ProductionAuthorisation = {
        id: asProductionAuthorisationId(ids.authorisationId()),
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        applicationEnvironmentId: env.applicationEnvironmentId,
        activity: "quality_execution_plan_start",
        status: "open",
        categorySnapshot: "production",
        grantedBy: command.actorId,
        grantedAt: grantedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
        ...(trimOptional(command.note) ? { note: trimOptional(command.note) } : {}),
      };
      await repository.save(authorisation);
      await appendProvenance({
        id: ids.provenanceId(),
        tenantId: command.tenantId,
        authorisationId: authorisation.id,
        kind: "granted",
        at: authorisation.grantedAt,
        actorId: command.actorId,
        correlationId,
        payload: {
          applicationEnvironmentId: authorisation.applicationEnvironmentId,
          expiresAt: authorisation.expiresAt,
        },
      });
      audit.record({
        action: "production_authorisation.grant",
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        actorId: command.actorId,
        actorKind: actor.actorKind,
        permission: "qep.production.authorise",
        outcome: "succeeded",
        correlationId,
        payload: { authorisationId: authorisation.id },
      });
      events.publish(
        productionProtectionEvent({
          key: PRODUCTION_PROTECTION_EVENT_KEYS.granted,
          tenantId: command.tenantId,
          actorId: command.actorId,
          correlationId,
          payload: {
            applicationId: command.applicationId,
            authorisationId: authorisation.id,
            applicationEnvironmentId: authorisation.applicationEnvironmentId,
            grantedBy: authorisation.grantedBy,
            expiresAt: authorisation.expiresAt,
          },
        }),
      );
      return authorisation;
    },

    async revoke(command) {
      assertActorTenant(actor, command.tenantId);
      assertActorIdentity(actor, command.actorId);
      assertProductionProtectionPermission(actor, "authorise");
      assertHumanGrantor(actor.actorKind);
      await requireApplication(command.tenantId, command.applicationId);
      const id = asProductionAuthorisationId(command.authorisationId);
      const existing = await repository.get(command.tenantId, id);
      if (!existing || existing.applicationId !== command.applicationId) {
        throw productionProtectionError("production_protection.not_found");
      }
      if (existing.status !== "open") {
        throw productionProtectionError("production_protection.not_open");
      }
      const revokedAt = clock.now().toISOString();
      const correlationId = correlationIdFor(command.correlationId);
      const revoked: ProductionAuthorisation = {
        ...existing,
        status: "revoked",
        revokedBy: command.actorId,
        revokedAt,
        ...(trimOptional(command.revokeNote)
          ? { revokeNote: trimOptional(command.revokeNote) }
          : {}),
      };
      await repository.save(revoked);
      await appendProvenance({
        id: ids.provenanceId(),
        tenantId: command.tenantId,
        authorisationId: existing.id,
        kind: "revoked",
        at: revokedAt,
        actorId: command.actorId,
        correlationId,
        payload: {},
      });
      audit.record({
        action: "production_authorisation.revoke",
        tenantId: command.tenantId,
        applicationId: command.applicationId,
        actorId: command.actorId,
        actorKind: actor.actorKind,
        permission: "qep.production.authorise",
        outcome: "succeeded",
        correlationId,
        payload: { authorisationId: existing.id },
      });
      events.publish(
        productionProtectionEvent({
          key: PRODUCTION_PROTECTION_EVENT_KEYS.revoked,
          tenantId: command.tenantId,
          actorId: command.actorId,
          correlationId,
          payload: {
            applicationId: command.applicationId,
            authorisationId: existing.id,
            revokedBy: command.actorId,
          },
        }),
      );
      return revoked;
    },

    async get(tenantId, applicationId, authorisationId) {
      assertActorTenant(actor, tenantId);
      assertProductionProtectionPermission(actor, "read");
      await requireApplication(tenantId, applicationId);
      const id = asProductionAuthorisationId(authorisationId);
      const existing = await repository.get(tenantId, id);
      if (!existing || existing.applicationId !== applicationId) {
        throw productionProtectionError("production_protection.not_found");
      }
      return existing;
    },

    async list(tenantId, applicationId) {
      assertActorTenant(actor, tenantId);
      assertProductionProtectionPermission(actor, "read");
      await requireApplication(tenantId, applicationId);
      return repository.listByApplication(tenantId, applicationId);
    },

    async listProvenance(tenantId, applicationId, authorisationId) {
      assertActorTenant(actor, tenantId);
      assertProductionProtectionPermission(actor, "read");
      await requireApplication(tenantId, applicationId);
      const id = asProductionAuthorisationId(authorisationId);
      const existing = await repository.get(tenantId, id);
      if (!existing || existing.applicationId !== applicationId) {
        throw productionProtectionError("production_protection.not_found");
      }
      return repository.listProvenance(tenantId, existing.id);
    },

    async assertQualityExecutionPlanStartAllowed(consult) {
      assertActorTenant(actor, consult.tenantId);
      await requireApplication(consult.tenantId, consult.applicationId);
      const uniqueIds = [...new Set(consult.productionEnvironmentIds)];
      const productionIds: string[] = [];
      for (const environmentId of uniqueIds) {
        const resolved = await resolveProductionEnvironment(
          consult.tenantId,
          consult.applicationId,
          environmentId,
        );
        if (resolved.category === "production") {
          productionIds.push(resolved.applicationEnvironmentId);
        }
      }
      if (productionIds.length === 0) {
        return { consumedAuthorisationIds: [] };
      }

      const now = clock.now();
      const toConsume: ProductionAuthorisation[] = [];
      for (const environmentId of productionIds) {
        const open = await repository.listOpenForEnvironment({
          tenantId: consult.tenantId,
          applicationId: consult.applicationId,
          applicationEnvironmentId: environmentId,
          activity: "quality_execution_plan_start",
        });
        let usable: ProductionAuthorisation | undefined;
        for (const grant of open) {
          if (new Date(grant.expiresAt).getTime() <= now.getTime()) {
            const expired: ProductionAuthorisation = { ...grant, status: "expired" };
            await repository.save(expired);
            await appendProvenance({
              id: ids.provenanceId(),
              tenantId: consult.tenantId,
              authorisationId: grant.id,
              kind: "expired",
              at: now.toISOString(),
              actorId: consult.actorId,
              correlationId: consult.correlationId,
              payload: { applicationEnvironmentId: environmentId },
            });
            events.publish(
              productionProtectionEvent({
                key: PRODUCTION_PROTECTION_EVENT_KEYS.expired,
                tenantId: consult.tenantId,
                actorId: consult.actorId,
                correlationId: consult.correlationId,
                payload: {
                  applicationId: consult.applicationId,
                  authorisationId: grant.id,
                  applicationEnvironmentId: environmentId,
                },
              }),
            );
            continue;
          }
          usable = grant;
          break;
        }
        if (!usable) {
          const listed = await repository.listByApplication(
            consult.tenantId,
            consult.applicationId,
          );
          const matching = listed.filter(
            (row) =>
              row.applicationEnvironmentId === environmentId &&
              row.activity === "quality_execution_plan_start",
          );
          let reason = "production_protection.authorisation_required";
          if (matching.some((row) => row.status === "expired")) {
            reason = "production_protection.expired";
          } else if (matching.some((row) => row.status === "consumed")) {
            reason = "production_protection.consumed";
          } else if (matching.some((row) => row.status === "revoked")) {
            reason = "production_protection.revoked";
          }
          audit.record({
            action: "production_authorisation.consult",
            tenantId: consult.tenantId,
            applicationId: consult.applicationId,
            actorId: consult.actorId,
            actorKind: actor.actorKind,
            outcome: "rejected",
            reason,
            correlationId: consult.correlationId,
            payload: {
              planId: consult.planId,
              productionEnvironmentIds: productionIds,
            },
          });
          if (matching[0]) {
            await appendProvenance({
              id: ids.provenanceId(),
              tenantId: consult.tenantId,
              authorisationId: matching[0].id,
              kind: "consult_denied",
              at: now.toISOString(),
              actorId: consult.actorId,
              correlationId: consult.correlationId,
              payload: {
                reason,
                planId: consult.planId,
                applicationEnvironmentId: environmentId,
              },
            });
          }
          events.publish(
            productionProtectionEvent({
              key: PRODUCTION_PROTECTION_EVENT_KEYS.denied,
              tenantId: consult.tenantId,
              actorId: consult.actorId,
              correlationId: consult.correlationId,
              payload: {
                applicationId: consult.applicationId,
                planId: consult.planId,
                reason,
                productionEnvironmentIds: productionIds,
              },
            }),
          );
          throw new Error(reason);
        }
        toConsume.push(usable);
      }

      const consumedIds: ProductionAuthorisationId[] = [];
      const consumedAt = now.toISOString();
      for (const grant of toConsume) {
        const consumed: ProductionAuthorisation = {
          ...grant,
          status: "consumed",
          consumedAt,
          consumedCorrelationId: consult.correlationId,
          consumedPlanId: consult.planId,
          consumedTestExecutionId: consult.testExecutionId,
        };
        await repository.save(consumed);
        await appendProvenance({
          id: ids.provenanceId(),
          tenantId: consult.tenantId,
          authorisationId: grant.id,
          kind: "consumed",
          at: consumedAt,
          actorId: consult.actorId,
          correlationId: consult.correlationId,
          payload: {
            planId: consult.planId,
            testExecutionId: consult.testExecutionId,
          },
        });
        events.publish(
          productionProtectionEvent({
            key: PRODUCTION_PROTECTION_EVENT_KEYS.consumed,
            tenantId: consult.tenantId,
            actorId: consult.actorId,
            correlationId: consult.correlationId,
            payload: {
              applicationId: consult.applicationId,
              authorisationId: grant.id,
              applicationEnvironmentId: grant.applicationEnvironmentId,
              planId: consult.planId,
              testExecutionId: consult.testExecutionId,
            },
          }),
        );
        consumedIds.push(grant.id);
      }
      audit.record({
        action: "production_authorisation.consult",
        tenantId: consult.tenantId,
        applicationId: consult.applicationId,
        actorId: consult.actorId,
        actorKind: actor.actorKind,
        outcome: "succeeded",
        correlationId: consult.correlationId,
        payload: {
          planId: consult.planId,
          consumedAuthorisationIds: consumedIds,
        },
      });
      return { consumedAuthorisationIds: consumedIds };
    },
  };
}
