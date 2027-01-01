// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AVATAR_COLORS, avatarColorFor } from "../../tokens/avatar-colors";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, getInitials } from "./avatar";

/** jsdom never loads images, so a test decides when one loads or fails. */
const picture = () => document.querySelector("[data-slot=avatar-image]")!;

afterEach(cleanup);

it("shows an icon for a name without letters, and for no name", () => {
  const { container, rerender } = render(<Avatar name={null} />);
  expect(container.querySelector("[data-slot=avatar-fallback] .lucide-user-round")).not.toBeNull();
  expect(container.querySelector("[role=img]")).toBeNull();
  rerender(<Avatar name="+31 20 555 0142" />);
  expect(container.querySelector(".lucide-user-round")).not.toBeNull();
  expect(container).toHaveTextContent(/^$/);
  expect(screen.getByRole("img", { name: "+31 20 555 0142" })).toBeTruthy();
  rerender(<Avatar name="112" shape="company" />);
  expect(container.querySelector(".lucide-building-2, .lucide-building2")).not.toBeNull();
  for (const [name, initials] of [["3M", "3M"], ["🚲", "🚲"], ["李雷", "李雷"]] as const) {
    rerender(<Avatar name={name} />);
    expect(container.querySelector("svg"), name).toBeNull();
    expect(container).toHaveTextContent(initials);
  }
});

it("is silent beside a visible name, but still says its badge", () => {
  render(<Avatar name="Ada Lovelace" isDecorative badge={<i />} badgeLabel="WhatsApp" />);
  expect(screen.queryByRole("img", { name: "Ada Lovelace" })).toBeNull();
  expect(screen.getByRole("img", { name: "WhatsApp" })).toBeTruthy();
  cleanup();
  render(<Avatar name="Ada Lovelace" isDecorative />);
  expect(document.querySelector("[data-slot=avatar]")).toHaveAttribute("aria-hidden", "true");
});

