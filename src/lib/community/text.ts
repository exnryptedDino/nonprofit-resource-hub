import { COMMUNITY_LIMITS } from "@/lib/community/constants";

/**
 * Community input is stored as plain text and rendered through React's escaped
 * text nodes. This normalizes control characters and line endings without
 * stripping ordinary punctuation such as < or >, which remain inert text.
 */
export function normalizeCommunityText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countUrls(value: string): number {
  return (value.match(/https?:\/\/[^\s<>"']+/gi) ?? []).length;
}

export function spamReason(value: string): string | null {
  if (countUrls(value) > COMMUNITY_LIMITS.maxUrlsInBody) {
    return "Keep links to three or fewer, and put the primary resource in the resource link field.";
  }
  if (/(.)\1{24,}/u.test(value)) {
    return "That post contains a long repeated-character pattern. Please write it in your own words.";
  }
  if (value.length > 200) {
    const letters = value.replace(/[^a-z]/gi, "");
    if (letters.length > 100 && letters === letters.toUpperCase()) {
      return "Please avoid posting in all capital letters.";
    }
  }
  return null;
}

export function communityAuthorName(user: {
  name: string;
  communityDisplayName: string | null;
}): string {
  return user.communityDisplayName?.trim() || "Community member";
}

export function communityProfilePath(userId: string): string {
  return `/community/members/${userId}`;
}
