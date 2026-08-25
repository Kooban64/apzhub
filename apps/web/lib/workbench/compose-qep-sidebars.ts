/**
 * APZQEP customer information architecture — QEP-UX-01 / QEP-UX-01A.
 * Primary headings: Overview · Define · Test · Issues · Evidence · Release.
 * Insights / Settings are overflow (More). QXT is never listed.
 * Destinations reuse existing routes and permissions. Families are composed,
 * not flattened into equal-weight secondary rows.
 */

import type { SidebarItem } from "@apzhub/ui";

import { QEP_AUTOMATION_BASE_PATH } from "@apzhub/qep-automation/presentation";
import { QEP_DEFECTS_BASE_PATH } from "@apzhub/qep-defects/presentation";
import { QEP_EVIDENCE_BASE_PATH } from "@apzhub/qep-evidence/presentation";
import { QEP_EXECUTION_PLANS_BASE_PATH } from "@apzhub/qep-execution-plans/presentation";
import { QEP_EXECUTION_WORKSPACE_BASE_PATH } from "@apzhub/qep-execution-workspace/presentation";
import { QEP_QI_BASE_PATH } from "@apzhub/qep-quality-intelligence/presentation";
import { QEP_ENTERPRISE_REPORTING_BASE_PATH } from "@apzhub/qep-reporting/presentation";
import { QEP_ENTERPRISE_REQUIREMENTS_BASE_PATH } from "@apzhub/qep-requirements-traceability/presentation";
import { QEP_REQUIREMENTS_BASE_PATH } from "@apzhub/qep-requirements/presentation";
import { QEP_SCM_BASE_PATH } from "@apzhub/qep-scm/presentation";
import { QEP_SUITES_BASE_PATH } from "@apzhub/qep-suites/presentation";
import { QEP_TEST_EXECUTION_BASE_PATH } from "@apzhub/qep-test-execution/presentation";
import { QEP_TEST_PLANS_BASE_PATH } from "@apzhub/qep-test-plans/presentation";
import { QEP_TEST_SPECIFICATIONS_BASE_PATH } from "@apzhub/qep-test-specifications/presentation";
import { QEP_TRACEABILITY_BASE_PATH } from "@apzhub/qep-traceability/presentation";
import { QEP_VERIFICATION_BASE_PATH } from "@apzhub/qep-verification/presentation";
import {
  QEP_EXPERIENCE_PLANS_BASE_PATH,
  QEP_EXPLORATORY_SESSIONS_BASE_PATH,
} from "@apzhub/qep-experience/presentation";
import {
  QEP_QUALITY_GATES_BASE_PATH,
  QEP_QUALITY_RISK_BASE_PATH,
} from "@apzhub/qep-assurance/presentation";
import {
  QEP_AI_ANALYSIS_BASE_PATH,
  QEP_AI_COMPANION_BASE_PATH,
  QEP_AI_GENERATE_BASE_PATH,
  QEP_AI_REVIEW_BASE_PATH,
} from "@apzhub/qep-ai/presentation";

import { QEP_CERTIFICATION_BASE_PATH } from "@/lib/qep/certification-routes";
import { QEP_EARLY_CHECK_BASE_PATH } from "@/lib/qep/early-check-routes";
import { QEP_HOME_BASE_PATH, QEP_MY_WORK_BASE_PATH } from "@/lib/qep/home-routes";
import { QEP_INTEGRATIONS_BASE_PATH } from "@/lib/qep/integrations-routes";
import { canShowQepNavItem } from "@/lib/qep/qep-permission";
import { QEP_PORTFOLIO_BASE_PATH } from "@/lib/qep/portfolio-routes";
import { QEP_PR_QUALITY_BASE_PATH } from "@/lib/qep/pr-quality-routes";
import { QEP_QUALITY_FLOWS_BASE_PATH } from "@/lib/qep/quality-flow-routes";
import { QEP_QUALITY_GRAPH_BASE_PATH } from "@/lib/qep/quality-graph-routes";
import { QEP_QUALITY_JOURNEY_BASE_PATH } from "@/lib/qep/quality-journey-routes";
import { QEP_RELEASE_READINESS_BASE_PATH } from "@/lib/qep/release-readiness-routes";
import { SOURCE_ROUTES } from "@/lib/source/routes";

