// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ModalPortalProvider } from "./modal-portal";
import { useModalPortalContainer, useModalWidth, useOverlayPlacement } from "./overlay";

afterEach(cleanup);

function Probe() {
  const placement = useOverlayPlacement();
  const container = useModalPortalContainer();
  const width = useModalWidth();
  return (
    <output
      data-testid="probe"
      data-container={container?.getAttribute("data-slot") ?? ""}
      data-width={width ?? ""}
      data-padding={placement.containerPadding ?? ""}
    />
  );
}

describe("ModalPortalProvider", () => {
  it("hands floating layers a click-through host that covers the viewport from its origin", () => {
    function Panel() {
      return (
        <div data-testid="panel">
          <ModalPortalProvider panel={document.body}><Probe /></ModalPortalProvider>
        </div>
      );
    }
    render(<Panel />);
    const host = document.querySelector('[data-slot="overlay-host"]')!;
    expect(host).toBeTruthy();
    // fixed + inset-0 puts the host's origin at the viewport's, which is what React Aria's shift maths assumes;
    // pointer-events-none keeps the panel usable underneath, `*:pointer-events-auto` lets layers inside take clicks.
    expect(host).toHaveClass("fixed", "inset-0", "pointer-events-none", "*:pointer-events-auto");
    expect(screen.getByTestId("probe")).toHaveAttribute("data-container", "overlay-host");
    expect(screen.getByTestId("probe")).toHaveAttribute("data-padding", "12");
  });

  it("publishes the panel width so layers cap themselves to the drawer", () => {
    const panel = document.createElement("div");
    panel.getBoundingClientRect = () => ({ width: 480, height: 600, x: 0, y: 0, top: 0, left: 0, right: 480, bottom: 600, toJSON: () => ({}) });
    render(<ModalPortalProvider panel={panel}><Probe /></ModalPortalProvider>);
    expect(screen.getByTestId("probe")).toHaveAttribute("data-width", "480");
    // The host narrows the viewport cap to the panel width minus the edge margin on both sides, so every layer's
    // existing `max-w-(--popover-viewport-max)` shrinks to the drawer.
    expect((document.querySelector('[data-slot="overlay-host"]') as HTMLElement).style.getPropertyValue("--popover-viewport-max")).toBe("456px");
  });

  it("keeps a layer's margin from a floating drawer's edge by adding the drawer's own inset", () => {
    const drawer = document.createElement("div");
    drawer.style.cssText = "position: fixed; top: 12px; right: 12px; bottom: 12px;";
    render(<ModalPortalProvider panel={drawer}><Probe /></ModalPortalProvider>);
    // 12px base padding + the drawer's 12px inset: the layer stays 12px inside the drawer, not on its border.
    expect(screen.getByTestId("probe")).toHaveAttribute("data-padding", "24");
  });

  it("adds nothing for a centred dialog, which is far from every viewport edge", () => {
    const dialog = document.createElement("div");
    dialog.style.cssText = "position: relative;";
    render(<ModalPortalProvider panel={dialog}><Probe /></ModalPortalProvider>);
    expect(screen.getByTestId("probe")).toHaveAttribute("data-padding", "12");
  });

  it("is absent outside a modal: layers fall back to the page and the viewport", () => {
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveAttribute("data-container", "");
    expect(screen.getByTestId("probe")).toHaveAttribute("data-width", "");
    expect(screen.getByTestId("probe")).toHaveAttribute("data-padding", "");
  });
});
