import { Bot } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Agents" };

export default function AgentsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Agents</h1>
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-12 text-center text-muted-foreground">
        <Bot aria-hidden className="size-8" />
        <p>No agents yet. Agent management is coming soon.</p>
      </div>
    </main>
  );
}