const QEP_VERIFICATION_DESIGN_BASE_PATH = "/workspace/qep/verification-design";

export const QEP_DEFINE_LANDING_PATH = "/workspace/qep/define" as const;
export const QEP_ISSUES_LANDING_PATH = "/workspace/qep/issues" as const;
export const QEP_TEST_LANDING_PATH = "/workspace/qep/test" as const;
export const QEP_TEST_EXPLORE_PATH = "/workspace/qep/test/explore" as const;
export const QEP_TEST_EXECUTIONS_PATH = "/workspace/qep/test/executions" as const;
export const QEP_RELEASE_LANDING_PATH = "/workspace/qep/release" as const;
export const QEP_RELEASE_CHANGES_PATH = "/workspace/qep/release/changes" as const;

export const QEP_DEFINE_SECONDARY_LABELS = [
  "Requirements",
  "Traceability",
  "Coverage",
] as const;

export const QEP_ISSUES_SECONDARY_LABELS = ["Defects", "Quality Risk"] as const;

export const QEP_HEADING_LANDING_LEAF_IDS = ["qep-define", "qep-issues"] as const;

export function isQepHeadingLandingLeafId(id: string): boolean {
  return (QEP_HEADING_LANDING_LEAF_IDS as readonly string[]).includes(id);
}

export type QepSidebarNavItem = SidebarItem & {
  readonly href?: string;
  readonly headingLanding?: boolean;
};

export type QepSidebarComposeOptions = {
  readonly hasSourceAccess?: boolean;
  readonly entitled?: boolean;
  readonly permissions?: readonly string[];
};

export type QepComposedDestination = {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly description: string;
};

export type QepCompositionFamily =
  | "test-overview"
  | "test-executions"
  | "test-explore"
  | "release-overview"
  | "release-changes";

export const QEP_CUSTOMER_IA_SECTION_IDS = [
  "qep-sec-overview",
  "qep-sec-define",
  "qep-sec-test",
  "qep-sec-issues",
  "qep-sec-evidence",
  "qep-sec-release",
] as const;

export const QEP_OVERFLOW_SECTION_IDS = [
  "qep-sec-insights",
  "qep-sec-settings",
] as const;

export const QEP_CUSTOMER_IA_HEADING_LABELS = [
  "Overview",
  "Define",
  "Test",
  "Issues",
  "Evidence",
  "Release",
] as const;

export const QEP_TEST_SECONDARY_LABELS = [
  "Overview",
  "Cases",
  "Suites",
  "Plans",
  "Executions",
  "Explore",
] as const;

export const QEP_RELEASE_SECONDARY_LABELS = [
  "Overview",
  "Gates",
  "Readiness",
  "Certification",
  "Changes",
] as const;

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/";
}

function pathActive(pathname: string, href: string): boolean {
  const normalized = normalizePath(pathname);
  return normalized === href || normalized.startsWith(`${href}/`);
}

function exactActive(pathname: string, href: string): boolean {
  return normalizePath(pathname) === href;
}

export function isQepDefineLandingRoute(pathname: string): boolean {
  return exactActive(pathname, QEP_DEFINE_LANDING_PATH);
}

export function isQepIssuesLandingRoute(pathname: string): boolean {
  return exactActive(pathname, QEP_ISSUES_LANDING_PATH);
}

export function isQepTestLandingRoute(pathname: string): boolean {
  return exactActive(pathname, QEP_TEST_LANDING_PATH);
}

