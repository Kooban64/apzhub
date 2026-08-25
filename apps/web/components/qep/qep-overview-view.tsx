"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "@apzhub/auth";
import type { AuthorityState } from "@apzhub/qep-application-baseline";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";
import { QEP_DEFECT_ROUTES } from "@apzhub/qep-defects/presentation";
import { QEP_ENTERPRISE_REQUIREMENT_ROUTES } from "@apzhub/qep-requirements-traceability/presentation";
import { QEP_TEST_EXECUTION_ROUTES } from "@apzhub/qep-test-execution/presentation";

import { getReadiness } from "@/lib/qep/qep-assurance-api";
import {
  getApplicationBaselineIntent,
  getApplicationDocumentationAssessment,
  listApplicationDocumentationExtractions,
  listApplicationDocumentationItems,
  listApplicationDocumentationObservations,
  resolveOverviewBaselineVersion,
} from "@/lib/qep/qep-application-baseline-api";
import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import {
  listApplicationEnvironments,
  listApplicationRepositories,
} from "@/lib/qep/qep-applications-api";
import { listDefects } from "@/lib/qep/qep-defects-api";
import { getCoverageDashboard } from "@/lib/qep/qep-enterprise-requirements-api";
import {
  AUTHORITY_CUSTOMER_SENSE,
  FACET_LABELS,
  OVERVIEW_FACET_ORDER,
  baselineVersionCaption,
  conciseIntentText,
  greetingFor,
  latestIntentProvenance,
  overallQualityPositionCue,
  pickContinueWork,
  presentApplicationEnvironments,
  summariseDocumentation,
  summariseEnvironments,
  summariseQualityContext,
  summariseSourceContext,
  type OverviewAttentionItem,
  type OverviewContinueWork,
} from "@/lib/qep/qep-overview-model";
import { QEP_RELEASE_LANDING_PATH } from "@/lib/workbench/compose-qep-sidebars";
import { listAssignedExecutions } from "@/lib/qep/qep-test-execution-api";
import { QepLoadingState } from "./qep-ui";

const cardClass =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm";

function authorityChipClass(authority: AuthorityState): string {
  if (authority === "accepted") {
    return "border-[var(--color-foreground)] text-[var(--color-foreground)]";
  }
  if (authority === "provisional") {
    return "border-[var(--color-warning)] text-[var(--color-warning)]";
  }
  if (authority === "known") {
    return "border-[var(--color-primary)] text-[var(--color-primary)]";
  }
  return "border-[var(--color-border)] text-[var(--color-muted-foreground)]";
}

