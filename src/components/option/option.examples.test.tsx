// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./option.examples";

afterEach(cleanup);

describe("Option examples", () => {
  it("documents the adopted option model and its reusable presets", () => {
    expect(meta.component).toBe("Option");
    expect(meta.status).toBe("stable");
    expect(meta.subcomponents).toEqual(expect.arrayContaining([
      "OptionItemContent", "OptionLeadingContent", "PriorityIcon", "statusOption", "priorityOptions", "personOption",
    ]));
    expect(examples.length).toBeGreaterThanOrEqual(2);
    expect(examples.length).toBeLessThanOrEqual(5);
  });

  it("renders every leading kind consistently in four closed controls", () => {
    render(examples.find(({ name }) => name === "Leading kinds across controls")!.render());
    const table = screen.getByRole("table", { name: "Option leading consistency" });
    for (const [label, kind] of [["Icon", "icon"], ["Status", "status"], ["Avatar", "avatar"], ["Color", "color"], ["Flag", "flag"], ["Priority", "priority"]]) {
      const row = within(table).getByRole("rowheader", { name: label }).closest<HTMLElement>('[role="row"]')!;
      const leading = row.querySelectorAll('[data-slot="option-leading"]');
      expect(leading).toHaveLength(4);
      for (const visual of leading) expect(visual).toHaveAttribute("data-kind", kind);
    }
  });

  it("updates the same status in Select, ComboBox, Menu and PropertySelect", () => {
    render(examples.find(({ name }) => name === "Leading kinds across controls")!.render());
    const row = screen.getByRole("rowheader", { name: "Status" }).closest<HTMLElement>('[role="row"]')!;
    fireEvent.click(within(row).getByRole("button", { name: "Status menu" }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Done" }));
    expect(within(row).getByRole("combobox", { name: "Status ComboBox" })).toHaveValue("Done");
    expect(within(row).getByRole("button", { name: "Status property: Done" })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "Status menu" })).toHaveTextContent("Done");
    expect(row.querySelector('[data-slot="select-trigger"]')).toHaveTextContent("Done");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("Option preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelectorAll('[data-slot="option-leading"]')).toHaveLength(1);
    expect(container.querySelector('[data-slot="option-leading"]')).toHaveAttribute("data-kind", "status");
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});
