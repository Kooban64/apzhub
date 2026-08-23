import { redirect } from "next/navigation";

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

/** Canonical configuration lives at /selection (C3). */
export default async function ConfigureAliasRedirect({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = new URLSearchParams();
  for (const key of ["package", "packages", "plan", "seats"] as const) {
    const text = first(params[key]);
    if (text) next.set(key, text);
  }
  const query = next.toString();
  redirect(query ? `/selection?${query}` : "/selection");
}
