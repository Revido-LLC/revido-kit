// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Checkbox } from "./checkbox/checkbox";
import { fieldStyles } from "./field/field";
import { Radio, RadioGroup } from "./radio-group/radio-group";
import { Select, SelectItem } from "./select/select";
import { Switch } from "./switch/switch";

afterEach(cleanup);

describe("positioned component roots", () => {
  it("positions a labeled Checkbox root", () => {
    const { container } = render(<Checkbox>Label</Checkbox>);
    expect(container.querySelector('[data-slot="checkbox"]')).toHaveClass("relative");
  });

  it("positions an unlabeled Checkbox root", () => {
    const { container } = render(<Checkbox aria-label="x" />);
    expect(container.querySelector('[data-slot="checkbox"]')).toHaveClass("relative");
  });

  it("positions a labeled Switch root", () => {
    const { container } = render(<Switch>Label</Switch>);
    expect(container.querySelector('[data-slot="switch"]')).toHaveClass("relative");
  });

  it("positions an unlabeled Switch root", () => {
    const { container } = render(<Switch aria-label="x" />);
    expect(container.querySelector('[data-slot="switch"]')).toHaveClass("relative");
  });

  it("positions a labeled Radio root", () => {
    const { container } = render(
      <RadioGroup label="R"><Radio value="a">A</Radio></RadioGroup>,
    );
    expect(container.querySelector('[data-slot="radio"]')).toHaveClass("relative");
  });

  it("positions an unlabeled Radio root", () => {
    const { container } = render(
      <RadioGroup label="R"><Radio value="a" aria-label="A" /></RadioGroup>,
    );
    expect(container.querySelector('[data-slot="radio"]')).toHaveClass("relative");
  });

  it("positions a Select root", () => {
    const { container } = render(
      <Select label="S"><SelectItem id="a">A</SelectItem></Select>,
    );
    expect(container.querySelector('[data-slot="select"]')).toHaveClass("relative");
  });

  it("positions field roots", () => {
    expect(fieldStyles.root.split(" ")).toContain("relative");
  });
});
