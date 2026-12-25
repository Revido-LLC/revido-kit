import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import { themeVariables } from "./render";
import { revidoTheme } from "./theme";

/**
 * Every variable of the default theme as it was before the app frame, raised items, button depth and colored
 * initials. A theme value added later may add variables, but it may not move one of these: that would restyle apps
 * that never asked for it. A deliberate change of the Revido look updates the fixture in the same commit.
 */
const before = JSON.parse(readFileSync(resolve(__dirname, "__fixtures__/default-look.json"), "utf8")) as Record<"light" | "dark", Record<string, string>>;

it.each(["light", "dark"] as const)("keeps every earlier value of the default theme in %s", (mode) => {
  const now = themeVariables(revidoTheme, mode);
  expect(Object.keys(before[mode]).length).toBeGreaterThan(290);
  expect(Object.fromEntries(Object.keys(before[mode]).map((name) => [name, now[name]]))).toEqual(before[mode]);
});
