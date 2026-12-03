export type ChatStatus = "idle" | "busy" | "resuming";

/** Send is allowed for non-blank text, except while a saved session is resuming. */
export function canSend(text: string, status: ChatStatus): boolean {
  return status !== "resuming" && text.trim().length > 0;
}
