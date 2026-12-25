/**
 * A client app's view of the published @revido/kit: each test runs against
 * a Next.js 16 app (pnpm, no transpilePackages) and a Vite app (npm), both
 * installed from the packed tarball. Run via `pnpm --filter @revido/kit smoke`.
 */
import { expect, test, type Page } from "@playwright/test";

const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await page.getByTestId("primary-button").waitFor();
});

test.afterEach(() => {
  expect(errors, "page and console errors").toEqual([]);
});

const bg = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((el) => getComputedStyle(el).backgroundColor);

test("server components render from the package root (Next)", async ({ request }, info) => {
  test.skip(info.project.name !== "next", "Next.js only");
  const html = await (await request.get("/")).text();
  // Server-rendered HTML, before any client JS: no client-only code leaked in.
  expect(html).toContain('data-testid="server-card"');
  expect(html).toContain("Server badge");
  // formatAmount is server-safe: it formats during the server render, typographic minus included.
  expect(html).toMatch(/data-testid="server-amount"[^>]*>−\$5\.00</);
  // next/font ran on the Kit's font inside node_modules.
  expect(html).toMatch(/<link[^>]+rel="preload"[^>]+as="font"/);
});

test("Kit tokens and Tailwind utilities apply", async ({ page }) => {
  expect(await bg(page, "primary-button")).toBe(await bg(page, "probe-primary"));
  const height = await page.getByTestId("primary-button").evaluate((el) => el.getBoundingClientRect().height);
  expect(height).toBe(32); // h-control from the Kit theme
});

test("default icons match action labels while explicit semantic tones keep their color", async ({page}) => {
  for (const theme of ["light", "dark"] as const) {
    await page.locator("html").evaluate((el, dark) => el.classList.toggle("dark", dark), theme === "dark");
    const actions = [
      page.getByTestId("control-shape"),
      page.getByRole("link", {name: "Open assistant"}),
      page.getByTestId("icon-text-link"),
    ];
    for (const action of actions) {
      // Links can transition their label color when the theme changes. Read
      // the label and its icon in the same frame so the comparison follows it.
      await expect.poll(() => action.evaluate(el => {
        const labelColor = getComputedStyle(el).color;
        const icon = el.querySelector('[data-slot="icon"]')!;
        const {color, fill} = getComputedStyle(icon);
        return {colorMatches: color === labelColor, fillMatches: fill === labelColor};
      })).toEqual({colorMatches: true, fillMatches: true});
    }
    const explicit = page.getByTestId("icon-explicit-tone");
    const labelColor = await explicit.evaluate(el => getComputedStyle(el).color);
    await expect(explicit.locator('[data-slot="icon"]')).not.toHaveCSS("color", labelColor);
  }
});

test("the packed Kit exposes working component examples and shared controls", async ({ page }) => {
  const demo = page.getByRole("region", {name: "Packaged component examples"});
  const action = demo.getByTestId("control-shape");
  await expect(action).toHaveCSS("border-radius", "6px");
  await expect(action.locator("[data-rev-icon]")).toBeVisible();
  const country = demo.getByRole("combobox", {name: "Country"});
  await expect(country).toHaveValue("Netherlands");
  await country.scrollIntoViewIfNeeded();
  // The scroll event comes a frame later, and an open list closes when the page scrolls.
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  await country.focus();
  const france = page.getByRole("option", {name: "France"});
  await expect(france.locator("[data-slot=country-flag]")).toHaveAttribute("data-country", "FR");
  await country.fill("France");
  await country.press("ArrowDown");
  await country.press("Enter");
  await expect(country).toHaveValue("France");
  await expect(demo.locator("[data-slot=address-fields]")).toHaveAttribute("data-country", "FR");
  await expect(demo.getByRole("textbox", {name: "Invoice reference"})).toHaveAccessibleDescription("Shown on the PDF.");
  await expect(demo.locator("[data-slot=date-range-picker]").getByRole("spinbutton")).toHaveCount(6);
  await demo.getByRole("radio", {name: "Month first"}).click();
  await expect(demo.locator("[data-slot=date-range-picker] [data-slot=date-segments]")).toHaveText(/Oct.*1.*Oct.*31/);
  await demo.getByRole("button", {name: "Edit Delivery plan"}).click();
  await expect(demo.getByRole("textbox", {name: "Name…"})).toHaveCSS("text-align", "center");
  await page.keyboard.press("Enter");
  await demo.getByRole("button", {name: "Ana Torres"}).click();
  await expect(page.getByRole("dialog", {name: "Ana Torres"})).toContainText("Design lead");
});

