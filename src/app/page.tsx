"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { AuthButton } from "@/components/AuthButton";

export default function Home() {
  const { userId, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && userId) {
      router.push("/dashboard");
    }
  }, [userId, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
      </div>
    );
  }

  if (userId) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-8">
      <div className="flex max-w-md flex-col items-center gap-8 text-center">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-bold text-white">Friends Tier List</h1>
          <p className="text-lg text-zinc-400">
            Rank your friends in the classic tier list style
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-6 gap-1">
            {["S", "A", "B", "C", "D", "F"].map((tier, i) => (
              <div
                key={tier}
                className={`flex h-10 w-10 items-center justify-center rounded font-bold text-white ${
                  [
                    "bg-red-600",
                    "bg-orange-500",
                    "bg-yellow-500",
                    "bg-green-500",
                    "bg-blue-500",
                    "bg-purple-600",
                  ][i]
                }`}
              >
                {tier}
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <p className="text-sm text-zinc-500">Enter a username to get started</p>
          <AuthButton />
        </div>
      </div>
    </div>
  );
}
