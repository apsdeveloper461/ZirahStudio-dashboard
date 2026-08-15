"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

type LoginFormProps = {
  next: string;
  error?: string;
};

export default function LoginForm({ next, error }: LoginFormProps) {
  const [state, formAction, pending] = useActionState<LoginState | null, FormData>(
    login,
    error ? { error } : null,
  );
  const message = state?.error || error;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />

      {message ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>
      ) : null}

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-fb-ink">Email</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          placeholder="admin@femalebazaar.com"
          className="h-11 w-full rounded-lg border border-fb-line bg-white px-3 text-sm text-fb-ink outline-none transition focus:border-fb-pink focus:ring-2 focus:ring-fb-pink/20"
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-fb-ink">
          Password
        </span>
        <input
          type="password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="Enter your password"
          className="h-11 w-full rounded-lg border border-fb-line bg-white px-3 text-sm text-fb-ink outline-none transition focus:border-fb-pink focus:ring-2 focus:ring-fb-pink/20"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center rounded-lg bg-fb-pink text-sm font-semibold text-white transition hover:bg-fb-pink-deep disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
