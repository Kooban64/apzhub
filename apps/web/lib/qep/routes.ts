export {
  QEP_REQUIREMENTS_BASE_PATH,
  QEP_WORKSPACE_BASE_PATH,
  QEP_REQUIREMENTS_ROUTES,
  QEP_BASELINES_BASE_PATH,
  isQepRequirementsRoute,
  isQepWorkspaceRoute,
  isQepRequirementsNewRoute,
  isQepRequirementsEditRoute,
  isQepBaselinesRoute,
  isQepBaselinesNewRoute,
  isQepBaselinesCompareRoute,
  parseQepRequirementRouteId,
  parseQepBaselineRouteId,
  QEP_RELATIONSHIPS_BASE_PATH,
  isQepRelationshipsRoute,
  isQepRelationshipsNewRoute,
  isQepRelationshipsSupersedeRoute,
  parseQepRelationshipRouteId,
} from "@apzhub/qep-requirements/presentation";

export {
  QEP_TRACEABILITY_BASE_PATH,
  QEP_TRACE_LINKS_BASE_PATH,
  QEP_TRACEABILITY_ROUTES,
  isQepTraceabilityRoute,
  isQepTraceLinksRoute,
  isQepTraceLinksNewRoute,
  isQepTraceLinksSupersedeRoute,
  isQepTraceMatrixRoute,
  isQepTraceTaxonomyRoute,
  isQepTraceHistoryRoute,
  parseQepTraceLinkRouteId,
} from "@apzhub/qep-traceability/presentation";

export {
  QEP_VERIFICATION_BASE_PATH,
  QEP_VERIFICATION_ROUTES,
  isQepVerificationRoute,
  isQepVerificationQueueRoute,
  isQepVerificationTeamRoute,
  isQepVerificationSearchRoute,
  isQepVerificationHistoryRoute,
  isQepVerificationDashboardRoute,
  isQepVerificationNewRoute,
  isQepVerificationSupersedeRoute,
  parseQepVerificationRouteId,
} from "@apzhub/qep-verification/presentation";

export {
  QEP_TEST_SPECIFICATIONS_BASE_PATH,
  QEP_TEST_SPECIFICATION_ROUTES,
  isQepTestSpecificationsRoute,
  isQepTestSpecificationsDashboardRoute,
  isQepTestSpecificationsExplorerRoute,
  isQepTestSpecificationsReviewRoute,
  isQepTestSpecificationsSearchRoute,
  isQepTestSpecificationsNewRoute,
  parseQepTestSpecificationRouteId,
  parseQepTestSpecificationDetailMode,
} from "@apzhub/qep-test-specifications/presentation";

export {
  QEP_TEST_PLANS_BASE_PATH,
  QEP_TEST_PLAN_ROUTES,
  isQepTestPlansRoute,
  isQepTestPlansDashboardRoute,
  isQepTestPlansExplorerRoute,
  isQepTestPlansReviewRoute,
  isQepTestPlansSearchRoute,
  isQepTestPlansNewRoute,
  parseQepTestPlanRouteId,
  parseQepTestPlanDetailMode,
} from "@apzhub/qep-test-plans/presentation";

export {
  QEP_TEST_EXECUTION_BASE_PATH,
  QEP_TEST_EXECUTION_ROUTES,
  isQepTestExecutionRoute,
  isQepTestExecutionHomeRoute,
  isQepTestExecutionExplorerRoute,
  isQepTestExecutionAssignedRoute,
  isQepTestExecutionReviewRoute,
  isQepTestExecutionNewRoute,
  parseQepTestExecutionRouteId,
  parseQepTestExecutionDetailMode,
  type QepTestExecutionDetailMode,
} from "@apzhub/qep-test-execution/presentation";

export {
  QEP_SUITES_BASE_PATH,
  QEP_SUITE_ROUTES,
  isQepSuitesRoute,
  isQepSuitesNewRoute,
  parseQepSuiteRouteId,
} from "@apzhub/qep-suites/presentation";

export {
  QEP_EXECUTION_PLANS_BASE_PATH,
  QEP_EXECUTION_PLAN_ROUTES,
  isQepExecutionPlansRoute,
  isQepExecutionPlansNewRoute,
  parseQepExecutionPlanRouteId,
} from "@apzhub/qep-execution-plans/presentation";