test("copied checkbox and theme recipes work in a fresh consumer", async ({ page }) => {
  const demo = page.getByRole("region", { name: "Packaged component examples" });
  const group = demo.getByRole("group", {name: "Notify me by"});
  await group.getByText("Slack", {exact: true}).click();
  await expect(demo.getByText("Selected channels: email, slack")).toBeVisible();
  const trigger = demo.getByRole("button", {name: "Open themed drawer"});
  const theme = await trigger.evaluate(button => getComputedStyle(button).getPropertyValue("--primary").trim());
  await trigger.click();
  const dialog = page.getByRole("dialog", {name: "Delivery details"});
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => getComputedStyle(el).getPropertyValue("--primary").trim())).toBe(theme);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("a pending Button stays focusable and ignores presses", async ({ page }) => {
  const pending = page.getByTestId("pending-button");
  await expect(pending).toHaveAttribute("aria-busy", "true");
  await expect(pending).toHaveAttribute("aria-disabled", "true");
  await expect(pending).not.toHaveAttribute("disabled");
  await pending.focus();
  await page.keyboard.press("Enter");
  await expect(pending).toBeFocused();
});

test("manifest and compose validate and render a portable page with an invalid-node placeholder", async ({ page }) => {
  await expect(page.getByTestId("compose-validation")).toHaveText("valid");
  const composed = page.getByTestId("composed-page");
  await expect(composed.locator('[data-slot="card"]')).toBeVisible();
  await expect(composed.getByText("Published composition")).toBeVisible();
  await expect(composed.getByText("Ready", { exact: true })).toBeVisible();
  await expect(composed.getByRole("button", { name: "Review composition" })).toBeVisible();
  await expect(page.getByTestId("invalid-composition")).toContainText("Can't render MissingSmokeWidget");
});

test("a Kit Button opens a Kit Menu, animated by the Kit's Tailwind plugin", async ({ page }) => {
  // Recorded from the start event: on a busy machine the 180 ms entrance is over before its style can be read.
  await page.evaluate(() => {
    const names: string[] = (window as unknown as { menuTransitions: string[] }).menuTransitions = [];
    document.addEventListener("transitionrun", (event) => {
      if ((event.target as Element).matches('[data-slot="menu-popover"]')) names.push(event.propertyName);
    }, true);
  });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  // entering:opacity-0 needs tailwindcss-react-aria-components: without it nothing changes, so nothing moves.
  await expect.poll(() => page.evaluate(() => (window as unknown as { menuTransitions: string[] }).menuTransitions)).toContain("opacity");
  await page.getByRole("menuitem", { name: "Alpha" }).click();
  await expect(page.getByTestId("picked")).toHaveText("picked: alpha");
});

test("a Kit Sheet slides fully into view with only KitProvider set up", async ({ page }) => {
  await page.getByRole("button", { name: "Open sheet" }).click();
  const sheet = page.getByRole("dialog", { name: "Smoke sheet" });
  await expect(sheet).toBeVisible();
  // Without LazyMotion the m components never animate: the panel stays
  // translated off-screen and the backdrop at opacity 0 while focus is trapped.
  await expect
    .poll(() => sheet.evaluate((el) => {
      const { left, right } = el.getBoundingClientRect();
      return left >= 0 && right <= window.innerWidth;
    }))
    .toBe(true);
  await expect
    .poll(() => page.locator('[data-slot="sheet-overlay"]').evaluate((el) => Number(getComputedStyle(el).opacity)))
    .toBeGreaterThan(0.9);
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("the sidebar collapses to its 48px rail", async ({ page }) => {
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  const sidebar = page.locator('[data-slot="sidebar"]');
  await expect(sidebar).toHaveAttribute("data-state", "collapsed");
  await expect.poll(() => sidebar.evaluate((el) => el.getBoundingClientRect().width)).toBe(48);
});

test("the filter bar adds an active filter chip", async ({ page }) => {
  await page.getByRole("button", { name: "Filter" }).click();
  await page.locator('[data-slot="filter-values"]').getByRole("option", { name: /Done/ }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: "Active filters" })).toContainText("Done");
});

