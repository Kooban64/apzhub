import { z } from "zod";

import { envelopeFields } from "./envelope";
import { optionalWorkbenchFields } from "./workbench";
import { optionalKnowledgeFields } from "./knowledge";

const servicePermissionSchema = z.union([
  z.string(),
  z
    .object({
      id: z.string(),
      description: z.string().optional(),
    })
    .strict(),
]);

/** Document 027 — platform service capability manifest. */
export const serviceCapabilityManifestSchema = z
  .object({
    ...envelopeFields,
    kind: z.literal("service"),
    service: z
      .object({
        category: z.string().optional(),
        status: z.string().optional(),
        ownsBusinessLogic: z.boolean().optional(),
        publishesEvents: z.boolean().optional(),
      })
      .passthrough()
      .optional(),
    integrations: z.array(z.string()).optional(),
    events: z
      .object({
        publishes: z.array(z.string()).optional(),
      })
      .passthrough()
      .optional(),
    permissions: z.array(servicePermissionSchema).optional(),
    capabilities: z
      .array(
        z
          .object({
            id: z.string(),
            description: z.string().optional(),
          })
          .passthrough(),
      )
      .optional(),
    ...optionalWorkbenchFields,
    ...optionalKnowledgeFields,
  })
  .passthrough();

export type ServiceCapabilityManifest = z.infer<typeof serviceCapabilityManifestSchema>;
