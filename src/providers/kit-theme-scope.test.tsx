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

it("keeps the flat, edge-to-edge look of a snapshot from before the app frame, raised items and colored initials", () => {
  const now = createKitThemeSnapshot(createTheme({ name: "acme", colors: { brand: "#136f53" }, sidebar: { current: "brand" } }), "dark").variables;
  const later = /^--(frame-inset|radius-frame|shadow-(frame|button|sidebar-accent)|sidebar-accent-icon|avatar-.*)$/;
  const older = Object.fromEntries(Object.entries(now).filter(([name]) => !later.test(name)));
  expect(Object.keys(now).length - Object.keys(older).length).toBe(6 + 1 + 3 * 8);
  const style = styleOf({ version: 1, mode: "dark", variables: older });
  for (const [name, value] of Object.entries(now)) {
    if (later.test(name)) expect(style.getPropertyValue(name), name).toBe(value);
  }
});
