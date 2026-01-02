import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const tierValues = v.union(
  v.literal("S"),
  v.literal("A"),
  v.literal("B"),
  v.literal("C"),
  v.literal("D"),
  v.literal("F"),
  v.literal("unranked")
);

export default defineSchema({
  // username-based auth (accepts old email data during migration)
  users: defineTable({
    username: v.optional(v.string()),
    passwordHash: v.optional(v.string()),
    salt: v.optional(v.string()),
    sessionToken: v.optional(v.string()),
    email: v.optional(v.string()), // for legacy if needed
  }).index("by_username", ["username"])
    .index("by_sessionToken", ["sessionToken"]),

  friends: defineTable({
    userId: v.id("users"),
    name: v.string(),
    imageId: v.optional(v.id("_storage")),
    tier: tierValues,
    order: v.number(),
  }).index("by_user", ["userId"]),

  snapshots: defineTable({
    userId: v.id("users"),
    name: v.optional(v.string()),
    data: v.array(
      v.object({
        friendId: v.id("friends"),
        friendName: v.string(),
        tier: v.string(),
        order: v.number(),
      })
    ),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  changelog: defineTable({
    userId: v.id("users"),
    friendId: v.id("friends"),
    friendName: v.string(),
    fromTier: v.string(),
    toTier: v.string(),
    timestamp: v.number(),
  }).index("by_user", ["userId"]),
});
