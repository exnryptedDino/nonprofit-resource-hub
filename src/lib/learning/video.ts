export type ApprovedVideo = {
  provider: "YouTube" | "Vimeo";
  embedUrl: string;
  watchUrl: string;
};

function youtubeId(value: URL): string | null {
  const host = value.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtu.be") {
    const id = value.pathname.split("/").filter(Boolean)[0] ?? "";
    return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
  }
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  if (value.pathname.startsWith("/embed/")) {
    const id = value.pathname.split("/")[2] ?? "";
    return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
  }
  const id = value.searchParams.get("v") ?? "";
  return /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

/**
 * Only approved video embeds are rendered. This function is also used by the
 * admin schema, so an unapproved URL cannot be stored as if it were playable.
 */
export function parseApprovedVideoUrl(raw: string | null | undefined): ApprovedVideo | null {
  const value = raw?.trim();
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const youtube = youtubeId(url);
  if (youtube) {
    return {
      provider: "YouTube",
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtube}`,
      watchUrl: `https://www.youtube.com/watch?v=${youtube}`,
    };
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = parts[0] === "video" ? parts[1] : parts[0];
    if (id && /^\d{5,12}$/.test(id)) {
      return {
        provider: "Vimeo",
        embedUrl: `https://player.vimeo.com/video/${id}`,
        watchUrl: `https://vimeo.com/${id}`,
      };
    }
  }

  return null;
}

export function isApprovedVideoUrl(value: string): boolean {
  return value.trim() === "" || parseApprovedVideoUrl(value) !== null;
}
