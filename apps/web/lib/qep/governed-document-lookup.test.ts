import { describe, expect, it } from "vitest";
import { PlatformServiceError } from "@apzhub/platform-service-contracts";

import {
  classifyPlatformDocumentLookupError,
  createGatewayPlatformDocumentVersionLookup,
} from "@/lib/qep/governed-document-lookup";

describe("AB-02.2-B Platform Document version lookup adapter", () => {
  it("maps missing and forbidden Documents errors to fail-closed not_found", () => {
    expect(
      classifyPlatformDocumentLookupError(
        new PlatformServiceError({
          category: "not_found",
          code: "NOT_FOUND",
          message: "missing",
          correlationId: "c",
          retryable: false,
        }),
      ),
    ).toBe("not_found");
    expect(
      classifyPlatformDocumentLookupError(
        new PlatformServiceError({
          category: "authorization",
          code: "FORBIDDEN",
          message: "denied",
          correlationId: "c",
          retryable: false,
        }),
      ),
    ).toBe("not_found");
    expect(
      classifyPlatformDocumentLookupError(
        Object.assign(new Error("x"), { code: "forbidden" }),
      ),
    ).toBe("not_found");
  });

  it("maps Documents outage and capability gaps to unavailable", () => {
    expect(
      classifyPlatformDocumentLookupError(
        new PlatformServiceError({
          category: "configuration",
          code: "PROVIDER_CAPABILITY_UNSUPPORTED",
          message: "Document Platform services are not enabled",
          correlationId: "c",
          retryable: false,
        }),
      ),
    ).toBe("unavailable");
    expect(
      classifyPlatformDocumentLookupError(
        new PlatformServiceError({
          category: "temporary_failure",
          code: "TEMPORARY_FAILURE",
          message: "down",
          correlationId: "c",
          retryable: true,
        }),
      ),
    ).toBe("unavailable");
    expect(classifyPlatformDocumentLookupError(new Error("connection refused"))).toBe(
      "unavailable",
    );
  });

  it("verifies metadata only and never copies bytes", async () => {
    const calls: string[] = [];
    const lookup = createGatewayPlatformDocumentVersionLookup(async () => ({
      documents: {
        async get(_ctx, documentId) {
          calls.push(`get:${documentId}`);
          return {
            id: "doc_existing1",
            tenantId: "tenant_a",
            title: "README",
            mimeType: "text/markdown",
          };
        },
      },
      documentVersions: {
        async get(_ctx, documentId, versionId) {
          calls.push(`version:${documentId}:${versionId}`);
          return {
            id: "ver_7",
            documentId: "doc_existing1",
            tenantId: "tenant_a",
            checksumHex: "AA".repeat(32),
            checksumAlgorithm: "sha256",
            mimeType: "text/markdown",
            displayFilename: "README.md",
          };
        },
      },
      documentStorage: {
        async storeContent() {
          throw new Error("must not copy bytes");
        },
      },
    }));
    const result = await lookup.resolve({
      tenantId: "tenant_a",
      userId: "user_1",
      correlationId: "corr",
      documentId: "doc_existing1",
      versionId: "ver_7",
    });
    expect(result).toEqual({
      status: "verified",
      identity: {
        documentId: "doc_existing1",
        versionId: "ver_7",
        checksumHex: "aa".repeat(32),
        checksumAlgorithm: "sha256",
        title: "README",
        mimeType: "text/markdown",
        displayFilename: "README.md",
      },
    });
    expect(calls).toEqual(["get:doc_existing1", "version:doc_existing1:ver_7"]);
  });

  it("does not treat a cross-tenant document as verified", async () => {
    const lookup = createGatewayPlatformDocumentVersionLookup(async () => ({
      documents: {
        async get() {
          return {
            id: "doc_existing1",
            tenantId: "tenant_b",
            title: "README",
          };
        },
      },
      documentVersions: {
        async get() {
          throw new Error("must not read a foreign version");
        },
      },
    }));
    await expect(
      lookup.resolve({
        tenantId: "tenant_a",
        userId: "user_1",
        correlationId: "corr",
        documentId: "doc_existing1",
        versionId: "ver_7",
      }),
    ).resolves.toEqual({ status: "not_found" });
  });
});
