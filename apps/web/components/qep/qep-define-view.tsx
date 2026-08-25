"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { AuthorityState } from "@apzhub/qep-application-baseline";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";
import { QEP_REQUIREMENTS_ROUTES } from "@apzhub/qep-requirements/presentation";
import { QEP_TRACEABILITY_ROUTES } from "@apzhub/qep-traceability/presentation";
import { QEP_ENTERPRISE_REQUIREMENT_ROUTES } from "@apzhub/qep-requirements-traceability/presentation";

import {
  getApplicationBaselineIntent,
  resolveOverviewBaselineVersion,
} from "@/lib/qep/qep-application-baseline-api";
import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import { listDefinitionRequirements } from "@/lib/qep/qep-definition-api";
import { getCoverageDashboard } from "@/lib/qep/qep-enterprise-requirements-api";
import { listTraceLinks } from "@/lib/qep/qep-traceability-api";
import {
  DEFINE_EMPTY,
  DEFINE_QUESTION,
  DEFINE_ROLE,
  defineIntentCopy,
  formatRequirementStateLine,
  formatTraceabilityLine,
  requirementsBelongingToApplication,
  summariseDefineCoverage,
  traceLinksForRequirements,
} from "@/lib/qep/qep-define-model";
import { AUTHORITY_CUSTOMER_SENSE } from "@/lib/qep/qep-overview-model";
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

