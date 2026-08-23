"use client";

import type { ReactNode } from "react";

/** Page title inside a Product workspace — no product eyebrow, no default breadcrumbs. */
export function ProductPageHeader({
  title,
  description,
  actions,
  breadcrumbs,
}: {
  readonly title: string;
  readonly description?: string;
  readonly actions?: ReactNode;
  readonly breadcrumbs?: readonly string[];
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-1 text-xs text-slate-500">
            <ol className="flex flex-wrap gap-1">
              {breadcrumbs.map((crumb, index) => (
                <li
                  key={`${crumb}-${index}`}
                  className="inline-flex items-center gap-1"
                >
                  {index > 0 ? <span aria-hidden>/</span> : null}
                  <span>{crumb}</span>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}
