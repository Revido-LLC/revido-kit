// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { contrastRatio, resolver } from "../../tokens/contrast";
import { revidoTheme } from "../../tokens/theme";
import { Icon } from "./icon";
import { IconTile } from "./icon-tile";
import { examples, meta } from "./icon.examples";

afterEach(cleanup);

describe("Icon examples", () => {
  it("registers the adopted data-display primitives and renders their usage examples", () => {
    expect(meta.component).toBe("Icon");
    expect(meta.subcomponents).toContain("IconTile");
    expect(meta.category).toBe("data-display");
    expect(meta.status).toBe("stable");
    for (const example of examples) {
      const view = render(example.render());
      expect(view.container.querySelector('[data-slot="icon"]')).not.toBeNull();
      view.unmount();
    }
    expect(examples.map((example) => example.name)).toContain("In context");
  });
});

const tones = [
  ["default", "foreground", "background-sunken", "foreground", "background"],
  ["secondary", "foreground-secondary", "background-sunken", "foreground-secondary", "background"],
  ["tertiary", "foreground-tertiary", "background-sunken", "foreground-tertiary", "background"],
  ["primary", "primary-text", "primary-subtle", "primary", "primary-foreground"],
  ["success", "success", "success-subtle", "success", "success-foreground"],
  ["warning", "warning", "warning-subtle", "warning", "warning-foreground"],
  ["danger", "destructive", "destructive-subtle", "destructive", "destructive-foreground"],
  ["info", "info", "info-subtle", "info", "info-foreground"],
] as const;

