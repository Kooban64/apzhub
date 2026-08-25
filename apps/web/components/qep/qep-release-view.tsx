"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ApplicationBaselineVersion } from "@apzhub/qep-application-baseline";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";

import {
  getReadiness,
  listGateEvaluations,
  listQualityGates,
} from "@/lib/qep/qep-assurance-api";
import { resolveOverviewBaselineVersion } from "@/lib/qep/qep-application-baseline-api";
import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import {
  listApplicationEnvironments,
  listApplicationRepositories,
} from "@/lib/qep/qep-applications-api";
import {
  QEP_CERTIFICATION_BASE_PATH,
  QEP_QUALITY_GATES_BASE_PATH,
} from "@/lib/qep/routes";
import { QEP_RELEASE_READINESS_BASE_PATH } from "@/lib/qep/release-readiness-routes";
import {
  RELEASE_DISTINCTION,
  RELEASE_EMPTY,
  RELEASE_QUESTION,
  RELEASE_ROLE,
  formatCertificationOutcomeLine,
  formatGateDefinitionsLine,
  formatGateEvaluationsLine,
  presentCertificationRecords,
  releaseAuthorisedConclusion,
  releaseBoundaryLines,
  releaseContextSummaries,
  releaseMayRepresentOverallQualityPosition,
  releaseReadinessPresentation,
  type ReleaseCertificationPresentation,
  type ReleaseFetchState,
} from "@/lib/qep/qep-release-model";
import { QEP_RELEASE_CHANGES_PATH } from "@/lib/workbench/compose-qep-sidebars";
import { QepLoadingState } from "./qep-ui";

const cardClass =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm";

const CERTIFICATION_CHANGE_PROBE_LIMIT = 12;

type CertificationEvaluationRow = {
  readonly evaluationId: string;
  readonly changeEventId: string;
  readonly applicationId?: string;
  readonly environmentId?: string;
  readonly humanDecision?: {
    readonly outcome: string;
    readonly decidedAt: string;
  };
};

type Listed<T> = {
  readonly state: ReleaseFetchState;
  readonly items: readonly T[];
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const body = (await response.json()) as { data?: T; error?: { message?: string } };
  if (!response.ok) {
    throw new Error(body.error?.message ?? `Request failed (${response.status})`);
  }
  return body.data as T;
}

async function readListed<T>(load: () => Promise<readonly T[]>): Promise<Listed<T>> {
  try {
    const items = await load();
    return { state: items.length === 0 ? "empty" : "ok", items };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/403|forbidden/i.test(message)) {
      return { state: "forbidden", items: [] };
    }
    return { state: "unavailable", items: [] };
  }
}

function OpenLink({
  href,
  testId,
  children,
}: {
  readonly href: string;
  readonly testId: string;
  readonly children: string;
}) {
  return (
    <p className="mt-4">
      <Link
        href={href}
        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
        data-testid={testId}
      >
        {children}
      </Link>
    </p>
  );
}

async function loadCertificationsForApplication(
  applicationId: string,
): Promise<Listed<ReleaseCertificationPresentation>> {
  try {
    const changes = await fetchJson<{
      changes: Array<{ changeEventId: string }>;
    }>(`/api/v1/qep/scm/changes?limit=${CERTIFICATION_CHANGE_PROBE_LIMIT}`);

    const bundles = await Promise.allSettled(
      changes.changes.map((change) =>
        fetchJson<{
          changeEventId: string;
          evaluations: readonly CertificationEvaluationRow[];
        }>(
          `/api/v1/qep/certification/by-change/${encodeURIComponent(change.changeEventId)}`,
        ),
      ),
    );

    const records: ReleaseCertificationPresentation[] = [];
    for (const result of bundles) {
      if (result.status !== "fulfilled") continue;
      for (const evaluation of result.value.evaluations) {
        if (evaluation.applicationId && evaluation.applicationId !== applicationId) {
          continue;
        }
        const pending = !evaluation.humanDecision;
        records.push({
          evaluationId: evaluation.evaluationId,
          changeEventId: evaluation.changeEventId,
          environmentId: evaluation.environmentId ?? "unknown",
          outcome: evaluation.humanDecision?.outcome,
          decidedAt: evaluation.humanDecision?.decidedAt,
          pending,
          line: formatCertificationOutcomeLine({
            evaluationId: evaluation.evaluationId,
            changeEventId: evaluation.changeEventId,
            environmentId: evaluation.environmentId ?? "unknown",
            outcome: evaluation.humanDecision?.outcome,
            decidedAt: evaluation.humanDecision?.decidedAt,
            pending,
          }),
        });
      }
    }

    return {
      state: records.length === 0 ? "empty" : "ok",
      items: presentCertificationRecords(records),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/403|forbidden/i.test(message)) {
      return { state: "forbidden", items: [] };
    }
    return { state: "unavailable", items: [] };
  }
}

