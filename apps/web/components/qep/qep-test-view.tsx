"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";
import { QEP_SUITE_ROUTES } from "@apzhub/qep-suites/presentation";
import { QEP_TEST_EXECUTION_ROUTES } from "@apzhub/qep-test-execution/presentation";
import { QEP_TEST_PLAN_ROUTES } from "@apzhub/qep-test-plans/presentation";
import { QEP_TEST_SPECIFICATION_ROUTES } from "@apzhub/qep-test-specifications/presentation";

import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import { listExploratorySessions } from "@/lib/qep/qep-experience-api";
import { listAssignedExecutions } from "@/lib/qep/qep-test-execution-api";
import { listPresentedExecutions } from "@/lib/qep/qep-phase4-executions-api";
import {
  listTestCases,
  listTestPlans,
  listTestSuites,
} from "@/lib/qep/qep-test-management-api";
import {
  TEST_BAND,
  TEST_EMPTY,
  TEST_QUESTION,
  TEST_ROLE,
  executionsBelongingToApplication,
  formatCaseStateLine,
  formatExecutionStateLine,
  formatExploreLine,
  formatPlanStateLine,
  formatSuiteStateLine,
  inFlightExecutions,
  type TestFetchState,
} from "@/lib/qep/qep-test-model";
import {
  QEP_TEST_EXECUTIONS_PATH,
  QEP_TEST_EXPLORE_PATH,
} from "@/lib/workbench/compose-qep-sidebars";
import { QepLoadingState } from "./qep-ui";

const cardClass =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm";

type Listed<T> = {
  readonly state: TestFetchState;
  readonly items: readonly T[];
};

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

