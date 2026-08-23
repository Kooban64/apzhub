/**
 * Static marketing composition only.
 * Not a product dashboard. No live data. Not a requirement to build a workspace.
 */
export function V3WorkspaceGlimpse() {
  return (
    <figure
      className="v3-glimpse mx-auto w-full max-w-lg lg:max-w-none"
      data-testid="v3-workspace-glimpse"
    >
      <div
        className="v3-glimpse-frame overflow-hidden rounded-[var(--v3-radius-card)] border border-[var(--v3-border)] bg-[var(--v3-bg)] shadow-[var(--v3-shadow)] lg:-rotate-1"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2 border-b border-[var(--v3-border)] bg-[var(--v3-bg-subtle)] px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e8f0]" />
          <span className="ml-2 text-xs font-medium text-[var(--v3-slate)]">
            APZHUB
          </span>
        </div>
        <div className="grid min-h-[280px] grid-cols-[5.5rem_1fr] sm:grid-cols-[7rem_1fr]">
          <div className="space-y-3 bg-[var(--v3-navy)] px-3 py-4 text-[11px] text-white/80 sm:text-xs">
            <p className="font-semibold text-white">Menu</p>
            <p>Home</p>
            <p>Work</p>
            <p>Quality</p>
            <p>Security</p>
          </div>
          <div className="bg-[var(--v3-bg-subtle)] p-4 sm:p-5">
            <p className="text-sm font-semibold text-[var(--v3-navy)]">Workspace</p>
            <p className="mt-1 text-xs text-[var(--v3-slate)]">Work at a glance</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {["Projects", "Service", "Quality", "Security"].map((label) => (
                <div
                  key={label}
                  className="rounded-lg border border-[var(--v3-border)] bg-white px-3 py-3"
                >
                  <p className="text-[11px] font-medium text-[var(--v3-slate)]">
                    {label}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-[var(--v3-border)]">
                    <div className="h-1.5 w-2/3 rounded-full bg-[var(--v3-primary)]/40" />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-[var(--v3-border)] bg-white px-3 py-3">
              <p className="text-[11px] font-medium text-[var(--v3-slate)]">
                Recent activity
              </p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-[var(--v3-slate-dark)]">
                <li>Project updated</li>
                <li>Request assigned</li>
                <li>Quality review completed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-[var(--v3-slate)]">
        Illustrative composition — not live customer or product data.
      </figcaption>
    </figure>
  );
}
