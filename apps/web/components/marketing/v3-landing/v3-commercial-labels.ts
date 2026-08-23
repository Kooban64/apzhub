export const V3_PACKAGE_TITLE: Record<string, { title: string; products: string }> = {
  "pkg.apzprd.projects": { title: "Projects", products: "Projects" },
  "pkg.apzprd.time": { title: "Time", products: "Time" },
  "pkg.apzprd.service": { title: "Support", products: "Support" },
  "pkg.apzprd.workflow": { title: "Workflow", products: "Workflow" },
  "pkg.apzprd.knowledge": { title: "Knowledge", products: "Knowledge" },
  "pkg.apzprd.analytics": { title: "Analytics", products: "Analytics" },
  "pkg.apzqep.starter": { title: "APZQEP", products: "APZQEP" },
  "pkg.apzqep.collaborator": { title: "APZQEP Collaborator", products: "APZQEP" },
  "pkg.apzpen.starter": { title: "APZPEN", products: "APZPEN" },
  "pkg.apzpen.collaborator": { title: "APZPEN Collaborator", products: "APZPEN" },
};

const PRODUCT_TITLE: Record<string, string> = {
  projects: "Projects",
  time: "Time",
  support: "Support",
  workflow: "Workflow",
  knowledge: "Knowledge",
  analytics: "Analytics",
  qep: "APZQEP",
  pentest: "APZPEN",
};

export function v3PackageLabel(packageId: string): { title: string; products: string } {
  return (
    V3_PACKAGE_TITLE[packageId] ?? {
      title: "Selection",
      products: "To be confirmed with you",
    }
  );
}

export function v3ProductLabel(productKey: string): string {
  return PRODUCT_TITLE[productKey] ?? productKey;
}

export function v3PlanLabel(planId: string | undefined): string {
  if (planId === "plan.individual") return "Individual";
  return "Organisation";
}
