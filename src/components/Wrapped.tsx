"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState } from "react";

type Props = {
    userId: Id<"users">;
};

export function Wrapped({ userId }: Props) {
    const [year] = useState(new Date().getFullYear());
    const [month, setMonth] = useState<number | undefined>(new Date().getMonth() + 1);

    const wrapped = useQuery(api.wrapped.getWrapped, { userId, year, month });

    if (wrapped === undefined) return <div className="animate-pulse rounded-3xl bg-zinc-900 p-8 h-64 border border-zinc-800" />;
    if (wrapped === null) return null;

    return (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/40 to-blue-900/40 p-8 border border-white/10 backdrop-blur-xl shadow-2xl">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl animate-pulse" />
            <div className="absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl animate-pulse" />

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-400">Monthly Wrapped</h2>
                        <h1 className="text-4xl font-black text-white">{new Date(0, (month || 1) - 1).toLocaleString('default', { month: 'long' })} {year}</h1>
                    </div>
                    <div className="flex gap-2">
                        {[...Array(12)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setMonth(i + 1)}
                                className={`h-2 w-2 rounded-full transition-all ${month === i + 1 ? 'w-6 bg-blue-500' : 'bg-zinc-700 hover:bg-zinc-500'}`}
                            />
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-2xl bg-white/5 p-6 border border-white/5 backdrop-blur-md transition-transform hover:scale-[1.02]">
                        <p className="text-xs font-semibold text-zinc-400 uppercase mb-1">Total Migrations</p>
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black text-white">{wrapped.totalMigrations}</span>
                            <span className="text-zinc-500 font-medium">changes</span>
                        </div>
                    </div>

                    {wrapped.topClimber && (
                        <div className="rounded-2xl bg-gradient-to-tr from-green-500/20 to-emerald-500/10 p-6 border border-green-500/20 backdrop-blur-md transition-transform hover:scale-[1.02]">
                            <p className="text-xs font-semibold text-green-400 uppercase mb-1">Top Climber 🚀</p>
                            <h3 className="text-2xl font-bold text-white mb-2">{wrapped.topClimber.name}</h3>
                            <p className="text-sm text-green-300/70 font-medium">Rose {wrapped.topClimber.score} {wrapped.topClimber.score === 1 ? 'tier' : 'tiers'} this month</p>
                        </div>
                    )}

                    {wrapped.biggestFall && (
                        <div className="rounded-2xl bg-gradient-to-tr from-red-500/20 to-orange-500/10 p-6 border border-red-500/20 backdrop-blur-md transition-transform hover:scale-[1.02]">
                            <p className="text-xs font-semibold text-red-400 uppercase mb-1">Biggest Fall 📉</p>
                            <h3 className="text-2xl font-bold text-white mb-2">{wrapped.biggestFall.name}</h3>
                            <p className="text-sm text-red-300/70 font-medium">Dropped {Math.abs(wrapped.biggestFall.score)} {Math.abs(wrapped.biggestFall.score) === 1 ? 'tier' : 'tiers'} this month</p>
                        </div>
                    )}
                </div>

                <div className="mt-8">
                    <p className="text-xs font-semibold text-zinc-400 uppercase mb-4">Tier Distribution</p>
                    <div className="flex h-4 w-full overflow-hidden rounded-full bg-zinc-800/50 border border-white/5">
                        {Object.entries(wrapped.distribution).map(([tier, count], i) => (
                            <div
                                key={tier}
                                style={{ width: `${(count / Object.values(wrapped.distribution).reduce((a, b) => a + b, 0)) * 100}%` }}
                                className={`h-full transition-all hover:opacity-80 ${tier === 'S' ? 'bg-red-500' :
                                        tier === 'A' ? 'bg-orange-500' :
                                            tier === 'B' ? 'bg-yellow-500' :
                                                tier === 'C' ? 'bg-green-500' :
                                                    tier === 'D' ? 'bg-blue-500' :
                                                        tier === 'F' ? 'bg-purple-500' : 'bg-zinc-600'
                                    }`}
                                title={`${tier}: ${count}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
