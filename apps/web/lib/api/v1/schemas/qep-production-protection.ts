import { z } from "zod";

export const qepProductionAuthorisationGrantBodySchema = z
  .object({
    applicationEnvironmentId: z.string().min(1).max(128),
    expiresAt: z.string().min(1).max(64).optional(),
    note: z.string().min(1).max(500).optional(),
  })
  .strict();

export const qepProductionAuthorisationRevokeBodySchema = z
  .object({
    revokeNote: z.string().min(1).max(500).optional(),
  })
  .strict();
