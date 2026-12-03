import type { Metadata } from "next";
import { Suspense } from "react";
import { Bot } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { signIn } from "@/auth";
import { safeCallbackUrl } from "@/lib/safe-callback";
import { SignInButton } from "./sign-in-button";
import { SignInError } from "./sign-in-error";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <main className="flex min-h-svh flex-1 items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot aria-hidden className="size-5" />
          </div>
          <CardTitle>
            <h1 className="text-xl font-semibold">agentic_labs</h1>
          </CardTitle>
          <CardDescription>Sign in to manage your agents.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Suspense fallback={<SignInButton disabled />}>
            <SignInForm searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}

async function SignInForm({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const params = await searchParams;
  const redirectTo = safeCallbackUrl(params.callbackUrl);
  const error = typeof params.error === "string" ? params.error : undefined;

  return (
    <>
      {error ? <SignInError code={error} /> : null}
      <form
        action={async () => {
          "use server";
          await signIn("github", { redirectTo });
        }}
      >
        <SignInButton />
      </form>
    </>
  );
}
