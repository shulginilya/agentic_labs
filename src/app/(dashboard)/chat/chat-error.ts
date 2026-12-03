import type { ErrorInfo } from "eve/events";

export type ChatError = { message: string; hint?: string };

/**
 * What to show when the agent can't reply. `requestError` is a failed HTTP
 * call from the hook (`agent.error`); `turnFailure` is a turn or session that
 * failed on the server, such as a model call without credentials, which the
 * hook reports only in its session view. `sessionError` is the ended
 * session's error, which can carry eve's remedy hint when the turn's doesn't.
 */
export function chatError(
  requestError: Error | undefined,
  turnFailure: ErrorInfo | undefined,
  sessionError?: ErrorInfo,
): ChatError | null {
  if (requestError) return { message: requestError.message, hint: undefined };
  if (turnFailure) {
    return { message: turnFailure.message, hint: turnFailure.hint ?? sessionError?.hint };
  }
  return null;
}
