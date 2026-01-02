import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { tierValues } from "./schema";

export const list = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const friends = await ctx.db
      .query("friends")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    return Promise.all(
      friends.map(async (friend) => ({
        ...friend,
        imageUrl: friend.imageId
          ? await ctx.storage.getUrl(friend.imageId)
          : null,
      }))
    );
  },
});

export const add = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const unrankedFriends = await ctx.db
      .query("friends")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("tier"), "unranked"))
      .collect();

    const maxOrder = unrankedFriends.reduce(
      (max, f) => Math.max(max, f.order),
      -1
    );

    return await ctx.db.insert("friends", {
      userId: args.userId,
      name: args.name,
      imageId: args.imageId,
      tier: "unranked",
      order: maxOrder + 1,
    });
  },
});

export const updateTier = mutation({
  args: {
    userId: v.id("users"),
    friendId: v.id("friends"),
    tier: tierValues,
    order: v.number(),
  },
  handler: async (ctx, args) => {
    const friend = await ctx.db.get(args.friendId);
    if (!friend || friend.userId !== args.userId) {
      throw new Error("Friend not found");
    }

    const oldTier = friend.tier;

    await ctx.db.patch(args.friendId, {
      tier: args.tier,
      order: args.order,
    });

    if (oldTier !== args.tier) {
      await ctx.db.insert("changelog", {
        userId: args.userId,
        friendId: args.friendId,
        friendName: friend.name,
        fromTier: oldTier,
        toTier: args.tier,
        timestamp: Date.now(),
      });
    }
  },
});

export const reorder = mutation({
  args: {
    userId: v.id("users"),
    friendId: v.id("friends"),
    tier: tierValues,
    newOrder: v.array(v.id("friends")),
  },
  handler: async (ctx, args) => {
    const friend = await ctx.db.get(args.friendId);
    if (!friend || friend.userId !== args.userId) {
      throw new Error("Friend not found");
    }

    const oldTier = friend.tier;

    // Update all friends in the target tier with their new order
    await Promise.all(
      args.newOrder.map((id, index) =>
        ctx.db.patch(id, {
          tier: args.tier,
          order: index,
        })
      )
    );

    if (oldTier !== args.tier) {
      await ctx.db.insert("changelog", {
        userId: args.userId,
        friendId: args.friendId,
        friendName: friend.name,
        fromTier: oldTier,
        toTier: args.tier,
        timestamp: Date.now(),
      });
    }
  },
});

export const update = mutation({
  args: {
    userId: v.id("users"),
    friendId: v.id("friends"),
    name: v.string(),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const friend = await ctx.db.get(args.friendId);
    if (!friend || friend.userId !== args.userId) {
      throw new Error("Friend not found");
    }

    await ctx.db.patch(args.friendId, {
      name: args.name,
      imageId: args.imageId,
    });
  },
});

export const remove = mutation({
  args: {
    userId: v.id("users"),
    friendId: v.id("friends"),
  },
  handler: async (ctx, args) => {
    const friend = await ctx.db.get(args.friendId);
    if (!friend || friend.userId !== args.userId) {
      throw new Error("Friend not found");
    }

    if (friend.imageId) {
      await ctx.storage.delete(friend.imageId);
    }

    await ctx.db.delete(args.friendId);
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
