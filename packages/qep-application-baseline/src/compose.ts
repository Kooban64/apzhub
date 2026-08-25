import { createInMemoryApplicationBaselineRepository } from "./application/in-memory-repository";
import {
  createApplicationBaselineService,
  type CreateApplicationBaselineServiceInput,
} from "./application/baseline-service";
import type { ApplicationBaselineService } from "./service-contract";
import type { ApplicationBaselineRepository } from "./application/repository";
import type { BaselineActorContext } from "./application/ports";
import {
  createInMemoryBaselineAudit,
  createInMemoryBaselineEvents,
} from "./application/runtime-support";

export function createApplicationBaselineRuntime(
  input: {
    readonly actor: BaselineActorContext;
    readonly repository?: ApplicationBaselineRepository;
  } & Omit<
    CreateApplicationBaselineServiceInput,
    "repository" | "actor" | "audit" | "events"
  > & {
      readonly audit?: CreateApplicationBaselineServiceInput["audit"];
      readonly events?: CreateApplicationBaselineServiceInput["events"];
    },
): {
  readonly service: ApplicationBaselineService;
  readonly repository: ApplicationBaselineRepository;
} {
  const repository = input.repository ?? createInMemoryApplicationBaselineRepository();
  const audit = input.audit ?? createInMemoryBaselineAudit();
  const events = input.events ?? createInMemoryBaselineEvents();
  return {
    repository,
    service: createApplicationBaselineService({
      repository,
      actor: input.actor,
      audit,
      events,
      ...(input.documents ? { documents: input.documents } : {}),
      ...(input.documentContent ? { documentContent: input.documentContent } : {}),
      ...(input.applications ? { applications: input.applications } : {}),
      ...(input.qualityContext ? { qualityContext: input.qualityContext } : {}),
      ...(input.sourceContext ? { sourceContext: input.sourceContext } : {}),
      ...(input.environments ? { environments: input.environments } : {}),
      ...(input.now ? { now: input.now } : {}),
      ...(input.ids ? { ids: input.ids } : {}),
    }),
  };
}
