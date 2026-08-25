/**
 * AB-03-I-A Intent artefact bounds. Not a quality score or BRD schema.
 */

export const INTENT_STATEMENT_MAX_CHARS = 32_000;

export const APPLICATION_DESCRIPTION_INTENT_SOURCE = "application_description" as const;

export type ApplicationDescriptionIntentSource =
  typeof APPLICATION_DESCRIPTION_INTENT_SOURCE;

export const INTENT_IMPORTED_FROM_DESCRIPTION_NOTE =
  "sourced_from_application_description";
