export function V3Mark({ className = "h-8 w-8" }: { readonly className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 3.5 28.5 28H21.2l-1.6-3.4H12.4L10.8 28H3.5L16 3.5Z" fill="#2563EB" />
      <path d="M13.15 21.2h5.7L16 15.1l-2.85 6.1Z" fill="#F8FAFC" />
    </svg>
  );
}
