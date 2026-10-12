// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hasSensitiveUrlParameters, isSafeMediaUrl, parseVideoUrl } from "./media-url";

describe("hasSensitiveUrlParameters", () => {
  it.each(["assignee", "designer", "sigil", "prefix_api_key_suffix", "prefix-API-KEY-suffix", "user_password_hash"])("accepts unrelated full parameter names: %s", (key) => {
    expect(hasSensitiveUrlParameters(`https://example.com?${key}=value`)).toBe(false);
  });
  it.each(["token", "api_key", "api-key", "password", "secret", "signature", "sig", "access_token", "client_secret", "X-Amz-Signature", "AUTHORIZATION_TOKEN"])("rejects complete credential keys: %s", (key) => {
    for (const separator of ["?", "&", "#"]) {
      expect(hasSensitiveUrlParameters(`https://example.com/path${separator}${key}=value`)).toBe(true);
    }
  });
});

describe("parseVideoUrl", () => {
  it.each([
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=12",
    "https://youtube.com/shorts/dQw4w9WgXcQ",
    "https://m.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  ])("uses YouTube's privacy-friendly host for %s", (src) => {
    expect(parseVideoUrl(src)).toEqual({
      provider: "youtube",
      src,
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    });
  });
  it.each([
    "https://vimeo.com/123456789",
    "https://player.vimeo.com/video/123456789",
  ])("disables Vimeo tracking for %s", (src) => {
    expect(parseVideoUrl(src)).toEqual({
      provider: "vimeo",
      src,
      embedUrl: "https://player.vimeo.com/video/123456789?dnt=1",
    });
  });
  it.each(["share", "embed"])("supports Loom's %s URLs", (path) => {
    const src = `https://www.loom.com/${path}/0123456789abcdef0123456789abcdef`;
    expect(parseVideoUrl(src)).toEqual({
      provider: "loom",
      src,
      embedUrl: "https://www.loom.com/embed/0123456789abcdef0123456789abcdef",
    });
  });
  it.each([
    "https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ",
    "https://evil-youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.loom.com.evil.test/share/0123456789abcdef0123456789abcdef",
    "https://youtube.com@evil.test/watch?v=dQw4w9WgXcQ",
    "https://user:password@youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com:444/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=../unsafe",
    "https://youtu.be/dQw4w9WgXcQ/extra",
    "https://youtube.com/watch?v=bad%22id",
    "https://vimeo.com/not-a-number",
    "https://www.loom.com/share/../malicious",
    "https://example.com/video.mp4",
    "javascript:alert(1)",
    "//youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtube.com/watch?v=dQw4w9WgXcQ\n",
    "not a URL",
  ])("leaves unsupported or unsafe destinations unembedded: %s", (src) => {
    expect(parseVideoUrl(src)).toBeNull();
  });
  it("requires no browser globals", () => {
    expect(typeof document).toBe("undefined");
    expect(parseVideoUrl("https://vimeo.com/123")).not.toBeNull();
  });
});

describe("isSafeMediaUrl", () => {
  it.each([
    "https://cdn.example.com/video.mp4",
    "http://example.com/image.png",
    "/uploads/image.png",
    "uploads/image.png",
  ])("accepts stable uploaded media URL %s", (src) => {
    expect(isSafeMediaUrl(src)).toBe(true);
  });
  it.each([
    "blob:local",
    "data:image/png;base64,AAAA",
    "mailto:user@example.com",
    "javascript:alert(1)",
    "//evil.test/file",
    "https://cdn.example.com/file\n",
    "",
  ])("rejects unsafe or transient media URL %s", (src) => {
    expect(isSafeMediaUrl(src)).toBe(false);
  });
});
