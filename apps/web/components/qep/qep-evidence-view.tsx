"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { EvidenceDto, EvidenceRelationshipDto } from "@apzhub/qep-evidence";
import { QEP_APPLICATION_ROUTES } from "@apzhub/qep-applications/presentation";
import { QEP_EVIDENCE_ROUTES } from "@apzhub/qep-evidence/presentation";

import { useQepApplicationContext } from "@/lib/qep/qep-application-context";
import { getEvidenceRelationships, listEvidence } from "@/lib/qep/qep-evidence-api";
import {
  EVIDENCE_EMPTY,
  EVIDENCE_QUESTION,
  EVIDENCE_ROLE,
  associatedProjectIds,
  evidenceBelongingToApplication,
  formatAssociationLine,
  formatProofStateLine,
  uniqueEvidenceById,
  type EvidenceFetchState,
} from "@/lib/qep/qep-evidence-model";
import { QepLoadingState } from "./qep-ui";

const cardClass =
  "rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm";

const DISPLAY_LIMIT = 8;

type Listed<T> = {
  readonly state: EvidenceFetchState;
  readonly items: readonly T[];
};

type AssociatedProof = {
  readonly item: EvidenceDto;
  readonly relationships: readonly EvidenceRelationshipDto[];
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

export function QepEvidenceView() {
  const application = useQepApplicationContext();
  const selectedId = application.selected?.id ?? null;
  const selectedName = application.selected?.name;
  const projectIds = application.selected
    ? associatedProjectIds(application.selected)
    : [];

  const proofQ = useQuery({
    queryKey: ["qep-evidence-constrained", "proof", selectedId, projectIds],
    enabled: Boolean(selectedId),
    queryFn: () =>
      readListed(async () => {
        if (projectIds.length === 0) return [];
        const listed = await Promise.all(
          projectIds.map((projectId) =>
            listEvidence({
              projectId,
              sort: "updatedAt",
              order: "desc",
              limit: 50,
            }),
          ),
        );
        return uniqueEvidenceById(listed.flatMap((row) => row.items));
      }),
  });

  const associated = (projectId: string | undefined) => {
    if (!selectedId) return false;
    if (!projectId) return false;
    return application.resolver.isAssociated(projectId, selectedId);
  };

  const proof = evidenceBelongingToApplication(proofQ.data?.items ?? [], associated);
  const visible = proof.slice(0, DISPLAY_LIMIT);

  const associationsQ = useQuery({
    queryKey: [
      "qep-evidence-constrained",
      "associations",
      selectedId,
      visible.map((item) => item.id),
    ],
    enabled: Boolean(selectedId) && visible.length > 0,
    queryFn: async (): Promise<readonly AssociatedProof[]> => {
      return Promise.all(
        visible.map(async (item) => {
          try {
            const relationships = await getEvidenceRelationships(item.id);
            return { item, relationships };
          } catch {
            return { item, relationships: [] };
          }
        }),
      );
    },
  });

  if (Boolean(selectedId) && proofQ.isLoading) {
    return <QepLoadingState label="Loading evidence…" />;
  }

  const proofState = proofQ.data?.state;
  const associations =
    associationsQ.data ?? visible.map((item) => ({ item, relationships: [] }));

  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-auto bg-[var(--color-muted)] px-4 py-5 sm:px-5"
      data-testid="qep-evidence-constrained"
    >
      <header className="mb-5" data-testid="qep-page">
        <h1 className="text-xl font-semibold tracking-tight">Evidence</h1>
        <p
          className="mt-1 text-sm text-[var(--color-foreground)]"
          data-testid="qep-evidence-question"
        >
          {EVIDENCE_QUESTION}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-evidence-application"
        >
          {selectedName
            ? selectedName
            : application.applications.length === 0
              ? EVIDENCE_EMPTY.noApplication
              : "Select an Application to see recorded proof."}
        </p>
        <p
          className="mt-2 text-sm text-[var(--color-foreground)]"
          data-testid="qep-evidence-planes"
        >
          {EVIDENCE_ROLE.proof} {EVIDENCE_ROLE.documentation} {EVIDENCE_ROLE.authority}
        </p>
      </header>

      {!selectedId ? (
        <section className={cardClass} data-testid="qep-evidence-choose-application">
          <h2 className="text-sm font-semibold">Application context</h2>
          <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
            {EVIDENCE_EMPTY.noApplicationBody}
          </p>
          <OpenLink
            href={QEP_APPLICATION_ROUTES.home}
            testId="qep-evidence-open-applications"
          >
            Open Applications
          </OpenLink>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          <section className={cardClass} data-testid="qep-evidence-proof">
            <h2 className="text-sm font-semibold">Recorded proof</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {EVIDENCE_ROLE.proof}
            </p>
            {proofState === "forbidden" || proofState === "unavailable" ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {EVIDENCE_EMPTY.proofUnavailable}
              </p>
            ) : proof.length === 0 ? (
              <div className="mt-3" data-testid="qep-evidence-proof-empty">
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  {EVIDENCE_EMPTY.noProof}
                </p>
                <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
                  {EVIDENCE_EMPTY.noProofSense}
                </p>
              </div>
            ) : (
              <>
                <p className="mt-3 text-sm" data-testid="qep-evidence-proof-state">
                  {formatProofStateLine(proof)}
                </p>
                <ul className="mt-3 space-y-2" data-testid="qep-evidence-proof-list">
                  {visible.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={QEP_EVIDENCE_ROUTES.detail(item.id)}
                        className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                      >
                        {item.title?.trim() || item.id}
                      </Link>
                      <span className="ml-2 text-xs text-[var(--color-muted-foreground)]">
                        {item.status.replaceAll("_", " ")}
                        {item.classification
                          ? ` · ${item.classification.replaceAll("_", " ")}`
                          : ""}
                        {item.sealed && item.status !== "sealed" ? " · sealed" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className={cardClass} data-testid="qep-evidence-association">
            <h2 className="text-sm font-semibold">
              What this proof is associated with
            </h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              {EVIDENCE_ROLE.association}
            </p>
            {proof.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                {EVIDENCE_EMPTY.noProof}
              </p>
            ) : associationsQ.isLoading ? (
              <p className="mt-3 text-sm text-[var(--color-muted-foreground)]">
                Reading existing associations…
              </p>
            ) : (
              <ul
                className="mt-3 space-y-2"
                data-testid="qep-evidence-association-list"
              >
                {associations.map((row) => (
                  <li key={row.item.id}>
                    <Link
                      href={QEP_EVIDENCE_ROUTES.relationships(row.item.id)}
                      className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                    >
                      {row.item.title?.trim() || row.item.id}
                    </Link>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      {formatAssociationLine(row.relationships)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={cardClass} data-testid="qep-evidence-specialist">
            <h2 className="text-sm font-semibold">Specialist Evidence work</h2>
            <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              Explorer, collections, capture, provenance and integrity remain existing
              specialist destinations. They are not a second Evidence navigation row.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                href={QEP_EVIDENCE_ROUTES.explorer}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-evidence-open-explorer"
              >
                Open Explorer
              </Link>
              <Link
                href={QEP_EVIDENCE_ROUTES.collections}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-evidence-open-collections"
              >
                Open Collections
              </Link>
              <Link
                href={QEP_EVIDENCE_ROUTES.new}
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
                data-testid="qep-evidence-open-capture"
              >
                Open Capture
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
