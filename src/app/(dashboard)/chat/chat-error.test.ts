import { describe, expect, it } from "vitest";
import { chatError } from "./chat-error";

describe("chatError", () => {
  it("is null when nothing failed", () => {
    expect(chatError(undefined, undefined)).toBeNull();
  });

  it("shows a failed turn's message and hint", () => {
    expect(
      chatError(undefined, {
        code: "MODEL_CALL_FAILED",
        message: "AI Gateway received no credentials.",
        hint: "Set AI_GATEWAY_API_KEY.",
      }),
    ).toEqual({
      message: "AI Gateway received no credentials.",
      hint: "Set AI_GATEWAY_API_KEY.",
    });
  });

  it("prefers a request error, which is the newer failure", () => {
    expect(
      chatError(new Error("401 Unauthorized"), {
        code: "X",
        message: "older failure",
      }),
    ).toEqual({ message: "401 Unauthorized", hint: undefined });
  });

  it("falls back to the session error's hint when the turn failure has none", () => {
    expect(
      chatError(
        undefined,
        { code: "MODEL_CALL_FAILED", message: "AI Gateway received no credentials." },
        { code: "MODEL_CALL_FAILED", message: "ended", hint: "Set AI_GATEWAY_API_KEY." },
      ),
    ).toEqual({ message: "AI Gateway received no credentials.", hint: "Set AI_GATEWAY_API_KEY." });
  });
});