function baselineVersionOrNull(
  resolved:
    | { readonly status: "ok"; readonly version: ApplicationBaselineVersion }
    | { readonly status: "none" }
    | { readonly status: "forbidden" }
    | { readonly status: "error"; readonly message: string }
    | undefined,
): ApplicationBaselineVersion | null {
  if (!resolved || resolved.status !== "ok") return null;
  return resolved.version;
}

export function QepReleaseView() {
  const application = useQepApplicationContext();
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;

  const baselineQ = useQuery({
    queryKey: ["qep-release", "baseline", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => (selectedId ? resolveOverviewBaselineVersion(selectedId) : null),
  });

  const gatesQ = useQuery({
    queryKey: ["qep-release", "gates", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () =>
      readListed(() =>
        selectedId ? listQualityGates(selectedId) : Promise.resolve([]),
      ),
  });

  const evaluationsQ = useQuery({
    queryKey: ["qep-release", "evaluations", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () =>
      readListed(() =>
        selectedId ? listGateEvaluations(selectedId) : Promise.resolve([]),
      ),
  });

  const readinessQ = useQuery({
    queryKey: ["qep-release", "readiness", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return { state: "empty" as const, payload: null };
      try {
        const payload = await getReadiness({ applicationId: selectedId });
        return { state: "ok" as const, payload };
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (/403|forbidden/i.test(message)) {
          return { state: "forbidden" as const, payload: null };
        }
        return { state: "unavailable" as const, payload: null };
      }
    },
  });

  const setupQ = useQuery({
    queryKey: ["qep-release", "setup", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) {
        return {
          repositories: 0,
          environments: [] as Array<{
            id: string;
            name: string;
            category: string;
          }>,
        };
      }
      const [repositories, environments] = await Promise.all([
        listApplicationRepositories(selectedId).catch(() => ({ items: [] })),
        listApplicationEnvironments(selectedId).catch(() => ({ items: [] })),
      ]);
      return {
        repositories: repositories.items.length,
        environments: environments.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
        })),
      };
    },
  });

  const certificationQ = useQuery({
    queryKey: ["qep-release", "certification", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () =>
      selectedId
        ? loadCertificationsForApplication(selectedId)
        : Promise.resolve({ state: "empty" as const, items: [] }),
  });

  if (
    Boolean(selectedId) &&
    (baselineQ.isLoading ||
      gatesQ.isLoading ||
      evaluationsQ.isLoading ||
      readinessQ.isLoading ||
      setupQ.isLoading ||
      certificationQ.isLoading)
  ) {
    return <QepLoadingState label="Loading release information…" />;
  }

  const version = baselineVersionOrNull(baselineQ.data ?? undefined);
  const gateCount = gatesQ.data?.items.length ?? 0;
  const evaluations = evaluationsQ.data?.items ?? [];
  const readinessPayload = readinessQ.data?.payload ?? null;
  const certification = certificationQ.data?.items ?? [];
  const boundRepositories = version?.facets.source_context.repositories ?? [];
  const boundEnvironments = version?.facets.environments.environments ?? [];
  const context = releaseContextSummaries({
    sourceAuthority: version?.facets.source_context.authority,
    boundRepositoryCount: boundRepositories.length,
    setupRepositoryCount: setupQ.data?.repositories ?? 0,
    environmentAuthority: version?.facets.environments.authority,
    boundEnvironmentCount: boundEnvironments.length,
    boundEnvironments: boundEnvironments.map((row) => ({
      id: row.applicationEnvironmentId,
      name: row.applicationEnvironmentId,
      category: row.category,
    })),
    applicationEnvironments: setupQ.data?.environments ?? [],
  });

  const readinessPresentation =
    readinessPayload && readinessQ.data?.state === "ok"
      ? releaseReadinessPresentation({
          posture: readinessPayload.posture,
          blockingFailedCount: readinessPayload.snapshot.blockingFailed.length,
          blockingNotEvaluatedCount:
            readinessPayload.snapshot.blockingNotEvaluated.length,
          evaluationCount: readinessPayload.evaluations.length,
        })
      : null;

  const boundary = releaseBoundaryLines({
    mayRepresentOverallQualityPosition:
      releaseMayRepresentOverallQualityPosition(version),
    sourceBoundCount: boundRepositories.length,
    sourceAuthority: version?.facets.source_context.authority ?? "missing",
    setupRepositoryCount: setupQ.data?.repositories ?? 0,
    environmentBoundCount: boundEnvironments.length,
    environmentAuthority: version?.facets.environments.authority ?? "missing",
    productionBoundCount: context.productionBoundCount,
    hasReadinessSnapshot: Boolean(readinessPresentation),
    hasCertification: certification.length > 0,
  });

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-release"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">Release</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-release-question"
        >
          {RELEASE_QUESTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-release-distinction"
        >
          {RELEASE_DISTINCTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-release-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? RELEASE_EMPTY.noApplication
              : "Select an Application to see recorded release information."}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-release-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            {RELEASE_EMPTY.noApplicationBody}
          </p>
          <OpenLink
            href={QEP_APPLICATION_ROUTES.home}
            testId="qep-release-open-applications"
          >
            Open Applications
          </OpenLink>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={cardClass} data-testid="qep-release-authorised">
            <h2 className="text-sm font-semibold">
              What APZQEP is authorised to conclude
            </h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.authorised}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-release-authorised-cue"
            >
              {releaseAuthorisedConclusion(version)}
            </p>
          </section>

          <section className={cardClass} data-testid="qep-release-recorded">
            <h2 className="text-sm font-semibold">Recorded release information</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.recorded}
            </p>
            {gatesQ.data?.state !== "ok" && evaluationsQ.data?.state !== "ok" ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {RELEASE_EMPTY.gatesUnavailable}
              </p>
            ) : (
              <>
                <p
                  className="mt-3 text-sm text-[var(--color-foreground)]"
                  data-testid="qep-release-gates-line"
                >
                  {formatGateDefinitionsLine(gateCount)}
                </p>
                <p
                  className="mt-2 text-sm text-[var(--color-foreground)]"
                  data-testid="qep-release-evaluations-line"
                >
                  {formatGateEvaluationsLine(evaluations)}
                </p>
              </>
            )}
            <OpenLink
              href={QEP_QUALITY_GATES_BASE_PATH}
              testId="qep-release-open-gates"
            >
              Open Gates
            </OpenLink>
          </section>

          <section className={cardClass} data-testid="qep-release-readiness">
            <h2 className="text-sm font-semibold">Derived readiness posture</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.readiness}
            </p>
            {readinessQ.data?.state === "forbidden" ||
            readinessQ.data?.state === "unavailable" ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {RELEASE_EMPTY.readinessUnavailable}
              </p>
            ) : readinessPresentation ? (
              <>
                <p
                  className="mt-3 text-sm font-medium text-[var(--color-foreground)]"
                  data-testid="qep-release-readiness-headline"
                >
                  {readinessPresentation.headline}
                </p>
                <p
                  className="mt-2 text-xs text-[var(--color-muted-foreground)]"
                  data-testid="qep-release-readiness-scope"
                >
                  {readinessPresentation.scope}
                </p>
                {readinessPresentation.detailLines.length > 0 ? (
                  <ul className="mt-3 space-y-1 text-xs text-[var(--color-muted-foreground)]">
                    {readinessPresentation.detailLines.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <p
                className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                data-testid="qep-release-readiness-empty"
              >
                {RELEASE_EMPTY.noReadinessSnapshot}
              </p>
            )}
            <OpenLink
              href={QEP_RELEASE_READINESS_BASE_PATH}
              testId="qep-release-open-readiness"
            >
              Open Readiness
            </OpenLink>
          </section>

          <section className={cardClass} data-testid="qep-release-certification">
            <h2 className="text-sm font-semibold">Recorded human decisions</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.certification}
            </p>
            {certificationQ.data?.state === "forbidden" ||
            certificationQ.data?.state === "unavailable" ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {RELEASE_EMPTY.certificationUnavailable}
              </p>
            ) : certification.length === 0 ? (
              <p
                className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                data-testid="qep-release-certification-empty"
              >
                {RELEASE_EMPTY.noCertification}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {certification.slice(0, 6).map((row) => (
                  <li
                    key={row.evaluationId}
                    className="text-sm text-[var(--color-foreground)]"
                  >
                    {row.line}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
              Human certification is scoped authority. It is not Production
              authorisation and not authority to ship. Absence is not NO_GO.
            </p>
            <OpenLink
              href={QEP_CERTIFICATION_BASE_PATH}
              testId="qep-release-open-certification"
            >
              Open Certification
            </OpenLink>
          </section>

          <section
            className={`${cardClass} lg:col-span-2`}
            data-testid="qep-release-boundary"
          >
            <h2 className="text-sm font-semibold">What this does not conclude</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.boundary}
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[var(--color-foreground)]">
              {boundary.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            {context.sourceLines.length > 0 ? (
              <div className="mt-4 rounded-md border border-[var(--color-border)] p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Source context on this Baseline
                </p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted-foreground)]">
                  {context.sourceLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {context.environmentLines.length > 0 ? (
              <div className="mt-3 rounded-md border border-[var(--color-border)] p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
                  Environments on this Application
                </p>
                <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted-foreground)]">
                  {context.environmentLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section
            className={`${cardClass} lg:col-span-2`}
            data-testid="qep-release-specialist"
          >
            <h2 className="text-sm font-semibold">Specialist Release work</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {RELEASE_ROLE.specialist}
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <li>
                <Link
                  href={QEP_QUALITY_GATES_BASE_PATH}
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                >
                  Gates
                </Link>
              </li>
              <li>
                <Link
                  href={QEP_RELEASE_READINESS_BASE_PATH}
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                >
                  Readiness
                </Link>
              </li>
              <li>
                <Link
                  href={QEP_CERTIFICATION_BASE_PATH}
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                >
                  Certification
                </Link>
              </li>
              <li>
                <Link
                  href={QEP_RELEASE_CHANGES_PATH}
                  className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                >
                  Changes
                </Link>
              </li>
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
