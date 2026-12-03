import { MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <Card>
        <CardHeader>
          <CardTitle>Welcome to agentic_labs</CardTitle>
          <CardDescription>Start a conversation with your agent in Chat.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/chat" className={buttonVariants()}>
            <MessageSquare aria-hidden />
            Open Chat
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}
