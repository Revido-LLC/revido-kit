// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { slashCommands } from "./slash-commands";

describe("slashCommands", () => {
  it("offers a video URL command alongside upload commands only when their actions exist", () => {
    const image = vi.fn();
    const video = vi.fn();
    const uploadVideo = vi.fn();
    const commands = slashCommands([], image, video, uploadVideo);
    expect(commands.find((command) => command.id === "image")?.run).toBe(image);
    expect(commands.find((command) => command.id === "video")?.run).toBe(video);
    expect(commands.find((command) => command.id === "upload-video")?.run).toBe(uploadVideo);
    const unavailable = slashCommands();
    expect(unavailable.some((command) => ["image", "video", "upload-video"].includes(command.id))).toBe(false);
  });
});
