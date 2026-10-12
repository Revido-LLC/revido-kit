/** Provider metadata derived from an approved video URL, without a browser DOM. */
export interface ParsedVideoUrl {
  provider: "youtube" | "vimeo" | "loom";
  src: string;
  embedUrl: string;
}

const SENSITIVE_PARAMETER = /[?&#]([^=&#?]*(token|secret|password|passwd|signature|credential|credentials|apikey|api[_-]key)|([^=&#?]*[._-])?(sig|key|auth|authorization|pwd))=/i;

/** Refuse durable URLs whose query or fragment keys can carry storage credentials. */
export function hasSensitiveUrlParameters(value: string): boolean {
  // A parameter name is sensitive when it ENDS in a credential word (access_token,
  // refresh_token, client_secret, X-Amz-Signature, X-Amz-Credential, apiKey) or is a
  // short credential word on a [._-] boundary (sig, key, auth). Ordinary names that
  // merely contain those letters (assignee, designer, sigil, author, monkey) survive.
  // Keep in sync with rich_text_url_is_safe / rich_text_markdown_is_safe in SQL.
  return SENSITIVE_PARAMETER.test(value);
}

/** Safe display URLs, including signed resolver results; persistence also checks rich URL safety. */
export function isSafeMediaUrl(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !value ||
    /[\u0000-\u0020\u007f\\]/.test(value) ||
    value.startsWith("//")
  )
    return false;
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return true;
  try {
    const url = new URL(value);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      /^https?:\/\/[^/?#@]+([/?#]|$)/i.test(value) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

/** Allowlisted video hosts map to privacy-conscious embed URLs; unknown links stay links. */
export function parseVideoUrl(src: string): ParsedVideoUrl | null {
  if (!isSafeMediaUrl(src) || hasSensitiveUrlParameters(src) || !/^https?:\/\//i.test(src)) return null;
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (url.port) return null;
  const host = url.hostname.toLowerCase();
  const path = url.pathname.replace(/\/$/, "");
  let id: string | undefined;
  if (["youtu.be", "www.youtu.be"].includes(host)) {
    id = /^\/([\w-]{11})$/.exec(path)?.[1];
  } else if (
    [
      "youtube.com",
      "www.youtube.com",
      "m.youtube.com",
      "youtube-nocookie.com",
      "www.youtube-nocookie.com",
    ].includes(host)
  ) {
    id =
      path === "/watch"
        ? (url.searchParams.get("v") ?? undefined)
        : /^\/(?:embed|shorts|live)\/([\w-]{11})$/.exec(path)?.[1];
  }
  if (id && /^[\w-]{11}$/.test(id))
    return {
      provider: "youtube",
      src,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
    };

  if (["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
    id = /^\/(?:video\/)?(\d+)$/.exec(path)?.[1];
    if (id)
      return {
        provider: "vimeo",
        src,
        embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
      };
  }
  if (["loom.com", "www.loom.com"].includes(host)) {
    id = /^\/(?:share|embed)\/([a-f\d]{32})$/i.exec(path)?.[1];
    if (id)
      return {
        provider: "loom",
        src,
        embedUrl: `https://www.loom.com/embed/${id}`,
      };
  }
  return null;
}
