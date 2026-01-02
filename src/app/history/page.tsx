"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

const TIER_COLORS: Record<string, string> = {
  S: "text-red-500",
  A: "text-orange-500",
  B: "text-yellow-500",
  C: "text-green-500",
  D: "text-blue-500",
  F: "text-purple-500",
  unranked: "text-zinc-500",
};

function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function SnapshotCard({
  snapshot,
  onView,
  onDelete,
}: {
  snapshot: {
    _id: Id<"snapshots">;
    name?: string;
    createdAt: number;
    data: Array<{ friendName: string; tier: string }>;
  };
  onView: () => void;
  onDelete: () => void;
}) {
  const tierCounts = snapshot.data.reduce(
    (acc, f) => {
      acc[f.tier] = (acc[f.tier] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
      <div className="mb-2 flex items-start justify-between">
        <div>
          <h3 className="font-medium text-white">
            {snapshot.name || "Untitled Snapshot"}
          </h3>
          <p className="text-sm text-zinc-500">
            {formatDate(snapshot.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onView}
            className="rounded bg-zinc-800 px-3 py-1 text-sm text-white hover:bg-zinc-700"
          >
            View
          </button>
          <button
            onClick={onDelete}
            className="rounded bg-red-900/30 px-3 py-1 text-sm text-red-400 hover:bg-red-900/50"
          >
            Delete
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {Object.entries(tierCounts).map(([tier, count]) => (
          <span
            key={tier}
            className={`text-sm ${TIER_COLORS[tier] || "text-zinc-500"}`}
          >
            {tier}: {count}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChangelogEntry({
  entry,
}: {
  entry: {
    friendName: string;
    fromTier: string;
    toTier: string;
    timestamp: number;
  };
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 p-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold text-zinc-400">
        {entry.friendName.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1">
        <p className="text-white">
          <span className="font-medium">{entry.friendName}</span> moved from{" "}
          <span className={TIER_COLORS[entry.fromTier]}>{entry.fromTier}</span>{" "}
          to <span className={TIER_COLORS[entry.toTier]}>{entry.toTier}</span>
        </p>
        <p className="text-sm text-zinc-500">{formatDate(entry.timestamp)}</p>
      </div>
    </div>
  );
}

function SnapshotView({
  userId,
  snapshotId,
  onClose,
}: {
  userId: Id<"users">;
  snapshotId: Id<"snapshots">;
  onClose: () => void;
}) {
  const snapshot = useQuery(api.snapshots.get, { userId, snapshotId });

  if (!snapshot) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
      </div>
    );
  }

  const friendsByTier = snapshot.data.reduce(
    (acc, f) => {
      acc[f.tier] = acc[f.tier] || [];
      acc[f.tier].push(f);
      return acc;
    },
    {} as Record<string, typeof snapshot.data>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl bg-zinc-900 p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              {snapshot.name || "Untitled Snapshot"}
            </h2>
            <p className="text-sm text-zinc-500">
              {formatDate(snapshot.createdAt)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg bg-zinc-800 px-4 py-2 text-white hover:bg-zinc-700"
          >
            Close
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {["S", "A", "B", "C", "D", "F", "unranked"].map((tier) => {
            const friends = friendsByTier[tier] || [];
            if (friends.length === 0) return null;

            return (
              <div
                key={tier}
                className="flex min-h-16 rounded-lg border border-zinc-800"
              >
                <div
                  className={`flex w-16 shrink-0 items-center justify-center text-xl font-bold text-white ${
                    {
                      S: "bg-red-600",
                      A: "bg-orange-500",
                      B: "bg-yellow-500",
                      C: "bg-green-500",
                      D: "bg-blue-500",
                      F: "bg-purple-600",
                      unranked: "bg-zinc-700",
                    }[tier]
                  }`}
                >
                  {tier === "unranked" ? "?" : tier}
                </div>
                <div className="flex flex-wrap gap-2 p-2">
                  {friends.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 rounded bg-zinc-800 px-3 py-1"
                    >
                      <span className="text-sm text-white">{f.friendName}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function History() {
  const { userId, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"snapshots" | "changelog">(
    "snapshots"
  );
  const [viewingSnapshot, setViewingSnapshot] = useState<Id<"snapshots"> | null>(
    null
  );

  const snapshots = useQuery(
    api.snapshots.list,
    userId ? { userId } : "skip"
  ) ?? [];
  const changelog = useQuery(
    api.changelog.list,
    userId ? { userId } : "skip"
  ) ?? [];
  const deleteSnapshot = useMutation(api.snapshots.remove);

  useEffect(() => {
    if (!isLoading && !userId) {
      router.push("/");
    }
  }, [userId, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
      </div>
    );
  }

  if (!userId) {
    return null;
  }

  async function handleDeleteSnapshot(snapshotId: Id<"snapshots">) {
    if (confirm("Delete this snapshot?")) {
      await deleteSnapshot({ userId: userId!, snapshotId });
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back
          </Link>
          <h1 className="text-xl font-bold text-white">History</h1>
        </div>

        <div className="mb-4 flex gap-2">
          <button
            onClick={() => setActiveTab("snapshots")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "snapshots"
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            Snapshots ({snapshots.length})
          </button>
          <button
            onClick={() => setActiveTab("changelog")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === "changelog"
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
            }`}
          >
            Changes ({changelog.length})
          </button>
        </div>

        {activeTab === "snapshots" && (
          <div className="flex flex-col gap-3">
            {snapshots.length === 0 ? (
              <p className="py-8 text-center text-zinc-500">
                No snapshots yet. Save one from the dashboard!
              </p>
            ) : (
              snapshots.map((snapshot) => (
                <SnapshotCard
                  key={snapshot._id}
                  snapshot={snapshot}
                  onView={() => setViewingSnapshot(snapshot._id)}
                  onDelete={() => handleDeleteSnapshot(snapshot._id)}
                />
              ))
            )}
          </div>
        )}

        {activeTab === "changelog" && (
          <div className="flex flex-col gap-2">
            {changelog.length === 0 ? (
              <p className="py-8 text-center text-zinc-500">
                No changes yet. Drag friends between tiers to see the changelog!
              </p>
            ) : (
              changelog.map((entry) => (
                <ChangelogEntry key={entry._id} entry={entry} />
              ))
            )}
          </div>
        )}
      </div>

      {viewingSnapshot && (
        <SnapshotView
          userId={userId}
          snapshotId={viewingSnapshot}
          onClose={() => setViewingSnapshot(null)}
        />
      )}
    </div>
  );
}
