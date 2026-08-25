/**
 * AB-02.3-B — authorised read of already-governed Platform Document pins.
 * Never fetches external locators. Never crawls. Public Documents gateway
 * metadata is used when bytes are not supplied through the test/runtime reader.
 */
import type {
  PlatformDocumentContentReader,
  PinnedDocumentRead,
} from "@apzhub/qep-application-baseline";
import { pinnedDocumentContentKey } from "@apzhub/qep-application-baseline";

import { getPlatformDocumentVersionLookup } from "./governed-document-lookup";

export type PinnedDocumentBytes = {
  readonly bytes: Uint8Array;
  readonly mimeType: string;
  readonly displayFilename?: string;
};

const globalForContent = globalThis as typeof globalThis & {
  __apzqepPinnedDocumentBytes?: Map<string, PinnedDocumentBytes>;
};

function bytesStore(): Map<string, PinnedDocumentBytes> {
  if (!globalForContent.__apzqepPinnedDocumentBytes) {
    globalForContent.__apzqepPinnedDocumentBytes = new Map();
  }
  return globalForContent.__apzqepPinnedDocumentBytes;
}

export function setPinnedDocumentBytesForTests(
  files: ReadonlyMap<string, PinnedDocumentBytes> | undefined,
): void {
  globalForContent.__apzqepPinnedDocumentBytes = files ? new Map(files) : undefined;
}

export function resetPinnedDocumentContentForTests(): void {
  globalForContent.__apzqepPinnedDocumentBytes = undefined;
}

export function createPinnedDocumentContentReader(): PlatformDocumentContentReader {
  return {
    async readPinnedContent(input): Promise<PinnedDocumentRead> {
      const stored = bytesStore().get(pinnedDocumentContentKey(input.locator));
      if (stored) {
        return {
          status: "read",
          bytes: stored.bytes,
          mimeType: stored.mimeType,
          byteLength: stored.bytes.byteLength,
          ...(stored.displayFilename
            ? { displayFilename: stored.displayFilename }
            : {}),
        };
      }
      const lookup = await getPlatformDocumentVersionLookup().resolve({
        tenantId: input.tenantId,
        userId: input.actorId,
        correlationId: input.correlationId,
        documentId: input.locator.documentId,
        versionId: input.locator.versionId,
      });
      if (lookup.status === "verified") {
        return {
          status: "metadata",
          ...(lookup.identity.mimeType ? { mimeType: lookup.identity.mimeType } : {}),
          ...(lookup.identity.displayFilename
            ? { displayFilename: lookup.identity.displayFilename }
            : {}),
        };
      }
      if (lookup.status === "not_found") {
        return { status: "not_found" };
      }
      return { status: "unavailable" };
    },
  };
}
