import { hashCallbackToken } from "../dispatch/store";
import type { QualityDispatchRecord } from "../domain/types";

export type CallbackIngestInput = {
  readonly tenantId: string;
  readonly applicationId: string;
  readonly planId: string;
  readonly dispatchId: string;
  readonly testExecutionId: string;
  readonly correlationId: string;
  readonly callbackToken: string;
  readonly environmentId?: string;
};

export type CallbackGuardFailure =
  | "unknown_dispatch"
  | "cross_tenant"
  | "cross_application"
  | "wrong_environment"
  | "unknown_correlation"
  | "token_mismatch";

export function assertCallbackIsolation(input: {
  readonly dispatch: QualityDispatchRecord | undefined;
  readonly callback: CallbackIngestInput;
}): CallbackGuardFailure | undefined {
  if (!input.dispatch) return "unknown_dispatch";
  if (input.dispatch.tenantId !== input.callback.tenantId) return "cross_tenant";
  if (input.dispatch.applicationId !== input.callback.applicationId) {
    return "cross_application";
  }
  if (input.dispatch.planId !== input.callback.planId) return "unknown_correlation";
  if (input.dispatch.id !== input.callback.dispatchId) return "unknown_correlation";
  if (input.dispatch.testExecutionId !== input.callback.testExecutionId) {
    return "unknown_correlation";
  }
  if (input.dispatch.correlationId !== input.callback.correlationId) {
    return "unknown_correlation";
  }
  if (
    input.callback.environmentId &&
    input.dispatch.environmentId &&
    input.callback.environmentId !== input.dispatch.environmentId
  ) {
    return "wrong_environment";
  }
  if (
    hashCallbackToken(input.callback.callbackToken) !== input.dispatch.callbackTokenHash
  ) {
    return "token_mismatch";
  }
  return undefined;
}
