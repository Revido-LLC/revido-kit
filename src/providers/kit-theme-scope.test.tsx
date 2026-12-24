// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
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
