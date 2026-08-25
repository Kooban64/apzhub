import type { IntentStatement } from "../models";
import type { AuthorityState } from "../vocabulary";
import { INTENT_STATEMENT_MAX_CHARS } from "./vocabulary";

export function trimIntentText(value: string): string {
  return value.trim();
}

export function assertIntentStatementText(text: string): string {
  const trimmed = trimIntentText(text);
  if (!trimmed) {
    throw new Error("application_baseline.intent.statement_empty");
  }
  if (trimmed.length > INTENT_STATEMENT_MAX_CHARS) {
    throw new Error("application_baseline.intent.statement_too_large");
  }
  return trimmed;
}

export function intentStatementHasText(
  statement: IntentStatement | undefined,
): boolean {
  return Boolean(statement && trimIntentText(statement.text));
}

/**
 * I4 / Owner decision 8: Intent `known` or `provisional` requires a non-empty
 * statement. `missing` without a statement is valid (I6). All-five accept is
 * retired (AB-07-A) and is not gated here.
 */
export function assertIntentAuthorityMatchesStatement(
  authority: AuthorityState,
  statement: IntentStatement | undefined,
): void {
  if (authority === "known" || authority === "provisional") {
    if (!intentStatementHasText(statement)) {
      throw new Error("application_baseline.intent.statement_required");
    }
  }
}

export function assertIntentClearRemovesStatement(
  statement: IntentStatement | undefined,
): void {
  if (intentStatementHasText(statement)) {
    throw new Error("application_baseline.intent.clear_required");
  }
}

export function assertHumanMayAuthorIntent(actorKind: string): void {
  if (actorKind === "ai") {
    throw new Error("application_baseline.intent.ai_cannot_author");
  }
}

/**
 * AB-03-I-B: Intent-only human acceptance requires a non-empty statement.
 * Does not apply to the retired all-five `recordHumanAcceptance` path.
 */
export function assertIntentMayBeHumanAccepted(
  statement: IntentStatement | undefined,
): void {
  if (!intentStatementHasText(statement)) {
    throw new Error("application_baseline.intent.statement_required");
  }
}
