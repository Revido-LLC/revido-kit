// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { clampToSrgb } from "../tokens/color";
import { renderTokensCss } from "../tokens/render";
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

it("has the same colors as the stylesheet of that theme, also for a color most screens cannot show", () => {
  const theme = createTheme({ name: "acme", colors: { brand: "#00FF00", success: { l: 0.6, c: 0.3, h: 150 } } });
  const css = renderTokensCss([theme], clampToSrgb).split(".dark {")[0]!;
  const written = Object.fromEntries([...css.matchAll(/^ {2}(--[\w-]+): (.+?);/gm)].map((match) => [match[1], match[2]]));
  expect(createKitThemeSnapshot(theme).variables).toEqual(written);
});

it("applies the corners of a snapshot that has them", () => {
  const theme = createKitThemeSnapshot(createTheme({ name: "acme", radius: { button: 8, badge: 6 } }));
  const style = styleOf(theme);
  expect(style.getPropertyValue("--radius-button")).toBe("0.5rem");
  expect(style.getPropertyValue("--radius-badge")).toBe("0.375rem");
});

it("keeps the conversations, labels and sidebar of a snapshot from before they had their own variables", () => {
  const later = /^--(chat(?!-bubble-max-width)|label-|background-brand$|(radius|shadow)-bubble$|sidebar-marker$)/;
  const older = Object.fromEntries(Object.entries(createKitThemeSnapshot(createTheme({ name: "acme", colors: { brand: "#136f53" } }))
    .variables).filter(([name]) => !later.test(name)));
  const style = styleOf({ version: 1, mode: "light", variables: older });
  // Set on the scope itself, so each follows the snapshot and not the theme of the page around it.
  expect(Object.fromEntries(["--chat", "--chat-incoming", "--chat-outgoing", "--chat-incoming-border", "--chat-outgoing-border", "--radius-bubble"]
    .map((name) => [name, style.getPropertyValue(name)]))).toEqual({
    "--chat": "var(--background-canvas)", "--chat-incoming": "var(--background-raised)", "--chat-outgoing": "var(--primary-subtle)",
    "--chat-incoming-border": "var(--border-subtle)", "--chat-outgoing-border": "color-mix(in oklab, var(--primary) 15%, transparent)", "--radius-bubble": "var(--radius-dialog)",
  });
  expect(["--label-case", "--label-tracking", "--sidebar-marker"].map((name) => style.getPropertyValue(name))).toEqual(["uppercase", "0.025em", "0rem"]);
  // Every variable a scope could take from the page around it is one of the snapshot's or one of these.
  for (const name of Object.keys(createKitThemeSnapshot().variables)) expect(style.getPropertyValue(name), name).not.toBe("");
});

it("applies the conversations of a snapshot that has them", () => {
  const theme = createKitThemeSnapshot(createTheme({ name: "acme", chat: { surface: "page", radius: 6 }, sidebar: { marker: 3 }, font: { labels: "sentence" } }));
  const style = styleOf(theme);
  expect(["--chat", "--radius-bubble", "--sidebar-marker", "--label-case"].map((name) => style.getPropertyValue(name))).toEqual(["var(--background)", "0.375rem", "0.1875rem", "none"]);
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

it("keeps the flat, edge-to-edge look of a snapshot from before the app frame, raised items and colored initials", () => {
  const now = createKitThemeSnapshot(createTheme({ name: "acme", colors: { brand: "#136f53" }, shadow: { button: 0, control: 0 }, sidebar: { current: "brand" } }), "dark").variables;
  const later = /^--(frame-inset|radius-frame|shadow-(frame|button|control|sidebar-accent)|sidebar-accent-icon|avatar-.*)$/;
  const older = Object.fromEntries(Object.entries(now).filter(([name]) => !later.test(name)));
  expect(Object.keys(now).length - Object.keys(older).length).toBe(7 + 1 + 3 * 8);
  const style = styleOf({ version: 1, mode: "dark", variables: older });
  for (const [name, value] of Object.entries(now)) {
    if (later.test(name)) expect(style.getPropertyValue(name), name).toBe(value);
  }
});
