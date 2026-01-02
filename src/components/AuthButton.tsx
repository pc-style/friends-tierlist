"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";

export function AuthButton() {
  const { userId, username, isLoading, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [inputUsername, setInputUsername] = useState("");
  const [inputPassword, setInputPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="h-10 w-32 animate-pulse rounded-xl bg-zinc-800" />
    );
  }

  if (userId) {
    return (
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Logged in as</span>
          <span className="text-sm font-bold text-white">@{username}</span>
        </div>
        <button
          onClick={signOut}
          className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-zinc-800 hover:border-zinc-700 active:scale-95"
        >
          Sign out
        </button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!inputUsername.trim() || !inputPassword.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      if (mode === "login") {
        await signIn(inputUsername.trim(), inputPassword.trim());
      } else {
        await signUp(inputUsername.trim(), inputPassword.trim());
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <div className="relative">
          <input
            type="text"
            placeholder="Username"
            value={inputUsername}
            onChange={(e) => setInputUsername(e.target.value)}
            className="w-32 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            required
          />
        </div>
        <div className="relative">
          <input
            type="password"
            placeholder="Password"
            value={inputPassword}
            onChange={(e) => setInputPassword(e.target.value)}
            className="w-32 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            required
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !inputUsername.trim() || !inputPassword.trim()}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-blue-500 hover:shadow-blue-500/25 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
        >
          {submitting ? (
            <svg className="h-5 w-5 animate-spin text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            mode === "login" ? "Sign in" : "Register"
          )}
        </button>
      </form>
      <div className="flex items-center justify-between px-1">
        <button
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError(null);
          }}
          className="text-xs font-medium text-zinc-500 transition-colors hover:text-blue-400"
        >
          {mode === "login" ? "Need an account? Register" : "Have an account? Sign in"}
        </button>
        {error && <span className="text-xs font-medium text-red-500">{error}</span>}
      </div>
    </div>
  );
}
