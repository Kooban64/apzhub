/** Presentation-only role labels. Does not invent roles. */
export function plainProductRoleLabel(productLabel: string, roleName: string): string {
  const prefix = `${productLabel} `;
  if (roleName.startsWith(prefix)) return roleName.slice(prefix.length);
  if (roleName === "No access") return "No access";
  return roleName;
}
