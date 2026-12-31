import { describe, expect, it } from "vitest";
import { wcagAaFailures } from "./__fixtures__/contrast";
import { contrastRatio, contrastReport, parseOklch, resolver } from "./contrast";
import { defineTokens } from "./definitions";
import { renderThemeCss, renderTokensCss, themeVariables } from "./render";
import { createTheme, revidoTheme } from "./theme";
import type { Mode, ThemeInput } from "./types";

const FLAT = "0 0 #0000";
const alpha = (theme: ThemeInput, token: string, mode: Mode = "light") => parseOklch(resolver(theme, mode).raw(token)).alpha;

describe("theme look values", () => {
  it("rounds buttons like fields and badges fully by default, and gives each its own radius", () => {
    const base = themeVariables(revidoTheme, "light");
    expect(base["--radius-button"]).toBe("0.5rem");
    expect(base["--radius-badge"]).toBe("9999px");

    const pill = themeVariables(createTheme({ name: "acme", radius: { button: 9999 } }), "light");
    expect(pill["--radius-button"]).toBe("9999px");
    expect(pill["--radius-badge"]).toBe("9999px");
    expect(pill["--radius-control"]).toBe(base["--radius-control"]);

    const css = renderThemeCss();
    expect(css).toContain("--radius-button: var(--radius-button);");
    expect(css).toContain("--radius-badge: var(--radius-badge);");
    expect(css).toContain("--radius-button-inner: calc(var(--radius-button) - 0.125rem);");
    expect(css).toContain("--radius-button-outer: calc(var(--radius-button) + 0.125rem);");
  });

  it("scales card and hover shadows on their own and never touches the other shadows", () => {
    const base = themeVariables(revidoTheme, "light");
    const flat = themeVariables(createTheme({ name: "acme", shadow: { card: 0 } }), "light");
    expect(flat["--shadow-card"]).toBe(FLAT);
    expect(flat["--shadow-control-hover"]).toBe(base["--shadow-control-hover"]);

    for (const mode of ["light", "dark"] as const) {
      const all = themeVariables(createTheme({ name: "acme", shadow: { card: 0, hover: 0 } }), mode);
      const before = themeVariables(revidoTheme, mode);
      expect(all["--shadow-control-hover"]).toBe(FLAT);
      for (const name of ["control-active", "control-focus", "popover", "dialog"]) {
        expect(all[`--shadow-${name}`], `${mode} ${name}`).toBe(before[`--shadow-${name}`]);
      }
    }

    const half = themeVariables(createTheme({ name: "acme", shadow: { card: 0.5 } }), "light")["--shadow-card"]!;
    const alphas = (value: string) => [...value.matchAll(/\/ ([\d.]+)%?\)/g)].map((match) => Number(match[1]));
    expect(alphas(half)).toEqual(alphas(base["--shadow-card"]!).map((value) => value / 2));
  });

  it("writes a flat shadow as a value that still works inside a box-shadow list", () => {
    // `none` in a list voids the whole declaration, and takes the focus ring with it.
    for (const theme of [revidoTheme, createTheme({ name: "acme", shadow: { card: 0, hover: 0 } })]) {
      for (const mode of ["light", "dark"] as const) {
        for (const [name, value] of Object.entries(themeVariables(theme, mode))) {
          if (name.startsWith("--shadow-")) expect(value, `${mode} ${name}`).not.toBe("none");
        }
      }
    }
  });

  it("scales each line on its own, in light and dark", () => {
    const soft = createTheme({ name: "acme", border: { strong: 0.5 } });
    for (const mode of ["light", "dark"] as const) {
      expect(alpha(soft, "border-strong", mode)).toBeCloseTo(alpha(revidoTheme, "border-strong", mode) / 2);
      for (const token of ["border-subtle", "border", "input"]) expect(alpha(soft, token, mode), `${mode} ${token}`).toBe(alpha(revidoTheme, token, mode));
    }
    const quiet = createTheme({ name: "acme", border: { subtle: 0.5 } });
    expect(alpha(quiet, "sidebar-border")).toBe(alpha(quiet, "border-subtle"));
    expect(alpha(createTheme({ name: "acme", border: { strong: 9 } }), "border-strong")).toBe(1);
  });

  it("lets field borders soften in light but never below their contrast in dark", () => {
    const soft = createTheme({ name: "acme", border: { input: 0.5 } });
    expect(alpha(soft, "input")).toBeCloseTo(0.075);
    expect(alpha(soft, "input", "dark")).toBe(alpha(revidoTheme, "input", "dark"));
    expect(alpha(createTheme({ name: "acme", border: { input: 1.5 } }), "input", "dark")).toBeCloseTo(0.63);
  });

  it("moves the page, dialogs and badge fills together, and the shell on its own", () => {
    const white = resolver(createTheme({ name: "acme", surface: { page: 0 } }), "light");
    expect(white.raw("background")).toBe(white.raw("background-raised"));
    expect(white.raw("background-dialog")).toBe(white.raw("background"));
    expect(white.raw("badge-neutral")).toContain(white.raw("background"));
    expect(white.raw("background-canvas")).toBe(resolver(revidoTheme, "light").raw("background-canvas"));

    const shell = resolver(createTheme({ name: "acme", surface: { canvas: 50 } }), "light");
    expect(shell.raw("sidebar")).toBe(shell.raw("background-canvas"));
    expect(shell.raw("background-canvas")).toBe(shell.raw("background-input-subtle"));
    expect(shell.raw("background")).toBe(resolver(revidoTheme, "light").raw("background"));

    // One number is the light step.
    const dark = themeVariables(createTheme({ name: "revido", surface: { page: 0, canvas: 0 } }), "dark");
    expect(dark["--background"]).toBe(themeVariables(revidoTheme, "dark")["--background"]);
    expect(dark["--background-canvas"]).toBe(themeVariables(revidoTheme, "dark")["--background-canvas"]);
  });

  it("sets the dark page and shell on their own, and everything drawn on them follows", () => {
    const theme = createTheme({ name: "acme", surface: { page: { dark: 925 }, canvas: { light: 100, dark: 1000 } } });
    expect(theme.surface).toEqual({ page: { light: 25, dark: 925 }, canvas: { light: 100, dark: 1000 } });
    expect(createTheme(theme)).toEqual(theme);
    const [own, base] = [theme, revidoTheme].map((each) => resolver(each, "dark"));
    expect(own!.raw("background")).not.toBe(base!.raw("background"));
    expect(own!.raw("sidebar")).toBe(own!.raw("background-canvas"));
    expect(own!.raw("badge-neutral")).toContain(own!.raw("background"));
    expect(resolver(theme, "light").raw("background")).toBe(resolver(revidoTheme, "light").raw("background"));
  });

  it.each([[925, 950], [925, 975], [925, 1000], [950, 1000]] as const)("keeps text readable on a dark page at gray %i in a shell at gray %i", (page, canvas) => {
    for (const brand of [undefined, "#16A34A", "#1D4ED8"]) {
      const theme = createTheme({ name: "acme", surface: { page: { dark: page }, canvas: { dark: canvas } }, ...(brand ? { colors: { brand } } : {}) });
      expect(wcagAaFailures(theme, "dark"), String(brand)).toEqual([]);
      const { solid } = resolver(theme, "dark");
      for (const surface of ["background", "background-canvas", "background-dialog"]) {
        expect(contrastRatio(solid("foreground-tertiary"), solid(surface)), `${brand} ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it.each([[0, 0], [25, 25], [50, 50], [50, 75], [50, 100]] as const)("keeps text readable on a page at gray %i in a shell at gray %i", (page, canvas) => {
    for (const brand of [undefined, "#16A34A", "#1D4ED8"]) {
      const theme = createTheme({ name: "acme", surface: { page, canvas }, ...(brand ? { colors: { brand } } : {}) });
      expect(wcagAaFailures(theme, "light"), String(brand)).toEqual([]);
      const { solid } = resolver(theme, "light");
      for (const surface of ["background", "background-canvas", "background-dialog"]) {
        expect(contrastRatio(solid("foreground-tertiary"), solid(surface)), `${brand} ${surface}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps the default for a value that is not set, and names one it cannot use", () => {
    const unset = createTheme({ name: "acme", radius: { button: undefined }, shadow: { card: undefined }, colors: { brand: undefined } });
    expect(unset).toEqual({ ...revidoTheme, name: "acme" });
    expect(() => createTheme({ name: "acme", radius: { button: -4 } })).toThrow('Kit theme "acme": radius.button must be a number of 0 or more, not -4.');
    expect(() => createTheme({ name: "acme", border: { input: Number.NaN } })).toThrow("border.input must be a number of 0 or more");
    // A theme read from JSON has no types to stop it.
    expect(() => createTheme({ name: "acme", surface: { page: 75 as 50 } })).toThrow("surface.page.light must be 0, 25, 50, not 75.");
    expect(() => createTheme({ name: "acme", surface: { canvas: 30 as 50 } })).toThrow("surface.canvas.light must be 0, 25, 50, 75, 100, not 30.");
    expect(() => createTheme({ name: "acme", surface: { page: { dark: 25 as 925 } } })).toThrow("surface.page.dark must be 925, 950, not 25.");
    expect(() => createTheme({ name: "acme", surface: { page: { night: 925 } as never } })).toThrow("surface.page must be one light step or { light, dark }");
  });

  it("restates flat shadows in dark mode, so they also hold in a nested dark region", () => {
    const css = renderTokensCss([createTheme({ name: "acme", shadow: { card: 0, hover: 0 } })]);
    const dark = css.slice(css.indexOf(".dark {"));
    for (const name of ["shadow-card", "shadow-control-hover"]) expect(dark).toContain(`--${name}: 0 0 #0000;`);
  });

  it("gives the Revido look to a theme object written before these values existed", () => {
    const { control, card, dialog } = revidoTheme.radius;
    const { name, colors, density, font } = revidoTheme;
    const old: ThemeInput = { name, colors, density, font, radius: { control, card, dialog } };
    expect(renderTokensCss([old])).toBe(renderTokensCss([revidoTheme]));
    expect(createTheme(old)).toEqual(revidoTheme);
  });

  it("takes a strength for both modes or one per mode, where a mode left out keeps the default", () => {
    const light = createTheme({ name: "acme", border: { strong: { light: 0.6 } }, shadow: { hover: { dark: 0 } } });
    expect(alpha(light, "border-strong")).toBeCloseTo(alpha(revidoTheme, "border-strong") * 0.6);
    expect(alpha(light, "border-strong", "dark")).toBe(alpha(revidoTheme, "border-strong", "dark"));
    expect(themeVariables(light, "light")["--shadow-control-hover"]).toBe(themeVariables(revidoTheme, "light")["--shadow-control-hover"]);
    expect(themeVariables(light, "dark")["--shadow-control-hover"]).toBe(FLAT);
    expect(alpha(createTheme({ name: "acme", border: { input: { light: 0.5, dark: 0.2 } } }), "input", "dark")).toBe(alpha(revidoTheme, "input", "dark"));
    // A theme that went through createTheme() before gives the same result.
    expect(createTheme(light)).toEqual(light);
  });

  it("shows conversations on the page, with gray received and full-brand sent bubbles", () => {
    const [light, dark] = [themeVariables(revidoTheme, "light"), themeVariables(revidoTheme, "dark")];
    // By reference, so a stylesheet that sets only the older variable still colors conversations.
    expect([light["--chat"], dark["--chat"]]).toEqual(["var(--background)", "var(--background)"]);
    expect(light["--chat-incoming"]).toBe("var(--background-sunken)");
    expect([light["--chat-outgoing"], light["--chat-outgoing-foreground"]]).toEqual(["var(--primary)", "var(--primary-foreground)"]);
    // The time and links of a full-color bubble come from its own text and fill, also when a stylesheet changes those.
    for (const [mode, variables] of [["light", light], ["dark", dark]] as const) for (const name of ["--chat-outgoing", "--chat-success"] as const) {
      expect(variables[`${name}-accent`], mode).toBe(`var(${name}-foreground)`);
      expect(variables[`${name}-secondary`], mode).toMatch(new RegExp(`^color-mix\\(in srgb, var\\(${name}-foreground\\) \\d+%, var\\(${name}\\)\\)$`));
    }
    for (const theme of [revidoTheme, createTheme({ name: "acme", surface: { page: 0, canvas: 100 }, colors: { brand: "#16A34A" } })]) {
      for (const mode of ["light", "dark"] as const) {
        // The resolved value in tokens.json is the one of the token it points at.
        const { raw } = resolver(theme, mode);
        for (const { name, ref } of defineTokens(theme).filter((token) => token.path.startsWith("color.chat."))) {
          const source = ref?.[mode];
          if (source && !/-\d+$/.test(source)) expect(raw(name), `${mode} ${name}`).toBe(raw(source));
        }
      }
    }
    expect([alpha(revidoTheme, "chat-incoming-border"), alpha(revidoTheme, "chat-outgoing-border", "dark")]).toEqual([0, 0]);
    expect([light["--shadow-bubble"], dark["--shadow-bubble"]]).toEqual([FLAT, FLAT]);
    expect(light["--radius-bubble"]).toBe("1.25rem");
    expect(themeVariables(createTheme({ name: "acme", radius: { dialog: 4 } }), "light")["--radius-bubble"]).toBe("1.25rem");
  });

  it("makes received bubbles stand out from the surface the theme chooses", () => {
    const on = (chat: ThemeInput["chat"], shadow?: ThemeInput["shadow"]) => themeVariables(createTheme({ name: "acme", chat, shadow }), "light");
    for (const surface of ["canvas", "sunken", "brand"] as const) {
      expect(on({ surface })["--chat-incoming"], surface).toBe("var(--background-raised)");
      expect(on({ surface })["--shadow-bubble"], surface).not.toBe(FLAT);
      expect(on({ surface }, { card: 0 })["--shadow-bubble"], surface).toBe(FLAT);
    }
    expect(on({ surface: "raised" })["--chat-incoming"]).toBe("var(--background-sunken)");
    // A theme that names one mode keeps the fitting bubble in the other.
    expect(createTheme({ name: "acme", chat: { surface: "canvas", incoming: { dark: "sunken" } } }).chat.incoming).toEqual({ light: "raised", dark: "sunken" });
  });

  it("sets each part of a conversation on its own", () => {
    const chat = createTheme({ name: "acme", chat: { radius: 8, surface: "canvas", outgoing: { light: "brand" }, border: { light: 1 } } });
    const [light, dark] = [themeVariables(chat, "light"), themeVariables(chat, "dark")];
    expect([light["--radius-bubble"], light["--radius-dialog"]]).toEqual(["0.5rem", "1rem"]);
    expect(light["--chat"]).toBe("var(--background-canvas)");
    // The tint takes normal text and brand links; dark mode keeps the full brand colour.
    expect([light["--chat-outgoing-foreground"], light["--chat-outgoing-accent"]]).toEqual([light["--foreground"], light["--primary-text"]]);
    expect(dark["--chat-outgoing"]).toBe(themeVariables(revidoTheme, "dark")["--chat-outgoing"]);
    expect(light["--chat-incoming-border"]).toBe(light["--border-subtle"]);
    expect([alpha(chat, "chat-outgoing-border"), alpha(chat, "chat-outgoing-border", "dark")]).toEqual([0.15, 0]);
    expect(createTheme(chat)).toEqual(chat);
  });

  it("keeps text in a sent bubble readable for any brand colour", () => {
    for (const l of [0.2, 0.35, 0.45, 0.5, 0.55, 0.6, 0.65, 0.75, 0.9]) for (const h of [0, 50, 100, 150, 200, 260, 320]) {
      for (const outgoing of ["brand-solid", "brand"] as const) {
        const brand = { l, c: 0.16, h };
        const theme = createTheme({ name: "acme", colors: { brand, success: brand }, chat: { outgoing } });
        const failures = contrastReport(theme).filter(({ background, pass }) => /^(chat|background-brand)/.test(background) && !pass);
        expect(failures, `${outgoing} ${l} ${h}`).toEqual([]);
      }
    }
  });

  it("sets the sidebar on its own, away from the shell behind the page", () => {
    const base = themeVariables(revidoTheme, "light");
    expect([base["--sidebar"], base["--sidebar-marker"]]).toEqual([base["--background-canvas"], "0rem"]);
    const theme = createTheme({ name: "acme", sidebar: { surface: "brand", current: "brand", marker: 3 } });
    for (const mode of ["light", "dark"] as const) {
      const own = themeVariables(theme, mode);
      const before = themeVariables(revidoTheme, mode);
      expect(resolver(theme, mode).solid("sidebar")).toEqual(resolver(theme, mode).solid("background-brand"));
      expect(own["--background-canvas"]).toBe(before["--background-canvas"]);
      expect(own["--sidebar-accent-foreground"]).toBe(own["--primary-text"]);
      expect(own["--sidebar-marker"]).toBe("0.1875rem");
    }
  });

  it("writes small group labels in uppercase or as they are", () => {
    const sentence = themeVariables(createTheme({ name: "acme", font: { labels: "sentence" } }), "light");
    expect([sentence["--label-case"], sentence["--label-tracking"]]).toEqual(["none", "0em"]);
    expect(themeVariables(revidoTheme, "light")["--label-case"]).toBe("uppercase");
  });

  it("keeps the content edge to edge by default, and lifts it into a sheet with frame.inset", () => {
    for (const mode of ["light", "dark"] as const) {
      const base = themeVariables(revidoTheme, mode);
      expect([base["--frame-inset"], base["--radius-frame"], base["--shadow-frame"]]).toEqual(["0rem", "0rem", FLAT]);
      expect(base["--drawer-inset"]).toBe("var(--shell-inset, 0.75rem)");
    }
    const theme = createTheme({ name: "acme", frame: { inset: 8 } });
    const [light, dark] = [themeVariables(theme, "light"), themeVariables(theme, "dark")];
    expect([light["--frame-inset"], light["--radius-frame"], dark["--frame-inset"], dark["--radius-frame"]]).toEqual(["0.5rem", "1rem", "0.5rem", "1rem"]);
    // A ring and two soft shadows in light; in dark a black shadow would not show, so the ring stands alone.
    expect(light["--shadow-frame"]).toMatch(/^0 0 0 1px .*, 0 1px 2px 0px .* 4%\), 0 12px 32px -12px .* 12%\)$/);
    expect(dark["--shadow-frame"]).toMatch(/^0 0 0 1px [^,]*$/);
    // Drawers float at the same distance from the window as the sheet.
    expect(light["--drawer-inset"]).toBe("var(--shell-inset, 0.5rem)");
    expect(themeVariables(createTheme({ name: "acme", frame: { inset: 8, radius: 0 } }), "light")["--radius-frame"]).toBe("0rem");
    // Corners on content that touches the window edge would show the background through them.
    expect(themeVariables(createTheme({ name: "acme", frame: { radius: 20 } }), "light")["--radius-frame"]).toBe("0rem");
  });

  it("raises the current sidebar item, in both modes or in one", () => {
    for (const mode of ["light", "dark"] as const) {
      const base = themeVariables(revidoTheme, mode);
      expect(base["--shadow-sidebar-accent"]).toBe(FLAT);
      expect(base["--sidebar-accent-icon"]).toBe(base["--sidebar-accent-foreground"]);
      const own = themeVariables(createTheme({ name: "acme", sidebar: { current: "raised" } }), mode);
      expect(own["--sidebar-accent-icon"]).toBe(own["--primary-text"]);
      expect(own["--sidebar-accent-foreground"]).toBe(own["--foreground"]);
      expect(own["--shadow-sidebar-accent"]).toMatch(mode === "light" ? /^0 0 0 1px .*, 0 1px 2px/ : /^0 0 0 1px [^,]*$/);
    }
    const raised = createTheme({ name: "acme", sidebar: { current: "raised" } });
    expect(themeVariables(raised, "light")["--sidebar-accent"]).toBe(themeVariables(raised, "light")["--background-raised"]);
    // Lighter than the sidebar in dark, and than the panel a collapsed sidebar peeks in.
    const { solid } = resolver(raised, "dark");
    for (const under of ["sidebar", "popover"]) expect(contrastRatio(solid("sidebar-accent", under), solid(under)), under).toBeGreaterThan(1.25);

    const mixed = createTheme({ name: "acme", sidebar: { current: { light: "raised" } } });
    expect(themeVariables(mixed, "dark")["--sidebar-accent"]).toBe(themeVariables(revidoTheme, "dark")["--sidebar-accent"]);
    expect(themeVariables(mixed, "dark")["--shadow-sidebar-accent"]).toBe(FLAT);
  });

  it("colors initials from the name in both modes or in one, and never by default", () => {
    expect(["light", "dark"].map((mode) => themeVariables(revidoTheme, mode as Mode)["--avatar-tint"])).toEqual(["0%", "0%"]);
    const light = createTheme({ name: "acme", avatar: { color: { light: "auto" } } });
    expect([themeVariables(light, "light")["--avatar-tint"], themeVariables(light, "dark")["--avatar-tint"]]).toEqual(["100%", "0%"]);
    // The mode switch is only a class, so dark has to say it where it differs.
    expect(renderTokensCss([light]).split(".dark {")[1]).toContain("--avatar-tint: 0%;");
  });

  it("gives primary buttons a fine edge and depth in the brand color", () => {
    const theme = createTheme({ name: "acme", colors: { brand: "#16A34A" } });
    const [light, dark] = [themeVariables(theme, "light")["--shadow-button"]!, themeVariables(theme, "dark")["--shadow-button"]!];
    expect(light).toMatch(/^inset 0 0 0 1px oklch\(.*\), inset 0 2px 0 0 oklch\(1 0 \d+ \/ \d+%\), 0 1px 2px 0 oklch\(.* \/ \d+%\)$/);
    expect(light.split(", ")[2]).toContain(String(Math.round(parseOklch(resolver(theme, "light").raw("primary")).h)));
    expect(dark).toMatch(/oklch\(0 0 0 \/ 45%\)$/);
  });

  it.each([["button", "--shadow-button"], ["control", "--shadow-control"]] as const)("scales the depth of shadow.%s, down to flat, per mode", (name, variable) => {
    const flat = createTheme({ name: "acme", shadow: { [name]: 0 } });
    for (const mode of ["light", "dark"] as const) expect(themeVariables(flat, mode)[variable]).toBe(FLAT);
    // A mode that is left out keeps its default.
    const lightOnly = createTheme({ name: "acme", shadow: { [name]: { light: 0 } } });
    expect(themeVariables(lightOnly, "light")[variable]).toBe(FLAT);
    expect(themeVariables(lightOnly, "dark")[variable]).toBe(themeVariables(revidoTheme, "dark")[variable]);
    expect(themeVariables(createTheme({ name: "acme", shadow: { [name]: 0.5 } }), "light")[variable]).not.toBe(themeVariables(revidoTheme, "light")[variable]);
    expect(() => createTheme({ name: "acme", shadow: { [name]: -1 } })).toThrow();
  });

  it("reaches a cool gray frame around a white sheet with colors.gray and surface", () => {
    const theme = createTheme({ name: "acme", colors: { gray: { hue: 262, chroma: 0.02 } }, surface: { page: 0, canvas: 100 }, frame: { inset: 8 } });
    const { solid } = resolver(theme, "light");
    const hex = (token: string) => (["r", "g", "b"] as const).map((channel) => Math.round(solid(token)[channel] * 255));
    expect(hex("background")).toEqual([255, 255, 255]);
    // The target is #eef1f6; every channel within 4 of 255.
    for (const [index, channel] of [0xee, 0xf1, 0xf6].entries()) expect(Math.abs(hex("sidebar")[index]! - channel)).toBeLessThanOrEqual(4);
    expect([wcagAaFailures(theme, "light"), wcagAaFailures(theme, "dark")]).toEqual([[], []]);
  });

  const NAMES = ["page", "canvas", "raised", "sunken", "brand"] as const;
  it.each(NAMES)("keeps text readable with %s behind the messages or the sidebar, whatever the bubbles are", (surface) => {
    for (const brand of [undefined, "#16A34A", "#1D4ED8", "#F59E0B", "#111111"]) {
      for (const page of [0, 50] as const) {
        for (const bubble of NAMES) for (const outgoing of [bubble, "brand-solid"] as const) {
          const theme = createTheme({
            name: "acme", surface: { page, canvas: 100 }, chat: { surface, incoming: bubble, outgoing },
            sidebar: { surface, current: page ? "brand" : "raised" }, ...(brand ? { colors: { brand } } : {}),
          });
          const failures = contrastReport(theme).filter(({ background, pass }) => /^(chat|sidebar)/.test(background) && !pass);
          expect(failures, `${brand} page ${page}, ${bubble} bubbles`).toEqual([]);
        }
      }
    }
  });

  it.each([
    [{ density: "cozy" }, "density"], [{ colors: { brand: "green" } }, "colors.brand"], [{ colors: { gray: "blue" } }, "colors.gray"], [{ colors: { brand: { l: 5, c: 1, h: 0 } } }, "colors.brand"],
    [{ radius: { buton: 8 } }, "radius.buton"], [{ sidebar: { curent: "raised" } }, "sidebar.curent"], [{ frames: { inset: 8 } }, "frames"], [{ font: { sans: 5 } }, "font.sans"], [{ sidebar: { marker: 20 } }, "sidebar.marker"], [{ name: 'a"b' }, "name"],
    [{ name: "x */ body{display:none} /*" }, "name"], [{ name: "a\rb" }, "name"], [{ name: "a</style>" }, "name"], [{ radius: new Map() }, "radius"], [{ font: new Date(0) }, "font"],
  ])("refuses %j and says where", (bad, path) => {
    expect(() => createTheme({ name: "acme", ...bad } as never)).toThrow(path);
  });

  it("puts white on a full red, and keeps dots visible on a selected row of any brand", () => {
    for (const brand of ["#DC2626", "#EF4444", "#000000", "#111827", "#F59E0B", "#10B981", "#0EA5E9", "#EC4899"]) {
      const faint = contrastReport(createTheme({ name: "acme", colors: { brand } })).filter(({ pass, foreground, background }) => !pass && !(foreground === "primary" && background === "background"));
      expect(faint, brand).toEqual([]);
    }
    expect(resolver(createTheme({ name: "acme", colors: { brand: "#DC2626" } }), "light").raw("primary-foreground")).toBe(resolver(createTheme({ name: "acme" }), "light").raw("primary-foreground"));
  });

  it("gives the tint behind a status the hue of the theme's own color, and keeps it readable", () => {
    const hue = (theme: ReturnType<typeof createTheme>, name: string, mode: "light" | "dark") => parseOklch(themeVariables(theme, mode)[`--${name}`]!);
    const teal = createTheme({ name: "acme", colors: { success: "#0F766E", error: "#C026D3", info: "#555555" } });
    for (const mode of ["light", "dark"] as const) {
      for (const [role, scale] of [["success", "success"], ["destructive", "error"]] as const) {
        expect(Math.abs(hue(teal, `${role}-subtle`, mode).h - hue(teal, `${scale}-500`, mode).h), `${role} ${mode}`).toBeLessThan(1);
      }
      expect(hue(teal, "destructive-subtle-hover", mode).h).toBe(hue(teal, "destructive-subtle", mode).h);
      // A gray status has a gray tint, not the Kit's blue.
      expect(hue(teal, "info-subtle", mode).c).toBeLessThan(0.01);
      expect(themeVariables(teal, mode)["--badge-warning"]).toBe(themeVariables(createTheme({ name: "kit" }), mode)["--badge-warning"]);
    }
    for (const color of ["#0E6B63", "#137738", "#7E22CE", "#9D174D", "#1D4ED8", "#A21CAF", "#8A5600", "#374151"]) {
      const theme = createTheme({ name: "acme", colors: { success: color, warning: color, error: color, info: color } });
      expect(contrastReport(theme).filter(({ pass }) => !pass).map(({ mode, foreground, background, ratio }) => `${mode} ${foreground} on ${background} ${ratio}`), color).toEqual([]);
    }
  });

  it("names a part value it cannot use", () => {
    const refused = (overrides: object, message: string) => expect(() => createTheme({ name: "acme", ...overrides })).toThrow(message);
    refused({ border: { strong: { dark: -1 } } }, "border.strong.dark must be a number of 0 or more, not -1.");
    refused({ border: { strong: { ligth: 1 } } }, 'border.strong must be one value or { light, dark }, not {"ligth":1}.');
    refused({ shadow: { card: { light: 1 } } }, 'shadow.card must be a number of 0 or more, not {"light":1}.');
    refused({ chat: { incoming: "blue" } }, 'chat.incoming must be page, canvas, raised, sunken, brand, not "blue".');
    refused({ chat: { incoming: "brand-solid" } }, 'chat.incoming must be page, canvas, raised, sunken, brand, not "brand-solid".');
    refused({ chat: { outgoing: { dark: "solid" } } }, 'chat.outgoing.dark must be page, canvas, raised, sunken, brand, brand-solid, not "solid".');
    refused({ sidebar: { surface: { dark: "x" } } }, 'sidebar.surface.dark must be page, canvas, raised, sunken, brand, not "x".');
    refused({ sidebar: { marker: "3" } }, 'sidebar.marker must be a number of 0 or more, not "3".');
    refused({ sidebar: { current: "lifted" } }, 'sidebar.current must be neutral, brand, raised, not "lifted".');
    refused({ frame: { inset: -8 } }, "frame.inset must be a number of 0 or more, not -8.");
    refused({ frame: { radius: "16px" } }, 'frame.radius must be a number of 0 or more, not "16px".');
    refused({ frame: { inset: { light: 8 } } }, 'frame.inset must be a number of 0 or more, not {"light":8}.');
    refused({ frame: 8 }, "frame must be an object of values, not 8.");
    refused({ avatar: "auto" }, 'avatar must be an object of values, not "auto".');
    refused({ avatar: { color: { dark: "blue" } } }, 'avatar.color.dark must be neutral, auto, not "blue".');
    refused({ shadow: { button: "1" } }, 'shadow.button must be a number of 0 or more, not "1".');
    refused({ font: { labels: "Title" } }, 'font.labels must be uppercase, sentence, not "Title".');
  });
});
