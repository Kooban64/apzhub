"use client";

import type { ReactNode } from "react";

import { ProductPageHeader } from "@/components/shell/product-page-header";
import { ProductWorkspaceContext } from "@/components/shell/product-workspace-context";

/** Native product name — APZ-KNOWLEDGE-NATIVE-001 Memory Companion */
export const KNOWLEDGE_PRODUCT_NAME = "APZ Knowledge";

export function PageShell({
  title,
  description,
  actions,
  breadcrumbs,
  children,
}: {
  readonly title: string;
  readonly description?: string;
  readonly actions?: ReactNode;
  readonly breadcrumbs?: readonly string[];
  readonly children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6" data-testid="knowledge-page">
      <ProductPageHeader
        title={title}
        description={description}
        actions={actions}
        breadcrumbs={breadcrumbs}
      />
      {children}
    </div>
  );
}

/** Primary workspace + optional Enterprise Context panel (CONTEXT-002). */
export function KnowledgeWorkspaceFrame({
  children,
  context,
}: {
  readonly children: ReactNode;
  readonly context?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6" data-testid="knowledge-workspace-frame">
      <div className="min-w-0 flex-1 space-y-6">{children}</div>
      {context ? (
        <ProductWorkspaceContext testId="knowledge-context-panel" label="Context">
          {context}
        </ProductWorkspaceContext>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  readonly title: string;
  readonly description?: string;
}) {
  return (
    <div
      className="rounded-lg border border-dashed border-[var(--color-border)] px-4 py-10 text-center"
      data-testid="knowledge-empty"
      role="status"
    >
      <p className="text-sm font-medium text-[var(--color-foreground)]">{title}</p>
      {description ? (
        <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function LoadingState({
  label = "Loading organisational memory…",
}: {
  readonly label?: string;
}) {
  return (
    <div
      className="rounded-lg border border-[var(--color-border)] px-4 py-8 text-center text-sm text-[var(--color-muted-foreground)]"
      data-testid="knowledge-loading"
      role="status"
    >
      {label}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "Organisational memory could not be loaded. Try again or contact your administrator.",
}: {
  readonly title?: string;
  readonly description?: string;
}) {
  return (
    <div
      className="rounded-lg border border-[var(--color-destructive)]/40 bg-[var(--color-destructive)]/5 px-4 py-8 text-center"
      data-testid="knowledge-error"
      role="alert"
    >
      <p className="text-sm font-medium text-[var(--color-foreground)]">{title}</p>
      <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">{description}</p>
    </div>
  );
}
