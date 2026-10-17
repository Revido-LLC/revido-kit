// @vitest-environment jsdom
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { ReactNode } from "react";
import type { AmountFormatOptions } from "../../index";
import { KitProvider } from "../../providers/kit-provider";
import { Amount, useAmountFormatter } from "./amount";
import { formatAmount } from "./format-amount";

// This hook harness verifies that the formatter follows React Aria's provider locale.
function FormatterProbe() {
  const format = useAmountFormatter({ format: { style: "currency", currency: "EUR" } });
  return <output>{format(1234.5)}</output>;
}

afterEach(cleanup);

describe("Amount", () => {
  it("formats the signDisplay matrix with U+2212 for negatives", () => {
    const cases = [
      ["auto", -5, "−5"], ["auto", 0, "0"], ["auto", 5, "5"],
      ["exceptZero", -5, "−5"], ["exceptZero", 0, "0"], ["exceptZero", 5, "+5"],
      ["always", -5, "−5"], ["always", 0, "+0"], ["always", 5, "+5"],
      ["never", -5, "5"], ["never", 0, "0"], ["never", 5, "5"],
    ] as const;
    for (const [signDisplay, value, text] of cases) {
      const { container, unmount } = render(<Amount value={value} signDisplay={signDisplay} />);
      expect(container.textContent).toBe(text);
      unmount();
    }
  });

  it("normalises negative zero and values that round to zero", () => {
    const { rerender } = render(<Amount value={-0} />);
    const el = document.querySelector('[data-slot="amount"]')!;
    expect(el.textContent).toBe("0");
    expect(el).toHaveAttribute("data-sign", "zero");
    rerender(<Amount value={-0.004} />);
    expect(el.textContent).toBe("0");
    expect(el).toHaveAttribute("data-sign", "zero");
  });

  it("places the typographic minus before a currency symbol", () => {
    render(<KitProvider locale="en-US"><Amount value={-5} format={{ style: "currency", currency: "USD" }} /></KitProvider>);
    expect(screen.getByText("−$5.00")).toBeTruthy();
  });

  it("uses the provider locale unless the locale prop overrides it", () => {
    const { rerender } = render(<KitProvider locale="nl-NL"><Amount value={1234.5} format={{ style: "currency", currency: "EUR" }} /></KitProvider>);
    expect(screen.getByText("€ 1.234,50")).toBeTruthy();
    rerender(<KitProvider locale="nl-NL"><Amount value={1234.5} locale="en-US" format={{ style: "currency", currency: "EUR" }} /></KitProvider>);
    expect(screen.getByText("€1,234.50")).toBeTruthy();
  });

  it("formats minor units using the currency's fraction digits and rejects non-integers", () => {
    const { rerender } = render(<Amount value={48250} minorUnits format={{ style: "currency", currency: "USD" }} locale="en-US" />);
    expect(screen.getByText("$482.50")).toBeTruthy();
    rerender(<Amount value={4825} minorUnits format={{ style: "currency", currency: "JPY" }} locale="en-US" />);
    expect(screen.getByText("¥4,825")).toBeTruthy();
    rerender(<Amount value={1234} minorUnits format={{ style: "currency", currency: "KWD" }} locale="en-US" />);
    expect(document.querySelector('[data-slot="amount"]')?.textContent).toBe("KWD 1.234");
    expect(() => render(<Amount value={1.5} minorUnits format={{ style: "currency", currency: "USD" }} />)).toThrow(RangeError);
    expect(() => render(<Amount value={10} minorUnits format={{ style: "decimal" }} />)).toThrow(RangeError);
  });

  it("applies sign and explicit tone classes", () => {
    const { rerender } = render(<Amount value={6} tone="sign" />);
    const el = document.querySelector('[data-slot="amount"]')!;
    expect(el).toHaveClass("text-success");
    rerender(<Amount value={-1.5} tone="sign" />);
    expect(el).toHaveClass("text-destructive");
    rerender(<Amount value={0} tone="sign" />);
    expect(el).toHaveClass("text-foreground-secondary");
    const toneClasses = [
      ["default", "text-foreground"], ["secondary", "text-foreground-secondary"],
      ["primary", "text-primary-text"], ["success", "text-success"],
      ["warning", "text-warning"], ["danger", "text-destructive"],
    ] as const;
    for (const [tone, className] of toneClasses) {
      rerender(<Amount value={1} tone={tone} />);
      expect(el).toHaveClass(className);
    }
  });

  it("throws for non-finite values and renders an accessible fallback for null", () => {
    expect(() => render(<Amount value={Number.NaN} />)).toThrow(RangeError);
    expect(() => render(<Amount value={Infinity} />)).toThrow(RangeError);
    render(<Amount value={null} />);
    expect(screen.getByText("—")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("Not available")).toHaveClass("sr-only");
  });

  it("renders a unit suffix and omits it for missing values", () => {
    const { rerender } = render(<Amount value={92} unit="pts" />);
    expect(document.querySelector('[data-slot="amount-unit"]')?.textContent).toBe("pts");
    rerender(<Amount value={null} unit="pts" />);
    expect(document.querySelector('[data-slot="amount-unit"]')).toBeNull();
  });

  it("uses an accessible label while hiding the visible amount", () => {
    render(<Amount value={-5} accessibleLabel="five units below zero" />);
    const visible = screen.getByText("−5");
    expect(visible).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("five units below zero")).toHaveClass("sr-only");
  });

  it("formats consistently through formatAmount outside React", () => {
    expect(formatAmount(-1.5, { locale: "en-US", signDisplay: "exceptZero" })).toBe("−1.5");
    const { container } = render(<Amount value={-1.5} locale="en-US" signDisplay="exceptZero" />);
    expect(container.textContent).toBe(formatAmount(-1.5, { locale: "en-US", signDisplay: "exceptZero" }));
  });

  it("useAmountFormatter reads the provider locale", () => {
    render(<KitProvider locale="nl-NL"><FormatterProbe /></KitProvider>);
    expect(screen.getByText("€ 1.234,50")).toBeTruthy();
  });

  it("accepts minimumFractionDigits above the default maximum", () => {
    expect(formatAmount(1.5, { locale: "en-US", format: { style: "currency", currency: "USD", minimumFractionDigits: 3 } })).toBe("$1.500");
    expect(formatAmount(1.5, { locale: "en-US", format: { minimumFractionDigits: 3 } })).toBe("1.500");
    expect(formatAmount(0.12345, { locale: "en-US", format: { style: "percent", minimumFractionDigits: 3 } })).toBe("12.345%");
    expect(formatAmount(0.5, { locale: "en-US", format: { style: "percent", minimumFractionDigits: 3 } })).toBe("50.000%");
    // The default maximum of 2 still applies when the minimum is within it.
    expect(formatAmount(1.23456, { locale: "en-US", format: { minimumFractionDigits: 1 } })).toBe("1.23");
  });

  it("formats minorUnits without a locale using the runtime default", () => {
    expect(formatAmount(1234, { minorUnits: true, format: { style: "currency", currency: "JPY" } })).toBe(
      new Intl.NumberFormat(undefined, { style: "currency", currency: "JPY" }).format(1234),
    );
    expect(formatAmount(1234, { locale: "en-US", minorUnits: true, format: { style: "currency", currency: "USD" } })).toBe("$12.34");
  });

  it("forwards ref, DOM props and className onto the root span", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Amount ref={ref} value={5} tone="success" data-testid="amt" aria-label="five" className="text-xl" />);
    const el = document.querySelector('[data-slot="amount"]')!;
    expect(ref.current).toBe(el);
    expect(el).toHaveAttribute("data-testid", "amt");
    expect(el).toHaveAttribute("aria-label", "five");
    const classes = el.className.split(" ");
    expect(classes.indexOf("text-xl")).toBeGreaterThan(classes.indexOf("text-success"));
  });

  it("forwards ref, DOM props and className in the null-value branch", () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Amount ref={ref} value={null} data-testid="amt" aria-label="none" className="text-xl" />);
    const el = document.querySelector('[data-slot="amount"]')!;
    expect(ref.current).toBe(el);
    expect(el).toHaveAttribute("data-testid", "amt");
    expect(el).toHaveAttribute("aria-label", "none");
    expect(el).toHaveClass("tabular-nums", "text-xl");
  });
});

