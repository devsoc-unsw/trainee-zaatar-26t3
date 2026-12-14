import { betterAuth } from "better-auth";
import generator from "./snowflake";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { prisma } from "./prisma";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: ["http://localhost:3001", "https://chattr.maskd.dev"],
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
      scope: ["identify", "email", "guilds.join"],
      mapProfileToUser: (profile) => ({
        discordId: profile.id,
        discordUsername: profile.username,
      }),
    },
  },
  account: {
    accountLinking: {
      trustedProviders: ["discord"],
    },
  },
  plugins: [],
  user: {
    additionalFields: {
      discordId: { type: "string", required: true, input: false },
      discordUsername: { type: "string", required: true, input: false },
      isOnboarded: {
        type: "boolean",
        required: true,
        defaultValue: false,
        input: false,
      },
    },
  },
  advanced: {
    database: {
      generateId: () => generator.generate().toString(),
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
