export const V3_ACQUISITION_STEPS = [
  { id: "account", label: "Account" },
  { id: "organisation", label: "Organisation" },
  { id: "plan", label: "Plan" },
  { id: "payment", label: "Payment" },
  { id: "complete", label: "Complete" },
] as const;

export type V3AcquisitionStepId = (typeof V3_ACQUISITION_STEPS)[number]["id"];

export function V3AcquisitionProgress({
  current,
}: {
  readonly current: V3AcquisitionStepId;
}) {
  const currentIndex = V3_ACQUISITION_STEPS.findIndex((step) => step.id === current);

  return (
    <ol
      className="flex flex-wrap gap-x-3 gap-y-2 text-xs font-medium tracking-[0.12em] text-[var(--v3-slate)] uppercase"
      data-testid="v3-acquisition-progress"
      aria-label="Setup progress"
    >
      {V3_ACQUISITION_STEPS.map((step, index) => {
        const state =
          index < currentIndex
            ? "done"
            : index === currentIndex
              ? "current"
              : "upcoming";
        return (
          <li
            key={step.id}
            data-state={state}
            className={
              state === "current"
                ? "text-[var(--v3-primary)]"
                : state === "done"
                  ? "text-[var(--v3-navy)]"
                  : undefined
            }
          >
            {state === "current" ? <span className="sr-only">Current: </span> : null}
            {step.label}
            {index < V3_ACQUISITION_STEPS.length - 1 ? (
              <span aria-hidden className="ml-3 text-[var(--v3-border)]">
                →
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
