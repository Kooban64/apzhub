import type { DatabaseExecutor } from "@apzhub/config";

import { createInMemoryApplicationBaselineRepository } from "../application/in-memory-repository";
import type { ApplicationBaselineRepository } from "../application/repository";
import { createPostgresApplicationBaselineRepository } from "./postgres/baseline-repository";

export function createApplicationBaselinePersistence(input: {
  readonly mode: "memory" | "postgres";
  readonly db?: DatabaseExecutor;
  readonly allowInMemoryPersistence?: boolean;
}): ApplicationBaselineRepository {
  if (input.mode === "postgres") {
    if (!input.db) {
      throw new Error("application_baseline.persistence.postgres_db_required");
    }
    return createPostgresApplicationBaselineRepository(input.db);
  }
  if (!input.allowInMemoryPersistence) {
    throw new Error("application_baseline.persistence.memory_not_allowed");
  }
  return createInMemoryApplicationBaselineRepository();
}
