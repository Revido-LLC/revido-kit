// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { focusOpener, openersOf, rememberOpeners } from "./openers";

const el = (id: string) => document.getElementById(id)!;
const ids = (list: readonly HTMLElement[]) => list.map((each) => each.id);

afterEach(() => { document.body.innerHTML = ""; });

describe("openers", () => {
  it("goes from a submenu item to the menu item and the button that opened it", () => {
    document.body.innerHTML = `<button id="more"></button>
      <div id="menu"><div id="move" tabindex="-1"></div></div>
      <div id="submenu"><p><i id="archive" tabindex="-1"></i></p></div>`;
    rememberOpeners(el("menu"), openersOf(el("more")));
    rememberOpeners(el("submenu"), openersOf(el("move")));
    expect(ids(openersOf(el("archive")))).toEqual(["archive", "move", "more"]);
  });

  it("knows no opener when nothing had focus", () => {
    expect(openersOf(document.body)).toEqual([]);
    expect(openersOf(null)).toEqual([]);
  });

  it("focuses the first one that is still there and can take focus", () => {
    document.body.innerHTML = `<button id="gone"></button><button id="off" disabled></button><button id="back"></button>`;
    const openers = [el("gone"), el("off"), el("back")];
    el("gone").remove();
    focusOpener(openers);
    expect(document.activeElement).toBe(el("back"));
  });
});