export function QepTestView() {
  const application = useQepApplicationContext();
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;

  const casesQ = useQuery({
    queryKey: ["qep-test", "cases", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listTestCases(selectedId!)),
  });
  const suitesQ = useQuery({
    queryKey: ["qep-test", "suites", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listTestSuites(selectedId!)),
  });
  const plansQ = useQuery({
    queryKey: ["qep-test", "plans", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listTestPlans(selectedId!)),
  });
  const executionsQ = useQuery({
    queryKey: ["qep-test", "executions", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listPresentedExecutions(selectedId!)),
  });
  const assignedQ = useQuery({
    queryKey: ["qep-test", "assigned", selectedId],
    enabled: Boolean(selectedId),
    queryFn: async () => {
      try {
        const listed = await listAssignedExecutions({ limit: 20 });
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
  const exploreQ = useQuery({
    queryKey: ["qep-test", "explore", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listExploratorySessions(selectedId!)),
  });

  if (
    Boolean(selectedId) &&
    (casesQ.isLoading ||
      suitesQ.isLoading ||
      plansQ.isLoading ||
      executionsQ.isLoading ||
      assignedQ.isLoading ||
      exploreQ.isLoading)
  ) {
    return <QepLoadingState label="Loading verification…" />;
  }

  const associated = (projectId: string | undefined) => {
    if (!selectedId) return false;
    if (!projectId) return false;
    return application.resolver.isAssociated(projectId, selectedId);
  };

  const cases = casesQ.data?.items ?? [];
  const suites = suitesQ.data?.items ?? [];
  const plans = plansQ.data?.items ?? [];
  const executions = executionsQ.data?.items ?? [];
  const assigned = selectedId
    ? executionsBelongingToApplication(assignedQ.data?.items ?? [], associated)
    : [];
  const presentedInFlight = inFlightExecutions(executions);
  const assignedInFlight = inFlightExecutions(assigned);
  const inFlightIds = new Set(presentedInFlight.map((row) => row.id));
  const inFlight = [
    ...presentedInFlight.map((row) => ({
      id: row.id,
      title: row.name?.trim() || row.id,
      status: row.status,
      href: QEP_TEST_EXECUTION_ROUTES.detail(row.id),
    })),
    ...assignedInFlight
      .filter((row) => !inFlightIds.has(row.id))
      .map((row) => ({
        id: row.id,
        title: row.executionNumber,
        status: row.status,
        href: QEP_TEST_EXECUTION_ROUTES.detail(row.id),
      })),
  ];

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-test"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">Test</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-test-question"
        >
          {TEST_QUESTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-test-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? TEST_EMPTY.noApplication
              : "Select an Application to see how it is being verified."}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-test-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            {TEST_EMPTY.noApplicationBody}
          </p>
          <OpenLink
            href={QEP_APPLICATION_ROUTES.home}
            testId="qep-test-open-applications"
          >
            Open Applications
          </OpenLink>
        </section>
      ) : (
        <div className="flex flex-col gap-6">
          <p
            className="text-xs text-[var(--color-muted-foreground)]"
            data-testid="qep-test-environment"
          >
            {TEST_EMPTY.environmentContext}
          </p>

          <section data-testid="qep-test-definition">
            <h2 className="text-sm font-semibold">{TEST_BAND.definition}</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {TEST_BAND.definitionSense}
            </p>
            <div className="mt-3 grid gap-4 lg:grid-cols-3">
              <section className={cardClass} data-testid="qep-test-cases">
                <h3 className="text-sm font-semibold">Cases</h3>
                <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                  {TEST_ROLE.cases}
                </p>
                {casesQ.data?.state === "forbidden" ||
                casesQ.data?.state === "unavailable" ? (
                  <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                    {TEST_EMPTY.casesUnavailable}
                  </p>
                ) : cases.length === 0 ? (
                  <p
                    className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                    data-testid="qep-test-cases-empty"
                  >
                    {TEST_EMPTY.noCases}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm" data-testid="qep-test-cases-state">
                      {formatCaseStateLine(cases)}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {cases.slice(0, 8).map((item) => (
                        <li key={item.id}>
                          <Link
                            href={QEP_TEST_SPECIFICATION_ROUTES.detail(item.id)}
                            className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                          >
                            {item.number} · {item.title}
                          </Link>
                          <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                            {item.status.replaceAll("_", " ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <OpenLink
                  href={QEP_TEST_SPECIFICATION_ROUTES.home}
                  testId="qep-test-open-cases"
                >
                  Open Cases
                </OpenLink>
              </section>

              <section className={cardClass} data-testid="qep-test-suites">
                <h3 className="text-sm font-semibold">Suites</h3>
                <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                  {TEST_ROLE.suites}
                </p>
                {suitesQ.data?.state === "forbidden" ||
                suitesQ.data?.state === "unavailable" ? (
                  <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                    {TEST_EMPTY.suitesUnavailable}
                  </p>
                ) : suites.length === 0 ? (
                  <p
                    className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                    data-testid="qep-test-suites-empty"
                  >
                    {TEST_EMPTY.noSuites}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm" data-testid="qep-test-suites-state">
                      {formatSuiteStateLine(suites)}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {suites.slice(0, 8).map((item) => (
                        <li key={item.id}>
                          <Link
                            href={QEP_SUITE_ROUTES.detail(item.id)}
                            className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                          >
                            {item.name}
                          </Link>
                          <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                            {item.memberCount} grouped ·{" "}
                            {item.status.replaceAll("_", " ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <OpenLink href={QEP_SUITE_ROUTES.home} testId="qep-test-open-suites">
                  Open Suites
                </OpenLink>
              </section>

              <section className={cardClass} data-testid="qep-test-plans">
                <h3 className="text-sm font-semibold">Plans</h3>
                <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                  {TEST_ROLE.plans}
                </p>
                {plansQ.data?.state === "forbidden" ||
                plansQ.data?.state === "unavailable" ? (
                  <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                    {TEST_EMPTY.plansUnavailable}
                  </p>
                ) : plans.length === 0 ? (
                  <p
                    className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                    data-testid="qep-test-plans-empty"
                  >
                    {TEST_EMPTY.noPlans}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm" data-testid="qep-test-plans-state">
                      {formatPlanStateLine(plans)}
                    </p>
                    <ul className="mt-3 space-y-2">
                      {plans.slice(0, 8).map((item) => (
                        <li key={item.id}>
                          <Link
                            href={QEP_TEST_PLAN_ROUTES.detail(item.id)}
                            className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                          >
                            {item.number} · {item.title}
                          </Link>
                          <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                            {item.status.replaceAll("_", " ")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <OpenLink href={QEP_TEST_PLAN_ROUTES.home} testId="qep-test-open-plans">
                  Open Plans
                </OpenLink>
              </section>
            </div>
          </section>

          <section data-testid="qep-test-activity">
            <h2 className="text-sm font-semibold">{TEST_BAND.activity}</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {TEST_BAND.activitySense}
            </p>
            <section className={`${cardClass} mt-3`} data-testid="qep-test-executions">
              <h3 className="text-sm font-semibold">Executions</h3>
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                {TEST_ROLE.executions}
              </p>
              <p
                className="mt-3 text-sm text-[var(--color-foreground)]"
                data-testid="qep-test-executions-state"
              >
                {formatExecutionStateLine({
                  state:
                    executionsQ.data?.state === "forbidden"
                      ? "forbidden"
                      : executionsQ.data?.state === "unavailable"
                        ? "unavailable"
                        : "ok",
                  items: executions,
                })}
              </p>
              {inFlight.length > 0 ? (
                <ul className="mt-3 space-y-2" data-testid="qep-test-inflight">
                  {inFlight.slice(0, 8).map((item) => (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                      >
                        {item.title}
                      </Link>
                      <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                        {item.status.replaceAll("_", " ")}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <OpenLink
                href={QEP_TEST_EXECUTIONS_PATH}
                testId="qep-test-open-executions"
              >
                Open Executions
              </OpenLink>
            </section>
          </section>

          <section className={cardClass} data-testid="qep-test-explore">
            <h2 className="text-sm font-semibold">Explore</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {TEST_ROLE.explore}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-test-explore-state"
            >
              {formatExploreLine({
                state:
                  exploreQ.data?.state === "forbidden"
                    ? "forbidden"
                    : exploreQ.data?.state === "unavailable"
                      ? "unavailable"
                      : "ok",
                sessionCount: exploreQ.data?.items.length ?? 0,
              })}
            </p>
            <OpenLink href={QEP_TEST_EXPLORE_PATH} testId="qep-test-open-explore">
              Open Explore
            </OpenLink>
          </section>
        </div>
      )}
    </div>
  );
}
