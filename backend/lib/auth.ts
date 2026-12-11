import { betterAuth } from "better-auth";
import generator from "./snowflake";

export const auth = betterAuth({
  // TODO: add database,
  trustedOrigins: ["http://localhost:3001", "https://chattr.maskd.dev"],
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: false,
  },
  socialProviders: {
    discord: {
      clientId: process.env.DISCORD_CLIENT_ID as string,
      clientSecret: process.env.DISCORD_CLIENT_SECRET as string,
      scope: ["identify", "email", "guilds.join"]
    },
  },
  account: {
    modelName: "accounts",
    accountLinking: {
      trustedProviders: ["google", "github"],
    },
  },
  plugins: [],
  user: {
    modelName: "users",
  },
  session: {
    modelName: "sessions",
  },
  verification: {
    modelName: "verifications",
  },
  advanced: {
    database: {
      generateId: () => generator.generate().toString(),
    },
  },
});

export type Session = typeof auth.$Infer.Session;
export type AuthUser = typeof auth.$Infer.Session.user;
