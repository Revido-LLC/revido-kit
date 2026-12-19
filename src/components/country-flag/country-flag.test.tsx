// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { countries } from "country-flag-icons";
import * as drawings from "country-flag-icons/react/3x2";
import { StrictMode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountryFlag, hasCountryFlag } from ".";
import { examples, meta } from "./country-flag.examples";

afterEach(cleanup);

describe("CountryFlag", () => {
  it("shows the frame at once and the drawing when it has loaded, also for flags mounted later", async () => {
    vi.resetModules();
    const fresh = await import("./country-flag");
    const { container, rerender } = render(<><fresh.CountryFlag country="NL" /><fresh.CountryFlag country="BE" /></>);
    expect(container.querySelectorAll('[data-slot="country-flag"]')).toHaveLength(2);
    expect(container.firstElementChild).toHaveClass("aspect-3/2", "w-(--size-step-4)", "bg-background-sunken");
    expect(container.querySelector("svg")).toBeNull();
    await waitFor(() => expect(container.querySelectorAll("svg")).toHaveLength(2));
    expect(container.firstElementChild).not.toHaveClass("bg-background-sunken");
    rerender(<fresh.CountryFlag country="FR" />);
    expect(container.querySelectorAll("svg")).toHaveLength(1);
  });

  it("tries again when the connection is back after a failed load", async () => {
    vi.resetModules();
    let offline = true;
    vi.doMock("country-flag-icons/react/3x2", async (original) => {
      if (offline) throw new Error("offline");
      return original();
    });
    try {
      const fresh = await import("./country-flag");
      const listen = vi.spyOn(window, "addEventListener");
      const { container } = render(<fresh.CountryFlag country="NL" />);
      await waitFor(() => expect(listen).toHaveBeenCalledWith("online", expect.any(Function), { once: true }));
      expect(container.querySelector("svg")).toBeNull();
      offline = false;
      vi.resetModules();
      window.dispatchEvent(new Event("online"));
      await waitFor(() => expect(container.querySelector("svg")).not.toBeNull());
    } finally {
      vi.doUnmock("country-flag-icons/react/3x2");
      vi.restoreAllMocks();
    }
  });

  it("hydrates server HTML in StrictMode without a mismatch, then draws", async () => {
    const tree = <StrictMode><CountryFlag country="NL" /></StrictMode>;
    const container = document.createElement("div");
    container.innerHTML = renderToString(tree);
    const onRecoverableError = vi.fn();
    let root: Root;
    act(() => { root = hydrateRoot(container, tree, { onRecoverableError }); });
    await waitFor(() => expect(container.querySelector("svg")).not.toBeNull());
    expect(onRecoverableError).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it("renders the frame on the server", () => {
    const html = renderToString(<CountryFlag country="NL" />);
    expect(html).toContain('data-country="NL"');
    expect(html).not.toContain("<svg");
  });

  it("never imports the drawings statically: that puts ~330 KB in every app with a Select", () => {
    const sources = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));
    const statics = sources.filter((file) => /(?:from|import)\s+["']country-flag-icons\//.test(readFileSync(join("src", file), "utf8")));
    expect(sources.length).toBeGreaterThan(100);
    expect(statics).toEqual([]);
  });

  it("knows exactly the codes that have a drawing", () => {
    const codes = new Set([...countries, ...Object.keys(drawings)].filter((code) => /^[A-Z]{2}$/.test(code)));
    for (const code of codes) expect(hasCountryFlag(code), code).toBe(code in drawings);
  });

  it("renders the SVG flag of a country, whatever the case, hidden from assistive technology", async () => {
    const { container } = render(<CountryFlag country="nl" />);
    const flag = container.querySelector('[data-slot="country-flag"]')!;
    expect(flag).toHaveAttribute("aria-hidden", "true");
    expect(flag).toHaveAttribute("data-country", "NL");
    await waitFor(() => expect(flag.querySelector("svg")).not.toBeNull());
    expect(flag.textContent).toBe("");
  });

  it("draws different flags for different countries", async () => {
    const draw = async (country: string) => {
      const { container } = render(<CountryFlag country={country} />);
      await waitFor(() => expect(container.querySelector("svg")).not.toBeNull());
      const drawing = container.querySelector("svg")!.innerHTML;
      cleanup();
      return drawing;
    };
    expect(await draw("NL")).not.toBe(await draw("BE"));
  });

  it("keeps the 3:2 ratio and a token width per size", () => {
    const { container, rerender } = render(<CountryFlag country="NL" />);
    const flag = container.firstElementChild!;
    expect(flag).toHaveClass("aspect-3/2", "w-(--size-step-4)");
    rerender(<CountryFlag country="NL" size="md" />);
    expect(container.firstElementChild).toHaveClass("w-(--size-step-5)");
    rerender(<CountryFlag country="NL" size="lg" />);
    expect(container.firstElementChild).toHaveClass("w-(--size-step-6)");
  });

  it("renders an empty box of the same size for an unknown code, so rows stay aligned", () => {
    const { container } = render(<CountryFlag country="ZZ" />);
    expect(container.querySelector("svg")).toBeNull();
    expect(container.firstElementChild).toHaveClass("aspect-3/2", "w-(--size-step-4)");
    expect(hasCountryFlag("ZZ")).toBe(false);
    expect(hasCountryFlag("default")).toBe(false);
    expect(hasCountryFlag("nl")).toBe(true);
  });

  it("covers the EU, GB, CH, NO and US", () => {
    for (const code of ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "GB", "CH", "NO", "US"]) {
      expect(hasCountryFlag(code), code).toBe(true);
    }
  });

  it("renders its examples", () => {
    expect(meta.component).toBe("CountryFlag");
    for (const example of examples) {
      const { container } = render(example.render());
      expect(container.querySelector('[data-slot="country-flag"]')).not.toBeNull();
      cleanup();
    }
  });
});
