import { expect, test, type Locator, type Page } from "./test";

// Conversations, the sidebar and group labels take their look from their own theme values. These read what the browser paints.

const styles = (locator: Locator, ...names: string[]) =>
  locator.first().evaluate((element, properties) => properties.map((name) => getComputedStyle(element).getPropertyValue(name)), names);
const bubble = (page: Page, where: string, direction: "in" | "out") => page.getByTestId(where).locator(`[data-direction="${direction}"] > [data-slot="chat-bubble"]`);
const variable = (page: Page, value: string, property = "background-color") => page.evaluate(([css, name]) => {
  const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: `display: block; ${name}: ${css}` }));
  const painted = getComputedStyle(probe).getPropertyValue(name!);
  probe.remove();
  return painted;
}, [value, property]);

/** What a bubble paints: its fill, its line and its first corner. The line is a shadow inside the edge, before the ring and the lift. */
const look = (locator: Locator) => styles(locator, "background-color", "box-shadow", "border-top-left-radius");
const lined = (page: Page, line: string) => variable(page, `inset 0 0 0 1px ${line}, 0 0 #0000, 0 0 #0000`, "box-shadow");

/** The pixel columns of a sidebar row that are painted in the brand color, halfway up the row. */
async function markerColumns(page: Page, name: string) {
  const row = (await page.getByRole("button", { name, exact: true }).boundingBox())!;
  const side = (await page.locator('[data-slot="sidebar-panel"]').first().boundingBox())!;
  const image = await page.screenshot({ clip: { x: side.x, y: Math.round(row.y + row.height / 2), width: side.width, height: 1 }, animations: "disabled" });
  return page.evaluate(async ([png, brand]) => {
    const picture = new Image();
    picture.src = png!;
    await picture.decode();
    const context = Object.assign(document.createElement("canvas"), { width: picture.width, height: 1 }).getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = brand!;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    context.drawImage(picture, 0, 0);
    const { data } = context.getImageData(0, 0, picture.width, 1);
    const near = (at: number) => Math.abs(data[at]! - red!) + Math.abs(data[at + 1]! - green!) + Math.abs(data[at + 2]! - blue!) < 12;
    return Array.from({ length: picture.width }, (_, x) => x).filter((x) => near(x * 4));
  }, [`data:image/png;base64,${image.toString("base64")}`, await variable(page, "var(--primary)")]);
}

for (const mode of ["", "&dark"]) {
  // A deliberate change of the Revido look is written down here: gray and full-brand bubbles on the page, round and without lines.
  test(`the default theme paints conversations, labels and the sidebar in the Revido look (${mode || "light"})`, async ({ page }) => {
    await page.goto(`/theme-parts.html?${mode}`);
    expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background)")]);
    expect(await look(bubble(page, "conversation", "in"))).toEqual([await variable(page, mode ? "var(--gray-850)" : "var(--background-sunken)"), await lined(page, "var(--chat-incoming-border)"), "20px"]);
    expect(await look(bubble(page, "conversation", "out"))).toEqual([await variable(page, "var(--primary)"), await lined(page, "var(--chat-outgoing-border)"), "20px"]);
    expect(await styles(bubble(page, "conversation", "out"), "color")).toEqual([await variable(page, "var(--primary-foreground)", "color")]);
    // No line at strength 0: its color is fully transparent.
    for (const line of ["var(--chat-incoming-border)", "var(--chat-outgoing-border)"]) expect(await variable(page, line), line).toMatch(/ \/ 0\)$|, 0\)$/);

    const label = ["text-transform", "letter-spacing"];
    const before = await styles(page.getByTestId("before"), ...label);
    expect(before[0]).toBe("uppercase");
    expect(await styles(page.getByTestId("label"), ...label)).toEqual(before);
    expect(await styles(page.locator("[cmdk-group-heading]", { hasText: "Actions" }), ...label)).toEqual(before);
    // A caller's own case and spacing win over the label's, also on the heading a variant reaches.
    for (const own of [page.getByTestId("caller"), page.locator("[cmdk-group-heading]", { hasText: "Caller" })]) {
      expect(await styles(own, "text-transform")).toEqual(["none"]);
      expect(parseFloat((await styles(own, "letter-spacing"))[0]!)).toBeLessThan(0);
    }
    expect(await markerColumns(page, "Home")).toEqual([]);
  });
}

test("a theme sets conversations and labels on their own", async ({ page }) => {
  await page.goto("/theme-parts.html?parts");
  expect(await look(bubble(page, "conversation", "in"))).toEqual([await variable(page, "var(--background-sunken)"), await lined(page, "var(--border-subtle)"), "6px"]);
  expect(await look(bubble(page, "conversation", "out"))).toEqual([await variable(page, "var(--chat-outgoing)"), await lined(page, "var(--chat-outgoing-border)"), "6px"]);
  expect(await variable(page, "var(--chat-outgoing)")).toBe(await variable(page, "var(--background-raised)"));
  expect(await variable(page, "var(--chat-outgoing-border)")).toMatch(/ \/ 0\.15\)$/);
  expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background)")]);
  expect(await styles(page.getByTestId("label"), "text-transform", "letter-spacing")).toEqual(["none", await variable(page, "0em", "letter-spacing")]);

  // The snapshot in the scope was saved without these values: it keeps its own look inside this page.
  expect(await look(bubble(page, "older", "in"))).toEqual([await variable(page, "var(--background-raised)"), await lined(page, "var(--border-subtle)"), "10px"]);
  expect(await styles(bubble(page, "older", "out"), "background-color", "border-top-left-radius")).toEqual([await variable(page, "var(--primary-subtle)"), "10px"]);
  expect(await styles(page.getByTestId("older").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background-canvas)")]);
});

