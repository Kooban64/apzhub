/**
 * Access-driven User Workbench activity rail.
 * Individual entitled Products — never a catalogue of inaccessible items.
 */

import type { ActivityBarItem, SidebarItem } from "@apzhub/ui";

import type { ProductKey } from "@/lib/commercial/catalogue";

import { composeProductContextSidebar } from "./compose-apzprd-sidebars";
import { composePenContextSidebar } from "./compose-pen-sidebars";
import { composeQepContextSidebar } from "./compose-qep-sidebars";

const PRD_PRODUCT_KEYS = [
  "projects",
  "support",
  "time",
  "workflow",
  "analytics",
  "knowledge",
  "documents",
] as const satisfies readonly ProductKey[];

export type RailProductMeta = {
  readonly key: ProductKey;
  readonly label: string;
  readonly href: string;
  readonly icon: string;
  readonly match: (id: string, label: string, route?: string) => boolean;
};

export const PRODUCTIVITY_PRODUCTS: readonly RailProductMeta[] = [
  {
    key: "projects",
    label: "Projects",
    href: "/workspace/projects",
    icon: "folder-kanban",
    match: (id, label, route) =>
      /project/i.test(id) ||
      /project/i.test(label) ||
      Boolean(route?.includes("/projects")),
  },
  {
    key: "support",
    label: "Support",
    href: "/workspace/support",
    icon: "life-buoy",
    match: (id, label, route) =>
      /support/i.test(id) ||
      /support/i.test(label) ||
      Boolean(route?.includes("/support")),
  },
  {
    key: "time",
    label: "Time",
    href: "/workspace/time",
    icon: "clock",
    match: (id, label, route) =>
      /(^|-)time($|-)/i.test(id) ||
      /^time$/i.test(label) ||
      Boolean(route?.includes("/time")),
  },
  {
    key: "workflow",
    label: "Workflow",
    href: "/workspace/workflow",
    icon: "git-branch",
    match: (id, label, route) =>
      /workflow/i.test(id) ||
      /workflow/i.test(label) ||
      Boolean(route?.includes("/workflow")),
  },
  {
    key: "analytics",
    label: "Analytics",
    href: "/workspace/analytics",
    icon: "chart-column",
    match: (id, label, route) =>
      /analytics|reporting/i.test(id) ||
      /analytics|reporting/i.test(label) ||
      Boolean(route?.includes("/analytics") || route?.includes("/reporting")),
  },
  {
    key: "knowledge",
    label: "Knowledge",
    href: "/workspace/knowledge",
    icon: "book-open",
    match: (id, label, route) =>
      /knowledge/i.test(id) ||
      /knowledge/i.test(label) ||
      Boolean(route?.includes("/knowledge")),
  },
  {
    key: "documents",
    label: "Documents",
    href: "/workspace/documents",
    icon: "file-text",
    match: (id, label, route) =>
      /document/i.test(id) ||
      /document/i.test(label) ||
      Boolean(route?.includes("/documents")),
  },
];

export type WorkbenchRailSection = {
  readonly id: "home" | "work" | "quality" | "security";
  readonly label: string | null;
  readonly items: readonly ActivityBarItem[];
};

export type WorkbenchRailModel = {
  readonly primary: readonly ActivityBarItem[];
  readonly sections: readonly WorkbenchRailSection[];
  readonly footer: readonly ActivityBarItem[];
  readonly productivityProducts: readonly RailProductMeta[];
  readonly sidebarTitle: string;
  readonly contextSidebarItems: readonly SidebarItem[];
  readonly mode:
    "home" | "product" | "quality" | "security" | "source" | "organisation" | "other";
};

function hasProduct(effective: ReadonlySet<string>, key: ProductKey): boolean {
  return effective.has(key);
}

/**
 * Build rail from effective product keys + existing presentation items.
 * Never shows inaccessible products as disabled.
 */
