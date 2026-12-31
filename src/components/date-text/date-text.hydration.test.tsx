// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { DateText } from "./date-text";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("moves from the server's time to the reader's own zone", () => {
  vi.stubEnv("TZ", "Asia/Tokyo");
  const page = <><DateText value="2026-12-10T03:00:00Z" format="date" /><DateText value="2026-12-10T03:00:00Z" format="date" timeZone="Asia/Tokyo" /><DateText value="2026-12-10" format="date" /></>;
  const element = document.createElement("div");
  element.innerHTML = renderToString(page);
  const texts = () => [...element.querySelectorAll("time")].map((time) => time.textContent);
  expect(texts()).toEqual(["10 Dec 2026", "10 Dec 2026", "10 Dec 2026"]);

  vi.stubEnv("TZ", "America/Los_Angeles");
  const complain = vi.spyOn(console, "error").mockImplementation(() => undefined);
  render(page, { container: document.body.appendChild(element), hydrate: true });
  expect(texts()).toEqual(["9 Dec 2026", "10 Dec 2026", "10 Dec 2026"]);
  expect(element.querySelector("time")!.title).toMatch(/^9 Dec 2026, 7:00\sPM$/);
  expect(complain).not.toHaveBeenCalled();
});