export {
  QEP_EXECUTION_WORKSPACE_BASE_PATH,
  QEP_EXECUTION_WORKSPACE_ROUTES,
  isQepExecutionWorkspaceRoute,
  parseQepExecutionSessionRouteId,
} from "@apzhub/qep-execution-workspace/presentation";

export {
  QEP_DEFECTS_BASE_PATH,
  QEP_DEFECT_ROUTES,
  isQepDefectsRoute,
  isQepDefectsNewRoute,
  parseQepDefectRouteId,
} from "@apzhub/qep-defects/presentation";

export {
  QEP_ENTERPRISE_REQUIREMENTS_BASE_PATH,
  QEP_ENTERPRISE_REQUIREMENT_ROUTES,
  isQepEnterpriseRequirementsRoute,
  isQepEnterpriseRequirementsNewRoute,
  isQepEnterpriseRequirementsMatrixRoute,
  isQepEnterpriseRequirementsCoverageRoute,
  parseQepEnterpriseRequirementRouteId,
} from "@apzhub/qep-requirements-traceability/presentation";

export {
  QEP_ENTERPRISE_REPORTING_BASE_PATH,
  QEP_ENTERPRISE_REPORTING_ROUTES,
  isQepEnterpriseReportingRoute,
  parseQepReportingDashboardId,
  parseQepReportingReportId,
  parseQepReportingTemplateId,
  isQepEnterpriseReportingMetricsRoute,
} from "@apzhub/qep-reporting/presentation";

export {
  QEP_EVIDENCE_BASE_PATH,
  QEP_EVIDENCE_ROUTES,
  isQepEvidenceRoute,
  isQepEvidenceHomeRoute,
  isQepEvidenceExplorerRoute,
  isQepEvidenceCollectionsRoute,
  isQepEvidenceNewRoute,
  parseQepEvidenceRouteId,
  parseQepEvidenceDetailMode,
  parseQepEvidenceCollectionId,
  parseQepEvidenceSetId,
  type QepEvidenceDetailMode,
} from "@apzhub/qep-evidence/presentation";

export {
  QEP_AUTOMATION_BASE_PATH,
  QEP_AUTOMATION_ROUTES,
  isQepAutomationRoute,
  parseQepAutomationExecutionId,
} from "@apzhub/qep-automation/presentation";

export {
  QEP_SCM_BASE_PATH,
  QEP_SCM_ROUTES,
  isQepScmRoute,
  parseQepScmRepositoryId,
} from "@apzhub/qep-scm/presentation";

export {
  QEP_QI_BASE_PATH,
  QEP_QI_ROUTES,
  isQepQiRoute,
  parseQepQiRecommendationId,
} from "@apzhub/qep-quality-intelligence/presentation";

export {
  QEP_DASHBOARDS_BASE_PATH,
  QEP_DASHBOARDS_ROUTES,
  isQepDashboardsRoute,
  parseQepDashboardId,
  parseQepDashboardAudience,
} from "@apzhub/qep-dashboards/presentation";

export {
  QEP_QUALITY_FLOWS_BASE_PATH,
  QEP_QUALITY_FLOWS_ROUTES,
  isQepQualityFlowsRoute,
  parseQepQualityFlowInstanceId,
} from "./quality-flow-routes";

export {
  QEP_CERTIFICATION_BASE_PATH,
  QEP_CERTIFICATION_ROUTES,
  isQepCertificationRoute,
  parseQepCertificationEvaluationId,
} from "./certification-routes";

export {
  QEP_PR_QUALITY_BASE_PATH,
  QEP_PR_QUALITY_ROUTES,
  isQepPrQualityRoute,
  parseQepPrQualityChangeId,
} from "./pr-quality-routes";

export {
  QEP_QUALITY_GRAPH_BASE_PATH,
  QEP_QUALITY_GRAPH_ROUTES,
  isQepQualityGraphRoute,
  parseQepQualityGraphChangeId,
} from "./quality-graph-routes";

export {
  QEP_DOMAINS_BASE_PATH,
  QEP_DOMAINS_ROUTES,
  isQepDomainsRoute,
} from "./domains-routes";