export function QepDefineView() {
  const application = useQepApplicationContext();
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;

  const intentQ = useQuery({
    queryKey: ["qep-define", "intent", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      if (!selectedId) return null;
      const resolved = await resolveOverviewBaselineVersion(selectedId);
      if (resolved.status !== "ok") {
        return { intent: null, authority: "missing" as const };
      }
      const intent = await getApplicationBaselineIntent(
        selectedId,
        resolved.version.id,
      );
      const facet =
        intent.status === "ok" ? intent.data.intent : resolved.version.facets.intent;
      return {
        intent: facet,
        authority: facet.authority,
      };
    },
  });

  const requirementsQ = useQuery({
    queryKey: ["qep-define", "requirements", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      try {
        const listed = await listDefinitionRequirements(selectedId!);
        return {
          state: "ok" as const,
          items: listed.items.map((row) => row.requirement),
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (/403|forbidden/i.test(message)) {
          return { state: "forbidden" as const, items: [] };
        }
        return { state: "unavailable" as const, items: [] };
      }
    },
  });

  const traceQ = useQuery({
    queryKey: ["qep-define", "traceability", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      try {
        const listed = await listTraceLinks({ limit: 200 });
        return { state: "ok" as const, items: listed.items };
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (/403|forbidden/i.test(message)) {
          return { state: "forbidden" as const, items: [] };
        }
        return { state: "unavailable" as const, items: [] };
      }
    },
  });

  const coverageQ = useQuery({
    queryKey: ["qep-define", "coverage", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      try {
        const dashboard = await getCoverageDashboard({ uncoveredOnly: false });
        return { state: "ok" as const, dashboard };
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        if (/403|forbidden/i.test(message)) {
          return { state: "forbidden" as const, dashboard: null };
        }
        return { state: "unavailable" as const, dashboard: null };
      }
    },
  });

  if (
    Boolean(selectedId) &&
    (intentQ.isLoading ||
      requirementsQ.isLoading ||
      traceQ.isLoading ||
      coverageQ.isLoading)
  ) {
    return <QepLoadingState label="Loading definition…" />;
  }

  const associated = (projectId: string | undefined) => {
    if (!selectedId) return false;
    if (!projectId) return false;
    return application.resolver.isAssociated(projectId, selectedId);
  };

  const requirements = selectedId
    ? requirementsBelongingToApplication(requirementsQ.data?.items ?? [], associated)
    : [];
  const requirementIds = new Set(requirements.map((item) => item.id));
  const traceLinks =
    traceQ.data?.state === "ok"
      ? traceLinksForRequirements(traceQ.data.items, requirementIds)
      : [];
  const coverage = summariseDefineCoverage({
    available: coverageQ.data?.state === "ok",
    forbidden: coverageQ.data?.state === "forbidden",
    items: coverageQ.data?.dashboard?.items ?? [],
    summary: coverageQ.data?.dashboard?.summary,
    isAssociated: associated,
  });
  const intentCopy = defineIntentCopy(intentQ.data?.intent);
  const intentAuthority: AuthorityState = intentQ.data?.authority ?? "missing";
  const uncoveredItems = (coverageQ.data?.dashboard?.items ?? []).filter(
    (item) => item.uncovered,
  );

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-define"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">Define</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-define-question"
        >
          {DEFINE_QUESTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-define-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? DEFINE_EMPTY.noApplication
              : "Select an Application to see its definition."}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-define-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            Define does not invent requirements, traceability, or coverage when no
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
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={cardClass} data-testid="qep-define-intent">
            <h2 className="text-sm font-semibold">Intent</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {DEFINE_ROLE.intent}
            </p>
            <p
              className={`mt-3 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${authorityChipClass(intentAuthority)}`}
            >
              {intentAuthority}
            </p>
            <p className="mt-2 text-xs font-medium">
              {AUTHORITY_CUSTOMER_SENSE[intentAuthority]}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-define-intent-text"
            >
              {intentCopy.text}
            </p>
            <p className="mt-3 text-xs text-[var(--color-muted-foreground)]">
              Intent is read-only here. It is not Application description.
            </p>
          </section>

          <section className={cardClass} data-testid="qep-define-requirements">
            <h2 className="text-sm font-semibold">Requirements</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {DEFINE_ROLE.requirements}
            </p>
            {requirementsQ.data?.state !== "ok" ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {DEFINE_EMPTY.requirementsUnavailable}
              </p>
            ) : requirements.length === 0 ? (
              <p
                className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                data-testid="qep-define-requirements-empty"
              >
                {DEFINE_EMPTY.noRequirements}
              </p>
            ) : (
              <>
                <p className="mt-3 text-sm" data-testid="qep-define-requirements-state">
                  {formatRequirementStateLine(requirements)}
                </p>
                <ul className="mt-3 space-y-2">
                  {requirements.slice(0, 8).map((item) => (
                    <li key={item.id}>
                      <Link
                        href={QEP_REQUIREMENTS_ROUTES.detail(item.id)}
                        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                      >
                        {item.key} · {item.title}
                      </Link>
                      <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                        {item.status.replaceAll("_", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-4">
              <Link
                href={QEP_REQUIREMENTS_ROUTES.list}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-define-open-requirements"
              >
                Open Requirements
              </Link>
            </p>
          </section>

          <section className={cardClass} data-testid="qep-define-traceability">
            <h2 className="text-sm font-semibold">Traceability</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {DEFINE_ROLE.traceability}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-define-traceability-state"
            >
              {formatTraceabilityLine({
                state:
                  traceQ.data?.state === "ok"
                    ? "ok"
                    : traceQ.data?.state === "forbidden"
                      ? "forbidden"
                      : "unavailable",
                linkCount: traceLinks.length,
                requirementCount: requirements.length,
              })}
            </p>
            <p className="mt-4">
              <Link
                href={QEP_TRACEABILITY_ROUTES.home}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-define-open-traceability"
              >
                Open Traceability
              </Link>
            </p>
          </section>

          <section className={cardClass} data-testid="qep-define-coverage">
            <h2 className="text-sm font-semibold">Coverage</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {DEFINE_ROLE.coverage}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-define-coverage-state"
            >
              {coverage.line}
            </p>
            {coverage.uncovered > 0 ? (
              <ul className="mt-3 space-y-2" data-testid="qep-define-uncovered">
                {uncoveredItems.slice(0, 8).map((item) => (
                  <li key={item.requirementId} className="text-sm">
                    <Link
                      href={QEP_ENTERPRISE_REQUIREMENT_ROUTES.detail(
                        item.requirementId,
                      )}
                      className="font-medium text-[var(--color-primary)] hover:underline"
                    >
                      {item.requirementId}
                    </Link>
                    <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                      no verification connection
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-4">
              <Link
                href={QEP_ENTERPRISE_REQUIREMENT_ROUTES.coverage}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-define-open-coverage"
              >
                Open Coverage
              </Link>
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
