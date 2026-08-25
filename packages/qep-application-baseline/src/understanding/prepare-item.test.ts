import { describe, expect, it } from "vitest";
import { asDocumentId, asDocumentVersionId } from "@apzhub/document-contracts";

import { asDocumentationItemId } from "../identifiers";
import type { DocumentationItem } from "../models";
import { prepareItemUnderstanding } from "./prepare-item";

function platformItem(): DocumentationItem {
  return {
    id: asDocumentationItemId("adi_arch"),
    tenantId: "tenant_a",
    applicationId: "qapp-app1",
    kind: "architecture",
    locator: {
      kind: "platform_document",
      documentId: asDocumentId("doc_architecture"),
      versionId: asDocumentVersionId("ver_7"),
      integrity: { algorithm: "sha256", hex: "abc123" },
    },
    authority: "known",
    provenance: [{ kind: "IMPORTED", recordedAt: "2026-08-23T00:00:00.000Z" }],
    current: true,
  };
}

describe("AB-02.3-B prepare item understanding", () => {
  it("does not fetch locator-only external references", () => {
    const item: DocumentationItem = {
      ...platformItem(),
      locator: {
        kind: "external_reference",
        system: "confluence",
        reference: "https://docs.example.com/architecture",
      },
    };
    const result = prepareItemUnderstanding(item, {
      status: "read",
      bytes: new TextEncoder().encode("must-not-be-used"),
      mimeType: "text/plain",
      byteLength: 16,
    });
    expect(result.understandingState).toBe("registered_not_content_understood");
    expect(result.unavailabilityReason).toBe("locator_only");
    expect(result.artefact).toBeUndefined();
  });

  it("treats missing bytes as metadata_understood, not as bad documentation", () => {
    const result = prepareItemUnderstanding(platformItem(), { status: "unavailable" });
    expect(result.understandingState).toBe("metadata_understood");
    expect(result.unavailabilityReason).toBe("bytes_unavailable");
    expect(result.artefact).toBeUndefined();
  });
});
