import { randomUUID } from "node:crypto";

import { APPLICATION_BASELINE_SERVICE_ID } from "../version";
import type { ApplicationBaselineEventKey } from "../events";
import type {
  BaselineAuditRecord,
  BaselineAuditSink,
  BaselineDomainEvent,
  BaselineEventPublisher,
  BaselineIdFactory,
} from "./ports";

export function createBaselineIdFactory(): BaselineIdFactory {
  const compact = () => randomUUID().replace(/-/g, "");
  return {
    versionId: () => `abl_${compact()}`,
    setId: () => `ads_${compact()}`,
    itemId: () => `adi_${compact()}`,
    conflictId: () => `adc_${compact()}`,
    observationId: () => `ado_${compact()}`,
    extractionId: () => `ade_${compact()}`,
  };
}

export function createInMemoryBaselineAudit(): BaselineAuditSink & {
  readonly records: BaselineAuditRecord[];
} {
  const records: BaselineAuditRecord[] = [];
  return {
    records,
    record(entry) {
      records.push(entry);
    },
  };
}

export function createInMemoryBaselineEvents(): BaselineEventPublisher & {
  readonly events: BaselineDomainEvent[];
} {
  const events: BaselineDomainEvent[] = [];
  return {
    events,
    publish(event) {
      events.push(event);
    },
  };
}

export function correlationIdFor(explicit?: string): string {
  return explicit ?? randomUUID();
}

export function baselineEvent(input: {
  readonly key: ApplicationBaselineEventKey;
  readonly tenantId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly payload: Readonly<Record<string, unknown>>;
}): BaselineDomainEvent {
  return {
    key: input.key,
    tenantId: input.tenantId,
    actorId: input.actorId,
    correlationId: input.correlationId,
    payload: { ...input.payload, publisher: APPLICATION_BASELINE_SERVICE_ID },
  };
}
