import type { Metadata } from "next";
import { Chat } from "./chat";

export const metadata: Metadata = { title: "Chat" };

export default function ChatPage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <Chat />
    </main>
  );
}
