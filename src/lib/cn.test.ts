// @vitest-environment jsdom
import type { VariantProps } from "class-variance-authority";
import { describe, expect, it } from "vitest";
import { buttonVariants } from "../components/button/button";
import { cn, cvaMerged } from "./cn";
import { touchTarget, touchTargetBlock, touchTargetCell } from "./control-styles";

describe("cn", () => {
  it.each([
    ["text-sm", "text-2xs", "text-2xs"],
    ["rounded-md", "rounded-pill", "rounded-pill"],
    ["shadow-sm", "shadow-popover", "shadow-popover"],
    ["h-8", "h-control-compact", "h-control-compact"],
    ["z-overlay", "z-modal", "z-modal"],
    ["z-raised", "z-popover", "z-popover"],
  ])("lets the later Kit token win: %s + %s", (a, b, expected) => {
    expect(cn(a, b)).toBe(expected);
  });

  it("keeps text size and text colour apart", () => {
    expect(cn("text-body", "text-foreground")).toBe("text-body text-foreground");
  });

  // Both stay: the stylesheet has label-case before these, so the caller's class wins (e2e/theme-look.spec.ts).
  it.each(["normal-case", "tracking-normal", "text-xs"])("keeps %s beside label-case", (className) => {
    expect(cn("label-case", className)).toBe(`label-case ${className}`);
  });
  it("replaces the bubble corner with the caller's", () => {
    expect(cn("rounded-bubble", "rounded-card")).toBe("rounded-card");
  });
});

describe("cvaMerged", () => {
  const chip = cvaMerged("inline-flex items-center rounded-pill px-3 text-xs", {
    variants: {
      tone: { quiet: "bg-transparent px-1 text-foreground-tertiary", loud: "bg-primary text-primary-foreground" },
      size: { md: "h-control-height-md", lg: "h-control-height-lg" },
    },
    compoundVariants: [{ tone: "loud", size: "lg", className: "px-4" }],
    defaultVariants: { tone: "loud", size: "md" },
  });

  it("returns the merged class string of the cva recipe", () => {
    expect(chip({ tone: "quiet" })).not.toContain("bg-primary");
    expect(chip({ tone: "quiet" })).toContain("bg-transparent");
    expect(chip()).toContain("bg-primary");
    expect(chip({ size: "lg" })).toContain("h-control-height-lg");
    expect(chip({ tone: "loud", size: "lg" })).toContain("px-4");
  });

  it("lets a caller className win over every variant and compound class", () => {
    const merged = chip({ tone: "quiet", size: "md", className: "px-6 h-12" });
    expect(merged).toContain("px-6");
    expect(merged).toContain("h-12");
    expect(merged).not.toContain("px-1");
    expect(merged).not.toContain("h-control-height-md");
  });

  it("keeps VariantProps typing", () => {
    const props: VariantProps<typeof chip> = { tone: "quiet", size: "lg" };
    expect(typeof chip(props)).toBe("string");
  });
});

describe("buttonVariants merging", () => {
  it("keeps the link variant's auto height and lets className replace its padding", () => {
    const classes = buttonVariants({ variant: "link", className: "px-2" });
    expect(classes).toContain("px-2");
    expect(classes).not.toContain("px-0");
    expect(classes).toContain("h-auto");
    expect(classes).not.toContain("h-control-height-md");
  });

  it("lets a size className replace the size's control height", () => {
    const classes = buttonVariants({ size: "lg", className: "h-12" });
    expect(classes).toContain("h-12");
    expect(classes).not.toContain("h-control-height-lg");
  });

  it("still applies the untouched defaults", () => {
    expect(buttonVariants({})).toContain("h-control-height-md");
    expect(buttonVariants({ variant: "danger" })).toContain("bg-destructive-subtle");
    expect(buttonVariants({ shape: "control" })).toContain("rounded-control");
    expect(buttonVariants({ shape: "control" })).not.toContain("rounded-button");
  });
});

describe("press areas", () => {
  it("lets a caller replace how far a press area reaches", () => {
    expect(cn(touchTarget, touchTargetCell)).not.toContain("touch-area");
    expect(cn(touchTarget, "pointer-coarse:after:inset-0")).toBe("pointer-coarse:after:absolute pointer-coarse:after:inset-0");
    expect(cn(touchTargetBlock, "pointer-coarse:before:h-2")).not.toContain("pointer-coarse:before:touch-strip");
    expect(cn(touchTargetBlock)).toBe(touchTargetBlock);
  });
});
