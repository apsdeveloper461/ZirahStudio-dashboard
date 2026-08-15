import { redirect } from "next/navigation";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import { displayName, isAllowedAdmin } from "@/app/lib/auth";
import { createClient } from "@/app/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (!isAllowedAdmin(user)) {
    await supabase.auth.signOut();
    redirect("/login?error=unauthorized");
  }

  return (
    <DashboardShell
      user={{
        name: displayName(user),
        email: user.email ?? "",
      }}
    >
      {children}
    </DashboardShell>
  );
}
