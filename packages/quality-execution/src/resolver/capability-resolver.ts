import type {
  ExecutionSurface,
  InfrastructureTargetType,
  VerificationCapability,
} from "@apzhub/qep-test-management/domain";

import type { CapabilityResolution, ResolvedProviderId } from "../domain/types";

export class CapabilityResolverError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "CapabilityResolverError";
    this.code = code;
  }
}

const MANAGED: Record<string, { providerId: ResolvedProviderId; adapterId: string }> = {
  browser_automation: { providerId: "playwright", adapterId: "playwright" },
  api_verification: { providerId: "newman", adapterId: "newman" },
  accessibility: { providerId: "axe", adapterId: "axe" },
  performance: { providerId: "k6", adapterId: "k6" },
  unit_component: { providerId: "vitest", adapterId: "qep-unit" },
};

const PEN_CAPABILITIES = new Set(["sast", "dast", "sca"]);

export function resolveCapability(input: {
  readonly capability: VerificationCapability;
  readonly targetType?: InfrastructureTargetType;
  readonly surface?: ExecutionSurface;
  readonly ciProvider?: "github-actions" | "gitlab-ci";
}): CapabilityResolution {
  if (input.capability === "manual_verification") {
    throw new CapabilityResolverError(
      "HUMAN_WORKFLOW",
      "manual_verification is not dispatched by the Quality Execution Orchestrator",
    );
  }

  const targetType = input.targetType;
  if (!targetType) {
    throw new CapabilityResolverError(
      "TARGET_REQUIRED",
      "Strategy group must state an explicit infrastructure target",
    );
  }

  if (targetType === "remote_host") {
    throw new CapabilityResolverError(
      "REMOTE_HOST_NOT_EXECUTABLE",
      "remote_host is configuration only — SSH/shell execution is not authorised",
    );
  }

  if (PEN_CAPABILITIES.has(input.capability)) {
    if (targetType === "apzpen") {
      return {
        capability: input.capability,
        targetType,
        ...(input.surface ? { surface: input.surface } : {}),
        providerId: "apzpen",
        adapterId: "apzpen-execution",
      };
    }
    if (targetType === "ci_pipeline") {
      const ciProvider = input.ciProvider ?? "github-actions";
      return {
        capability: input.capability,
        targetType,
        ...(input.surface ? { surface: input.surface } : {}),
        providerId: ciProvider,
        adapterId: ciProvider,
      };
    }
    throw new CapabilityResolverError(
      "TARGET_NOT_ALLOWED",
      `${input.capability} requires explicit target apzpen or ci_pipeline — capability-implied PEN routing is forbidden`,
    );
  }

  if (targetType === "apzpen") {
    throw new CapabilityResolverError(
      "TARGET_NOT_ALLOWED",
      `${input.capability} cannot use apzpen — specialist security estate is for sast/dast/sca`,
    );
  }

  if (targetType === "ci_pipeline") {
    const ciProvider = input.ciProvider ?? "github-actions";
    return {
      capability: input.capability,
      targetType,
      ...(input.surface ? { surface: input.surface } : {}),
      providerId: ciProvider,
      adapterId: ciProvider,
    };
  }

  if (targetType === "managed_runner") {
    const mapped = MANAGED[input.capability];
    if (!mapped) {
      throw new CapabilityResolverError(
        "TARGET_NOT_ALLOWED",
        `${input.capability} has no managed_runner provider in v1`,
      );
    }
    return {
      capability: input.capability,
      targetType,
      ...(input.surface ? { surface: input.surface } : {}),
      providerId: mapped.providerId,
      adapterId: mapped.adapterId,
    };
  }

  throw new CapabilityResolverError(
    "TARGET_NOT_ALLOWED",
    `Unsupported capability/target pair: ${input.capability}/${targetType}`,
  );
}
