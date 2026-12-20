// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { splitTags, TagField, type TagFieldProps } from "./tag-field";

afterEach(cleanup);

function Harness(props: Partial<TagFieldProps> & { initial?: string[]; onValue?: (value: string[]) => void }) {
  const { initial = [], onValue, ...rest } = props;
  const [value, setValue] = useState(initial);
  return (
    <TagField
      label="Keywords"
      value={value}
      onChange={(next) => {
        setValue(next);
        onValue?.(next);
      }}
      {...rest}
    />
  );
}

const input = () => screen.getByRole("textbox", { name: "Keywords" });
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });
const press = (name: string) => fireEvent.keyDown(input(), { key: name });
const tags = () => [...document.querySelectorAll('[data-slot="tag-field-tag"]')].map((node) => node.textContent);

describe("TagField", () => {
  it("splits on commas and new lines", () => {
    expect(splitTags(" a, b\nc ,, \n")).toEqual(["a", "b", "c"]);
  });

  it("turns Enter, comma and Tab into tags", () => {
    render(<Harness />);
    type("flowers");
    press("Enter");
    type("tulips");
    press(",");
    type("roses");
    press("Tab");
    expect(tags()).toEqual(["flowers", "tulips", "roses"]);
    expect(input()).toHaveValue("");
  });

  it("splits pasted text on commas and new lines", () => {
    render(<Harness />);
    fireEvent.paste(input(), { clipboardData: { getData: () => "a, b\nc" } });
    expect(tags()).toEqual(["a", "b", "c"]);
  });

  it("ignores duplicates regardless of case and trims", () => {
    render(<Harness initial={["Roses"]} />);
    type("  roses  ");
    press("Enter");
    expect(tags()).toEqual(["Roses"]);
  });

  it("removes the last tag on Backspace in an empty input and any tag by its button", () => {
    const onValue = vi.fn();
    render(<Harness initial={["a", "b", "c"]} onValue={onValue} />);
    press("Backspace");
    expect(onValue).toHaveBeenLastCalledWith(["a", "b"]);
    const remove = screen.getByRole("button", { name: "Remove a" });
    expect(remove).toHaveClass("size-(--size-step-4)", "text-current", "hover:bg-background-hover", "active:bg-background-active", "[&_svg]:size-(--size-step-3)", "duration-(--duration-fast)", "ease-standard", "motion-reduce:transition-none");
    fireEvent.click(remove);
    expect(onValue).toHaveBeenLastCalledWith(["b"]);
  });

  it("does not remove a tag on Backspace while the input has text", () => {
    const onValue = vi.fn();
    render(<Harness initial={["a"]} onValue={onValue} />);
    type("x");
    press("Backspace");
    expect(onValue).not.toHaveBeenCalled();
  });

  it("respects maxTags", () => {
    render(<Harness maxTags={2} />);
    fireEvent.paste(input(), { clipboardData: { getData: () => "a,b,c" } });
    expect(tags()).toEqual(["a", "b"]);
  });

  it("refuses a tag the validator rejects and says why under the field", () => {
    render(<Harness validate={(tag) => (tag.length > 5 ? "Keep a keyword under 6 characters." : null)} />);
    type("flowers");
    press("Enter");
    expect(tags()).toEqual([]);
    expect(screen.getByRole("alert")).toHaveTextContent("Keep a keyword under 6 characters.");
    expect(input()).toHaveAttribute("aria-invalid", "true");
    type("rose");
    press("Enter");
    expect(tags()).toEqual(["rose"]);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the description, and the form error instead of it", () => {
    const { rerender } = render(<TagField label="Keywords" value={[]} onChange={() => {}} description="Separate with commas." />);
    expect(screen.getByText("Separate with commas.")).toBeInTheDocument();
    rerender(<TagField label="Keywords" value={[]} onChange={() => {}} description="Separate with commas." errorMessage="Add at least one keyword." />);
    expect(screen.queryByText("Separate with commas.")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Add at least one keyword.");
  });

  it("adds what is typed when the field loses focus", () => {
    render(<Harness />);
    type("tulips");
    fireEvent.blur(input());
    expect(tags()).toEqual(["tulips"]);
  });

  it("localizes the remove label", () => {
    render(
      <KitProvider messages={{ "Remove {tag}": "{tag} verwijderen" }}>
        <Harness initial={["roos"]} />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "roos verwijderen" })).toBeInTheDocument();
  });
});
