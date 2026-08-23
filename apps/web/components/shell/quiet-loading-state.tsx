"use client";

/**
 * Quiet placeholder while entitlement is already known at the shell.
 * Avoids a full-page “Checking product access…” identity.
 */
export function QuietLoadingState({ testId }: { readonly testId: string }) {
  return (
    <div
      className="h-24 animate-pulse rounded-lg bg-slate-100"
      data-testid={testId}
      role="status"
      aria-label="Loading"
    />
  );
}
