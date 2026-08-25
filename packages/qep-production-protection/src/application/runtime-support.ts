import { randomUUID } from "node:crypto";

import { PRODUCTION_PROTECTION_SERVICE_ID } from "../version";
import {
  PRODUCTION_AUTHORISATION_ID_PREFIX,
  PRODUCTION_AUTHORISATION_PROVENANCE_ID_PREFIX,
} from "../identifiers";
import type { ProductionProtectionEventKey } from "../events";
import type {
  ProductionProtectionAuditRecord,
  ProductionProtectionAuditSink,
  ProductionProtectionClock,
  ProductionProtectionDomainEvent,
  ProductionProtectionEventPublisher,
  ProductionProtectionIdFactory,
} from "./ports";

export function createProductionProtectionIdFactory(): ProductionProtectionIdFactory {
  const compact = () => randomUUID().replace(/-/g, "");
  return {
    authorisationId: () => `${PRODUCTION_AUTHORISATION_ID_PREFIX}${compact()}`,
    provenanceId: () => `${PRODUCTION_AUTHORISATION_PROVENANCE_ID_PREFIX}${compact()}`,
  };
}

export function createInMemoryProductionProtectionAudit(): ProductionProtectionAuditSink & {
  readonly records: ProductionProtectionAuditRecord[];
} {
  const records: ProductionProtectionAuditRecord[] = [];
  return {
    records,
    record(entry) {
      records.push(entry);
    },
  };
}

export function createInMemoryProductionProtectionEvents(): ProductionProtectionEventPublisher & {
  readonly events: ProductionProtectionDomainEvent[];
} {
  const events: ProductionProtectionDomainEvent[] = [];
  return {
    events,
    publish(event) {
      events.push(event);
    },
  };
}

export function createProductionProtectionClock(
  now?: () => Date,
): ProductionProtectionClock {
  return {
    now: now ?? (() => new Date()),
  };
}

export function correlationIdFor(explicit?: string): string {
  return explicit ?? randomUUID();
}

export function productionProtectionEvent(input: {
  readonly key: ProductionProtectionEventKey;
  readonly tenantId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly payload: Readonly<Record<string, unknown>>;
}): ProductionProtectionDomainEvent {
  return {
    key: input.key,
    tenantId: input.tenantId,
    actorId: input.actorId,
    correlationId: input.correlationId,
    payload: { ...input.payload, publisher: PRODUCTION_PROTECTION_SERVICE_ID },
  };
}
