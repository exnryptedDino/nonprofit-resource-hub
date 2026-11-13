import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { APIError } from "better-auth/api";
import { prisma } from "@/lib/prisma";
import { sendTransactionalEmail } from "@/server/email";

const appUrl =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

const secret = process.env.BETTER_AUTH_SECRET;

if (!secret) {
  throw new Error(
    "BETTER_AUTH_SECRET is not set. Copy .env.example to .env and provide a 32+ byte secret.",
  );
}

export const auth = betterAuth({
  appName: "Nonprofit Resource Hub",
  baseURL: appUrl,
  secret,
  database: prismaAdapter(prisma, { provider: "sqlite" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    autoSignIn: false,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 60 * 60,
    sendResetPassword: async ({ user, url }) => {
      await sendTransactionalEmail({
        to: user.email,
        subject: "Reset your Nonprofit Resource Hub password",
        text: [
          `Hello ${user.name || "there"},`,
          "",
          "Use the link below to choose a new password. The link expires in one hour.",
          url,
          "",
          "If you did not request this, you can ignore this message.",
          "",
          "Nonprofit Resource Hub",
        ].join("\n"),
      });
    },
    onPasswordReset: async ({ user }) => {
      await prisma.auditLog.create({
        data: {
          actorName: user.name || "Public account",
          actorEmail: user.email,
          action: "account.password.reset",
          entityType: "User",
          entityId: user.id,
          summary: "Completed a password reset and revoked existing sessions.",
        },
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60,
    sendVerificationEmail: async ({ user, url }) => {
      await sendTransactionalEmail({
        to: user.email,
        subject: "Verify your Nonprofit Resource Hub email",
        text: [
          `Hello ${user.name || "there"},`,
          "",
          "Confirm your email address to finish setting up your account. The link expires in one hour.",
          url,
          "",
          "If you did not create this account, you can ignore this message.",
          "",
          "Nonprofit Resource Hub",
        ].join("\n"),
      });
    },
  },
  session: {
    expiresIn: 60 * 60 * 12,
    updateAge: 60 * 60,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 10,
    // Store buckets in the shared database instead of per-process memory so
    // multiple app instances enforce the same authentication limits.
    storage: "database",
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { status: true },
          });
          if (!user || user.status !== "ACTIVE") {
            throw new APIError("FORBIDDEN", {
              message: "This account is suspended and cannot start a session.",
            });
          }
        },
      },
    },
  },
  trustedOrigins: [appUrl],
  // nextCookies must be the last plugin so server actions can set cookies.
  plugins: [nextCookies()],
});
