import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { APIError } from "better-auth/api";
import { betterAuth } from "better-auth";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  secret: process.env.BETTER_AUTH_SECRET ?? process.env.AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.NEXTAUTH_URL,
  emailAndPassword: { enabled: true, disableSignUp: false },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.email.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) {
            throw new APIError("FORBIDDEN", { message: "Pendaftaran admin tidak diizinkan." });
          }
          return { data: user };
        },
      },
    },
  },
});
