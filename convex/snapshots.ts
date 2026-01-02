import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("snapshots")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const get = query({
  args: { userId: v.id("users"), snapshotId: v.id("snapshots") },
  handler: async (ctx, args) => {
    const snapshot = await ctx.db.get(args.snapshotId);
    if (!snapshot || snapshot.userId !== args.userId) return null;
    return snapshot;
  },
});

export const save = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const friends = await ctx.db
      .query("friends")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const data = friends.map((f) => ({
      friendId: f._id,
      friendName: f.name,
      tier: f.tier,
      order: f.order,
    }));

    return await ctx.db.insert("snapshots", {
      userId: args.userId,
      name: args.name,
      data,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { userId: v.id("users"), snapshotId: v.id("snapshots") },
  handler: async (ctx, args) => {
    const snapshot = await ctx.db.get(args.snapshotId);
    if (!snapshot || snapshot.userId !== args.userId) {
      throw new Error("Snapshot not found");
    }
    await ctx.db.delete(args.snapshotId);
  },
});
