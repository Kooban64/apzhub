/**
 * QC-A production association lookup.
 * Returns only resolved/not_found/not_associated plus an optional pin identity.
 * Does not copy QE state into the Baseline.
 */
import {
  associationsFromLegacyRows,
  createApplicationContextResolver,
} from "@apzhub/qep-applications";
import {
  createQepRequirementsPersistence,
  createRequirementBaselineId,
  createRequirementId,
} from "@apzhub/qep-requirements";
import { createPostgresEvidenceUnitOfWork } from "@apzhub/qep-evidence";
import type {
  QualityContextKind,
  QualityContextLookupResult,
  QualityContextObjectLookup,
} from "@apzhub/qep-application-baseline";

import { getApplicationService } from "./application-runtime";
import { getAssuranceService } from "./assurance-runtime";
import { getDefectRuntime } from "./defect-runtime";
import { resolveCoreQePersistence } from "./persistence/resolve-core-qe-persistence";
import { getTestManagementService } from "./test-management-runtime";

function missing(error: unknown, tokens: readonly string[]): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return tokens.some((token) => message.includes(token));
}

function resolved(pinIdentity?: string): QualityContextLookupResult {
  return pinIdentity ? { status: "resolved", pinIdentity } : { status: "resolved" };
}

function applicationMatch(
  recordApplicationId: string | undefined,
  expectedApplicationId: string,
): QualityContextLookupResult {
  if (!recordApplicationId) return { status: "not_associated" };
  return recordApplicationId === expectedApplicationId
    ? { status: "resolved" }
    : { status: "not_associated" };
}

async function projectAssociated(
  tenantId: string,
  applicationId: string,
  projectId: string | undefined,
): Promise<boolean> {
  if (!projectId) return false;
  const service = getApplicationService();
  const applications = await service.list({ tenantId });
  const associations = await service.listLegacyRefs(tenantId);
  const resolver = createApplicationContextResolver({
    applications,
    associations: associationsFromLegacyRows(associations),
  });
  return resolver.isAssociated(projectId, applicationId);
}

function requirementsPersistence() {
  const persistence = resolveCoreQePersistence();
  return createQepRequirementsPersistence({
    mode: persistence.mode,
    ...(persistence.db ? { db: persistence.db } : {}),
  });
}

async function resolveRequirement(
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  let requirementId;
  try {
    requirementId = createRequirementId(objectId);
  } catch {
    return { status: "not_found" };
  }
  const persistence = requirementsPersistence();
  const requirement = await persistence.requirements.findById(tenantId, requirementId);
  if (!requirement) return { status: "not_found" };
  if (!(await projectAssociated(tenantId, applicationId, requirement.projectId))) {
    return { status: "not_associated" };
  }
  const latest = await persistence.contentVersions.getLatest(tenantId, requirementId);
  return resolved(latest?.id);
}

async function resolveRequirementBaseline(
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  let baselineId;
  try {
    baselineId = createRequirementBaselineId(objectId);
  } catch {
    return { status: "not_found" };
  }
  const persistence = requirementsPersistence();
  const baseline = await persistence.baselines.getBaseline(tenantId, baselineId);
  if (!baseline) return { status: "not_found" };
  if (baseline.items.length === 0) return { status: "not_associated" };
  for (const item of baseline.items) {
    const requirement = await persistence.requirements.findById(
      tenantId,
      item.requirementId,
    );
    if (!requirement) return { status: "not_associated" };
    if (!(await projectAssociated(tenantId, applicationId, requirement.projectId))) {
      return { status: "not_associated" };
    }
  }
  return resolved(baseline.integrityFingerprint);
}

async function resolveTestRecord(
  kind: "test_plan" | "test_suite" | "test_case" | "test_run",
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  const service = getTestManagementService();
  try {
    if (kind === "test_plan") {
      const plan = await service.getPlan(tenantId, objectId);
      return applicationMatch(plan.applicationId, applicationId);
    }
    if (kind === "test_suite") {
      const suite = await service.getSuite(tenantId, objectId);
      return applicationMatch(suite.applicationId, applicationId);
    }
    if (kind === "test_case") {
      const testCase = await service.getTestCase(tenantId, objectId);
      const match = applicationMatch(testCase.applicationId, applicationId);
      if (match.status !== "resolved") return match;
      return resolved(String(testCase.definitionVersion));
    }
    const execution = await service.getPresentedExecution(tenantId, objectId);
    if (!execution) return { status: "not_found" };
    return applicationMatch(execution.applicationId, applicationId);
  } catch (error) {
    if (missing(error, ["not_found"])) return { status: "not_found" };
    throw error;
  }
}

async function resolveDefect(
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  const defect = await getDefectRuntime().repository.get(tenantId, objectId);
  if (!defect) return { status: "not_found" };
  if (!(await projectAssociated(tenantId, applicationId, defect.defect.projectId))) {
    return { status: "not_associated" };
  }
  return { status: "resolved" };
}

async function resolveAssurance(
  kind: "quality_risk" | "quality_gate" | "gate_evaluation",
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  const service = getAssuranceService();
  try {
    if (kind === "quality_risk") {
      const risk = await service.getRisk(tenantId, objectId);
      return applicationMatch(risk.applicationId, applicationId);
    }
    if (kind === "quality_gate") {
      const gate = await service.getGateDefinition(tenantId, objectId);
      const match = applicationMatch(gate.applicationId, applicationId);
      if (match.status !== "resolved") return match;
      return resolved(String(gate.version));
    }
    const evaluation = await service.getGateEvaluation(tenantId, objectId);
    const match = applicationMatch(evaluation.applicationId, applicationId);
    if (match.status !== "resolved") return match;
    return resolved(evaluation.id);
  } catch (error) {
    if (missing(error, ["not_found"])) return { status: "not_found" };
    throw error;
  }
}

async function resolveEvidence(
  tenantId: string,
  applicationId: string,
  objectId: string,
): Promise<QualityContextLookupResult> {
  const persistence = resolveCoreQePersistence();
  if (persistence.mode !== "postgres" || !persistence.db) {
    return { status: "not_found" };
  }
  const uow = createPostgresEvidenceUnitOfWork(persistence.db);
  const evidence = await uow.evidence.getById(tenantId, objectId);
  if (!evidence) return { status: "not_found" };
  if (!(await projectAssociated(tenantId, applicationId, evidence.projectId))) {
    return { status: "not_associated" };
  }
  return resolved(String(evidence.version));
}

export function createProductionQualityContextLookup(): QualityContextObjectLookup {
  return {
    async resolve(input) {
      const { tenantId, applicationId, kind, objectId } = input;
      switch (kind as QualityContextKind) {
        case "requirement":
          return resolveRequirement(tenantId, applicationId, objectId);
        case "requirement_baseline":
          return resolveRequirementBaseline(tenantId, applicationId, objectId);
        case "test_plan":
        case "test_suite":
        case "test_case":
        case "test_run":
          return resolveTestRecord(
            kind as "test_plan" | "test_suite" | "test_case" | "test_run",
            tenantId,
            applicationId,
            objectId,
          );
        case "defect":
          return resolveDefect(tenantId, applicationId, objectId);
        case "quality_risk":
        case "quality_gate":
        case "gate_evaluation":
          return resolveAssurance(
            kind as "quality_risk" | "quality_gate" | "gate_evaluation",
            tenantId,
            applicationId,
            objectId,
          );
        case "evidence":
          return resolveEvidence(tenantId, applicationId, objectId);
        default:
          return { status: "not_found" };
      }
    },
  };
}