export function QepOverviewView() {
  const { data: session } = useSession();
  const userId = session?.user.id;
  const application = useQepApplicationContext();
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;

  const baselineQ = useQuery({
    queryKey: ["qep-overview", "baseline", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return null;
      const resolved = await resolveOverviewBaselineVersion(selectedId);
      if (resolved.status === "forbidden") {
        return { availability: "forbidden" as const, version: null, intent: null };
      }
      if (resolved.status === "error") {
        return {
          availability: "error" as const,
          version: null,
          intent: null,
          message: resolved.message,
        };
      }
      if (resolved.status === "none") {
        return { availability: "none" as const, version: null, intent: null };
      }
      const intent = await getApplicationBaselineIntent(
        selectedId,
        resolved.version.id,
      );
      return {
        availability: "ok" as const,
        version: resolved.version,
        intent:
          intent.status === "ok" ? intent.data.intent : resolved.version.facets.intent,
      };
    },
  });

  const documentationQ = useQuery({
    queryKey: [
      "qep-overview",
      "documentation",
      selectedId,
      baselineQ.data?.version?.id,
    ],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return null;
      const [items, observations, extractions, assessment] = await Promise.all([
        listApplicationDocumentationItems(selectedId),
        listApplicationDocumentationObservations(selectedId),
        listApplicationDocumentationExtractions(selectedId),
        baselineQ.data?.version
          ? getApplicationDocumentationAssessment(selectedId, baselineQ.data.version.id)
          : Promise.resolve({ status: "absent" as const }),
      ]);
      return {
        items: items.status === "ok" ? items.data.items : null,
        observations:
          observations.status === "ok" ? observations.data.observations : null,
        extractions: extractions.status === "ok" ? extractions.data.extractions : null,
        assessment: assessment.status === "ok" ? assessment.data.assessment : null,
        unavailable:
          items.status === "forbidden" &&
          observations.status === "forbidden" &&
          extractions.status === "forbidden",
      };
    },
  });

  const setupQ = useQuery({
    queryKey: ["qep-overview", "setup", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return null;
      try {
        const [repositories, environments] = await Promise.all([
          listApplicationRepositories(selectedId),
          listApplicationEnvironments(selectedId),
        ]);
        return {
          repositories: repositories.items,
          environments: environments.items,
        };
      } catch {
        return { repositories: [], environments: [] };
      }
    },
  });

  const defectsQ = useQuery({
    queryKey: ["qep-overview", "defects", selectedId],
    queryFn: async () => {
      try {
        const [critical, retest, listed] = await Promise.all([
          listDefects({
            severity: "critical",
            sortBy: "updatedAt",
            sortDirection: "desc",
          }),
          listDefects({
            status: "ready_for_retest",
            sortBy: "updatedAt",
            sortDirection: "desc",
          }),
          listDefects({
            sortBy: "updatedAt",
            sortDirection: "desc",
          }),
        ]);
        const isOpen = (status: string) =>
          status !== "closed" && status !== "archived" && status !== "verified";
        return {
          critical: critical.items.filter((d) => isOpen(d.status)),
          retest: retest.items,
          items: listed.items,
        };
      } catch {
        return null;
      }
    },
  });

  const assignedQ = useQuery({
    queryKey: ["qep-overview", "assigned", userId, selectedId],
    enabled: Boolean(userId),
    queryFn: async () => {
      try {
        const executions = await listAssignedExecutions({ limit: 20 });
        const defects = await listDefects({
          assigneeId: userId,
          sortBy: "updatedAt",
          sortDirection: "desc",
        });
        return { executions: executions.items, defects: defects.items };
      } catch {
        return null;
      }
    },
  });

  const coverageQ = useQuery({
    queryKey: ["qep-overview", "coverage", selectedId],
    queryFn: async () => {
      try {
        return await getCoverageDashboard({ uncoveredOnly: true });
      } catch {
        return null;
      }
    },
  });

  const readinessQ = useQuery({
    queryKey: ["qep-overview", "readiness", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return null;
      try {
        return await getReadiness({ applicationId: selectedId });
      } catch {
        return null;
      }
    },
  });

  if (
    !userId ||
    defectsQ.isLoading ||
    assignedQ.isLoading ||
    (Boolean(selectedId) && baselineQ.isLoading)
  ) {
    return <QepLoadingState label="Loading overview…" />;
  }

  const associated = (projectId: string | undefined) => {
    if (!selectedId) return true;
    if (!projectId) return false;
    return application.resolver.isAssociated(projectId, selectedId);
  };

  const critical = (defectsQ.data?.critical ?? []).filter((row) =>
    associated(row.projectId),
  );
  const retest = (defectsQ.data?.retest ?? []).filter((row) =>
    associated(row.projectId),
  );
  const assignedExec = (assignedQ.data?.executions ?? []).filter((row) =>
    selectedId ? associated(row.projectId) : true,
  );
  const assignedDefects = (assignedQ.data?.defects ?? []).filter((row) =>
    selectedId ? associated(row.projectId) : true,
  );
  const uncovered =
    coverageQ.isFetched && coverageQ.data != null
      ? coverageQ.data.summary.uncovered
      : undefined;

  const attentionItems: OverviewAttentionItem[] = [];
  if (critical.length > 0) {
    const first = critical[0]!;
    attentionItems.push({
      kind: "critical",
      id: first.defectId,
      title:
        critical.length === 1
          ? `${first.defectId} · ${first.title}`
          : `${critical.length} critical defects`,
      detail: first.status.replaceAll("_", " "),
      href: QEP_DEFECT_ROUTES.detail(first.defectId),
    });
  }
  if (retest.length > 0) {
    const first = retest[0]!;
    attentionItems.push({
      kind: "retest",
      id: first.defectId,
      title:
        retest.length === 1
          ? `${first.defectId} · ${first.title}`
          : `${retest.length} defects ready for retest`,
      detail: "Retest required",
      href: QEP_DEFECT_ROUTES.detail(first.defectId),
    });
  }
  if (uncovered && uncovered > 0) {
    attentionItems.push({
      kind: "verification",
      id: "uncovered-requirements",
      title:
        uncovered === 1
          ? "1 uncovered requirement"
          : `${uncovered} uncovered requirements`,
      href: QEP_ENTERPRISE_REQUIREMENT_ROUTES.coverage,
    });
  }
  if (assignedExec.length + assignedDefects.length > 0) {
    attentionItems.push({
      kind: "assigned",
      id: "assigned-work",
      title: `${assignedExec.length + assignedDefects.length} assigned to you`,
    });
  }

  const continueWork: OverviewContinueWork | null = pickContinueWork({
    executions: assignedExec.map((row) => ({
      id: row.id,
      executionNumber: row.executionNumber,
      status: row.status,
      href: QEP_TEST_EXECUTION_ROUTES.detail(row.id),
    })),
    defects: assignedDefects.map((row) => ({
      defectId: row.defectId,
      title: row.title,
      status: row.status,
      href: QEP_DEFECT_ROUTES.detail(row.defectId),
    })),
    ...(uncovered && uncovered > 0
      ? {
          uncoveredCount: uncovered,
          uncoveredHref: QEP_ENTERPRISE_REQUIREMENT_ROUTES.coverage,
        }
      : {}),
  });

  const version = baselineQ.data?.version ?? null;
  const intent = baselineQ.data?.intent ?? version?.facets.intent ?? null;
  const environments = presentApplicationEnvironments(setupQ.data?.environments ?? []);
  const documentation = summariseDocumentation({
    items: documentationQ.data?.items ?? null,
    extractions: documentationQ.data?.extractions ?? null,
    observations: documentationQ.data?.observations ?? null,
    assessment: documentationQ.data?.assessment ?? null,
    facetCondition: version?.facets.documentation.condition,
  });
  const source = summariseSourceContext({
    authority: version?.facets.source_context.authority,
    boundRepositoryCount: version?.facets.source_context.repositories.length ?? 0,
    setupRepositoryCount: setupQ.data?.repositories.length ?? 0,
  });
  const environmentLines = summariseEnvironments({
    authority: version?.facets.environments.authority,
    boundEnvironmentCount: version?.facets.environments.environments.length ?? 0,
    applicationEnvironments: environments,
  });
  const qualityLines = summariseQualityContext({
    authority: version?.facets.quality_context.authority,
    boundObjectCount: version?.facets.quality_context.objects.length ?? 0,
  });

  const facetCopy: Record<(typeof OVERVIEW_FACET_ORDER)[number], readonly string[]> = {
    intent: [
      conciseIntentText(intent) ?? "No Intent statement is recorded.",
      ...(latestIntentProvenance(intent)
        ? [`Provenance: ${latestIntentProvenance(intent)}.`]
        : []),
    ],
    documentation: documentation.lines,
    source_context: source.lines,
    environments: [...environmentLines, ...environments.map((env) => env.label)],
    quality_context: qualityLines,
  };

  const facetAuthority: Record<(typeof OVERVIEW_FACET_ORDER)[number], AuthorityState> =
    {
      intent: intent?.authority ?? "missing",
      documentation: version?.facets.documentation.authority ?? "missing",
      source_context: source.authority,
      environments: version?.facets.environments.authority ?? "missing",
      quality_context: version?.facets.quality_context.authority ?? "missing",
    };

  const greeting = greetingFor(new Date(), session?.user.name);
  const readiness = selectedId ? readinessQ.data : null;

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-overview"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">{greeting}</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-overview-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? "Choose an Application to see Quality Engineering context."
              : "Select an Application to see its Baseline."}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-overview-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            APZQEP does not invent a baseline, environment, or release when no
            Application is selected.
          </p>
          <p className="mt-4">
            <Link
              href={QEP_APPLICATION_ROUTES.home}
              className="text-sm font-medium text-[var(--color-primary)] hover:underline"
            >
              Open Applications
            </Link>
          </p>
        </section>
      ) : (
        <section className={cardClass} data-testid="qep-overview-baseline">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold">Application Baseline</h2>
              <p
                className="mt-1 text-xs text-[var(--color-muted-foreground)]"
                data-testid="qep-overview-cue"
              >
                {overallQualityPositionCue(version)}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                {baselineQ.data?.availability === "forbidden"
                  ? "Application Baseline is not available for this session."
                  : baselineVersionCaption(version)}
              </p>
            </div>
          </div>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {OVERVIEW_FACET_ORDER.map((facet) => {
              const authority = facetAuthority[facet];
              return (
                <li
                  key={facet}
                  className="rounded-md border border-[var(--color-border)] p-3"
                  data-testid={`qep-overview-facet-${facet}`}
                >
                  <h3 className="text-sm font-medium">{FACET_LABELS[facet]}</h3>
                  <p
                    className={`mt-2 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${authorityChipClass(authority)}`}
                  >
                    {authority}
                  </p>
                  <p className="mt-2 text-xs font-medium">
                    {AUTHORITY_CUSTOMER_SENSE[authority]}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-[var(--color-muted-foreground)]">
                    {facetCopy[facet].map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={cardClass} data-testid="qep-overview-attention">
          <h2 className="text-sm font-semibold">Needs your attention</h2>
          {defectsQ.data == null && coverageQ.data == null && assignedQ.data == null ? (
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
              Attention signals are unavailable.
            </p>
          ) : attentionItems.length === 0 ? (
            <p
              className="mt-2 text-sm text-[var(--color-muted-foreground)]"
              data-testid="qep-overview-attention-empty"
            >
              Nothing currently requires your attention.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {attentionItems.map((item) => (
                <li key={item.id} className="text-sm">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted-foreground)]">
                    {item.kind === "verification" ? "Uncovered" : item.kind}
                  </p>
                  {item.href ? (
                    <Link href={item.href} className="hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    <p>{item.title}</p>
                  )}
                  {item.detail ? (
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      {item.detail}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={cardClass} data-testid="qep-overview-continue">
          <h2 className="text-sm font-semibold">Continue work</h2>
          {continueWork ? (
            <>
              <p className="mt-2 text-sm">{continueWork.title}</p>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                {continueWork.detail}
              </p>
              <p className="mt-4">
                <Link
                  href={continueWork.href}
                  className="inline-flex items-center rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)]"
                  data-testid="qep-overview-continue-work"
                >
                  Continue work →
                </Link>
              </p>
            </>
          ) : (
            <p
              className="mt-2 text-sm text-[var(--color-muted-foreground)]"
              data-testid="qep-overview-continue-empty"
            >
              There is no genuine current work to resume.
            </p>
          )}
        </section>
      </div>

      {selectedId && readiness ? (
        <section className={`${cardClass} mt-4`} data-testid="qep-overview-release">
          <h2 className="text-sm font-semibold">Release</h2>
          <p className="mt-2 text-sm">{readinessPostureLine(readiness.posture)}</p>
          <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
            This is the current readiness snapshot. It is not an invented Release
            object.
          </p>
          {readiness.snapshot.blockingFailed.length > 0 ? (
            <p className="mt-2 text-xs text-[var(--color-muted-foreground)]">
              {readiness.snapshot.blockingFailed.length} blocking gate
              {readiness.snapshot.blockingFailed.length === 1 ? "" : "s"} failed.
            </p>
          ) : null}
          <p className="mt-4">
            <Link
              href={QEP_RELEASE_LANDING_PATH}
              className="text-sm font-medium text-[var(--color-primary)] hover:underline"
            >
              Open Release
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}

function readinessPostureLine(posture: string): string {
  if (posture === "ready") return "Ready — from the current readiness snapshot";
  if (posture === "at_risk") return "At risk — from the current readiness snapshot";
  if (posture === "not_ready") {
    return "Not ready — from the current readiness snapshot";
  }
  if (posture === "insufficient_data") {
    return "Insufficient data to compose readiness";
  }
  return posture.replaceAll("_", " ");
}