describe("getInitials", () => {
  it("takes first and last initials, or the email's local part", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("Ada King Lovelace")).toBe("AL");
    expect(getInitials("Grace")).toBe("GR");
    expect(getInitials("ada.lovelace@revido.co")).toBe("AL");
    expect(getInitials("Ada Lovelace", 1)).toBe("A");
    expect(getInitials("")).toBe("?");
    // Whole characters: half an emoji shows as a broken glyph.
    expect(getInitials("👩‍👩‍👧‍👦 🇳🇱")).toBe("👩‍👩‍👧‍👦");
    expect(getInitials("👍🏽", 1)).toBe("👍🏽");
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
    fireEvent.load(picture());
    expect(screen.getByRole("img", { name: "Ada" }).getAttribute("src")).toBe("/ada.png");
    expect(screen.queryByText("AL")).toBeNull();
    expect(onStatus).toHaveBeenLastCalledWith("loaded");
  });

  it("keeps the fallback when the image fails", () => {
    render(<Avatar name="Grace Hopper" src="/broken.png" />);
    fireEvent.error(picture());
    expect(screen.getByText("GH")).toBeTruthy();
    expect(picture()).toBeNull();
  });

  it("loads a picture when it comes near the screen, unless told otherwise", () => {
    const { container } = render(<><Avatar name="Ada" src="/ada.png" /><Avatar><AvatarImage src="/grace.png" loading="eager" /></Avatar></>);
    expect([...container.querySelectorAll("img")].map((image) => image.getAttribute("loading"))).toEqual(["lazy", "eager"]);
    // The attribute only works when it is there before the address.
    expect(renderToString(<Avatar name="Ada" src="/ada.png" />)).toMatch(/<img[^>]*loading="lazy"[^>]*src="/);
  });

  it("starts again for another picture", () => {
    const { rerender } = render(<Avatar name="Ada" src="/a.png" />);
    fireEvent.error(picture());
    rerender(<Avatar name="Ada" src="/b.png" />);
    expect(picture()).toHaveAttribute("src", "/b.png");
    fireEvent.load(picture());
    expect(screen.queryByText("AD")).toBeNull();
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

describe("covered avatars in a group", () => {
  it("moves the initial of a covered avatar into the part that shows, and not of the last one", () => {
    const { container } = render(<AvatarGroup size="xs"><Avatar name="Ada" /><Avatar name="Ben" /></AvatarGroup>);
    const [covered, last] = container.querySelectorAll('[data-slot="avatar-group"] > span');
    expect(covered).toHaveClass("w-(--size-step-3-5)", "[&_[data-slot=avatar-fallback]]:pe-(--size-step-0-5)");
    expect(last!.className).not.toContain("avatar-fallback");
  });
});

describe("Avatar badge", () => {
  const badge = <svg data-testid="mark" />;

  it("adds a named mark beside the picture, so both are announced", () => {
    render(<Avatar name="Ada Lovelace" badge={badge} badgeLabel="Email" />);
    const picture = screen.getByRole("img", { name: "Ada Lovelace" });
    const mark = screen.getByRole("img", { name: "Email" });
    // An img hides what is inside it from a screen reader, so the badge may not be a descendant of the picture.
    expect(picture).not.toContainElement(mark);
    expect(mark).toContainElement(screen.getByTestId("mark"));
    expect(picture.closest('[data-slot="avatar"]')).toContainElement(mark);
  });

  it("is decorative without a label", () => {
    const { container } = render(<Avatar name="Ada Lovelace" badge={badge} />);
    expect(container.querySelector('[data-slot="avatar-badge"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("clips the picture but not the badge, and cuts the gap out of the picture", () => {
    const { container } = render(<Avatar name="Ada Lovelace" size="xl" badge={badge} className="ring-2" />);
    const root = container.querySelector<HTMLElement>('[data-slot="avatar"]')!;
    const picture = container.querySelector<HTMLElement>('[data-slot="avatar-picture"]')!;
    const mark = container.querySelector<HTMLElement>('[data-slot="avatar-badge"]')!;
    expect(root).toHaveClass("size-(--size-step-10)", "rounded-pill", "ring-2");
    expect(root).not.toHaveClass("overflow-hidden");
    expect(picture).toHaveClass("overflow-hidden", "rounded-[inherit]", "avatar-cutout");
    // 18px on a 40px avatar, 4px past the corner, in a gap of 2px: the same centre for the hole and the badge.
    expect(mark.style.getPropertyValue("--avatar-badge-size")).toBe("1.125rem");
    expect([mark.style.bottom, mark.style.insetInlineEnd]).toEqual(["-0.25rem", "-0.25rem"]);
    expect(picture.style.getPropertyValue("--avatar-badge-at")).toBe("0.3125rem");
    expect(picture.style.getPropertyValue("--avatar-badge-cut")).toBe("0.6875rem");
  });

  it("shows one initial beside a badge on a small avatar, where the gap would cut a second one", () => {
    render(<><Avatar name="Ada Lovelace" size="md" badge={badge} /><Avatar name="Grace Hopper" size="lg" badge={badge} /></>);
    expect(screen.getByText("A")).toBeInTheDocument();
    expect(screen.getByText("GH")).toBeInTheDocument();
  });

  it("works with the compound form and a loaded photo", () => {
    render(<Avatar badge={badge} badgeLabel="Online"><AvatarImage src="/ada.png" alt="Ada" /><AvatarFallback>AL</AvatarFallback></Avatar>);
    fireEvent.load(picture());
    expect(screen.getByRole("img", { name: "Ada" }).closest('[data-slot="avatar-picture"]')).not.toBeNull();
    expect(screen.getByRole("img", { name: "Online" })).toBeInTheDocument();
  });

  it("stays hidden as a whole beside a visible name", () => {
    const { container } = render(<Avatar name="Ada Lovelace" badge={badge} badgeLabel="Email" aria-hidden />);
    expect(container.querySelector('[data-slot="avatar"]')).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("keeps an avatar without a badge as it was, one element with the picture in it", () => {
    const { container } = render(<Avatar name="Ada Lovelace" badge={false} />);
    const root = container.querySelector('[data-slot="avatar"]')!;
    expect(root).toHaveClass("overflow-hidden");
    expect(root).toHaveAttribute("role", "img");
    expect(root.firstElementChild).toHaveAttribute("data-slot", "avatar-fallback");
  });

  it("leaves the badge out of a group, where the next avatar would cover it", () => {
    const { container } = render(<AvatarGroup><Avatar name="Ada Lovelace" badge={badge} badgeLabel="Email" /><Avatar name="Grace Hopper" /></AvatarGroup>);
    expect(container.querySelector('[data-slot="avatar-badge"]')).toBeNull();
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toHaveClass("overflow-hidden");
  });
});

describe("Avatar color", () => {
  const initials = (text: string) => screen.getByText(text);

  it("leaves the choice to the theme, and paints a photo-free avatar the neutral fill unless the theme says otherwise", () => {
    render(<Avatar name="Ada Lovelace" />);
    expect(initials("AL")).toHaveClass("bg-secondary", "avatar-tint");
    expect(initials("AL").style.getPropertyValue("--avatar-share")).toBe("var(--avatar-tint)");
  });

  it("paints the color it is given, a color from the name, or none", () => {
    render(<><Avatar name="Ada Lovelace" color="green" /><Avatar name="Grace Hopper" color="auto" /><Avatar name="Alan Turing" color="neutral" /></>);
    expect(initials("AL").style.getPropertyValue("--avatar-start")).toBe("var(--avatar-green)");
    expect(initials("AL").style.getPropertyValue("--avatar-share")).toBe("100%");
    expect(initials("GH").style.getPropertyValue("--avatar-start")).toBe(`var(--avatar-${avatarColorFor("Grace Hopper")})`);
    expect(initials("AT")).toHaveClass("bg-secondary", "text-foreground-secondary");
    expect(initials("AT")).not.toHaveClass("avatar-tint");
  });

  it("colors the fallback of the compound form, and lets that fallback's own fill win", () => {
    render(<>
      <Avatar color="blue"><AvatarFallback>AL</AvatarFallback></Avatar>
      <Avatar color="blue"><AvatarFallback className="bg-primary text-primary-foreground">GH</AvatarFallback></Avatar>
      <Avatar><AvatarFallback>AT</AvatarFallback></Avatar>
    </>);
    expect(initials("AL")).toHaveClass("avatar-tint");
    expect(initials("GH")).toHaveClass("bg-primary");
    expect(initials("GH")).not.toHaveClass("avatar-tint");
    expect(initials("AT")).not.toHaveClass("avatar-tint");
  });

  it("picks the same color for a name every time, whatever its case and spacing, and spreads names over the palette", () => {
    expect(avatarColorFor("Ada Lovelace")).toBe(avatarColorFor("  ada  LOVELACE "));
    // Written down, so a change of the function that would recolor everyone does not pass unseen.
    expect(["Ada Lovelace", "Grace Hopper", "Alan Turing", "Łukasz Żak", "山田太郎"].map(avatarColorFor)).toEqual(["lime", "cyan", "red", "blue", "blue"]);
    const first = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gus", "Hana", "Ivo", "Jun"];
    const last = ["Costa", "Meyer", "Okafor", "Silva", "Tan", "Weber", "Young", "Zhou"];
    const counts = new Map<string, number>();
    for (const a of first) for (const b of last) counts.set(avatarColorFor(`${a} ${b}`), (counts.get(avatarColorFor(`${a} ${b}`)) ?? 0) + 1);
    expect(counts.size).toBe(AVATAR_COLORS.length);
    // 80 names over 8 colors: none may take more than twice its share.
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(20);
  });

  it("renders the same on the server and in the browser", () => {
    const avatar = <Avatar name="Ada Lovelace" color="auto" badge={<svg />} badgeLabel="Online" />;
    const { container } = render(avatar);
    const server = document.createElement("div");
    server.innerHTML = renderToString(avatar);
    expect(server.innerHTML.replace(/;"/g, '"').replace(/([:;]) /g, "$1")).toBe(container.innerHTML.replace(/;"/g, '"').replace(/([:;]) /g, "$1"));
  });
});