export function isQepTestExploreRoute(pathname: string): boolean {
  return pathActive(pathname, QEP_TEST_EXPLORE_PATH);
}

export function isQepTestExecutionsLandingRoute(pathname: string): boolean {
  return pathActive(pathname, QEP_TEST_EXECUTIONS_PATH);
}

export function isQepReleaseLandingRoute(pathname: string): boolean {
  return exactActive(pathname, QEP_RELEASE_LANDING_PATH);
}

export function isQepReleaseChangesRoute(pathname: string): boolean {
  return pathActive(pathname, QEP_RELEASE_CHANGES_PATH);
}

export const QEP_HREF_BY_ID: Readonly<Record<string, string>> = {
  "qep-overview": QEP_HOME_BASE_PATH,
  "qep-my-work": QEP_MY_WORK_BASE_PATH,
  "qep-applications": QEP_PORTFOLIO_BASE_PATH,
  "qep-define": QEP_DEFINE_LANDING_PATH,
  "qep-issues": QEP_ISSUES_LANDING_PATH,
  "qep-requirements": QEP_REQUIREMENTS_BASE_PATH,
  "qep-traceability": QEP_TRACEABILITY_BASE_PATH,
  "qep-coverage": `${QEP_ENTERPRISE_REQUIREMENTS_BASE_PATH}/coverage`,
  "qep-test-overview": QEP_TEST_LANDING_PATH,
  "qep-test-cases": QEP_TEST_SPECIFICATIONS_BASE_PATH,
  "qep-test-suites": QEP_SUITES_BASE_PATH,
  "qep-test-plans": QEP_TEST_PLANS_BASE_PATH,
  "qep-test-executions": QEP_TEST_EXECUTIONS_PATH,
  "qep-test-explore": QEP_TEST_EXPLORE_PATH,
  "qep-test-runs": QEP_TEST_EXECUTION_BASE_PATH,
  "qep-execution-plans": QEP_EXECUTION_PLANS_BASE_PATH,
  "qep-manual-execution": QEP_EXECUTION_WORKSPACE_BASE_PATH,
  "qep-automation": QEP_AUTOMATION_BASE_PATH,
  "qep-exploratory-sessions": QEP_EXPLORATORY_SESSIONS_BASE_PATH,
  "qep-ui-ux-plans": QEP_EXPERIENCE_PLANS_BASE_PATH,
  "qep-verification": QEP_VERIFICATION_BASE_PATH,
  "qep-verification-design": QEP_VERIFICATION_DESIGN_BASE_PATH,
  "qep-defects": QEP_DEFECTS_BASE_PATH,
  "qep-quality-risk": QEP_QUALITY_RISK_BASE_PATH,
  "qep-evidence": QEP_EVIDENCE_BASE_PATH,
  "qep-release-overview": QEP_RELEASE_LANDING_PATH,
  "qep-quality-gates": QEP_QUALITY_GATES_BASE_PATH,
  "qep-readiness": QEP_RELEASE_READINESS_BASE_PATH,
  "qep-certification": QEP_CERTIFICATION_BASE_PATH,
  "qep-release-changes": QEP_RELEASE_CHANGES_PATH,
  "qep-quality-journey": QEP_QUALITY_JOURNEY_BASE_PATH,
  "qep-early-check": QEP_EARLY_CHECK_BASE_PATH,
  "qep-pr-quality": QEP_PR_QUALITY_BASE_PATH,
  "qep-quality-graph": QEP_QUALITY_GRAPH_BASE_PATH,
  "qep-quality-flows": QEP_QUALITY_FLOWS_BASE_PATH,
  "qep-builds-ci": QEP_SCM_BASE_PATH,
  "qep-source": SOURCE_ROUTES.home,
  "qep-ai-companion": QEP_AI_COMPANION_BASE_PATH,
  "qep-ai-generate": QEP_AI_GENERATE_BASE_PATH,
  "qep-ai-review": QEP_AI_REVIEW_BASE_PATH,
  "qep-ai-analysis": QEP_AI_ANALYSIS_BASE_PATH,
  "qep-quality-intelligence": QEP_QI_BASE_PATH,
  "qep-reports": QEP_ENTERPRISE_REPORTING_BASE_PATH,
  "qep-administration": "/workspace/qep/administration",
  "qep-integrations": QEP_INTEGRATIONS_BASE_PATH,
  "qep-audit": "/workspace/qep/audit",
};