test("dark mode switches the tokens", async ({ page }) => {
  const light = await bg(page, "probe-background");
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  expect(await bg(page, "probe-background")).not.toBe(light);
});

test("notification count surfaces are opaque and readable in both themes", async ({ page }) => {
  for (const dark of [false, true]) {
    await page.evaluate((value) => document.documentElement.classList.toggle("dark", value), dark);
    // Badge uses transition-colors. Poll until the new theme has settled so
    // a frame mixing an old surface and new text does not fail contrast.
    let results: { tone: string | null; alpha: number; contrast: number }[] = [];
    await expect.poll(async () => {
      results = await page.getByTestId("notification-counts").locator('[data-slot="badge"]').evaluateAll((badges) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      const rgba = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data];
      };
      const luminance = (channels: number[]) => channels.slice(0, 3).map((byte) => {
        const value = byte / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0);
      return badges.map((badge) => {
        const style = getComputedStyle(badge);
        const fill = rgba(style.backgroundColor);
        const foreground = luminance(rgba(style.color));
        const background = luminance(fill);
        return { tone: badge.getAttribute("data-tone"), alpha: fill[3], contrast: (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05) };
      });
      });
      return results.length === 14 && results.every((result) => result.alpha === 255 && result.contrast >= 4.5);
    }).toBe(true);
    expect(results).toHaveLength(14);
    for (const result of results) {
      expect(result.alpha, `${dark ? "dark" : "light"} ${result.tone}`).toBe(255);
      expect(result.contrast, `${dark ? "dark" : "light"} ${result.tone}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test("Inter loads with the Revido stylistic features", async ({ page }) => {
  const font = await page.evaluate(async () => {
    await document.fonts.ready;
    const loaded = [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family);
    return { loaded, features: getComputedStyle(document.body).fontFeatureSettings };
  });
  expect(font.loaded.some((family) => /Inter|revidoFont/i.test(family))).toBe(true);
  expect(font.features).toContain("cv11");
  expect(font.features).toContain("ss01");
});

test("Kit utilities: scroll-fade-x and -y fade only where there is more to scroll; scrollbar-subtle is thin", async ({ page }) => {
  const fadeEnd = (id: string) =>
    page.getByTestId(id).evaluate((el) => getComputedStyle(el).getPropertyValue("--kit-fade-end").trim());
  const fadeStart = (id: string) =>
    page.getByTestId(id).evaluate((el) => getComputedStyle(el).getPropertyValue("--kit-fade-start").trim());
  for (const id of ["fade-row", "fade-column"]) {
    // Overflowing at scroll 0: the far edge fades, the near one doesn't.
    expect(await fadeEnd(id)).toBe("24px");
    expect(await fadeStart(id)).toBe("0px");
    // Scrolled to the end: the other way around.
    await page.getByTestId(id).evaluate((el) => el.scrollTo({ left: el.scrollWidth, top: el.scrollHeight }));
    await expect.poll(() => fadeEnd(id)).toBe("0px");
    expect(await fadeStart(id)).toBe("24px");
  }
  // A row that fits never fades.
  expect(await fadeEnd("fit-row")).toBe("0px");
  expect(await page.getByTestId("subtle-scroll").evaluate((el) => getComputedStyle(el).scrollbarWidth)).toBe("thin");
});

for (const width of [1440,820,390]) for (const theme of ["light","dark"]) {
 test(`portable message review is readable and keyboard accessible at ${width}px in ${theme}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.locator("html").evaluate((el,theme)=>el.setAttribute("data-theme",theme),theme);
  const panel=page.getByTestId("message-review");
  await expect(panel.getByText("Service: € 208.00",{exact:true})).toBeVisible();
  await expect(panel.getByRole("radio",{name:"Ready",exact:true})).toHaveAttribute("aria-checked","true");
  const search=panel.getByRole("button",{name:"Search messages"});await search.focus();await page.keyboard.press("a");await expect(page.getByTestId("picked")).toHaveText("picked: a");
  await panel.getByRole("button",{name:"Edit prepared reply"}).click();await expect(page.getByTestId("picked")).toHaveText("picked: edit");
  await panel.getByRole("button",{name:"Undo prepared reply"}).click();await expect(page.getByTestId("picked")).toHaveText("picked: undo");
  await panel.getByRole("button",{name:"Open portable composer",exact:true}).click();
  if(width<640){ const dialog=page.getByRole("dialog",{name:"Portable composer"});await expect(dialog).toBeVisible();await expect(page.getByRole("textbox",{name:"Portable reply"})).toBeFocused();await page.keyboard.press("Shift+Tab");await expect(page.getByRole("button",{name:"Close portable composer"})).toBeFocused();await page.keyboard.press("Escape");await expect(dialog).toHaveCount(0);await expect(panel.getByRole("button",{name:"Open portable composer",exact:true})).toBeFocused(); }
  else await panel.getByRole("button",{name:"Close portable composer"}).click();
  const geometry=await panel.evaluate(el=>({scroll:el.scrollWidth,width:el.clientWidth}));expect(geometry.scroll).toBeLessThanOrEqual(geometry.width+1);
 });
}

