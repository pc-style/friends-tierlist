"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

type Props = {
    userId: Id<"users">;
};

export function HistoryTimeline({ userId }: Props) {
    const changes = useQuery(api.changelog.list, { userId });

    if (changes === undefined) return <div className="animate-pulse rounded-2xl bg-zinc-900 p-8 h-48 border border-zinc-800" />;
    if (!changes || changes.length === 0) return null;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <svg className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Migration History
                </h2>
            </div>

            <div className="relative space-y-4">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-zinc-800" />

                {changes.map((change, i) => (
                    <div key={change._id} className="relative pl-10 group">
                        <div className={`absolute left-2.5 top-2.5 h-3.5 w-3.5 rounded-full border-4 border-zinc-950 bg-blue-500 transition-transform group-hover:scale-125 z-10`} />

                        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition-all hover:bg-zinc-800 group-hover:border-zinc-700">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-white">{change.friendName}</span>
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-tighter">
                                        <span className={`rounded-md px-1.5 py-0.5 ${getTierColor(change.fromTier)}`}>{change.fromTier}</span>
                                        <svg className="h-3 w-3 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                        <span className={`rounded-md px-1.5 py-0.5 ${getTierColor(change.toTier)}`}>{change.toTier}</span>
                                    </div>
                                </div>
                                <span className="text-xs font-medium text-zinc-500">
                                    {new Date(change.timestamp).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function getTierColor(tier: string) {
    switch (tier) {
        case 'S': return 'bg-red-500/20 text-red-500';
        case 'A': return 'bg-orange-500/20 text-orange-500';
        case 'B': return 'bg-yellow-500/20 text-yellow-500';
        case 'C': return 'bg-green-500/20 text-green-500';
        case 'D': return 'bg-blue-500/20 text-blue-500';
        case 'F': return 'bg-purple-500/20 text-purple-500';
        default: return 'bg-zinc-500/20 text-zinc-500';
    }
}
