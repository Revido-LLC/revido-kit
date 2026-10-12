"use client";

import { parseVideoUrl } from "./media-url";
import { MediaPlaceholder, useMediaSrc } from "./media-session";

/** Shared media rendering keeps editable and read-only video privacy settings identical. */
export function VideoMedia({ attrs }: { attrs: Record<string, unknown> }) {
  const src = String(attrs.src ?? "");
  const title = String(attrs.title || src);
  const media = useMediaSrc(src, "video");
  if (!media.src) return <MediaPlaceholder kind="video" loading={media.loading} />;
  if (attrs.provider === "file")
    return (
      <video
        src={media.src}
        onError={media.onError}
        aria-label={title}
        controls
        preload="metadata"
        className="my-2 aspect-video w-full rounded-card"
      />
    );
  const embed = parseVideoUrl(media.src);
  if (!embed) return <MediaPlaceholder kind="video" loading={false} />;
  return (
    <iframe
      src={embed.embedUrl}
      onError={media.onError}
      title={title}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-presentation"
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="my-2 aspect-video w-full rounded-card border-0"
    />
  );
}