for (const width of [320, 1280]) {
  test(`maps without a key say so and ask Google for nothing at ${width}px`, async ({ page }, info) => {
    const google: string[] = [];
    page.on("request", (request) => { if (/google/.test(new URL(request.url()).hostname)) google.push(request.url()); });
    await page.setViewportSize({ width, height: 800 });
    await page.goto(info.project.name === "next" ? "/map" : "/map/map.html");
    const list = page.getByRole("region", { name: "Stops", exact: true });
    const map = page.getByRole("region", { name: "Map", exact: true });
    const choices = page.getByRole("radiogroup", { name: "List or map" });
    const message = page.getByText("The map isn't set up yet");
    await expect(list).toBeVisible();
    if (width < 1024) {
      await expect(map).toBeHidden();
      for (const name of ["Stops", "Map"]) expect((await choices.getByRole("radio", { name }).boundingBox())!.height).toBeGreaterThanOrEqual(48);
      await list.evaluate((side) => { side.scrollTop = 300; });
      await expect.poll(() => list.evaluate((side) => side.scrollTop)).toBe(300);
      await choices.getByRole("radio", { name: "Map" }).click();
      await expect(list).toBeHidden();
      await expect(message).toBeVisible();
      await choices.getByRole("radio", { name: "Stops" }).click();
      await expect(map).toBeHidden();
      await expect.poll(() => list.evaluate((side) => side.scrollTop)).toBe(300);
    } else {
      await expect(choices).toBeHidden();
      await expect(message).toBeVisible();
      const [left, right] = [(await list.boundingBox())!, (await map.boundingBox())!];
      expect(left.width / (left.width + right.width)).toBeCloseTo(0.4, 1);
      expect(right.x).toBeGreaterThanOrEqual(left.x + left.width);
    }
    const frame = await page.getByTestId("map-frame").evaluate((element) => ({ scroll: document.documentElement.scrollWidth, width: document.documentElement.clientWidth, height: element.clientHeight, content: element.scrollHeight }));
    expect(frame.scroll).toBeLessThanOrEqual(frame.width);
    expect(frame.content).toBeLessThanOrEqual(frame.height);
    expect(google).toEqual([]);
  });
}
