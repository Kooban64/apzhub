/**
 * AB-04-A production association lookup.
 * Returns only resolved/not_found/not_associated plus an optional honest SHA.
 * Does not acquire source, follow HEAD after bind, or copy repository contents.
 */
import { honestRevisionIdentity } from "@apzhub/qep-application-baseline";
import type {
  SourceContextLookupResult,
  SourceContextRepositoryLookup,
} from "@apzhub/qep-application-baseline";

import { getApplicationService } from "./application-runtime";
import { getQepScmRuntime } from "./scm-runtime";

function matchesIdentity(
  row: { readonly id: string; readonly scmRepositoryId: string },
  input: {
    readonly scmRepositoryId?: string;
    readonly applicationRepositoryId?: string;
  },
): boolean {
  if (input.scmRepositoryId && input.applicationRepositoryId) {
    return (
      row.scmRepositoryId === input.scmRepositoryId &&
      row.id === input.applicationRepositoryId
    );
  }
  if (input.scmRepositoryId) {
    return row.scmRepositoryId === input.scmRepositoryId;
  }
  return row.id === input.applicationRepositoryId;
}

async function tryHonestPin(scmRepositoryId: string): Promise<string | undefined> {
  try {
    const scm = getQepScmRuntime();
    const repository = await scm.getRepository(scmRepositoryId);
    const branches = await scm.listRepositoryBranches(
      scmRepositoryId,
      "qep.application_baseline.source_context.bind",
    );
    const tip = branches.find((row) => row.name === repository?.defaultBranch);
    return honestRevisionIdentity(tip?.sha);
  } catch {
    return undefined;
  }
}

export function createProductionSourceContextLookup(): SourceContextRepositoryLookup {
  return {
    async resolve(input) {
      const service = getApplicationService();
      const linked = await service.listRepositories(
        input.tenantId,
        input.applicationId,
      );
      const exact = linked.find((row) => matchesIdentity(row, input));
      if (exact) {
        const pinIdentity = await tryHonestPin(exact.scmRepositoryId);
        return {
          status: "resolved",
          scmRepositoryId: exact.scmRepositoryId,
          applicationRepositoryId: exact.id,
          ...(pinIdentity ? { pinIdentity } : {}),
        } satisfies SourceContextLookupResult;
      }

      const applications = await service.list({ tenantId: input.tenantId });
      for (const application of applications) {
        if (application.id === input.applicationId) continue;
        const others = await service.listRepositories(input.tenantId, application.id);
        if (others.some((row) => matchesIdentity(row, input))) {
          return { status: "not_associated" };
        }
      }
      return { status: "not_found" };
    },
  };
}
