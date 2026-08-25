import type { DocumentationLocator, PlatformDocumentLocator } from "../locators";
import { assertLocatorDoesNotLiveFollow } from "../guards";
import type {
  PlatformDocumentLocatorValidator,
  PlatformDocumentValidation,
} from "./ports";

export async function validateLocatorReference(
  locator: DocumentationLocator,
  documents: PlatformDocumentLocatorValidator | undefined,
): Promise<PlatformDocumentValidation> {
  assertLocatorDoesNotLiveFollow(locator);
  if (locator.kind !== "platform_document") {
    return { status: "verified" };
  }
  if (!documents) {
    return { status: "unavailable" };
  }
  try {
    return await documents.validatePlatformDocument(locator);
  } catch {
    return { status: "unavailable" };
  }
}

export function pinnedVersionId(locator: PlatformDocumentLocator): string {
  return locator.versionId;
}