describe("Amount polish", () => {
  it("keeps a space between the value and the unit in the accessible text", () => {
    render(<button type="button"><Amount value={92} unit="pts" /></button>);
    expect(screen.getByRole("button", { name: "92 pts" })).toBeInTheDocument();
  });

  it("exports the formatter options type as AmountFormatOptions", () => {
    expectTypeOf(formatAmount).parameter(1).toEqualTypeOf<AmountFormatOptions | undefined>();
    const options: AmountFormatOptions = { locale: "en-US", format: { style: "currency", currency: "USD" }, signDisplay: "always" };
    expect(formatAmount(5, options)).toBe("+$5.00");
  });

  it("returns the same formatter while its inputs are unchanged", () => {
    const wrapper = ({ children, locale }: { children: ReactNode; locale: string }) => <KitProvider locale={locale} motion={false}>{children}</KitProvider>;
    const { result, rerender } = renderHook(
      ({ currency }: { currency: string; locale: string }) => useAmountFormatter({ format: { style: "currency", currency }, signDisplay: "exceptZero" }),
      { initialProps: { currency: "EUR", locale: "en-US" }, wrapper: ({ children }) => wrapper({ children, locale: "en-US" }) },
    );
    const first = result.current;
    rerender({ currency: "EUR", locale: "en-US" });
    expect(result.current).toBe(first);
    rerender({ currency: "USD", locale: "en-US" });
    expect(result.current).not.toBe(first);
    expect(result.current(5)).toBe("+$5.00");
  });

  it("returns a new formatter when the provider locale changes", () => {
    let locale = "en-US";
    const { result, rerender } = renderHook(() => useAmountFormatter({ format: { style: "currency", currency: "EUR" } }), {
      wrapper: ({ children }) => <KitProvider locale={locale} motion={false}>{children}</KitProvider>,
    });
    const first = result.current;
    expect(first(1234.5)).toBe("€1,234.50");
    locale = "nl-NL";
    rerender();
    expect(result.current).not.toBe(first);
    expect(result.current(1234.5)).toMatch(/^€\s1\.234,50$/);
  });

  it("builds the digit map once per locale", () => {
    formatAmount(1, { locale: "ar-EG" });
    // The digit map is the only formatter built without grouping; count its formatToParts calls.
    const spy = vi.spyOn(Intl.NumberFormat.prototype, "formatToParts");
    try {
      formatAmount(2, { locale: "ar-EG" });
      formatAmount(-0.001, { locale: "ar-EG" });
      const digitMapCalls = spy.mock.contexts.filter((formatter) => (formatter as Intl.NumberFormat).resolvedOptions().useGrouping === false);
      expect(digitMapCalls).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });

  it("shows a neutral zero for tone sign when a value rounds to zero", () => {
    const { container, rerender } = render(<Amount value={-0.004} tone="sign" signDisplay="exceptZero" />);
    const el = container.querySelector('[data-slot="amount"]')!;
    expect(el.textContent).toBe("0");
    expect(el).toHaveAttribute("data-sign", "zero");
    expect(el).toHaveClass("text-foreground-secondary");
    expect(el).not.toHaveClass("text-destructive");
    rerender(<Amount value={0.004} tone="sign" signDisplay="exceptZero" />);
    expect(el.textContent).toBe("0");
    expect(el).not.toHaveClass("text-success");
  });

  it("shows +0, never a minus, for signDisplay always with a rounded-zero negative", () => {
    const { container } = render(<Amount value={-0.004} signDisplay="always" />);
    const el = container.querySelector('[data-slot="amount"]')!;
    expect(el.textContent).toBe("+0");
    expect(el).toHaveAttribute("data-sign", "zero");
  });

  it("announces a string fallback as written", () => {
    render(<button type="button"><Amount value={null} fallback="Pending" /></button>);
    expect(screen.getByRole("button", { name: "Pending" })).toBeInTheDocument();
    expect(screen.queryByText("Not available")).toBeNull();
  });

  it("announces accessibleLabel for an empty value too", () => {
    render(<button type="button"><Amount value={undefined} fallback="—" accessibleLabel="No payment yet" /></button>);
    expect(screen.getByRole("button", { name: "No payment yet" })).toBeInTheDocument();
  });

  it("announces fallbackLabel for the default or a non-string fallback", () => {
    const { rerender } = render(<button type="button"><Amount value={null} /></button>);
    expect(screen.getByRole("button", { name: "Not available" })).toBeInTheDocument();
    rerender(<button type="button"><Amount value={null} fallback={<em>n/a</em>} fallbackLabel="Niet beschikbaar" /></button>);
    expect(screen.getByRole("button", { name: "Niet beschikbaar" })).toBeInTheDocument();
    expect(screen.getByText("n/a").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
  });

  it("announces fallbackLabel when the string fallback is empty or blank", () => {
    const { rerender } = render(<button type="button"><Amount value={null} fallback="" /></button>);
    expect(screen.getByRole("button", { name: "Not available" })).toBeInTheDocument();
    rerender(<button type="button"><Amount value={null} fallback="  " fallbackLabel="Niet beschikbaar" /></button>);
    expect(screen.getByRole("button", { name: "Niet beschikbaar" })).toBeInTheDocument();
  });

  it("colours tone sign by the value's sign, even when signDisplay hides the sign", () => {
    const { container } = render(<Amount value={-5} tone="sign" signDisplay="never" />);
    const el = container.querySelector('[data-slot="amount"]')!;
    expect(el.textContent).toBe("5");
    expect(el).toHaveAttribute("data-sign", "negative");
    expect(el).toHaveClass("text-destructive");
  });
});