export function composeWorkbenchRail(input: {
  readonly activityBarItems: readonly ActivityBarItem[];
  readonly sidebarItems: readonly SidebarItem[];
  readonly effectiveProducts: readonly string[];
  readonly pathname: string;
  readonly activeRailId?: string;
  readonly hasSourceAccess?: boolean;
  readonly permissions?: readonly string[];
  readonly canAdministerOrganisation?: boolean;
}): WorkbenchRailModel {
  const effective = new Set(input.effectiveProducts);
  const productivityProducts = PRODUCTIVITY_PRODUCTS.filter((p) =>
    hasProduct(effective, p.key),
  );

  const hasQep = hasProduct(effective, "qep");
  const hasPen = hasProduct(effective, "pentest");
  const hasSourceEntitlement = input.hasSourceAccess === true;
  /* Source is product-internal (QEP/PEN), not an APZHUB Hub destination. */

  const path = input.pathname;
  const onHome = path === "/workspace/home" || path === "/workspace/home/";
  const onMyWorkQueues =
    path === "/workspace/my-work" || path.startsWith("/workspace/my-work/");
  const currentProduct = productivityProducts.find((p) => path.startsWith(p.href));
  const onProductivityProduct = Boolean(currentProduct);
  const onQep =
    path.startsWith("/workspace/qep") || path.startsWith("/workspace/testing");
  const onPen = path.startsWith("/apzpen") || path.startsWith("/workspace/pen");
  const onSource = path.startsWith("/workspace/source");
  const onOrgAdmin =
    path === "/organisation-admin" || path.startsWith("/organisation-admin/");

  const activeId =
    input.activeRailId ??
    (onHome
      ? "home"
      : currentProduct
        ? currentProduct.key
        : onQep
          ? "quality"
          : onPen
            ? "security"
            : onSource
              ? "source"
              : onOrgAdmin
                ? "org-admin"
                : "home");

  const primary: ActivityBarItem[] = [
    {
      id: "home",
      label: "Home",
      icon: "house",
      active: activeId === "home",
      ariaLabel: "Home",
    },
  ];

  for (const product of productivityProducts) {
    primary.push({
      id: product.key,
      label: product.label,
      icon: product.icon,
      active: activeId === product.key,
      ariaLabel: product.label,
    });
  }

  if (hasQep) {
    primary.push({
      id: "quality",
      label: "APZQEP",
      icon: "badge-check",
      active: activeId === "quality",
      ariaLabel: "APZQEP",
    });
  }

  if (hasPen) {
    primary.push({
      id: "security",
      label: "APZPEN",
      icon: "shield",
      active: activeId === "security",
      ariaLabel: "APZPEN",
    });
  }

  const sections: WorkbenchRailSection[] = [
    {
      id: "home",
      label: null,
      items: primary.filter((item) => item.id === "home"),
    },
  ];
  if (productivityProducts.length > 0) {
    sections.push({
      id: "work",
      label: "Work",
      items: primary.filter((item) =>
        productivityProducts.some((product) => product.key === item.id),
      ),
    });
  }
  if (hasQep) {
    sections.push({
      id: "quality",
      label: "Quality",
      items: primary.filter((item) => item.id === "quality"),
    });
  }
  if (hasPen) {
    sections.push({
      id: "security",
      label: "Security",
      items: primary.filter((item) => item.id === "security"),
    });
  }

  const footer: ActivityBarItem[] = [];
  if (input.canAdministerOrganisation) {
    footer.push({
      id: "org-admin",
      label: "Organisation",
      icon: "building-2",
      active: activeId === "org-admin",
      ariaLabel: "Organisation",
    });
  }
  footer.push(
    {
      id: "help",
      label: "Help",
      icon: "circle-help",
      active: false,
      ariaLabel: "Help",
    },
    {
      id: "settings",
      label: "Settings",
      icon: "settings",
      active:
        path.startsWith("/workspace/personalisation") ||
        path.startsWith("/workspace/settings"),
      ariaLabel: "Settings",
    },
  );

  let mode: WorkbenchRailModel["mode"] = "other";
  let sidebarTitle = "APZHUB";
  let contextSidebarItems: SidebarItem[] = [...input.sidebarItems];

  if (activeId === "home" || onHome) {
    mode = "home";
    sidebarTitle = "APZHUB";
    contextSidebarItems = [];
  } else if (onMyWorkQueues) {
    mode = "home";
    sidebarTitle = "APZHUB";
    contextSidebarItems = [
      { id: "nav-home", label: "Home", icon: "house", active: false },
      {
        id: "nav-assigned",
        label: "Assigned work",
        icon: "user-check",
        active: true,
      },
    ];
  } else if (currentProduct || (onProductivityProduct && currentProduct)) {
    mode = "product";
    sidebarTitle = currentProduct?.label.toUpperCase() ?? "PRODUCT";
    contextSidebarItems = currentProduct
      ? [...composeProductContextSidebar(currentProduct.key, path)]
      : [];
  } else if (activeId === "quality" || onQep) {
    mode = "quality";
    sidebarTitle = "APZQEP";
    contextSidebarItems = [
      ...composeQepContextSidebar(path, {
        hasSourceAccess: hasSourceEntitlement,
        entitled: hasQep,
        permissions: input.permissions,
      }),
    ];
  } else if (activeId === "security" || onPen) {
    mode = "security";
    sidebarTitle = "APZPEN";
    contextSidebarItems = [
      ...composePenContextSidebar(path, {
        hasSourceAccess: hasSourceEntitlement,
      }),
    ];
  } else if (activeId === "source" || onSource) {
    mode = "source";
    sidebarTitle = "SOURCE";
    contextSidebarItems = [
      {
        id: "source-repos",
        label: "Repositories",
        icon: "folder-git-2",
        active:
          path === "/workspace/source" ||
          path.startsWith("/workspace/source/repositories"),
      },
      {
        id: "source-changes",
        label: "Changes",
        icon: "git-commit-horizontal",
        active: path.startsWith("/workspace/source/changes"),
      },
    ];
  } else if (activeId === "org-admin" || onOrgAdmin) {
    mode = "organisation";
    sidebarTitle = "ORGANISATION";
    contextSidebarItems = [];
  }

  return {
    primary,
    sections,
    footer,
    productivityProducts,
    sidebarTitle,
    contextSidebarItems,
    mode,
  };
}

export { PRD_PRODUCT_KEYS };
