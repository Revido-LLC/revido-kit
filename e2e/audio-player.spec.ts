import { test, expect, type Page } from "./test";

/** Twenty seconds: a tone that is loud in the first half and soft in the second. */
function wav(seconds = 20, rate = 8000) {
  const count = seconds * rate;
  const file = Buffer.alloc(44 + count, 128);
  file.write("RIFF", 0); file.writeUInt32LE(36 + count, 4); file.write("WAVEfmt ", 8);
  file.writeUInt32LE(16, 16); file.writeUInt16LE(1, 20); file.writeUInt16LE(1, 22);
  file.writeUInt32LE(rate, 24); file.writeUInt32LE(rate, 28); file.writeUInt16LE(1, 32); file.writeUInt16LE(8, 34);
  file.write("data", 36); file.writeUInt32LE(count, 40);
  for (let index = 0; index < count; index += 1) file[44 + index] = 128 + Math.round((index < count / 2 ? 100 : 25) * Math.sin((index / rate) * 440 * 2 * Math.PI));
  return file;
}

const player = (page: Page, name: string) => page.getByRole("group", { name, exact: true }).and(page.locator('[data-slot="audio-player"]'));
const time = (page: Page, name: string) => player(page, name).locator('[data-slot="audio-player-time"]');
const played = (page: Page, name: string) => player(page, name).locator('[data-slot="audio-player-track"]').evaluate((track: HTMLElement) => Number.parseFloat(track.style.getPropertyValue("--played")));

/** Opens the page with its sounds and returns the addresses the browser asked for. */
async function open(page: Page, query = "") {
  const asked: string[] = [];
  await page.route("**/*.wav", async (route) => {
    asked.push(new URL(route.request().url()).pathname);
    if (route.request().url().includes("broken")) return route.fulfill({ status: 404 });
    const file = wav();
    const from = Number(/bytes=(\d+)-/.exec(route.request().headers().range ?? "")?.[1] ?? 0);
    return route.fulfill({ status: 206, contentType: "audio/wav", headers: { "accept-ranges": "bytes", "content-range": `bytes ${from}-${file.length - 1}/${file.length}` }, body: file.subarray(from) });
  });
  await page.goto(`/audio-player.html?${query}`);
  await expect(player(page, "Plain")).toBeVisible();
  return asked;
}

test("loads nothing before the first press, then plays, pauses and stops the other player @webkit", async ({ page }) => {
  const asked = await open(page);
  await expect(time(page, "Plain")).toHaveText("0:20");
  await expect(time(page, "Unknown length")).toHaveText("–:––");
  expect(asked).toEqual([]);

  await player(page, "Plain").getByRole("button", { name: "Play", exact: true }).click();
  await expect(player(page, "Plain")).toHaveAttribute("data-state", "playing");
  await expect(time(page, "Plain")).toHaveText(/^0:0[1-9] \/ 0:20$/);

  await player(page, "Sent").getByRole("button", { name: "Play", exact: true }).click();
  await expect(player(page, "Sent")).toHaveAttribute("data-state", "playing");
  await expect(player(page, "Plain")).toHaveAttribute("data-state", "paused");
  await player(page, "Sent").getByRole("button", { name: "Pause" }).click();
  await expect(player(page, "Sent")).toHaveAttribute("data-state", "paused");
});

test("a press on the track before the file is loaded starts there, and the end goes back to the start @webkit", async ({ page }) => {
  await open(page);
  const track = player(page, "Plain").getByRole("slider", { name: "Playback position" });
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.92, box.y + box.height / 2);
  await expect(time(page, "Plain")).toHaveText("0:18 / 0:20");
  await player(page, "Plain").getByRole("button", { name: "Speed 1×" }).click();
  await player(page, "Plain").getByRole("button", { name: "Speed 1.5×" }).click();
  await player(page, "Plain").getByRole("button", { name: "Play", exact: true }).click();
  expect(await player(page, "Plain").locator("audio").evaluate((audio: HTMLAudioElement) => audio.playbackRate)).toBe(2);
  await expect(player(page, "Plain")).toHaveAttribute("data-state", "idle", { timeout: 10_000 });
  await expect(time(page, "Plain")).toHaveText("0:20");
  expect(await played(page, "Plain")).toBe(0);
});

test("dragging and the keyboard move the sound", async ({ page }) => {
  await open(page);
  const track = player(page, "Plain").getByRole("slider");
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.1, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 60, { steps: 4 });
  expect(await played(page, "Plain")).toBeCloseTo(50, 0);
  await page.mouse.up();
  await expect(track).toBeFocused();
  await expect(track).toHaveAttribute("aria-valuetext", "10 seconds of 20 seconds");
  await page.keyboard.press("ArrowRight");
  await expect(track).toHaveAttribute("aria-valuetext", "11 seconds of 20 seconds");
  await page.keyboard.press("Home");
  await expect(time(page, "Plain")).toHaveText("0:20");
});

test("in a right-to-left page the track runs from the right", async ({ page }) => {
  await open(page, "rtl");
  const track = player(page, "Plain").getByRole("slider");
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.75, box.y + 8);
  expect(await played(page, "Plain")).toBeCloseTo(25, 0);
  const head = (await player(page, "Plain").locator('[data-slot="audio-player-playhead"]').boundingBox())!;
  expect(head.x + head.width / 2).toBeCloseTo(box.x + box.width * 0.75, -1);

  // The recording is loud in its first half: that half has to be drawn at the right.
  await page.getByRole("button", { name: "Measure" }).click();
  await expect(player(page, "Measured").locator("[data-measured]")).toBeVisible();
  const ink = await player(page, "Measured").locator('[data-slot="audio-player-waveform"] path').first().evaluate((path: SVGPathElement) => {
    const heightAt = (index: number) => { const [, from, to] = /M\S+ (\S+)V(\S+)/.exec(path.getAttribute("d")!.split("M").filter(Boolean).map((bar) => `M${bar}`).at(index)!)!; return Number(to) - Number(from); };
    const matrix = path.getScreenCTM()!;
    return { first: heightAt(1), last: heightAt(-2), xScale: matrix.a };
  });
  expect(ink.first).toBeGreaterThan(ink.last * 2);
  expect(ink.xScale, "the drawing is turned").toBeLessThan(0);
});

