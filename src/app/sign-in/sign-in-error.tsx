import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const MESSAGES: Record<string, string> = {
  AccessDenied: "This GitHub account isn't allowed to use agentic_labs.",
};

export function SignInError({ code }: { code: string }) {
  return (
    <Alert variant="destructive" role="alert">
      <CircleAlert aria-hidden />
      <AlertDescription>{MESSAGES[code] ?? "Sign-in failed. Try again."}</AlertDescription>
    </Alert>
  );
}