const SECTION_LANDING_ID: Readonly<Record<string, string>> = {
  "qep-sec-overview": "qep-overview",
  "qep-sec-define": "qep-define",
  "qep-sec-test": "qep-test-overview",
  "qep-sec-issues": "qep-issues",
  "qep-sec-evidence": "qep-evidence",
  "qep-sec-release": "qep-release-overview",
};

function section(id: string, label: string): QepSidebarNavItem {
  return { id, label, kind: "section" };
}

function item(
  id: string,
  label: string,
  href: string,
  active: boolean,
  icon?: string,
  headingLanding?: boolean,
): QepSidebarNavItem {
  return {
    id,
    label,
    href,
    active,
    ...(icon ? { icon } : {}),
    ...(headingLanding ? { headingLanding: true } : {}),
  };
}

type LeafSpec = {
  readonly id: keyof typeof QEP_HREF_BY_ID;
  readonly label: string;
  readonly required?: string;
  readonly icon: string;
  readonly sourceOnly?: boolean;
  readonly exact?: boolean;
  readonly alsoActiveOn?: readonly string[];
  readonly alsoExactOn?: readonly string[];
  readonly headingLanding?: boolean;
};

type SectionSpec = {
  readonly id: string;
  readonly label: string;
  readonly leaves: readonly LeafSpec[];
};

const TEST_EXPLORE_IDS = [
  "qep-manual-execution",
  "qep-automation",
  "qep-exploratory-sessions",
  "qep-ui-ux-plans",
  "qep-verification",
  "qep-verification-design",
] as const;

const TEST_EXECUTION_FAMILY_IDS = ["qep-test-runs", "qep-execution-plans"] as const;

const RELEASE_CHANGES_IDS = [
  "qep-quality-journey",
  "qep-early-check",
  "qep-pr-quality",
  "qep-quality-graph",
  "qep-quality-flows",
  "qep-builds-ci",
  "qep-source",
] as const;

const COMPOSED_DESTINATIONS: Readonly<
  Record<QepCompositionFamily, readonly QepComposedDestination[]>
