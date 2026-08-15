import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { isAllowedAdmin, safeNextPath } from "@/app/lib/auth";
import { createClient } from "@/app/lib/supabase/server";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Login",
};

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "This account cannot access the dashboard.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && isAllowedAdmin(user)) {
    redirect(next);
  }

  if (user && !isAllowedAdmin(user)) {
    await supabase.auth.signOut();
  }

  return (
    <main className="flex min-h-full items-center justify-center bg-fb-cream px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="admin-card px-6 py-8 sm:px-8">
          <div className="mb-7 flex flex-col items-center text-center">
            <span className="relative mb-3 h-14 w-14 overflow-hidden rounded-full bg-fb-pink ring-2 ring-white shadow-sm">
              <Image
                src="/logo.png"
                alt="FemaleBazaar"
                fill
                className="object-cover"
                sizes="56px"
                priority
              />
            </span>
            <h1 className="text-xl font-bold text-fb-ink">FemaleBazaar Admin</h1>
            <p className="mt-1 text-sm text-fb-mute">
              Sign in to open the dashboard
            </p>
          </div>
          <LoginForm
            next={next}
            error={params.error ? ERROR_MESSAGES[params.error] : undefined}
          />
        </div>
        <p className="mt-4 text-center text-xs text-fb-mute">
          Only approved admin accounts can sign in.
        </p>
      </div>
    </main>
  );
}
