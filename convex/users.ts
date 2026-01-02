import { v } from "convex/values";
import { query } from "./_generated/server";

// This file is now primarily for user profile retrieval.
// Auth logic has been moved to auth.ts for security.

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});
