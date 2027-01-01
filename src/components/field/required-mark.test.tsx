// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, expect, it } from "vitest";
import * as kit from "../index";

afterEach(cleanup);

const items = [{ id: "one", label: "One" }];
/** Every field of the Kit that draws a label and can be required, with the props it needs to render. */
const FIELDS: Record<string, object> = {
  TextField: {}, SearchField: {}, NumberField: {}, CurrencyField: {}, PhoneField: {}, OneTimeCodeField: {},
  Select: { items }, CountrySelect: {}, ComboBox: { items }, MultiComboBox: { items },
  DatePicker: {}, DateRangePicker: {}, TimeField: {}, TimeSlotPicker: { slots: [], onChange: () => {} },
  CheckboxGroup: {}, TagField: { value: [], onChange: () => {} }, RecipientField: {},
};
/** Whether the classes of the label draw the `*`: by the label itself, or by the required field around it. */
const hasMark = (label: Element) => {
  const classes = label.className.split(/\s+/);
  if (classes.includes("after:content-['*']")) return true;
  if (classes.includes("data-[required]:after:content-['*']")) return label.hasAttribute("data-required");
  return classes.includes("group-data-[required]/field:after:content-['*']") && label.closest("[class*='group/field'][data-required]") !== null;
};

it.each(Object.entries(FIELDS))("%s leaves out the mark of a required field with hideRequiredMark", (name, props) => {
  const Field = (kit as unknown as Record<string, ComponentType<Record<string, unknown>>>)[name]!;
  const { rerender } = render(<Field {...props} label="Its name" isRequired />);
  const label = () => screen.getByText("Its name");
  expect(hasMark(label())).toBe(true);
  rerender(<Field {...props} label="Its name" isRequired hideRequiredMark />);
  expect(hasMark(label())).toBe(false);
  expect(document.querySelector("[hiderequiredmark]")).toBeNull();
});

it("RadioGroup takes it too, and draws no mark either way", () => {
  const { rerender } = render(<kit.RadioGroup label="Its name" isRequired><kit.Radio value="a">A</kit.Radio></kit.RadioGroup>);
  expect(hasMark(screen.getByText("Its name"))).toBe(false);
  rerender(<kit.RadioGroup label="Its name" isRequired hideRequiredMark><kit.Radio value="a">A</kit.Radio></kit.RadioGroup>);
  expect(hasMark(screen.getByText("Its name"))).toBe(false);
  expect(screen.getByRole("radiogroup")).toHaveAttribute("data-required");
});
