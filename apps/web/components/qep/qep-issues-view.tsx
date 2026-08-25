"use client";

import { useSession } from "@apzhub/auth";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";
import { QEP_QUALITY_RISK_BASE_PATH } from "@apzhub/qep-assurance/presentation";
import { QEP_DEFECT_ROUTES } from "@apzhub/qep-defects/presentation";

import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import { listQualityRisks } from "@/lib/qep/qep-assurance-api";
import { listDefects } from "@/lib/qep/qep-defects-api";
import {
  ISSUES_EMPTY,
  ISSUES_QUESTION,
  ISSUES_ROLE,
  attentionCounts,
  defectsBelongingToApplication,
  formatAttentionLine,
  formatDefectStateLine,
  formatRiskStateLine,
  isOpenDefectStatus,
  type IssuesFetchState,
} from "@/lib/qep/qep-issues-model";
import { QepLoadingState } from "./qep-ui";

const cardClass =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm";

type Listed<T> = {
  readonly state: IssuesFetchState;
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

export function QepIssuesView() {
  const application = useQepApplicationContext();
  const { data: session } = useSession();
  const userId = session?.user.id;
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;

  const defectsQ = useQuery({
    queryKey: ["qep-issues", "defects", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () =>
      readListed(async () => {
        const listed = await listDefects({
          sortBy: "updatedAt",
          sortDirection: "desc",
        });
        return listed.items;
      }),
  });
  const risksQ = useQuery({
    queryKey: ["qep-issues", "risks", selectedId],
    enabled: Boolean(selectedId),
    queryFn: () => readListed(() => listQualityRisks(selectedId!)),
  });
  const assignedQ = useQuery({
    queryKey: ["qep-issues", "assigned", userId, selectedId],
    enabled: Boolean(selectedId && userId),
    queryFn: () =>
      readListed(async () => {
        const listed = await listDefects({
          assigneeId: userId,
          sortBy: "updatedAt",
          sortDirection: "desc",
        });
        return listed.items;
      }),
  });

  if (
    Boolean(selectedId) &&
    (defectsQ.isLoading || risksQ.isLoading || (Boolean(userId) && assignedQ.isLoading))
  ) {
    return <QepLoadingState label="Loading issues…" />;
  }

  const associated = (projectId: string | undefined) => {
    if (!selectedId) return false;
    if (!projectId) return false;
    return application.resolver.isAssociated(projectId, selectedId);
  };

  const defects = defectsBelongingToApplication(defectsQ.data?.items ?? [], associated);
  const risks = risksQ.data?.items ?? [];
  const critical = defects.filter(
    (row) => row.severity === "critical" && isOpenDefectStatus(row.status),
  );
  const retest = defects.filter((row) => row.status === "ready_for_retest");
  const assigned = defectsBelongingToApplication(
    assignedQ.data?.items ?? [],
    associated,
  ).filter((row) => isOpenDefectStatus(row.status));
  const counts = attentionCounts({ critical, retest, assigned });
  const attentionHref = {
    critical: critical[0]
      ? QEP_DEFECT_ROUTES.detail(critical[0].defectId)
      : QEP_DEFECT_ROUTES.home,
    retest: retest[0]
      ? QEP_DEFECT_ROUTES.detail(retest[0].defectId)
      : QEP_DEFECT_ROUTES.home,
    assigned: assigned[0]
      ? QEP_DEFECT_ROUTES.detail(assigned[0].defectId)
      : QEP_DEFECT_ROUTES.home,
  };

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-issues"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">Issues</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-issues-question"
        >
          {ISSUES_QUESTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-issues-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? ISSUES_EMPTY.noApplication
              : "Select an Application to see known problems and quality risks."}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-issues-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            {ISSUES_EMPTY.noApplicationBody}
          </p>
          <OpenLink
            href={QEP_APPLICATION_ROUTES.home}
            testId="qep-issues-open-applications"
          >
            Open Applications
          </OpenLink>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          <section className={cardClass} data-testid="qep-issues-attention">
            <h2 className="text-sm font-semibold">Attention</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {ISSUES_ROLE.attention}
            </p>
            <p
              className="mt-3 text-sm text-[var(--color-foreground)]"
              data-testid="qep-issues-attention-state"
            >
              {formatAttentionLine(counts)}
            </p>
            {counts.critical + counts.retest + counts.assigned > 0 ? (
              <ul className="mt-3 space-y-2" data-testid="qep-issues-attention-list">
                {counts.critical > 0 ? (
                  <li>
                    <Link
                      href={attentionHref.critical}
                      className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                    >
                      {counts.critical === 1
                        ? `${critical[0]!.defectId} · ${critical[0]!.title}`
                        : `${counts.critical} critical defects`}
                    </Link>
                    <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                      {critical[0]!.status.replaceAll("_", " ")}
                    </span>
                  </li>
                ) : null}
                {counts.retest > 0 ? (
                  <li>
                    <Link
                      href={attentionHref.retest}
                      className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                    >
                      {counts.retest === 1
                        ? `${retest[0]!.defectId} · ${retest[0]!.title}`
                        : `${counts.retest} defects ready for retest`}
                    </Link>
                    <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                      Retest required
                    </span>
                  </li>
                ) : null}
                {counts.assigned > 0 ? (
                  <li>
                    <Link
                      href={attentionHref.assigned}
                      className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                    >
                      {counts.assigned === 1
                        ? `${assigned[0]!.defectId} · ${assigned[0]!.title}`
                        : `${counts.assigned} assigned to you`}
                    </Link>
                    <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                      Assigned defect
                    </span>
                  </li>
                ) : null}
              </ul>
            ) : null}
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className={cardClass} data-testid="qep-issues-defects">
              <h2 className="text-sm font-semibold">Defects</h2>
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                {ISSUES_ROLE.defects}
              </p>
              {defectsQ.data?.state === "forbidden" ||
              defectsQ.data?.state === "unavailable" ? (
                <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                  {ISSUES_EMPTY.defectsUnavailable}
                </p>
              ) : defects.length === 0 ? (
                <p
                  className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                  data-testid="qep-issues-defects-empty"
                >
                  {ISSUES_EMPTY.noDefects}
                </p>
              ) : (
                <>
                  <p className="mt-3 text-sm" data-testid="qep-issues-defects-state">
                    {formatDefectStateLine(defects)}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {defects.slice(0, 8).map((item) => (
                      <li key={item.defectId}>
                        <Link
                          href={QEP_DEFECT_ROUTES.detail(item.defectId)}
                          className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                        >
                          {item.defectId} · {item.title}
                        </Link>
                        <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                          {item.status.replaceAll("_", " ")} · {item.severity}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <OpenLink href={QEP_DEFECT_ROUTES.home} testId="qep-issues-open-defects">
                Open Defects
              </OpenLink>
            </section>

            <section className={cardClass} data-testid="qep-issues-risk">
              <h2 className="text-sm font-semibold">Quality Risk</h2>
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                {ISSUES_ROLE.risk}
              </p>
              {risksQ.data?.state === "forbidden" ||
              risksQ.data?.state === "unavailable" ? (
                <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                  {ISSUES_EMPTY.risksUnavailable}
                </p>
              ) : risks.length === 0 ? (
                <p
                  className="mt-3 text-sm text-[var(--color-muted-foreground)]"
                  data-testid="qep-issues-risk-empty"
                >
                  {ISSUES_EMPTY.noRisks}
                </p>
              ) : (
                <>
                  <p className="mt-3 text-sm" data-testid="qep-issues-risk-state">
                    {formatRiskStateLine(risks)}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {risks.slice(0, 8).map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`${QEP_QUALITY_RISK_BASE_PATH}/${item.id}`}
                          className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                        >
                          {item.number} · {item.title}
                        </Link>
                        <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                          {item.status.replaceAll("_", " ")} · {item.severity}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <OpenLink href={QEP_QUALITY_RISK_BASE_PATH} testId="qep-issues-open-risk">
                Open Quality Risk
              </OpenLink>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
