// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { createStyleContext } from "./create-style-context";

afterEach(cleanup);

type ButtonVariants = { size: string; variant: string; tone?: string };

describe("createStyleContext", () => {
  it("merges nested overrides without mutating the parent or leaking to siblings", () => {
    const { StyleProvider, useStyleContext } = createStyleContext<ButtonVariants>("Button");
    const parentValue = { size: "lg", variant: "outline" };
    const observed = new Map<string, Partial<ButtonVariants>>();

    function Probe({ id }: { id: string }) {
      const value = useStyleContext();
      observed.set(id, value);
      return <output data-testid={id} data-size={value.size} data-variant={value.variant} />;
    }

    render(
      <StyleProvider value={parentValue}>
        <Probe id="parent" />
        <StyleProvider value={{ size: "sm" }}>
          <Probe id="nested" />
        </StyleProvider>
        <Probe id="sibling" />
      </StyleProvider>,
    );

    expect(observed.get("nested")).toEqual({ size: "sm", variant: "outline" });
    expect(observed.get("parent")).toEqual({ size: "lg", variant: "outline" });
    expect(observed.get("sibling")).toEqual({ size: "lg", variant: "outline" });
    expect(observed.get("nested")).not.toBe(observed.get("parent"));
    expect(parentValue).toEqual({ size: "lg", variant: "outline" });
    expect(screen.getByTestId("nested")).toHaveAttribute("data-size", "sm");
    expect(screen.getByTestId("nested")).toHaveAttribute("data-variant", "outline");
    expect(screen.getByTestId("sibling")).toHaveAttribute("data-size", "lg");
  });

  it("returns an empty object safely without a provider", () => {
    const { useStyleContext } = createStyleContext<ButtonVariants>("Button");

    function Probe() {
      return <output data-testid="out">{JSON.stringify(useStyleContext())}</output>;
    }

    render(<Probe />);
    expect(screen.getByTestId("out")).toHaveTextContent("{}");
  });

  it("keeps the merged value referentially stable while inputs are unchanged", () => {
    const { StyleProvider, useStyleContext } = createStyleContext<ButtonVariants>("Button");
    const outer = { size: "lg" };
    const inner = { size: "sm" };
    const seen: Array<Partial<ButtonVariants>> = [];

    function Probe() {
      seen.push(useStyleContext());
      return null;
    }

    const tree = (
      <StyleProvider value={outer}>
        <StyleProvider value={inner}>
          <Probe />
        </StyleProvider>
      </StyleProvider>
    );

    const { rerender } = render(tree);
    const first = seen[seen.length - 1];
    rerender(tree);
    expect(seen[seen.length - 1]).toBe(first);
  });
});
