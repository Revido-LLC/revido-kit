// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../button/button";
import { ButtonGroup, ButtonGroupStyleContext, useButtonGroupStyle } from "./button-group";

afterEach(cleanup);

/** Reports the style context it sees as data attributes, so tests can read the merged value. */
function StyleProbe({ id = "probe" }: { id?: string }) {
  const style = useButtonGroupStyle();
  return <output data-testid={id} data-size={style.size} data-variant={style.variant} data-shape={style.shape} />;
}

describe("ButtonGroup", () => {
  it("renders a horizontal group by default with the small gap", () => {
    render(
      <ButtonGroup aria-label="Actions">
        <Button>Save</Button>
        <Button variant="secondary">Cancel</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group.getAttribute("data-slot")).toBe("button-group");
    expect(group.getAttribute("data-orientation")).toBe("horizontal");
    expect(group.hasAttribute("data-attached")).toBe(false);
    expect(group).toHaveClass("inline-flex", "flex-row", "gap-1");
    expect(group).not.toHaveClass("flex-col");
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it.each(["horizontal", "vertical"] as const)("lays out %s orientation", (orientation) => {
    render(
      <ButtonGroup aria-label="Actions" orientation={orientation}>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group.getAttribute("data-orientation")).toBe(orientation);
    expect(group).toHaveClass(orientation === "horizontal" ? "flex-row" : "flex-col");
    expect(group).not.toHaveClass(orientation === "horizontal" ? "flex-col" : "flex-row");
    if (orientation === "vertical") expect(group).toHaveClass("[&>*]:w-full");
    else expect(group).not.toHaveClass("[&>*]:w-full");
  });

  it("uses the medium gap on request", () => {
    render(
      <ButtonGroup aria-label="Actions" gap="md">
        <Button>One</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass("gap-2");
    expect(group).not.toHaveClass("gap-1");
  });

  it("attaches horizontal buttons: squares interior corners and shares one border seam", () => {
    render(
      <ButtonGroup aria-label="Actions" isAttached>
        <Button variant="outline">First</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Last</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group.getAttribute("data-attached")).toBe("");
    expect(group).toHaveClass(
      "[&>*:first-child]:rounded-s-button",
      "[&>*:last-child]:rounded-e-button",
      "[&>*:not(:last-child)]:rounded-e-none",
      "[&>*:not(:first-child)]:rounded-s-none",
      "[&>*:not(:first-child)]:border-s-0",
    );
    expect(group.className).not.toContain("gap-1");
    expect(group.className).not.toContain("gap-2");
    // Attaching adjusts children through selectors; the group itself never
    // pulls them together with negative margins.
    expect(group.className).not.toMatch(/(?:^|\s)-m[sxey]?-/);
  });

  it("attaches vertical buttons with control corners, full width and one shared seam", () => {
    render(
      <ButtonGroup aria-label="Actions" orientation="vertical" isAttached>
        <Button variant="outline">First</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Last</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass(
      "[&>*]:w-full",
      "[&>*:first-child]:rounded-t-control",
      "[&>*:not(:last-child)]:rounded-b-none",
      "[&>*:not(:first-child)]:rounded-t-none",
      "[&>*:last-child]:rounded-b-control",
      "[&>*:not(:first-child)]:border-t-0",
      "[&>*:focus-visible]:z-raised",
    );
    // A pill column reads as an egg; the stack is a rounded rectangle instead.
    expect(group.className).not.toContain("rounded-ss-pill");
    expect(group.className).not.toContain("rounded-es-pill");
    expect(group.className).not.toContain("border-s-0");
  });

  it("rounds a single attached vertical button as one control", () => {
    render(
      <ButtonGroup aria-label="Actions" orientation="vertical" isAttached>
        <Button variant="outline">Only</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass("[&>*:first-child]:rounded-t-control", "[&>*:last-child]:rounded-b-control");
  });

  it("ignores gap when attached", () => {
    render(
      <ButtonGroup aria-label="Actions" isAttached gap="md">
        <Button>One</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group.className).not.toContain("gap-2");
    expect(group.className).not.toContain("gap-1");
  });

  it("uses the control corner radius when attached with shape=control", () => {
    render(
      <ButtonGroup aria-label="Actions" isAttached shape="control">
        <Button>One</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass("[&>*:first-child]:rounded-s-control", "[&>*:last-child]:rounded-e-control");
    expect(group.className).not.toContain("rounded-s-button");
  });

  it("stays round in every theme when attached with shape=pill", () => {
    render(<ButtonGroup aria-label="Actions" isAttached shape="pill"><Button>One</Button></ButtonGroup>);
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass("[&>*:first-child]:rounded-s-pill", "[&>*:last-child]:rounded-e-pill");
    expect(group.className).not.toContain("rounded-s-button");
  });

  it("forwards aria-label and aria-labelledby to the group", () => {
    render(
      <>
        <h2 id="formatting">Formatting</h2>
        <ButtonGroup aria-label="Inline actions">
          <Button>Bold</Button>
        </ButtonGroup>
        <ButtonGroup aria-labelledby="formatting">
          <Button>Italic</Button>
        </ButtonGroup>
      </>,
    );
    expect(screen.getByRole("group", { name: "Inline actions" })).toBeDefined();
    expect(screen.getByRole("group", { name: "Formatting" })).toBeDefined();
  });

  it("merges a caller className after its own classes", () => {
    render(
      <ButtonGroup aria-label="Actions" className="w-full">
        <Button>One</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group).toHaveClass("inline-flex", "w-full");
  });

  it("forwards the ref to the group element", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ButtonGroup ref={ref} aria-label="Actions">
        <Button>One</Button>
      </ButtonGroup>,
    );
    expect(ref.current).toBe(screen.getByRole("group", { name: "Actions" }));
  });

  it("exposes size, variant and shape through the style context", () => {
    render(
      <ButtonGroup aria-label="Actions" size="lg" variant="outline" shape="control">
        <StyleProbe />
      </ButtonGroup>,
    );
    const probe = screen.getByTestId("probe");
    expect(probe.getAttribute("data-size")).toBe("lg");
    expect(probe.getAttribute("data-variant")).toBe("outline");
    expect(probe.getAttribute("data-shape")).toBe("control");
    const group = screen.getByRole("group", { name: "Actions" });
    expect(group.getAttribute("data-size")).toBe("lg");
    expect(group.getAttribute("data-variant")).toBe("outline");
    expect(group.getAttribute("data-shape")).toBe("control");
  });

  it("merges nested groups without mutating or leaking the parent value", () => {
    render(
      <ButtonGroup aria-label="Outer" size="lg" variant="outline" shape="control">
        <StyleProbe id="outer" />
        <ButtonGroup aria-label="Inner" size="sm">
          <StyleProbe id="inner" />
        </ButtonGroup>
        <StyleProbe id="sibling" />
      </ButtonGroup>,
    );
    const read = (id: string) => {
      const el = screen.getByTestId(id);
      return { size: el.getAttribute("data-size"), variant: el.getAttribute("data-variant"), shape: el.getAttribute("data-shape") };
    };
    expect(read("outer")).toEqual({ size: "lg", variant: "outline", shape: "control" });
    expect(read("inner")).toEqual({ size: "sm", variant: "outline", shape: "control" });
    expect(read("sibling")).toEqual({ size: "lg", variant: "outline", shape: "control" });
  });

  it("inherits a parent group's styles when a nested group sets nothing", () => {
    render(
      <ButtonGroup aria-label="Outer" size="md" variant="danger">
        <ButtonGroup aria-label="Inner">
          <StyleProbe />
        </ButtonGroup>
      </ButtonGroup>,
    );
    const probe = screen.getByTestId("probe");
    expect(probe.getAttribute("data-size")).toBe("md");
    expect(probe.getAttribute("data-variant")).toBe("danger");
  });

  it("returns an empty style context outside a group", () => {
    render(<StyleProbe />);
    const probe = screen.getByTestId("probe");
    expect(probe.hasAttribute("data-size")).toBe(false);
    expect(probe.hasAttribute("data-variant")).toBe(false);
    expect(probe.hasAttribute("data-shape")).toBe(false);
  });

  it("exports the provider so a subtree can be scoped without a group element", () => {
    render(
      <ButtonGroupStyleContext value={{ variant: "quiet", shape: "pill" }}>
        <StyleProbe />
      </ButtonGroupStyleContext>,
    );
    const probe = screen.getByTestId("probe");
    expect(probe.getAttribute("data-variant")).toBe("quiet");
    expect(probe.getAttribute("data-shape")).toBe("pill");
    expect(probe.hasAttribute("data-size")).toBe(false);
  });
});
