"use server";

import { redirect } from "next/navigation";
import { isAllowedAdmin, safeNextPath } from "@/app/lib/auth";
import { createClient } from "@/app/lib/supabase/server";

export type LoginState = {
  error?: string;
};

export async function login(
  _prev: LoginState | null,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  const next = safeNextPath(String(formData.get("next") || "/"));

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: "Invalid email or password." };
  }

  if (!isAllowedAdmin(data.user)) {
    await supabase.auth.signOut();
    return { error: "This account cannot access the dashboard." };
  }

  redirect(next);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
