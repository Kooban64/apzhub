import { createInMemoryProductionProtectionRepository } from "./application/in-memory-repository";
import {
  createProductionProtectionService,
  type CreateProductionProtectionServiceInput,
  type ProductionProtectionService,
} from "./application/production-protection-service";
import type { ProductionProtectionRepository } from "./application/ports";
import type { ProductionProtectionActorContext } from "./application/ports";
import {
  createInMemoryProductionProtectionAudit,
  createInMemoryProductionProtectionEvents,
} from "./application/runtime-support";

export function createProductionProtectionRuntime(
  input: {
    readonly actor: ProductionProtectionActorContext;
    readonly repository?: ProductionProtectionRepository;
  } & Omit<
    CreateProductionProtectionServiceInput,
    "repository" | "actor" | "audit" | "events"
  > & {
      readonly audit?: CreateProductionProtectionServiceInput["audit"];
      readonly events?: CreateProductionProtectionServiceInput["events"];
    },
): {
  readonly service: ProductionProtectionService;
  readonly repository: ProductionProtectionRepository;
} {
  const repository = input.repository ?? createInMemoryProductionProtectionRepository();
  const audit = input.audit ?? createInMemoryProductionProtectionAudit();
  const events = input.events ?? createInMemoryProductionProtectionEvents();
  return {
    repository,
    service: createProductionProtectionService({
      repository,
      actor: input.actor,
      audit,
      events,
      environments: input.environments,
      applications: input.applications,
      ...(input.now ? { now: input.now } : {}),
      ...(input.ids ? { ids: input.ids } : {}),
      ...(input.clock ? { clock: input.clock } : {}),
    }),
  };
}
