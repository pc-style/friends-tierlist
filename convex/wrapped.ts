import { v } from "convex/values";
import { query } from "./_generated/server";

const TIER_STRENGTH: Record<string, number> = {
    S: 6,
    A: 5,
    B: 4,
    C: 3,
    D: 2,
    F: 1,
    unranked: 0,
};

export const getWrapped = query({
    args: {
        userId: v.id("users"),
        year: v.number(),
        month: v.optional(v.number()), // 1-12, if undefined, it's a yearly wrapped
    },
    handler: async (ctx, args) => {
        const startTime = args.month
            ? new Date(args.year, args.month - 1, 1).getTime()
            : new Date(args.year, 0, 1).getTime();

        const endTime = args.month
            ? new Date(args.year, args.month, 0, 23, 59, 59).getTime()
            : new Date(args.year, 11, 31, 23, 59, 59).getTime();

        const changes = await ctx.db
            .query("changelog")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .filter((q) => q.gte(q.field("timestamp"), startTime))
            .filter((q) => q.lte(q.field("timestamp"), endTime))
            .collect();

        if (changes.length === 0) return null;

        const migrationCounts: Record<string, number> = {};
        const climbScores: Record<string, { name: string; score: number }> = {};

        for (const change of changes) {
            migrationCounts[change.friendId] = (migrationCounts[change.friendId] || 0) + 1;

            const fromScore = TIER_STRENGTH[change.fromTier] ?? 0;
            const toScore = TIER_STRENGTH[change.toTier] ?? 0;
            const diff = toScore - fromScore;

            if (!climbScores[change.friendId]) {
                climbScores[change.friendId] = { name: change.friendName, score: 0 };
            }
            climbScores[change.friendId].score += diff;
        }

        const climbers = Object.values(climbScores).sort((a, b) => b.score - a.score);
        const topClimber = climbers[0]?.score > 0 ? climbers[0] : null;
        const biggestFall = climbers[climbers.length - 1]?.score < 0 ? climbers[climbers.length - 1] : null;

        // Get current tier distribution
        const friends = await ctx.db
            .query("friends")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        const distribution: Record<string, number> = {};
        friends.forEach(f => {
            distribution[f.tier] = (distribution[f.tier] || 0) + 1;
        });

        return {
            totalMigrations: changes.length,
            topClimber,
            biggestFall,
            distribution,
            period: args.month ? `${args.year}-${args.month}` : `${args.year}`,
        };
    },
});