> = {
  "test-overview": [
    {
      id: "qep-test-cases",
      label: "Cases",
      href: QEP_TEST_SPECIFICATIONS_BASE_PATH,
      description: "Author and maintain test cases.",
    },
    {
      id: "qep-test-suites",
      label: "Suites",
      href: QEP_SUITES_BASE_PATH,
      description: "Group cases into reusable suites.",
    },
    {
      id: "qep-test-plans",
      label: "Plans",
      href: QEP_TEST_PLANS_BASE_PATH,
      description: "Plan what will be executed.",
    },
    {
      id: "qep-test-executions",
      label: "Executions",
      href: QEP_TEST_EXECUTIONS_PATH,
      description: "Recorded runs and execution plans.",
    },
    {
      id: "qep-test-explore",
      label: "Explore",
      href: QEP_TEST_EXPLORE_PATH,
      description:
        "Manual execution, automation, exploratory, UI/UX, and verification.",
    },
  ],
  "test-executions": [
    {
      id: "qep-test-runs",
      label: "Recorded executions",
      href: QEP_TEST_EXECUTION_BASE_PATH,
      description: "Runs already captured against cases and plans.",
    },
    {
      id: "qep-execution-plans",
      label: "Execution Plans",
      href: QEP_EXECUTION_PLANS_BASE_PATH,
      description: "Schedule and scope what will be run.",
    },
  ],
  "test-explore": [
    {
      id: "qep-manual-execution",
      label: "Manual Execution",
      href: QEP_EXECUTION_WORKSPACE_BASE_PATH,
      description: "Guided manual execution workspace.",
    },
    {
      id: "qep-automation",
      label: "Automation",
      href: QEP_AUTOMATION_BASE_PATH,
      description: "Automated verification connected to Test.",
    },
    {
      id: "qep-exploratory-sessions",
      label: "Exploratory Sessions",
      href: QEP_EXPLORATORY_SESSIONS_BASE_PATH,
      description: "Chartered investigation and observation.",
    },
    {
      id: "qep-ui-ux-plans",
      label: "UI / UX Plans",
      href: QEP_EXPERIENCE_PLANS_BASE_PATH,
      description: "Experience and usability verification plans.",
    },
    {
      id: "qep-verification",
      label: "Verification",
      href: QEP_VERIFICATION_BASE_PATH,
      description: "Governed verification queue.",
    },
    {
      id: "qep-verification-design",
      label: "Verification Design",
      href: QEP_VERIFICATION_DESIGN_BASE_PATH,
      description: "Design verification coverage.",
    },
  ],
  "release-overview": [
    {
      id: "qep-quality-gates",
      label: "Gates",
      href: QEP_QUALITY_GATES_BASE_PATH,
      description: "Quality gates that must be satisfied.",
    },
    {
      id: "qep-readiness",
      label: "Readiness",
      href: QEP_RELEASE_READINESS_BASE_PATH,
      description: "Whether this release is ready to decide.",
    },
    {
      id: "qep-certification",
      label: "Certification",
      href: QEP_CERTIFICATION_BASE_PATH,
      description: "Human certification decisions.",
    },
    {
      id: "qep-release-changes",
      label: "Changes",
      href: QEP_RELEASE_CHANGES_PATH,
      description: "Change-quality from journey through builds and source.",
    },
  ],
  "release-changes": [
    {
      id: "qep-quality-journey",
      label: "Quality Journey",
      href: QEP_QUALITY_JOURNEY_BASE_PATH,
      description: "How quality travels with a change.",
    },
    {
      id: "qep-early-check",
      label: "Early Check",
      href: QEP_EARLY_CHECK_BASE_PATH,
      description: "Signals before a change proceeds.",
    },
    {
      id: "qep-pr-quality",
      label: "PR Quality",
      href: QEP_PR_QUALITY_BASE_PATH,
      description: "Pull-request quality position.",
    },
    {
      id: "qep-quality-graph",
      label: "Quality Graph",
      href: QEP_QUALITY_GRAPH_BASE_PATH,
      description: "Relationships across change quality.",
    },
    {
      id: "qep-quality-flows",
      label: "Quality Flows",
      href: QEP_QUALITY_FLOWS_BASE_PATH,
      description: "Orchestrated quality flows.",
    },
    {
      id: "qep-builds-ci",
      label: "Builds & CI",
      href: QEP_SCM_BASE_PATH,
      description: "Build and CI evidence for a change.",
    },
    {
      id: "qep-source",
      label: "Source",
      href: SOURCE_ROUTES.home,
      description: "Source context for authorised change-quality work.",
    },
  ],
};

