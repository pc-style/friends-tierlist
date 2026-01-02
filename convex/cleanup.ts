import { mutation } from "./_generated/server";

// full cleanup to remove all data and resolve schema conflicts
export const clearAllData = mutation({
  args: {},
  handler: async (ctx) => {
    const tables = ["users", "friends", "snapshots", "changelog"] as const;
    let totalDeleted = 0;

    for (const table of tables) {
      const records = await ctx.db.query(table).collect();
      for (const record of records) {
        await ctx.db.delete(record._id as any);
      }
      totalDeleted += records.length;
    }

    return { success: true, totalDeleted };
  },
});
