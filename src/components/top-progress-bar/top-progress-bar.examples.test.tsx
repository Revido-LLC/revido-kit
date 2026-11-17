// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { meta } from "./top-progress-bar.examples";

afterEach(cleanup);

describe(`${meta.component} examples`, () => {
  it("provides a compact, meaningful preview", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(meta.preview!());
      expect(screen.getAllByRole("button")).toHaveLength(1);
      fireEvent.click(screen.getByRole("button", { name: "Load page" }));
      act(() => vi.advanceTimersByTime(130));
      expect(screen.getByRole("progressbar", { name: "Loading" })).not.toHaveClass("absolute", "fixed");
      expect(container.querySelector('[data-slot="top-progress-bar"]')?.parentElement).toHaveClass("absolute", "z-toast");
      act(() => vi.advanceTimersByTime(1500));
      act(() => vi.advanceTimersByTime(200));
      act(() => vi.advanceTimersByTime(250));
      expect(screen.queryByRole("progressbar")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
