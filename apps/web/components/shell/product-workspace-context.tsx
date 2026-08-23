"use client";

import type { ReactNode } from "react";

/** Workspace context as disclosure — not a third chrome column. */
export function ProductWorkspaceContext({
  children,
  testId,
  label = "Context",
}: {
  readonly children: ReactNode;
  readonly testId: string;
  readonly label?: string;
}) {
  return (
    <details
      className="rounded-lg border border-[#E2E8F0] bg-white p-4"
      data-testid={testId}
    >
      <summary className="cursor-pointer text-sm font-medium text-slate-950">
        {label}
      </summary>
      <div className="mt-3 space-y-4">{children}</div>
    </details>
  );
}
