import type { DatabaseExecutor } from "@apzhub/config";

import { createInMemoryProductionProtectionRepository } from "../application/in-memory-repository";
import type { ProductionProtectionRepository } from "../application/ports";
import { createPostgresProductionProtectionRepository } from "./postgres/production-protection-repository";

export function createProductionProtectionPersistence(input: {
  readonly mode: "memory" | "postgres";
  readonly db?: DatabaseExecutor;
  readonly allowInMemoryPersistence?: boolean;
}): ProductionProtectionRepository {
  if (input.mode === "postgres") {
    if (!input.db) {
      throw new Error("production_protection.persistence.postgres_db_required");
    }
    return createPostgresProductionProtectionRepository(input.db);
  }
  if (!input.allowInMemoryPersistence) {
    throw new Error("production_protection.persistence.memory_not_allowed");
  }
  return createInMemoryProductionProtectionRepository();
}
