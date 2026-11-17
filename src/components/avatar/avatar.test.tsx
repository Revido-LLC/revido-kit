// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, getInitials } from "./avatar";

/** jsdom never loads images; this stand-in lets a test decide when one loads or fails. */
const images: FakeImage[] = [];
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  src = "";
  referrerPolicy = "";
  crossOrigin: string | null = null;
  constructor() {
    images.push(this);
  }
}

beforeEach(() => {
  images.length = 0;
  vi.stubGlobal("Image", FakeImage);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("getInitials", () => {
  it("takes first and last initials, or the email's local part", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("Ada King Lovelace")).toBe("AL");
    expect(getInitials("Grace")).toBe("GR");
    expect(getInitials("ada.lovelace@revido.co")).toBe("AL");
    expect(getInitials("Ada Lovelace", 1)).toBe("A");
    expect(getInitials("")).toBe("?");
  });
});

describe("Avatar", () => {
  it("shows initials and an accessible name in the simple form", () => {
    render(<Avatar name="Ada Lovelace" size="md" />);
    const avatar = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(avatar.getAttribute("data-size")).toBe("md");
    expect(avatar.className).toContain("size-(--size-step-6)");
    expect(avatar.className).toContain("rounded-pill");
    expect(screen.getByText("AL").getAttribute("data-slot")).toBe("avatar-fallback");
  });

  it("is a rounded square for companies", () => {
    render(<Avatar name="Acme" shape="company" />);
    const avatar = screen.getByRole("img", { name: "Acme" });
    expect(avatar.className).toContain("rounded-control");
    expect(avatar.className).not.toContain("rounded-pill");
  });

  it("defaults to 32px like the old shadcn Avatar and lets className resize it", () => {
    const { container } = render(
      <Avatar className="h-(--size-step-12) w-(--size-step-12)">
        <AvatarFallback>LG</AvatarFallback>
      </Avatar>,
    );
    const avatar = container.querySelector('[data-slot="avatar"]')!;
    expect(avatar.className).toContain("size-(--size-step-8)");
    expect(avatar.className).toContain("h-(--size-step-12)");
  });

  it("swaps the fallback for the image once it loads (compound API)", () => {
    const onStatus = vi.fn();
    render(
      <Avatar>
        <AvatarImage src="/ada.png" alt="Ada" onLoadingStatusChange={onStatus} />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText("AL")).toBeTruthy();
    expect(screen.queryByRole("img", { name: "Ada" })).toBeNull();
    act(() => images[0]!.onload?.());
    expect(screen.getByRole("img", { name: "Ada" }).getAttribute("src")).toBe("/ada.png");
    expect(screen.queryByText("AL")).toBeNull();
    expect(onStatus).toHaveBeenLastCalledWith("loaded");
  });

  it("keeps the fallback when the image fails", () => {
    render(<Avatar name="Grace Hopper" src="/broken.png" />);
    act(() => images[0]!.onerror?.());
    expect(screen.getByText("GH")).toBeTruthy();
  });

  it("delays the fallback when delayMs is set", () => {
    vi.useFakeTimers();
    render(
      <Avatar>
        <AvatarFallback delayMs={300}>AL</AvatarFallback>
      </Avatar>,
    );
    expect(screen.queryByText("AL")).toBeNull();
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByText("AL")).toBeTruthy();
    vi.useRealTimers();
  });
});

describe("AvatarGroup", () => {
  it("shows max avatars at the group size and a +N chip", () => {
    const { container } = render(
      <AvatarGroup max={2} size="sm">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
        <Avatar name="Linus Torvalds" />
      </AvatarGroup>,
    );
    const avatars = container.querySelectorAll('[data-slot="avatar"]');
    expect(avatars.length).toBe(2);
    expect(avatars[0]!.getAttribute("data-size")).toBe("sm");
    expect(screen.getByText("+2")).toBeTruthy();
    expect(screen.getByText("2 more")).toBeTruthy();
  });

  it("shows one initial per avatar, so the overlap never clips a second letter", () => {
    render(
      <AvatarGroup>
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
      </AvatarGroup>,
    );
    expect(screen.getByText("A")).toBeTruthy();
    expect(screen.getByText("G")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBeTruthy();
  });

  it("uses an opaque fill so overlapping avatars don't show through each other", () => {
    render(
      <AvatarGroup max={2}>
        <Avatar name="Ada Lovelace" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Alan Turing" />
      </AvatarGroup>,
    );
    // background-active is a translucent hover overlay; stacked fallbacks need a solid neutral.
    for (const el of [screen.getByText("A"), screen.getByText("+1").parentElement!]) {
      expect(el.className).toContain("bg-secondary");
      expect(el.className).not.toContain("bg-background-active");
    }
  });
});
