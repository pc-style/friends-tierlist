import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Helper to convert Uint8Array to hex string
function bufToHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

async function hashPassword(password: string, salt: string) {
    const encoder = new TextEncoder();
    const passwordData = encoder.encode(password);
    const saltData = encoder.encode(salt);

    const key = await crypto.subtle.importKey(
        "raw",
        passwordData,
        { name: "PBKDF2" },
        false,
        ["deriveBits", "deriveKey"]
    );

    const derivedKey = await crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: saltData,
            iterations: 100000,
            hash: "SHA-256",
        },
        key,
        { name: "HMAC", hash: "SHA-256", length: 256 },
        true,
        ["sign"]
    );

    const exportedKey = await crypto.subtle.exportKey("raw", derivedKey);
    return bufToHex(exportedKey);
}

export const register = mutation({
    args: { username: v.string(), password: v.string() },
    handler: async (ctx, args) => {
        const username = args.username.trim().toLowerCase();
        if (!username || args.password.length < 6) {
            throw new Error("Invalid username or password");
        }

        const existing = await ctx.db
            .query("users")
            .withIndex("by_username", (q) => q.eq("username", username))
            .unique();

        if (existing) {
            throw new Error("Username already taken");
        }

        const salt = crypto.randomUUID();
        const passwordHash = await hashPassword(args.password, salt);
        const sessionToken = crypto.randomUUID();

        const userId = await ctx.db.insert("users", {
            username,
            passwordHash,
            salt,
            sessionToken,
        });

        return { userId, sessionToken };
    },
});

export const login = mutation({
    args: { username: v.string(), password: v.string() },
    handler: async (ctx, args) => {
        const username = args.username.trim().toLowerCase();
        const user = await ctx.db
            .query("users")
            .withIndex("by_username", (q) => q.eq("username", username))
            .unique();

        if (!user || !user.passwordHash || !user.salt) {
            throw new Error("Invalid username or password");
        }

        const hash = await hashPassword(args.password, user.salt);
        if (hash !== user.passwordHash) {
            throw new Error("Invalid username or password");
        }

        const sessionToken = crypto.randomUUID();
        await ctx.db.patch(user._id, { sessionToken });

        return { userId: user._id, sessionToken };
    },
});

export const getMe = query({
    args: { sessionToken: v.optional(v.string()) },
    handler: async (ctx, args) => {
        if (!args.sessionToken) return null;
        const user = await ctx.db
            .query("users")
            .withIndex("by_sessionToken", (q) => q.eq("sessionToken", args.sessionToken))
            .unique();
        return user;
    },
});

export const logout = mutation({
    args: { sessionToken: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_sessionToken", (q) => q.eq("sessionToken", args.sessionToken))
            .unique();

        if (user) {
            await ctx.db.patch(user._id, { sessionToken: undefined });
        }
    },
});
