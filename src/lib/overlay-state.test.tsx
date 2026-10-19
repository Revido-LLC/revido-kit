// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { OverlayTriggerStateContext } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { useOverlayState, type OverlayState } from "./overlay-state";

describe("useOverlayState", () => {
  it("follows a controlled isOpen and reports changes without owning them", () => {
    const onOpenChange = vi.fn();
    const { result, rerender } = renderHook(({ isOpen }) => useOverlayState({ isOpen, onOpenChange }), {
      initialProps: { isOpen: false },
    });
    act(() => result.current.open());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(result.current.isOpen).toBe(false);
    rerender({ isOpen: true });
    expect(result.current.isOpen).toBe(true);
  });

  it("keeps its own state when uncontrolled and standalone", () => {
    const { result } = renderHook(() => useOverlayState({ defaultOpen: false }));
    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.close());
    expect(result.current.isOpen).toBe(false);
  });

  it("uses the surrounding DialogTrigger state when not controlled", () => {
    const trigger = { isOpen: true, setOpen: vi.fn() } as unknown as OverlayState;
    const wrapper = ({ children }: { children: ReactNode }) => (
      <OverlayTriggerStateContext.Provider value={trigger}>{children}</OverlayTriggerStateContext.Provider>
    );
    const { result } = renderHook(() => useOverlayState({}), { wrapper });
    expect(result.current).toBe(trigger);
  });
});
