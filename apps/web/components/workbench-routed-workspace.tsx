"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { OperationsWorkspaceRouter } from "@/components/platform-operations/operations-workspace-router";
import type { PlatformOperationsSection } from "@/lib/platform-operations/routes";
import { DocumentsWorkspaceRouter } from "@/components/documents/documents-workspace-router";
import { ReportingWorkspaceRouter } from "@/components/reporting/reporting-workspace-router";
import { ProjectsWorkspaceRouter } from "@/components/projects/projects-workspace-router";
import { SearchWorkspaceRouter } from "@/components/search/search-workspace-router";
import { SupportWorkspaceRouter } from "@/components/support/support-workspace-router";
import { TestingWorkspaceRouter } from "@/components/testing/testing-workspace-router";
import { AnalyticsWorkspaceRouter } from "@/components/analytics/analytics-workspace-router";
import { KnowledgeWorkspaceRouter } from "@/components/knowledge/knowledge-workspace-router";
import { TimeWorkspaceRouter } from "@/components/time/time-workspace-router";
import { WorkflowWorkspaceRouter } from "@/components/workflow/workflow-workspace-router";
import { WorkflowEngineWorkspaceRouter } from "@/components/workflow-engine/workflow-engine-workspace-router";
import { WorkflowsWorkspaceRouter } from "@/components/workflows/workflows-workspace-router";
import { NotificationsWorkspaceRouter } from "@/components/notifications/notifications-workspace-router";
import { UnifiedActivityStreamView } from "@/components/activity/unified-activity-stream-view";
import { PersonalisationCentreView } from "@/components/personalisation/personalisation-centre-view";
import { AdministrationWorkspaceRouter } from "@/components/administration/administration-workspace-router";
import { BillingWorkspaceView } from "@/components/billing/billing-workspace-view";
import { ConfigurationWorkspaceRouter } from "@/components/configuration/configuration-workspace-router";
import { IdentityWorkspaceRouter } from "@/components/identity/identity-workspace-router";
import { ObserveWorkspaceRouter } from "@/components/observe/observe-workspace-router";
import { MetricsWorkspaceRouter } from "@/components/metrics/metrics-workspace-router";
import { QepWorkspaceRouter } from "@/components/qep/qep-workspace-router";
import { ApzpenWorkspaceRouter } from "@/components/apzpen/apzpen-workspace-router";
import { SourceWorkspaceView } from "@/components/source/source-workspace-view";
import { ApzhubHubHome } from "@/components/hub/apzhub-hub-home";
import { MyWorkView } from "@/components/my-work/my-work-view";

export function ProductDeniedState(): ReactNode {
  return (
    <div className="mx-auto max-w-xl py-10" data-testid="hub-product-denied">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
        You do not have access to this Product
      </h1>
      <p className="mt-3 text-sm text-slate-600">
        It is not included in your access for this organisation. Contact your
        Organisation Admin if you need it.
      </p>
      <p className="mt-6">
        <Link
          href="/workspace/home"
          className="inline-flex min-h-11 items-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white"
        >
          Back to Home
        </Link>
      </p>
    </div>
  );
}

export function RoutedWorkspace({
  productDenied,
  operationsSection,
  flag,
  fallbackTitle,
  fallbackRoute,
}: {
  readonly productDenied: boolean;
  readonly operationsSection: PlatformOperationsSection | null;
  readonly flag: {
    readonly projects: boolean;
    readonly time: boolean;
    readonly analytics: boolean;
    readonly knowledge: boolean;
    readonly support: boolean;
    readonly testing: boolean;
    readonly reporting: boolean;
    readonly documents: boolean;
    readonly workflow: boolean;
    readonly workflowEngine: boolean;
    readonly workflows: boolean;
    readonly notifications: boolean;
    readonly activity: boolean;
    readonly personalisation: boolean;
    readonly configuration: boolean;
    readonly identity: boolean;
    readonly observe: boolean;
    readonly metrics: boolean;
    readonly administration: boolean;
    readonly billing: boolean;
    readonly search: boolean;
    readonly source: boolean;
    readonly pen: boolean;
    readonly qep: boolean;
    readonly myWorkQueues: boolean;
    readonly home: boolean;
  };
  readonly fallbackTitle?: string;
  readonly fallbackRoute: string;
}): ReactNode {
  if (productDenied) return <ProductDeniedState />;
  if (operationsSection) {
    return <OperationsWorkspaceRouter section={operationsSection} />;
  }
  if (flag.projects) return <ProjectsWorkspaceRouter />;
  if (flag.time) return <TimeWorkspaceRouter />;
  if (flag.analytics) return <AnalyticsWorkspaceRouter />;
  if (flag.knowledge) return <KnowledgeWorkspaceRouter />;
  if (flag.support) return <SupportWorkspaceRouter />;
  if (flag.testing) return <TestingWorkspaceRouter />;
  if (flag.reporting) return <ReportingWorkspaceRouter />;
  if (flag.documents) return <DocumentsWorkspaceRouter />;
  if (flag.workflow) return <WorkflowWorkspaceRouter />;
  if (flag.workflowEngine) return <WorkflowEngineWorkspaceRouter />;
  if (flag.workflows) return <WorkflowsWorkspaceRouter />;
  if (flag.notifications) return <NotificationsWorkspaceRouter />;
  if (flag.activity) return <UnifiedActivityStreamView />;
  if (flag.personalisation) return <PersonalisationCentreView />;
  if (flag.configuration) return <ConfigurationWorkspaceRouter />;
  if (flag.identity) return <IdentityWorkspaceRouter />;
  if (flag.observe) return <ObserveWorkspaceRouter />;
  if (flag.metrics) return <MetricsWorkspaceRouter />;
  if (flag.administration) return <AdministrationWorkspaceRouter />;
  if (flag.billing) return <BillingWorkspaceView />;
  if (flag.search) return <SearchWorkspaceRouter />;
  if (flag.source) return <SourceWorkspaceView />;
  if (flag.pen) return <ApzpenWorkspaceRouter />;
  if (flag.qep) return <QepWorkspaceRouter />;
  if (flag.myWorkQueues) return <MyWorkView />;
  if (flag.home) return <ApzhubHubHome />;
  return (
    <div className="flex flex-col gap-2 p-4">
      <h1 className="text-base font-semibold">{fallbackTitle ?? "Workspace"}</h1>
      <p className="text-xs text-slate-500">{fallbackRoute}</p>
    </div>
  );
}
