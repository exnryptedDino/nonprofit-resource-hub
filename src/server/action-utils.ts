import "server-only";
import type { Actor } from "@/server/auth";
import { getCurrentUser } from "@/server/auth";
import { ForbiddenError } from "@/server/errors";

export async function getActor(): Promise<Actor> {
  const actor = await getCurrentUser();
  if (!actor) {
    throw new ForbiddenError("Your session has expired. Sign in again.");
  }
  return actor;
}

export function safeAdminPath(
  value: FormDataEntryValue | null | undefined,
  fallback = "/admin",
): string {
  const path = typeof value === "string" ? value.trim() : "";
  if (path.startsWith("/admin") && !path.startsWith("//") && !path.includes("\\")) {
    return path;
  }
  return fallback;
}

export function safeLocalPath(
  value: FormDataEntryValue | null | undefined,
  fallback = "/dashboard",
): string {
  const path = typeof value === "string" ? value.trim() : "";
  if (
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.startsWith("/api") &&
    !path.includes("\\") &&
    path.length <= 500
  ) {
    return path;
  }
  return fallback;
}

export function safeLibraryPath(
  value: FormDataEntryValue | null | undefined,
  fallback = "/library/downloads",
): string {
  const path = typeof value === "string" ? value.trim() : "";
  if (
    (path === "/library/downloads" || path.startsWith("/library/downloads/")) &&
    !path.startsWith("//") &&
    !path.includes("\\")
  ) {
    return path;
  }
  return fallback;
}
