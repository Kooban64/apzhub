import type { DocumentId, DocumentVersionId } from "@apzhub/document-contracts";
import { DOCUMENT_CHECKSUM_ALGORITHMS } from "@apzhub/document-contracts";

import type { DocumentationLocatorKind } from "./vocabulary";

export type IntegrityAlgorithm = (typeof DOCUMENT_CHECKSUM_ALGORITHMS)[number];

export type IntegrityPin = {
  readonly algorithm: IntegrityAlgorithm;
  readonly hex: string;
};

export type PlatformDocumentLocator = {
  readonly kind: "platform_document";
  readonly documentId: DocumentId;
  readonly versionId: DocumentVersionId;
  readonly integrity?: IntegrityPin;
};

export type ExternalReferenceLocator = {
  readonly kind: "external_reference";
  readonly system: string;
  readonly reference: string;
  readonly revision?: string;
  readonly integrity?: IntegrityPin;
};

export type SourceDiscoveredLocator = {
  readonly kind: "source_discovered";
  readonly scmRepositoryId: string;
  readonly path: string;
  readonly revision?: string;
  readonly integrity?: IntegrityPin;
};

export type DocumentationLocator =
  PlatformDocumentLocator | ExternalReferenceLocator | SourceDiscoveredLocator;

export type DocumentationPin = {
  readonly locator: DocumentationLocator;
  readonly revisionIdentity: string;
  readonly integrity?: IntegrityPin;
  readonly pinnedAt: string;
};

export function locatorKind(locator: DocumentationLocator): DocumentationLocatorKind {
  switch (locator.kind) {
    case "platform_document":
    case "external_reference":
    case "source_discovered":
      return locator.kind;
    default: {
      const exhaustive: never = locator;
      return exhaustive;
    }
  }
}

export function revisionIdentityForLocator(locator: DocumentationLocator): string {
  switch (locator.kind) {
    case "platform_document":
      return locator.versionId;
    case "external_reference":
      return locator.revision ?? locator.reference;
    case "source_discovered":
      return locator.revision ?? locator.path;
    default: {
      const exhaustive: never = locator;
      return exhaustive;
    }
  }
}

export function pinFromLocator(
  locator: DocumentationLocator,
  pinnedAt: string,
): DocumentationPin {
  return {
    locator,
    revisionIdentity: revisionIdentityForLocator(locator),
    integrity: "integrity" in locator ? locator.integrity : undefined,
    pinnedAt,
  };
}

export function pinFollowsLiveDocumentHead(locator: PlatformDocumentLocator): boolean {
  const record = locator as PlatformDocumentLocator & {
    readonly currentVersionId?: string;
  };
  return record.currentVersionId !== undefined;
}
