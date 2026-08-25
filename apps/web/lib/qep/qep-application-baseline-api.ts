/**
 * Read-only Application Baseline HTTP client for QEP-UX-02.
 * Presentation-only. Does not invent Baseline authority.
 */

import type {
  ApplicationBaselineVersion,
  DocumentationAssessmentResult,
  DocumentationExtraction,
  DocumentationItem,
  DocumentationObservation,
  IntentFacet,
} from "@apzhub/qep-application-baseline";

export type OptionalFetch<T> =
  | { readonly status: "ok"; readonly data: T }
  | { readonly status: "absent" }
  | { readonly status: "forbidden" }
  | { readonly status: "error"; readonly message: string };

async function fetchOptional<T>(url: string): Promise<OptionalFetch<T>> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 401 || response.status === 403) {
      return { status: "forbidden" };
    }
    if (response.status === 404) {
      return { status: "absent" };
    }
    const body = (await response.json()) as {
      data?: T;
      error?: { message?: string };
    };
    if (!response.ok) {
      return {
        status: "error",
        message: body.error?.message ?? `Request failed (${response.status})`,
      };
    }
    if (body.data === undefined) {
      return { status: "absent" };
    }
    return { status: "ok", data: body.data };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Request failed",
    };
  }
}

function baselineRoot(applicationId: string): string {
  return `/api/v1/qep/applications/${encodeURIComponent(applicationId)}`;
}

export async function getCurrentApplicationBaseline(
  applicationId: string,
): Promise<OptionalFetch<{ readonly version: ApplicationBaselineVersion }>> {
  return fetchOptional(`${baselineRoot(applicationId)}/baselines/current`);
}

export async function listApplicationBaselines(
  applicationId: string,
): Promise<
  OptionalFetch<{ readonly versions: readonly ApplicationBaselineVersion[] }>
> {
  return fetchOptional(`${baselineRoot(applicationId)}/baselines`);
}

export async function getApplicationBaselineIntent(
  applicationId: string,
  baselineVersionId: string,
): Promise<OptionalFetch<{ readonly intent: IntentFacet }>> {
  return fetchOptional(
    `${baselineRoot(applicationId)}/baselines/${encodeURIComponent(baselineVersionId)}/intent`,
  );
}

export async function listApplicationDocumentationItems(
  applicationId: string,
): Promise<OptionalFetch<{ readonly items: readonly DocumentationItem[] }>> {
  return fetchOptional(`${baselineRoot(applicationId)}/documentation-items`);
}

export async function listApplicationDocumentationObservations(
  applicationId: string,
): Promise<
  OptionalFetch<{ readonly observations: readonly DocumentationObservation[] }>
> {
  return fetchOptional(`${baselineRoot(applicationId)}/documentation-observations`);
}

export async function listApplicationDocumentationExtractions(
  applicationId: string,
): Promise<
  OptionalFetch<{ readonly extractions: readonly DocumentationExtraction[] }>
> {
  return fetchOptional(`${baselineRoot(applicationId)}/documentation-extractions`);
}

export async function getApplicationDocumentationAssessment(
  applicationId: string,
  baselineVersionId: string,
): Promise<OptionalFetch<{ readonly assessment: DocumentationAssessmentResult }>> {
  const search = new URLSearchParams({ baselineVersionId });
  return fetchOptional(
    `${baselineRoot(applicationId)}/documentation-assessments?${search.toString()}`,
  );
}

export async function resolveOverviewBaselineVersion(
  applicationId: string,
): Promise<
  | { readonly status: "ok"; readonly version: ApplicationBaselineVersion }
  | { readonly status: "none" }
  | { readonly status: "forbidden" }
  | { readonly status: "error"; readonly message: string }
> {
  const current = await getCurrentApplicationBaseline(applicationId);
  if (current.status === "ok") {
    return { status: "ok", version: current.data.version };
  }
  if (current.status === "forbidden") {
    return { status: "forbidden" };
  }
  if (current.status === "error") {
    return { status: "error", message: current.message };
  }

  const listed = await listApplicationBaselines(applicationId);
  if (listed.status === "forbidden") {
    return { status: "forbidden" };
  }
  if (listed.status === "error") {
    return { status: "error", message: listed.message };
  }
  if (listed.status === "absent") {
    return { status: "none" };
  }

  const versions = [...listed.data.versions].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const latest = versions[0];
  if (!latest) {
    return { status: "none" };
  }
  return { status: "ok", version: latest };
}
