// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { createTheme } from "../tokens/theme";
import { createKitThemeSnapshot, type KitThemeSnapshot } from "../tokens/theme-snapshot";
import { KitThemeScope } from "./kit-theme-scope";

afterEach(cleanup);

const styleOf = (theme: KitThemeSnapshot) => {
  render(<KitThemeScope theme={theme}><p>Inside</p></KitThemeScope>);
  return screen.getByText("Inside").parentElement!.style;
};

it("gives a snapshot from before the control border variables borders of its own primary colour", () => {
  const { "--input-hover": _hover, "--input-active": _active, ...older } = createKitThemeSnapshot().variables;
  const style = styleOf({ version: 1, mode: "light", variables: { ...older, "--primary": "#136f53" } });
  expect(style.getPropertyValue("--input-hover")).toBe("color-mix(in oklab, #136f53 45%, transparent)");
  expect(style.getPropertyValue("--input-active")).toBe("color-mix(in oklab, #136f53 75%, transparent)");
});

it("leaves a snapshot with its own borders as it is", () => {
  const theme = createKitThemeSnapshot(undefined, "dark");
  expect(styleOf(theme).getPropertyValue("--input-hover")).toBe(theme.variables["--input-hover"]);
});

it("keeps the pill buttons and badges of a snapshot from before they followed the theme", () => {
  const { "--radius-button": _button, "--radius-badge": _badge, ...older } = createKitThemeSnapshot().variables;
  const style = styleOf({ version: 1, mode: "light", variables: older });
  expect(style.getPropertyValue("--radius-button")).toBe("9999px");
  expect(style.getPropertyValue("--radius-badge")).toBe("9999px");
});

it("applies the corners of a snapshot that has them", () => {
  const theme = createKitThemeSnapshot(createTheme({ name: "acme", radius: { button: 8, badge: 6 } }));
  const style = styleOf(theme);
  expect(style.getPropertyValue("--radius-button")).toBe("0.5rem");
  expect(style.getPropertyValue("--radius-badge")).toBe("0.375rem");
});

it("fills in the categories of a snapshot from before there were eight, on its own page and with its own first four", () => {
  const theme = createKitThemeSnapshot(undefined, "dark");
  const older = Object.fromEntries(Object.entries(theme.variables).filter(([name]) => !/category-[5-8]|-dot$/.test(name))) as KitThemeSnapshot["variables"];
  const style = styleOf({ ...theme, variables: { ...older, "--category-1": "#b388ff", "--background": "#101010" } });
  expect(style.getPropertyValue("--category-1-dot")).toBe("#b388ff");
  expect(style.getPropertyValue("--category-8")).toBe(theme.variables["--category-8"]);
  expect(style.getPropertyValue("--category-8-dot")).toBe(theme.variables["--category-8-dot"]);
  expect(style.getPropertyValue("--badge-category-8")).toMatch(/^color-mix\(in srgb, .+ 18%, #101010\)$/);
});
