// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createKitContext } from "./create-kit-context";

afterEach(cleanup);

describe("createKitContext", () => {
  it("exposes the provider value and names the provider after the root", () => {
    const [Provider, useThing] = createKitContext<{ label: string }>("Thing");
    expect(Provider.displayName).toBe("ThingProvider");

    function Consumer() {
      const thing = useThing("ThingConsumer");
      return <output data-testid="out">{thing.label}</output>;
    }

    render(
      <Provider value={{ label: "hello" }}>
        <Consumer />
      </Provider>,
    );
    expect(screen.getByTestId("out")).toHaveTextContent("hello");
  });

  it("throws a helpful error without a provider when there is no default", () => {
    const [, useThing] = createKitContext<number>("Counter");

    function Consumer() {
      useThing("CounterValue");
      return null;
    }

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow("CounterValue must be used within Counter");
    consoleError.mockRestore();
  });

  it("falls back to the default value when no provider is present", () => {
    const [, useTheme] = createKitContext("Theme", "light");

    function Consumer() {
      return <output data-testid="out">{useTheme("ThemeConsumer")}</output>;
    }

    render(<Consumer />);
    expect(screen.getByTestId("out")).toHaveTextContent("light");
  });

  it("accepts an explicitly undefined provider value when a default exists", () => {
    const [Provider, useThing] = createKitContext<string | undefined>("Thing", "fallback");

    function Consumer() {
      return <output data-testid="out">{String(useThing("ThingConsumer"))}</output>;
    }

    render(
      <Provider value={undefined}>
        <Consumer />
      </Provider>,
    );
    expect(screen.getByTestId("out")).toHaveTextContent("undefined");
  });
});
