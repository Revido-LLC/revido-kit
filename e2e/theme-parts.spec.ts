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
  test(`the default theme paints conversations and labels as before they had their own values (${mode || "light"})`, async ({ page }) => {
    await page.goto(`/theme-parts.html?${mode}`);
    const paint = ["background-color", "border-top-color", "border-top-left-radius"];
    expect(await styles(bubble(page, "conversation", "in"), ...paint)).toEqual([await variable(page, "var(--background-raised)"), await variable(page, "var(--border-subtle)"), "10px"]);
    expect(await styles(bubble(page, "conversation", "out"), ...paint)).toEqual([
      await variable(page, "var(--primary-subtle)"), await variable(page, "color-mix(in oklab, var(--primary) 15%, transparent)"), "10px"]);
    expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background-canvas)")]);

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
  expect(await styles(bubble(page, "conversation", "in"), "background-color", "border-top-left-radius")).toEqual([await variable(page, "var(--background-sunken)"), "6px"]);
  expect(await styles(bubble(page, "conversation", "out"), "background-color", "border-top-color")).toEqual([await variable(page, "var(--background-raised)"), await variable(page, "color-mix(in oklab, var(--primary) 0%, transparent)", "border-top-color")]);
  expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background)")]);
  expect(await styles(page.getByTestId("label"), "text-transform", "letter-spacing")).toEqual(["none", await variable(page, "0em", "letter-spacing")]);

  // The snapshot in the scope was saved without these values: it keeps its own look inside this page.
  expect(await styles(bubble(page, "older", "in"), "background-color", "border-top-left-radius")).toEqual([await variable(page, "var(--background-raised)"), "10px"]);
  expect(await styles(bubble(page, "older", "out"), "background-color")).toEqual([await variable(page, "var(--primary-subtle)")]);
  expect(await styles(page.getByTestId("older").getByRole("log"), "background-color")).toEqual([await variable(page, "var(--background-canvas)")]);
});

test("conversations follow a stylesheet from before they had variables of their own", async ({ page }) => {
  await page.goto("/theme-parts.html?older-css");
  expect(await styles(page.getByTestId("conversation").getByRole("log"), "background-color")).toEqual(["rgb(1, 2, 3)"]);
  expect(await styles(bubble(page, "conversation", "out"), "background-color", "border-top-left-radius", "border-top-color")).toEqual([
    "rgb(0, 200, 0)", "20px", await variable(page, "color-mix(in oklab, rgb(0 100 0) 15%, transparent)")]);
});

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
  expect(await heights()).toEqual({ Home: await variable(page, "var(--size-row)", "height"), Users: "28px", Settings: "32px" });
});
