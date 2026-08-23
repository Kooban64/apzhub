export function SectionEyebrow({ children }: { readonly children: string }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] text-[var(--v3-primary)] uppercase">
      {children}
    </p>
  );
}

export function PillarMark({ letter }: { readonly letter: string }) {
  return (
    <span
      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--v3-radius-control)] bg-[var(--v3-navy)] text-sm font-semibold text-white"
      aria-hidden
    >
      {letter}
    </span>
  );
}

export function V3TalkToUs({ testId = "v3-talk-to-us" }: { readonly testId?: string }) {
  return (
    <a href="/contact" className="v3-landing-btn-primary shrink-0" data-testid={testId}>
      Talk to us
    </a>
  );
}