test("a file that cannot be played says so, keeps the download and can be tried again @webkit", async ({ page }) => {
  const asked = await open(page);
  await player(page, "Broken").getByRole("button", { name: "Play", exact: true }).click();
  await expect(player(page, "Broken")).toHaveAttribute("data-state", "failed");
  await expect(player(page, "Broken").getByRole("status")).toHaveText("Can't be played");
  await expect(player(page, "Broken").getByRole("link", { name: "Download Voice message.wav" })).toBeVisible();
  const before = asked.length;
  await player(page, "Broken").getByRole("button", { name: "Try again" }).click();
  await expect.poll(() => asked.length).toBeGreaterThan(before);
  await expect(player(page, "Broken")).toHaveAttribute("data-state", "failed");
});

test("a renewed address continues the sound where it was @webkit", async ({ page }) => {
  await open(page);
  const track = player(page, "Renewed").getByRole("slider");
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.52, box.y + 8);
  await expect(time(page, "Renewed")).toHaveText("0:10 / 0:20");
  await player(page, "Renewed").getByRole("button", { name: "Play", exact: true }).click();
  // The sound is fetched again here, which takes the iPhone browser a while on a busy machine.
  await expect(player(page, "Renewed")).toHaveAttribute("data-state", "playing", { timeout: 15_000 });
  await expect(time(page, "Renewed")).toHaveText(/^0:1[1-9] \/ 0:20$/);
});

test("measures the real waveform and length of a recording", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Measure" }).click();
  await expect(page.getByTestId("wave")).not.toBeEmpty();
  const wave = JSON.parse((await page.getByTestId("wave").textContent())!) as { peaks: number[]; duration: number };
  expect(wave.duration).toBeCloseTo(20, 1);
  expect(wave.peaks).toHaveLength(96);
  expect(wave.peaks[10]).toBeGreaterThan(0.95);
  expect(wave.peaks[80]).toBeCloseTo(0.25, 1);
  await expect(time(page, "Measured")).toHaveText("0:20");
});

for (const query of ["", "dark", "dark&tone=success"]) test(`the played part stands out from what is behind it (${query || "light"})`, async ({ page }) => {
  await open(page, query);
  for (const name of ["Received", "Sent", "Plain"]) {
    const contrast = await player(page, name).locator(".audio-played").evaluate((layer) => {
      const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
      const chain: Element[] = [];
      for (let element: Element | null = layer; element; element = element.parentElement) chain.unshift(element);
      const luminance = (colors: string[]) => {
        context.fillStyle = "white";
        context.fillRect(0, 0, 1, 1);
        for (const color of colors) { context.fillStyle = color; context.fillRect(0, 0, 1, 1); }
        const [red, green, blue] = [...context.getImageData(0, 0, 1, 1).data].map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
        return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue! + 0.05;
      };
      const behind = chain.map((element) => getComputedStyle(element).backgroundColor);
      const [low, high] = [luminance(behind), luminance([...behind, getComputedStyle(layer).stroke])].sort((a, b) => a - b);
      return high! / low!;
    });
    expect(contrast, name).toBeGreaterThanOrEqual(3);
  }
});

test.describe("on a phone", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("every control has its own 44px, and the players fit from 200px", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    for (const name of ["Received", "Sent", "Plain", "Narrow"]) {
      const inside = await player(page, name).evaluate((root) => {
        const outer = root.getBoundingClientRect();
        return [...root.querySelectorAll("button, a, [data-slot=audio-player-track]")].every((part) => {
          const box = part.getBoundingClientRect();
          return box.left >= outer.left && box.right <= outer.right + 0.5 && box.width > 0;
        });
      });
      expect(inside, name).toBe(true);
      await player(page, name).evaluate((root) => root.scrollIntoView({ block: "center" }));
      for (const control of await player(page, name).locator('button, a, [data-slot="audio-player-track"]').all()) {
        const reached = await control.evaluate((element) => {
          const box = element.getBoundingClientRect();
          const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
          const at = (dx: number, dy: number) => { const hit = document.elementFromPoint(x + dx, y + dy); return Boolean(hit && element.contains(hit)); };
          return { up: at(0, -21), down: at(0, 21), start: at(-21, 0), end: at(21, 0) };
        });
        expect(reached, `${name}: ${await control.getAttribute("aria-label") ?? "track"}`).toEqual({ up: true, down: true, start: true, end: true });
      }
    }
  });

  test("a finger that scrolls over the track does not move the sound; one that taps does", async ({ page }) => {
    await open(page);
    const track = player(page, "Narrow").getByRole("slider");
    await track.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const box = (await track.boundingBox())!;
    const [x, y] = [box.x + box.width * 0.6, box.y + 8];
    const session = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: number) => session.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x, y: at }] });
    const scrolled = await page.evaluate(() => scrollY);
    await touch("touchStart", y);
    for (let moved = 5; moved <= 60; moved += 5) await touch("touchMove", y + moved);
    await touch("touchEnd");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(scrolled);
    await expect(time(page, "Narrow")).toHaveText("0:20");
    const now = (await track.boundingBox())!;
    await page.touchscreen.tap(now.x + now.width / 2, now.y + 8);
    await expect(time(page, "Narrow")).toHaveText("0:10 / 0:20");
  });
});