const LEAF_REQUIRED: Readonly<Record<string, string>> = {
  "qep-overview": "qep.home.read",
  "qep-my-work": "qep.home.read",
  "qep-applications": "qep.portfolio.read",
  "qep-requirements": "qep.requirements.view",
  "qep-traceability": "qep.traceability.trace_links.view",
  "qep-coverage": "qep.enterprise_requirements.read",
  "qep-test-cases": "qep.specification.read",
  "qep-test-suites": "qep.suites.read",
  "qep-test-plans": "qep.plan.read",
  "qep-test-runs": "qep.execution.read",
  "qep-execution-plans": "qep.execution_plans.read",
  "qep-manual-execution": "qep.execution_workspace.read",
  "qep-automation": "qep.automation.read",
  "qep-exploratory-sessions": "qep.exploratory.read",
  "qep-ui-ux-plans": "qep.experience.read",
  "qep-verification": "qep.verification.view",
  "qep-verification-design": "qep.verification-design.read",
  "qep-defects": "qep.defects.read",
  "qep-quality-risk": "qep.risk.read",
  "qep-evidence": "qep.evidence.read",
  "qep-quality-gates": "qep.gate.read",
  "qep-readiness": "qep.release_readiness.read",
  "qep-certification": "qep.certification.read",
  "qep-quality-journey": "qep.scm.read",
  "qep-early-check": "qep.scm.read",
  "qep-pr-quality": "qep.scm.read",
  "qep-quality-graph": "qep.scm.read",
  "qep-quality-flows": "qep.quality_flows.read",
  "qep-builds-ci": "qep.scm.read",
  "qep-source": "source.read",
  "qep-ai-companion": "qep.ai_workspace.read",
  "qep-ai-generate": "qep.ai_workspace.operate",
  "qep-ai-review": "qep.ai_workspace.read",
  "qep-ai-analysis": "qep.ai_workspace.read",
  "qep-quality-intelligence": "qep.qi.read",
  "qep-reports": "qep.enterprise_reporting.read",
  "qep-administration": "qep.administration.read",
  "qep-integrations": "qep.integrations.read",
  "qep-audit": "qep.audit.read",
};

const PRIMARY_IA: readonly SectionSpec[] = [
  {
    id: "qep-sec-overview",
    label: "Overview",
    leaves: [
      {
        id: "qep-overview",
        label: "Overview",
        icon: "house",
        alsoExactOn: ["/workspace/qep"],
      },
      { id: "qep-my-work", label: "My Work", icon: "list-todo" },
      { id: "qep-applications", label: "Applications", icon: "app-window" },
    ],
  },
  {
    id: "qep-sec-define",
    label: "Define",
    leaves: [
      {
        id: "qep-define",
        label: "Define",
        icon: "book-open",
        exact: true,
        headingLanding: true,
      },
      { id: "qep-requirements", label: "Requirements", icon: "file-text" },
      { id: "qep-traceability", label: "Traceability", icon: "git-branch" },
      { id: "qep-coverage", label: "Coverage", icon: "pie-chart" },
    ],
  },
  {
    id: "qep-sec-test",
    label: "Test",
    leaves: [
      {
        id: "qep-test-overview",
        label: "Overview",
        icon: "layout-dashboard",
        exact: true,
      },
      { id: "qep-test-cases", label: "Cases", icon: "file-check" },
      { id: "qep-test-suites", label: "Suites", icon: "layers" },
      { id: "qep-test-plans", label: "Plans", icon: "clipboard-list" },
      {
        id: "qep-test-executions",
        label: "Executions",
        icon: "play",
        alsoActiveOn: [QEP_TEST_EXECUTION_BASE_PATH, QEP_EXECUTION_PLANS_BASE_PATH],
      },
      {
        id: "qep-test-explore",
        label: "Explore",
        icon: "compass",
        alsoActiveOn: [
          QEP_EXECUTION_WORKSPACE_BASE_PATH,
          QEP_AUTOMATION_BASE_PATH,
          QEP_EXPLORATORY_SESSIONS_BASE_PATH,
          QEP_EXPERIENCE_PLANS_BASE_PATH,
          QEP_VERIFICATION_BASE_PATH,
          QEP_VERIFICATION_DESIGN_BASE_PATH,
        ],
      },
    ],
  },
  {
    id: "qep-sec-issues",
    label: "Issues",
    leaves: [
      {
        id: "qep-issues",
        label: "Issues",
        icon: "bug",
        exact: true,
        headingLanding: true,
      },
      { id: "qep-defects", label: "Defects", icon: "bug" },
      { id: "qep-quality-risk", label: "Quality Risk", icon: "triangle-alert" },
    ],
  },
  {
    id: "qep-sec-evidence",
    label: "Evidence",
    leaves: [{ id: "qep-evidence", label: "Evidence", icon: "paperclip" }],
  },
  {
    id: "qep-sec-release",
    label: "Release",
    leaves: [
      {
        id: "qep-release-overview",
        label: "Overview",
        icon: "layout-dashboard",
        exact: true,
      },
      { id: "qep-quality-gates", label: "Gates", icon: "shield" },
      { id: "qep-readiness", label: "Readiness", icon: "shield-check" },
      { id: "qep-certification", label: "Certification", icon: "badge-check" },
      {
        id: "qep-release-changes",
        label: "Changes",
        icon: "git-compare",
        alsoActiveOn: [
          QEP_QUALITY_JOURNEY_BASE_PATH,
          QEP_EARLY_CHECK_BASE_PATH,
          QEP_PR_QUALITY_BASE_PATH,
          QEP_QUALITY_GRAPH_BASE_PATH,
          QEP_QUALITY_FLOWS_BASE_PATH,
          QEP_SCM_BASE_PATH,
          SOURCE_ROUTES.home,
        ],
      },
    ],
  },
];

