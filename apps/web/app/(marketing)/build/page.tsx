import { redirect } from "next/navigation";

/**
 * C3 — /build is retired. Preserve package/plan/seats query onto /selection.
 */
export default async function BuildRetiredRedirect({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = new URLSearchParams();
  for (const key of ["package", "packages", "plan", "seats"] as const) {
    const value = params[key];
    const text = Array.isArray(value) ? value[0] : value;
    if (text) next.set(key, text);
  }
  const query = next.toString();
  redirect(query ? `/selection?${query}` : "/selection");
}
