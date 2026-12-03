import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth, signOut } from "@/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

/** The signed-in user and the Sign out action. Reads the session at request time. */
export async function NavUser() {
  // Per-request data: keep it out of the prerendered shell before Auth.js runs.
  await connection();
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const displayName = session.user.name || session.user.login || "Signed in";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex items-center gap-2 p-2 group-data-[collapsible=icon]:p-0">
          <Avatar className="size-8 rounded-lg">
            {session.user.image ? <AvatarImage src={session.user.image} alt={displayName} /> : null}
            <AvatarFallback className="rounded-lg text-foreground">
              {initials(displayName)}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-medium" title={displayName}>
              {displayName}
            </span>
            {session.user.login ? (
              <span className="truncate text-xs text-muted-foreground">@{session.user.login}</span>
            ) : null}
          </div>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/sign-in" });
          }}
        >
          <SidebarMenuButton type="submit" tooltip="Sign out">
            <LogOut aria-hidden />
            <span>Sign out</span>
          </SidebarMenuButton>
        </form>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