const OVERFLOW_IA: readonly SectionSpec[] = [
  {
    id: "qep-sec-insights",
    label: "Insights",
    leaves: [
      { id: "qep-ai-companion", label: "AI Quality Companion", icon: "sparkles" },
      { id: "qep-ai-generate", label: "Generate & Analyse", icon: "wand-sparkles" },
      { id: "qep-ai-review", label: "AI Review Queue", icon: "list-checks" },
      { id: "qep-ai-analysis", label: "AI Analysis", icon: "git-branch" },
      {
        id: "qep-quality-intelligence",
        label: "Quality Intelligence",
        icon: "sparkles",
      },
      { id: "qep-reports", label: "Reports", icon: "bar-chart-3" },
    ],
  },
  {
    id: "qep-sec-settings",
    label: "Settings",
    leaves: [
      { id: "qep-administration", label: "Settings", icon: "settings" },
      { id: "qep-integrations", label: "Integrations", icon: "plug" },
      { id: "qep-audit", label: "Audit", icon: "scroll-text" },
    ],
  },
];

function leafIsVisible(
  leafId: string,
  options: QepSidebarComposeOptions | undefined,
): boolean {
  const entitled = options?.entitled !== false;
  if (leafId === "qep-source") {
    return options?.hasSourceAccess === true;
  }
  const required = LEAF_REQUIRED[leafId];
  if (!required) return entitled;
  return canShowQepNavItem({
    entitled,
    permissions: options?.permissions,
    required,
  });
}

function anyVisible(
  ids: readonly string[],
  options: QepSidebarComposeOptions | undefined,
): boolean {
  return ids.some((id) => leafIsVisible(id, options));
}

function conceptualLeafVisible(
  leaf: LeafSpec,
  options: QepSidebarComposeOptions | undefined,
): boolean {
  if (leaf.id === "qep-define") {
    return anyVisible(
      ["qep-requirements", "qep-traceability", "qep-coverage"],
      options,
    );
  }
  if (leaf.id === "qep-issues") {
    return anyVisible(["qep-defects", "qep-quality-risk"], options);
  }
  if (leaf.id === "qep-test-overview") {
    return anyVisible(
      [
        "qep-test-cases",
        "qep-test-suites",
        "qep-test-plans",
        ...TEST_EXECUTION_FAMILY_IDS,
        ...TEST_EXPLORE_IDS,
      ],
      options,
    );
  }
  if (leaf.id === "qep-test-executions") {
    return anyVisible(TEST_EXECUTION_FAMILY_IDS, options);
  }
  if (leaf.id === "qep-test-explore") {
    return anyVisible(TEST_EXPLORE_IDS, options);
  }
  if (leaf.id === "qep-release-overview") {
    return anyVisible(
      [
        "qep-quality-gates",
        "qep-readiness",
        "qep-certification",
        ...RELEASE_CHANGES_IDS,
      ],
      options,
    );
  }
  if (leaf.id === "qep-release-changes") {
    return anyVisible(RELEASE_CHANGES_IDS, options);
  }
  return leafIsVisible(leaf.id, options);
}

