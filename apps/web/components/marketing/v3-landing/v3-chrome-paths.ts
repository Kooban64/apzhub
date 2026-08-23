/** Exact hub paths that use shared V3 commercial chrome. Frozen bodies on `/` and `/products` stay unchanged. */
export const V3_COMMERCIAL_EXACT_PATHS = new Set([
  "/",
  "/products",
  "/products/apzprd",
  "/products/apzqep",
  "/products/qep",
  "/products/apzpen",
  "/products/pen",
  "/marketplace",
  "/pricing",
  "/selection",
  "/account",
  "/onboarding/organisation",
  "/onboarding/welcome",
  "/pricing/checkout",
  "/checkout/processing",
  "/checkout/success",
  "/checkout/fail",
]);

export function isV3CommercialPath(pathname: string): boolean {
  if (V3_COMMERCIAL_EXACT_PATHS.has(pathname)) return true;
  return pathname.startsWith("/marketplace/");
}
