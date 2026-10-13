// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberField } from "./number-field";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("NumberField inputMode", () => {
  it("uses decimal when the format allows fractions (the default format does)", () => {
    render(<NumberField aria-label="Rate" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "decimal");
  });

  it("uses numeric for whole-number formats", () => {
    render(<NumberField aria-label="Count" formatOptions={{ maximumFractionDigits: 0 }} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "numeric");
  });

  it("does not depend on the device, so server and phone render the same attribute", () => {
    vi.spyOn(window.navigator, "platform", "get").mockReturnValue("iPhone");
    vi.spyOn(window.navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)");
    render(<NumberField aria-label="Count" formatOptions={{ maximumFractionDigits: 0 }} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "numeric");
  });

  it("honours an explicit inputMode", () => {
    render(<NumberField aria-label="Delta" inputMode="text" />);
    expect(screen.getByRole("textbox")).toHaveAttribute("inputmode", "text");
  });
});