export {
  QEP_QUALITY_JOURNEY_BASE_PATH,
  QEP_QUALITY_JOURNEY_ROUTES,
  isQepQualityJourneyRoute,
} from "./quality-journey-routes";

export {
  QEP_EARLY_CHECK_BASE_PATH,
  QEP_EARLY_CHECK_ROUTES,
  isQepEarlyCheckRoute,
} from "./early-check-routes";

export {
  QEP_EXPLORATORY_SESSIONS_BASE_PATH,
  QEP_EXPERIENCE_PLANS_BASE_PATH,
  isQepExploratorySessionsRoute,
  isQepExperiencePlansRoute,
  parseQepExploratorySessionRouteId,
  parseQepExperiencePlanRouteId,
} from "@apzhub/qep-experience/presentation";

export {
  QEP_QUALITY_GATES_BASE_PATH,
  QEP_QUALITY_RISK_BASE_PATH,
  isQepQualityGatesRoute,
  isQepQualityRiskRoute,
  parseQepQualityGateRouteId,
  parseQepQualityRiskRouteId,
} from "@apzhub/qep-assurance/presentation";

export {
  QEP_PORTFOLIO_BASE_PATH,
  QEP_PORTFOLIO_ROUTES,
  isQepPortfolioRoute,
  parseQepApplicationRouteId,
} from "./portfolio-routes";

export {
  QEP_HOME_BASE_PATH,
  QEP_MY_WORK_BASE_PATH,
  QEP_HOME_ROUTES,
  isQepHomeRoute,
  isQepMyWorkRoute,
} from "./home-routes";

export {
  QEP_RELEASE_READINESS_BASE_PATH,
  QEP_RELEASE_READINESS_ROUTES,
  isQepReleaseReadinessRoute,
} from "./release-readiness-routes";

export {
  QEP_INTEGRATIONS_BASE_PATH,
  QEP_INTEGRATIONS_ROUTES,
  isQepIntegrationsRoute,
} from "./integrations-routes";

export {
  QEP_AI_WORKSPACE_BASE_PATH,
  QEP_AI_WORKSPACE_ROUTES,
  isQepAiWorkspaceRoute,
} from "./ai-workspace-routes";

export {
  QEP_AI_ANALYSIS_BASE_PATH,
  QEP_AI_COMPANION_BASE_PATH,
  QEP_AI_GENERATE_BASE_PATH,
  QEP_AI_REVIEW_BASE_PATH,
  isQepAiAnalysisRoute,
  isQepAiCompanionRoute,
  isQepAiGenerateRoute,
  isQepAiPhase7Route,
  isQepAiReviewRoute,
} from "@apzhub/qep-ai/presentation";

export { QEP_MCP_BASE_PATH, QEP_MCP_ROUTES, isQepMcpRoute } from "./mcp-routes";

export const QEP_SEARCH_BASE_PATH = "/workspace/qep/search";
export const isQepSearchRoute = (pathname: string): boolean =>
  pathname === QEP_SEARCH_BASE_PATH || pathname.startsWith(`${QEP_SEARCH_BASE_PATH}/`);

export const QEP_LEARNING_BASE_PATH = "/workspace/qep/learning";
export const isQepLearningRoute = (pathname: string): boolean =>
  pathname === QEP_LEARNING_BASE_PATH ||
  pathname.startsWith(`${QEP_LEARNING_BASE_PATH}/`);

export {
  QEP_DEFINE_LANDING_PATH,
  QEP_ISSUES_LANDING_PATH,
  QEP_RELEASE_CHANGES_PATH,
  QEP_RELEASE_LANDING_PATH,
  QEP_TEST_EXECUTIONS_PATH,
  QEP_TEST_EXPLORE_PATH,
  QEP_TEST_LANDING_PATH,
  isQepDefineLandingRoute,
  isQepIssuesLandingRoute,
  isQepReleaseChangesRoute,
  isQepReleaseLandingRoute,
  isQepTestExecutionsLandingRoute,
  isQepTestExploreRoute,
  isQepTestLandingRoute,
} from "@/lib/workbench/compose-qep-sidebars";
