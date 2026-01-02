"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

type AuthContext = {
  userId: Id<"users"> | null;
  username: string | null;
  isLoading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContext | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isTokenLoading, setIsTokenLoading] = useState(true);

  const loginMutation = useMutation(api.sessions.login);
  const registerMutation = useMutation(api.sessions.register);
  const logoutMutation = useMutation(api.sessions.logout);
  const user = useQuery(api.sessions.getMe, { sessionToken: sessionToken ?? undefined });

  useEffect(() => {
    const stored = localStorage.getItem("sessionToken");
    if (stored) {
      setSessionToken(stored);
    }
    setIsTokenLoading(false);
  }, []);

  async function signIn(username: string, password: string) {
    const { sessionToken: token } = await loginMutation({ username, password });
    localStorage.setItem("sessionToken", token);
    setSessionToken(token);
  }

  async function signUp(username: string, password: string) {
    const { sessionToken: token } = await registerMutation({ username, password });
    localStorage.setItem("sessionToken", token);
    setSessionToken(token);
  }

  async function signOut() {
    if (sessionToken) {
      await logoutMutation({ sessionToken });
    }
    localStorage.removeItem("sessionToken");
    setSessionToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        userId: user?._id ?? null,
        username: user?.username ?? null,
        isLoading: isTokenLoading || (sessionToken !== null && user === undefined),
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
