// jest-dom matchers (toBeChecked, toBeDisabled, toHaveAttribute …) for component tests.
import "@testing-library/jest-dom/vitest";

// jsdom has no layout APIs; cmdk (Command, FilterBar, DisplayOptions) and
// react-resizable-panels call them. Only stub when missing (jsdom envs).
if (typeof window !== "undefined") {
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
