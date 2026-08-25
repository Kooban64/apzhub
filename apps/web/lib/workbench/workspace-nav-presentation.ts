import type { SidebarItem } from "@apzhub/ui";

export type WorkspaceNavPresentation = "tabs" | "grouped" | "qep";

/**
 * Choose contextual Product navigation presentation from IA shape.
 * Does not prescribe tabs for every Product.
 */
export function resolveWorkspaceNavPresentation(
  items: readonly SidebarItem[],
): WorkspaceNavPresentation {
  const sections = items.filter((item) => item.kind === "section").length;
  const links = items.filter((item) => !item.kind || item.kind === "item").length;
  if (sections >= 2 || links > 8) return "grouped";
  return "tabs";
}
