"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlert, Loader2, Plus, Send, Square } from "lucide-react";
import { activeTurn, failure, session } from "eve/events";
import { useEveAgent } from "eve/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { canSend } from "./can-send";
import { chatError } from "./chat-error";

export function Chat() {
  const agent = useEveAgent();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottom = useRef(true);

  const turnOpen = activeTurn(agent.view) !== undefined;
  // A failed turn can leave an assistant message with no text; don't show it as an empty bubble.
  const messages = agent.messages.filter((message) =>
    message.parts.some((part) => part.type !== "text" || part.text.trim().length > 0),
  );
  const lastMessage = agent.messages.at(-1);
  const waitingForReply = agent.status === "busy" && lastMessage?.role === "user";
  const sessionInfo = session(agent.view);
  const turnFailure = failure(agent.view);
  // The session's own error carries eve's remedy hint, such as which credential to set.
  const error = chatError(agent.error, turnFailure, sessionInfo.error);

  // New chat, Send and Stop disable or unmount themselves after use; send focus
  // back to the composer so keyboard users are never dropped on <body>.
  const focusComposer = () => inputRef.current?.focus();

  // Stop unmounts when the turn ends on its own. Only if it had focus, move
  // focus to the composer; otherwise leave it, e.g. a user reading the reply.
  const stopFocused = useRef(false);
  const wasTurnOpen = useRef(turnOpen);
  useEffect(() => {
    if (wasTurnOpen.current && !turnOpen && stopFocused.current) {
      stopFocused.current = false;
      if (document.activeElement === document.body) focusComposer();
    }
    wasTurnOpen.current = turnOpen;
  }, [turnOpen]);

  // Follow the reply as it streams, unless the user scrolled up to read.
  useEffect(() => {
    const list = listRef.current;
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight;
  }, [agent.messages]);

  function submit() {
    if (!canSend(draft, agent.status)) return;
    const message = draft.trim();
    setDraft("");
    stickToBottom.current = true;
    // A failed turn ends the session; continue in a fresh one instead of erroring.
    if (sessionInfo.status === "ended") agent.newSession();
    void agent.send(message);
    focusComposer();
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b px-4 py-2">
        <h1 className="text-lg font-semibold">Chat</h1>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            agent.newSession();
            focusComposer();
          }}
          disabled={agent.messages.length === 0}
        >
          <Plus aria-hidden />
          New chat
        </Button>
      </div>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        // Hold announcements while a reply streams, so it is read once, whole.
        aria-busy={turnOpen}
        aria-label="Conversation"
        onScroll={(event) => {
          const el = event.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        }}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        {messages.length === 0 ? (
          <p className="m-auto text-muted-foreground">
            {agent.status === "resuming" ? "Connecting…" : "Ask your agent anything."}
          </p>
        ) : (
          messages.map((message) => (
            <article
              key={message.id}
              aria-label={message.role === "user" ? "You" : "Agent"}
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap md:max-w-[70%]",
                message.role === "user"
                  ? "self-end bg-primary text-primary-foreground"
                  : "self-start bg-muted",
              )}
            >
              {message.parts.map((part, index) =>
                part.type === "text" ? <p key={part.id ?? index}>{part.text}</p> : null,
              )}
            </article>
          ))
        )}
        {waitingForReply ? (
          <div className="flex items-center gap-2 self-start rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
            <Loader2 aria-hidden className="size-4 animate-spin" />
            Thinking…
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 border-t p-4">
        {error ? (
          <Alert variant="destructive" role="alert">
            <CircleAlert aria-hidden />
            <AlertTitle>The agent couldn&apos;t reply.</AlertTitle>
            <AlertDescription>
              <p>{error.message}</p>
              {error.hint ? <p>{error.hint}</p> : null}
            </AlertDescription>
          </Alert>
        ) : null}
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label htmlFor="chat-message" className="sr-only">
            Message
          </label>
          <Textarea
            ref={inputRef}
            id="chat-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder="Message your agent…"
            disabled={agent.status === "resuming"}
            rows={2}
            className="max-h-48 min-h-12 flex-1 resize-none"
          />
          {turnOpen ? (
            <Button
              type="button"
              variant="outline"
              onFocus={() => {
                stopFocused.current = true;
              }}
              onBlur={(event) => {
                // Unmounting can fire blur too; that must not count as leaving.
                if (event.currentTarget.isConnected) stopFocused.current = false;
              }}
              onClick={() => {
                void agent.cancel();
                focusComposer();
              }}
            >
              <Square aria-hidden />
              Stop
            </Button>
          ) : null}
          <Button type="submit" disabled={!canSend(draft, agent.status)}>
            <Send aria-hidden />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
