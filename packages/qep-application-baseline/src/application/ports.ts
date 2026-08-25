import type { ApplicationBaselineEventKey } from "../events";
import type { ApplicationBaselinePermission } from "../permissions";
import type { ActorKind, ApplicationEnvironmentCategory } from "../vocabulary";
import type { PlatformDocumentLocator } from "../locators";
import type { QualityContextKind } from "../quality-context/vocabulary";

export type BaselineActorContext = {
  readonly tenantId: string;
  readonly actorId: string;
  readonly actorKind: ActorKind;
  readonly permissions: readonly string[];
};

export type BaselineAuditOutcome = "succeeded" | "rejected";

export type BaselineAuditRecord = {
  readonly action: string;
  readonly tenantId: string;
  readonly applicationId?: string;
  readonly actorId: string;
  readonly actorKind: ActorKind;
  readonly permission?: ApplicationBaselinePermission;
  readonly outcome: BaselineAuditOutcome;
  readonly reason?: string;
  readonly correlationId?: string;
  readonly payload: Readonly<Record<string, unknown>>;
};

export type BaselineAuditSink = {
  record(entry: BaselineAuditRecord): Promise<void> | void;
};

export type BaselineDomainEvent = {
  readonly key: ApplicationBaselineEventKey;
  readonly tenantId: string;
  readonly actorId: string;
  readonly correlationId: string;
  readonly payload: Readonly<Record<string, unknown>>;
};

export type BaselineEventPublisher = {
  publish(event: BaselineDomainEvent): void;
};

export type PlatformDocumentValidation =
  | { readonly status: "verified" }
  | { readonly status: "unavailable" }
  | { readonly status: "not_found" };

export type PlatformDocumentLocatorValidator = {
  validatePlatformDocument(
    locator: PlatformDocumentLocator,
  ): Promise<PlatformDocumentValidation>;
};

export type ApplicationIdentityLookup = {
  exists(tenantId: string, applicationId: string): Promise<boolean>;
  /**
   * Unaccepted Application identity text. Used only when the caller explicitly
   * copies description into Intent. Must never be invoked by draft-create.
   */
  readDescription?(
    tenantId: string,
    applicationId: string,
  ): Promise<string | undefined>;
};

export type QualityContextLookupResult =
  | { readonly status: "resolved"; readonly pinIdentity?: string }
  | { readonly status: "not_found" }
  | { readonly status: "not_associated" };

/**
 * QC-A association port. Resolves whether a SoR object belongs to this
 * Application and, where the SoR has one, the historical pin identity.
 * Must not return copied QE state.
 */
export type QualityContextObjectLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly kind: QualityContextKind;
    readonly objectId: string;
  }): Promise<QualityContextLookupResult>;
};

export type SourceContextLookupResult =
  | {
      readonly status: "resolved";
      readonly scmRepositoryId: string;
      readonly applicationRepositoryId?: string;
      readonly pinIdentity?: string;
    }
  | { readonly status: "not_found" }
  | { readonly status: "not_associated" };

/**
 * AB-04-A association port. Resolves whether an Application repository link
 * belongs to this Application and, where a commit SHA can be established
 * honestly, the historical pin identity. Must not return source understanding,
 * clone state, or live HEAD.
 */
export type SourceContextRepositoryLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly scmRepositoryId?: string;
    readonly applicationRepositoryId?: string;
  }): Promise<SourceContextLookupResult>;
};

export type EnvironmentContextLookupResult =
  | {
      readonly status: "resolved";
      readonly applicationEnvironmentId: string;
      readonly category: ApplicationEnvironmentCategory;
    }
  | { readonly status: "not_found" }
  | { readonly status: "not_associated" };

/**
 * AB-06-A association port. Resolves whether a recorded Application
 * environment belongs to this Application and returns its recorded category.
 * Must not return baseUrl, credentials, runtime status, or dispatch policy.
 */
export type EnvironmentContextLookup = {
  resolve(input: {
    readonly tenantId: string;
    readonly applicationId: string;
    readonly applicationEnvironmentId: string;
  }): Promise<EnvironmentContextLookupResult>;
};

export type BaselineIdFactory = {
  versionId(): string;
  setId(): string;
  itemId(): string;
  conflictId(): string;
  observationId(): string;
  extractionId(): string;
};
