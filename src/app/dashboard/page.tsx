"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { TierList } from "@/components/TierList";
import { AuthButton } from "@/components/AuthButton";
import { SnapshotModal } from "@/components/SnapshotModal";
import { Wrapped } from "@/components/Wrapped";
import { HistoryTimeline } from "@/components/HistoryTimeline";
import Link from "next/link";

export default function Dashboard() {
  const { userId, isLoading } = useAuth();
  const router = useRouter();
  const [showSnapshotModal, setShowSnapshotModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"list" | "stats">("list");

  useEffect(() => {
    if (!isLoading && !userId) {
      router.push("/");
    }
  }, [userId, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-zinc-800 border-t-blue-500" />
      </div>
    );
  }

  if (!userId) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-blue-500/30">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 md:px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-xl font-black tracking-tighter text-white hover:opacity-80 transition-opacity">
              FRIENDS<span className="text-blue-500">TIER</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setActiveTab("list")}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition-all ${activeTab === "list" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
                  }`}
              >
                Tier List
              </button>
              <button
                onClick={() => setActiveTab("stats")}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition-all ${activeTab === "stats" ? "bg-white/10 text-white" : "text-zinc-500 hover:text-zinc-300"
                  }`}
              >
                Wrapped & Stats
              </button>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <AuthButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="group flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-zinc-800 hover:border-zinc-700 active:scale-95"
            >
              <svg className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Full History
            </Link>
            <button
              onClick={() => setShowSnapshotModal(true)}
              className="group flex items-center gap-2 rounded-xl bg-zinc-900 border border-zinc-800 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-zinc-800 hover:border-zinc-700 active:scale-95"
            >
              <svg className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Take Snapshot
            </button>
          </div>
        </div>

        {activeTab === "list" ? (
          <div className="space-y-12">
            <TierList userId={userId} />
            <div className="pt-12 border-t border-white/5">
              <HistoryTimeline userId={userId} />
            </div>
          </div>
        ) : (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Wrapped userId={userId} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-white">Quick Stats</h3>
                <div className="rounded-2xl border border-white/5 bg-zinc-900/50 p-6">
                  <p className="text-sm text-zinc-500 italic">More stats coming soon...</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showSnapshotModal && (
        <SnapshotModal
          userId={userId}
          onClose={() => setShowSnapshotModal(false)}
        />
      )}
    </div>
  );
}
