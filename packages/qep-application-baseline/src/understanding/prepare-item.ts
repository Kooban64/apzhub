import { externalReferencePinClass } from "../ingest/external-reference";
import type { DocumentationItem } from "../models";
import type { ObservationPinIdentity } from "../models";
import { pinIdentityFromLocator } from "../observations/invariants";
import type { PlatformDocumentLocator } from "../locators";
import {
  understandRetrievedBytes,
  type DeterministicUnderstanding,
} from "./understand-bytes";

export type PinnedDocumentRead =
  | {
      readonly status: "read";
      readonly bytes: Uint8Array;
      readonly mimeType: string;
      readonly displayFilename?: string;
      readonly byteLength: number;
    }
  | {
      readonly status: "metadata";
      readonly mimeType?: string;
      readonly displayFilename?: string;
      readonly byteLength?: number;
    }
  | { readonly status: "not_found" }
  | { readonly status: "unavailable" };

export type PlatformDocumentContentReader = {
  readPinnedContent(input: {
    readonly tenantId: string;
    readonly actorId: string;
    readonly correlationId: string;
    readonly locator: PlatformDocumentLocator;
  }): Promise<PinnedDocumentRead>;
};

export type PreparedUnderstanding = DeterministicUnderstanding & {
  readonly pin: ObservationPinIdentity;
  readonly sourceMimeType?: string;
  readonly displayFilename?: string;
  readonly byteLength?: number;
};

export function prepareItemUnderstanding(
  item: DocumentationItem,
  retrieved: PinnedDocumentRead | undefined,
): PreparedUnderstanding {
  const pin = pinIdentityFromLocator(item.locator);

  if (item.locator.kind === "external_reference") {
    const pinClass = externalReferencePinClass(item.locator);
    if (pinClass === "locator_only") {
      return {
        pin,
        method: "none",
        understandingState: "registered_not_content_understood",
        unavailabilityReason: "locator_only",
      };
    }
    return {
      pin,
      method: "metadata_only",
      understandingState: "metadata_understood",
      unavailabilityReason: "locator_only",
    };
  }

  if (item.locator.kind === "source_discovered") {
    return {
      pin,
      method: "none",
      understandingState: "registered_not_content_understood",
      unavailabilityReason: "locator_only",
    };
  }

  if (
    !retrieved ||
    retrieved.status === "unavailable" ||
    retrieved.status === "not_found"
  ) {
    return {
      pin,
      method: "metadata_only",
      understandingState: "metadata_understood",
      unavailabilityReason: "bytes_unavailable",
    };
  }

  if (retrieved.status === "metadata") {
    return {
      pin,
      method: "metadata_only",
      understandingState: "metadata_understood",
      unavailabilityReason: "bytes_unavailable",
      ...(retrieved.mimeType ? { sourceMimeType: retrieved.mimeType } : {}),
      ...(retrieved.displayFilename
        ? { displayFilename: retrieved.displayFilename }
        : {}),
      ...(retrieved.byteLength !== undefined
        ? { byteLength: retrieved.byteLength }
        : {}),
    };
  }

  const understood = understandRetrievedBytes(retrieved.mimeType, retrieved.bytes);
  return {
    ...understood,
    pin,
    sourceMimeType: retrieved.mimeType,
    ...(retrieved.displayFilename
      ? { displayFilename: retrieved.displayFilename }
      : {}),
    byteLength: retrieved.byteLength,
  };
}

export function pinnedDocumentContentKey(locator: PlatformDocumentLocator): string {
  return `${locator.documentId}:${locator.versionId}`;
}

export function createInMemoryPlatformDocumentContentReader(
  files: ReadonlyMap<
    string,
    {
      readonly bytes: Uint8Array;
      readonly mimeType: string;
      readonly displayFilename?: string;
    }
  >,
): PlatformDocumentContentReader {
  return {
    async readPinnedContent({ locator }) {
      const hit = files.get(pinnedDocumentContentKey(locator));
      if (!hit) {
        return { status: "not_found" };
      }
      return {
        status: "read",
        bytes: hit.bytes,
        mimeType: hit.mimeType,
        byteLength: hit.bytes.byteLength,
        ...(hit.displayFilename ? { displayFilename: hit.displayFilename } : {}),
      };
    },
  };
}
