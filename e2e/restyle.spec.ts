import { expect, test } from "./test";

/**
 * A selector such as `:is(a, b) > c + *` makes Chrome style everything after a new element again, with all its contents.
 * Which shapes do that is up to the browser, so this measures it with the Kit's whole stylesheet instead of reading selectors.
 */
test("a part added above others leaves the styles of the rest alone", async ({ page }) => {
  await page.goto("/theme-parts.html");
  await page.locator("[data-slot]").first().waitFor();
  const session = await page.context().newCDPSession(page);
  const events: { name: string; args: { elementCount?: number } }[] = [];
  session.on("Tracing.dataCollected", ({ value }) => events.push(...(value as unknown as typeof events)));
  // The page itself goes, its stylesheets stay.
  await page.evaluate(() => { document.body.innerHTML = `<main>${"<section><p><span>a</span></p></section>".repeat(200)}</main>`; });
  const painted = () => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done, 20))));
  await painted();
  // Attributes and classes that selectors ask about: a browser only looks at rules that name one the new element has.
  const names = await page.evaluate(() => {
    const found = new Set<string>();
    const read = (rules: CSSRuleList) => { for (const rule of rules) {
      if (rule instanceof CSSStyleRule) for (const [, name] of rule.selectorText.matchAll(/\[([\w-]+)/g)) found.add(name!);
      if ("cssRules" in rule) read(rule.cssRules as CSSRuleList);
    } };
    for (const sheet of document.styleSheets) read(sheet.cssRules);
    return [...found];
  });
  expect(names).toContain("data-slot");
  await session.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
  await page.evaluate((attributes) => {
    const part = document.createElement("div");
    for (const name of attributes) if (!["hidden", "dir", "style"].includes(name)) part.setAttribute(name, "");
    part.className = "group peer";
    document.querySelector("main")!.prepend(part);
  }, names);
  await painted();
  await page.evaluate(() => document.querySelector("main > div")!.remove());
  await painted();
  const complete = new Promise((done) => session.once("Tracing.tracingComplete", done));
  await session.send("Tracing.end");
  await complete;
  const counts = events.filter(({ name }) => name === "UpdateLayoutTree").map(({ args }) => args.elementCount ?? 0);
  // It saw the new element, and not the 600 after it.
  expect(Math.max(...counts)).toBeGreaterThan(0);
  expect(Math.max(...counts)).toBeLessThan(20);
});
