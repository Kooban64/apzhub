import type { ProductionProtectionEventKey } from "../events";
import type { ProductionProtectionPermission } from "../permissions";
import type { ActorKind, ApplicationEnvironmentCategory } from "../vocabulary";
import type {
  ProductionAuthorisation,
  ProductionAuthorisationProvenance,
} from "../models";

export type ProductionProtectionActorContext = {
  readonly tenantId: string;
  readonly actorId: string;
  readonly actorKind: ActorKind;
  readonly permissions: readonly string[];
};

export type ProductionProtectionAuditOutcome = "succeeded" | "rejected";

export type ProductionProtectionAuditRecord = {
  readonly action: string;
  readonly tenantId: string;
  readonly applicationId?: string;
  readonly actorId: string;
  readonly actorKind: ActorKind;
  readonly permission?: ProductionProtectionPermission;
  readonly outcome: ProductionProtectionAuditOutcome;
  readonly reason?: string;
  readonly correlationId?: string;
  readonly payload: Readonly<Record<string, unknown>>;
};

export type ProductionProtectionAuditSink = {
  record(entry: ProductionProtectionAuditRecord): Promise<void> | void;
};

export type ProductionProtectionDomainEvent = {
  readonly key: ProductionProtectionEventKey;
  readonly tenantId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly payload: Readonly<Record<string, unknown>>;
};

export type ProductionProtectionEventPublisher = {
  publish(event: ProductionProtectionDomainEvent): void;
};

export type ProductionEnvironmentLookupResult =
  | {
      readonly status: "resolved";
      readonly applicationEnvironmentId: string;
      readonly category: ApplicationEnvironmentCategory;
    }
  | { readonly status: "not_found" }
  | { readonly status: "not_associated" }
  | { readonly status: "unreadable" };

export type ProductionEnvironmentLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly applicationEnvironmentId: string;
  }): Promise<ProductionEnvironmentLookupResult>;
};

export type ExecutionTargetLookupResult =
  | {
      readonly status: "resolved";
      readonly targetId: string;
      readonly environmentId?: string;
    }
  | { readonly status: "not_found" }
  | { readonly status: "not_associated" };

export type ExecutionTargetLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly targetId: string;
  }): Promise<ExecutionTargetLookupResult>;
};

export type ApplicationIdentityLookup = {
  exists(tenantId: string, applicationId: string): Promise<boolean>;
};

export type ProductionProtectionIdFactory = {
  authorisationId(): string;
  provenanceId(): string;
};

export type ProductionProtectionClock = {
  now(): Date;
};

export type ProductionProtectionRepository = {
  get(
    tenantId: string,
    authorisationId: string,
  ): Promise<ProductionAuthorisation | undefined>;
  listByApplication(
    tenantId: string,
    applicationId: string,
  ): Promise<readonly ProductionAuthorisation[]>;
  listOpenForEnvironment(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly applicationEnvironmentId: string;
    readonly activity: string;
  }): Promise<readonly ProductionAuthorisation[]>;
  save(authorisation: ProductionAuthorisation): Promise<void>;
  appendProvenance(record: ProductionAuthorisationProvenance): Promise<void>;
  listProvenance(
    tenantId: string,
    authorisationId: string,
  ): Promise<readonly ProductionAuthorisationProvenance[]>;
};