describe("Icon", () => {
  it("renders a registered kebab name with the same optical and accessible contract", () => {
    render(<Icon name="folder-open" label="Projects" tone="primary" />);
    const icon = screen.getByRole("img", { name: "Projects" });
    expect(icon).toHaveClass("lucide-folder-open", "size-(--size-step-4)", "text-primary-text");
    expect(icon).toHaveAttribute("stroke-width", "1.5");
  });

  it("fails closed for an unknown runtime icon name", () => {
    const { container } = render(<Icon name={"__proto__" as import("./icon-registry").IconName} />);
    expect(container.querySelector("svg")).toBeNull();
  });
  it("defaults to a decorative 16px icon with a 1.5px stroke", () => {
    const { container } = render(<Icon as={Inbox} />);
    const icon = container.querySelector("svg")!;
    expect(icon).toHaveAttribute("data-slot", "icon");
    expect(icon).toHaveAttribute("width", "16");
    expect(icon).toHaveAttribute("stroke-width", "1.5");
    expect(icon).toHaveClass("size-(--size-step-4)", "text-foreground");
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it.each([
    ["xs", 12, 1.25, "size-(--size-step-3)"],
    ["sm", 14, 1.25, "size-(--size-step-3-5)"],
    ["md", 16, 1.5, "size-(--size-step-4)"],
    ["lg", 20, 1.5, "size-(--size-step-5)"],
    ["xl", 24, 1.75, "size-(--size-step-6)"],
  ] as const)("uses optical sizing for %s", (size, pixels, stroke, sizeClass) => {
    render(<Icon as={Inbox} size={size} label="Inbox" />);
    const icon = screen.getByRole("img", { name: "Inbox" });
    expect(icon).toHaveAttribute("width", String(pixels));
    expect(icon).toHaveAttribute("height", String(pixels));
    expect(icon).toHaveAttribute("stroke-width", String(stroke));
    expect(icon).toHaveClass(sizeClass);
    expect(icon.querySelector("[vector-effect='non-scaling-stroke']")).not.toBeNull();
    expect(icon).not.toHaveAttribute("aria-hidden");
  });

  it.each(tones)("uses the %s text token", (tone, text) => {
    render(<Icon as={Inbox} tone={tone} label="Inbox" />);
    expect(screen.getByRole("img")).toHaveClass(`text-${text}`);
  });

  it("forwards its SVG ref and lets className override defaults", () => {
    const ref = createRef<SVGSVGElement>();
    render(<Icon as={Inbox} ref={ref} label="Inbox" className="text-info size-(--size-step-5)" data-testid="inbox" />);
    expect(ref.current).toBe(screen.getByTestId("inbox"));
    expect(ref.current).toHaveClass("text-info", "size-(--size-step-5)");
    expect(ref.current).not.toHaveClass("text-foreground", "size-(--size-step-4)");
  });
});

describe("IconTile", () => {
  it("preserves stored entity colors through scoped variables without changing semantic defaults", () => {
    const { rerender } = render(<IconTile as={Inbox} label="Module" colors={{ background: "#4460e620", foreground: "#4460e6" }} />);
    const tile = screen.getByRole("img", { name: "Module" });
    expect((tile as HTMLElement).style.getPropertyValue("--icon-tile-background")).toBe("#4460e620");
    expect((tile as HTMLElement).style.getPropertyValue("--icon-tile-foreground")).toBe("#4460e6");
    expect(tile).toHaveClass("bg-(--icon-tile-background)");
    expect(tile.querySelector("svg")).toHaveClass("text-(--icon-tile-foreground)");
    rerender(<IconTile as={Inbox} label="Module" tone="primary" />);
    expect(tile).toHaveClass("bg-primary-subtle");
    expect((tile as HTMLElement).style.getPropertyValue("--icon-tile-background")).toBe("");
  });

  it("renders an 8px stored-color dot without a glyph and labels it once", () => {
    render(<IconTile label="Client portal module" variant="dot" colors={{ background: "#4460e6" }} />);
    const dot = screen.getByRole("img", { name: "Client portal module" });
    expect(dot).toHaveClass("size-(--size-step-2)", "rounded-pill", "bg-(--icon-tile-background)");
    expect(dot.querySelector("svg")).toBeNull();
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });
  it("resolves registered names while labeling the tile only once", () => {
    render(<IconTile name="inbox" label="Inbox" tone="info" />);
    const tile = screen.getByRole("img", { name: "Inbox" });
    expect(tile).toHaveClass("bg-info-subtle");
    expect(tile.querySelector("svg")).toHaveClass("lucide-inbox", "text-info");
    expect(tile.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
  it("defaults to a decorative neutral soft square", () => {
    const { container } = render(<IconTile as={Inbox} />);
    const tile = container.querySelector('[data-slot="icon-tile"]')!;
    expect(tile).toHaveClass("size-(--size-step-8)", "rounded-control", "bg-background-sunken");
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile.querySelector("svg")).toHaveClass("size-(--size-step-4)", "text-foreground");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it.each([
    ["sm", "size-(--size-step-6)", "rounded-sm", "12"],
    ["md", "size-(--size-step-8)", "rounded-control", "16"],
    ["lg", "size-(--size-step-10)", "rounded-control", "20"],
  ] as const)("maps %s container and icon sizes", (size, sizeClass, radius, iconPixels) => {
    render(<IconTile as={Inbox} size={size} label="Inbox" />);
    const tile = screen.getByRole("img", { name: "Inbox" });
    expect(tile).toHaveClass(sizeClass, radius);
    expect(tile.querySelector("svg")).toHaveAttribute("width", iconPixels);
  });

  it("labels the tile once and keeps the child SVG decorative", () => {
    render(<IconTile as={Inbox} label="Inbox" shape="circle" iconSize="xl" size="lg" />);
    const tile = screen.getByRole("img", { name: "Inbox" });
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(tile).toHaveClass("rounded-pill");
    expect(tile).not.toHaveAttribute("aria-hidden");
    expect(tile.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(tile.querySelector("svg")).toHaveAttribute("width", "24");
  });

  it.each(tones)("uses tinted and on-colour tokens for %s", (tone, text, soft, solid, onColor) => {
    const { rerender } = render(<IconTile as={Inbox} tone={tone} label="Inbox" />);
    let tile = screen.getByRole("img");
    expect(tile).toHaveClass(`bg-${soft}`);
    expect(tile.querySelector("svg")).toHaveClass(`text-${text}`);
    rerender(<IconTile as={Inbox} tone={tone} variant="outline" label="Inbox" />);
    tile = screen.getByRole("img");
    // A raised tile, the same in every tone: only the glyph carries the tone.
    expect(tile).toHaveClass("bg-background-control", "border", "border-border", "shadow-control");
    expect(tile).not.toHaveClass(`bg-${soft}`);
    expect(tile.querySelector("svg")).toHaveClass(`text-${text}`);
    rerender(<IconTile as={Inbox} tone={tone} variant="solid" label="Inbox" />);
    tile = screen.getByRole("img");
    expect(tile).toHaveClass(`bg-${solid}`);
    expect(tile.querySelector("svg")).toHaveClass(`text-${onColor}`);
  });

  it.each(["light", "dark"] as const)("keeps every tone and variant at AA contrast in %s", (mode) => {
    const { solid } = resolver(revidoTheme, mode);
    for (const [tone, text, soft, fill, onColor] of tones) {
      for (const [foreground, background] of [[text, soft], [text, "background"], [onColor, fill]]) {
        expect(contrastRatio(solid(foreground!, background), solid(background!)), `${tone}: ${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("renders the layered ring variant with soft fill, a halo inside its own size, and JSON icon name", () => {
    render(<IconTile name="sparkles" variant="ring" tone="primary" size="lg" label="AI ready" />);
    const tile = screen.getByRole("img", { name: "AI ready" });
    expect(tile).toHaveAttribute("data-slot", "icon-tile");
    expect(tile).toHaveAttribute("data-variant", "ring");
    expect(tile).toHaveAttribute("data-tone", "primary");
    expect(tile.className).toContain("bg-primary-subtle");
    expect(tile).toHaveClass("size-(--size-step-10)", "border-4", "border-primary/8", "bg-clip-padding", "inset-ring-1", "inset-ring-primary/25");
    // An outer ring would reach past the tile and touch the marker beside it.
    expect(tile.className).not.toMatch(/(^|\s)ring-/);
  });

  it("forwards the container ref and DOM props", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<IconTile as={Inbox} ref={ref} data-testid="tile" className="rounded-pill" />);
    expect(ref.current).toBe(screen.getByTestId("tile"));
    expect(ref.current).toHaveClass("rounded-pill");
    expect(ref.current).not.toHaveClass("rounded-card");
  });
});