function leafActive(pathname: string, leaf: LeafSpec, href: string): boolean {
  if (leaf.exact) {
    return exactActive(pathname, href);
  }
  if (pathActive(pathname, href)) return true;
  if ((leaf.alsoExactOn ?? []).some((path) => exactActive(pathname, path))) {
    return true;
  }
  return (leaf.alsoActiveOn ?? []).some((path) => pathActive(pathname, path));
}

function composeSection(
  group: SectionSpec,
  pathname: string,
  options: QepSidebarComposeOptions | undefined,
): readonly QepSidebarNavItem[] {
  const visibleLeaves: QepSidebarNavItem[] = [];
  for (const leaf of group.leaves) {
    if (!conceptualLeafVisible(leaf, options)) continue;
    const href = QEP_HREF_BY_ID[leaf.id];
    if (!href) continue;
    visibleLeaves.push(
      item(
        leaf.id,
        leaf.label,
        href,
        leafActive(pathname, leaf, href),
        leaf.icon,
        leaf.headingLanding,
      ),
    );
  }
  if (visibleLeaves.length === 0) return [];
  return [section(group.id, group.label), ...visibleLeaves];
}

export function composeQepContextSidebar(
  pathname: string,
  options?: QepSidebarComposeOptions,
): readonly QepSidebarNavItem[] {
  return [
    ...PRIMARY_IA.flatMap((group) => composeSection(group, pathname, options)),
    ...OVERFLOW_IA.flatMap((group) => composeSection(group, pathname, options)),
  ];
}

export function composeQepComposedDestinations(
  family: QepCompositionFamily,
  options?: QepSidebarComposeOptions,
): readonly QepComposedDestination[] {
  return COMPOSED_DESTINATIONS[family].filter((destination) => {
    if (destination.id === "qep-test-executions") {
      return anyVisible(TEST_EXECUTION_FAMILY_IDS, options);
    }
    if (destination.id === "qep-test-explore") {
      return anyVisible(TEST_EXPLORE_IDS, options);
    }
    if (destination.id === "qep-release-changes") {
      return anyVisible(RELEASE_CHANGES_IDS, options);
    }
    return leafIsVisible(destination.id, options);
  });
}

export function resolveQepSidebarHref(id: string): string | null {
  return QEP_HREF_BY_ID[id] ?? null;
}

export function isQepSidebarSectionId(id: string): boolean {
  return id.startsWith("qep-sec-");
}

export function isQepOverflowSectionId(id: string): boolean {
  return (QEP_OVERFLOW_SECTION_IDS as readonly string[]).includes(id);
}

export function isQepPrimarySectionId(id: string): boolean {
  return (QEP_CUSTOMER_IA_SECTION_IDS as readonly string[]).includes(id);
}

export function resolveQepSectionLandingId(
  sectionId: string,
  items: readonly QepSidebarNavItem[],
): string | null {
  const preferred = SECTION_LANDING_ID[sectionId];
  const ids = new Set(items.map((entry) => entry.id));
  if (preferred && ids.has(preferred)) return preferred;
  let inSection = false;
  for (const entry of items) {
    if (entry.kind === "section") {
      inSection = entry.id === sectionId;
      continue;
    }
    if (inSection) return entry.id;
  }
  return null;
}