for (const mode of ["", "&dark"]) {
  test(`conversations follow a stylesheet from before they had variables of their own (${mode || "light"})`, async ({ page }) => {
    await page.goto(`/theme-parts.html?older-css${mode}`);
    expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual(["rgb(1, 2, 3)"]);
    expect(await styles(bubble(page, "conversation", "in"), "background-color")).toEqual([mode ? "rgb(7, 8, 9)" : "rgb(4, 5, 6)"]);
    const sent = bubble(page, "conversation", "out");
    expect(await styles(sent, "background-color", "color")).toEqual(["rgb(250, 220, 90)", "rgb(20, 10, 0)"]);
    // The brand of that stylesheet is pale with dark text, so the time and links must be dark as well.
    const paint = (css: string) => variable(page, css, "color");
    const [soft, accent] = await sent.evaluate((element) => ["--bubble-soft", "--bubble-accent"].map((name) => getComputedStyle(element).getPropertyValue(name)));
    expect(await styles(sent.locator("time"), "color")).toEqual([await paint(soft!)]);
    expect(await paint(accent!)).toBe("rgb(20, 10, 0)");
    expect(await paint(soft!)).toBe(await paint("color-mix(in srgb, rgb(20 10 0) 92%, rgb(250 220 90))"));
  });
}

for (const query of ["", "&dark", "&rail", "&lg"]) {
  test(`the sidebar marker is one bar on the outer edge, in both directions (${query || "expanded"})`, async ({ page }) => {
    for (const direction of ["", "&rtl"]) {
      await page.goto(`/theme-parts.html?parts${query}${direction}`);
      const width = Math.round((await page.locator('[data-slot="sidebar-panel"]').first().boundingBox())!.width);
      const edge = direction ? [width - 3, width - 2, width - 1] : [0, 1, 2];
      // The footer has no moving surface, so its item draws the bar itself.
      for (const name of query === "&rail" ? ["Home", "Inbox", "Settings"] : ["Home", "Inbox", "Users", "Settings"]) {
        await page.getByRole("button", { name, exact: true }).click();
        await page.mouse.move(600, 500);
        await expect.poll(() => markerColumns(page, name), `${name}${direction}`).toEqual(edge);
      }
    }
  });
}

test("SidebarContent lg gives items the list row height and leaves nested and footer items as they are", async ({ page }) => {
  const heights = async () => {
    const all: Record<string, string> = {};
    for (const name of ["Home", "Users", "Settings"]) all[name] = (await styles(page.getByRole("button", { name, exact: true }), "height"))[0]!;
    return all;
  };
  await page.goto("/theme-parts.html");
  expect(await heights()).toEqual({ Home: "32px", Users: "28px", Settings: "32px" });
  await page.goto("/theme-parts.html?lg");
  const row = await variable(page, "var(--size-row)", "height");
  expect(await heights()).toEqual({ Home: row, Users: "28px", Settings: row });
});

test("a scoped theme uses its own font and letter shapes, in its menus too, and leaves the page's", async ({ page }) => {
  await page.goto("/theme-parts.html");
  const type = ["font-family", "font-feature-settings"];
  const trigger = page.getByRole("button", { name: "Serif" });
  expect(await styles(trigger, ...type)).toEqual(["Georgia, serif", "normal"]);
  await trigger.click();
  expect(await styles(page.getByRole("menuitem", { name: "Open" }), ...type)).toEqual(["Georgia, serif", "normal"]);
  const outside = await styles(page.getByTestId("label"), ...type);
  expect(outside[0]).toContain("Inter");
  expect(outside[1]).toContain("cv11");
  // A caller's class wins over the theme's font.
  expect(await styles(page.getByTestId("own-font"), "font-family")).toEqual(["Courier"]);
  // How the page draws its letters is not the theme's business.
  await page.addStyleTag({ content: "html { -webkit-font-smoothing: auto; font-optical-sizing: none }" });
  expect(await styles(trigger, "-webkit-font-smoothing", "font-optical-sizing")).toEqual(["auto", "none"]);
});

test("a hint above a picker in a details panel has the whole width", async ({ page }) => {
  await page.goto("/theme-parts.html");
  const picker = page.getByTestId("picker");
  const [whole, hint] = [await picker.boundingBox(), await picker.locator("p").boundingBox()];
  expect(hint!.width).toBe(whole!.width);
});
