// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ImageViewer, ImageViewerCounter, ImageViewerTrigger, type ImageViewerItem } from "./image-viewer";

afterEach(cleanup);

const ITEMS: ImageViewerItem[] = [
  { src: "/photos/lobby.jpg", alt: "Lobby", caption: "The lobby at dusk" },
  { src: "/photos/roof.jpg", alt: "Roof terrace" },
  { src: "/photos/studio.jpg", alt: "Studio", caption: "Where the work happens" },
];

function renderViewer(props: { defaultIndex?: number } = {}) {
  return render(
    <ImageViewer items={ITEMS} {...props}>
      <ImageViewerTrigger>Open gallery</ImageViewerTrigger>
    </ImageViewer>,
  );
}

describe("ImageViewer", () => {
  it("renders its trigger as a semantic button", () => {
    renderViewer();
    const trigger = screen.getByRole("button", { name: "Open gallery" });
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger).toHaveAttribute("type", "button");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves focus inside the dialog when it opens", async () => {
    renderViewer();
    const trigger = screen.getByRole("button", { name: "Open gallery" });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => {
      expect(document.activeElement).not.toBe(document.body);
      expect(dialog.contains(document.activeElement)).toBe(true);
    });
  });

  it("wraps forward and backward with the arrow keys", async () => {
    renderViewer();
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    const dialog = await screen.findByRole("dialog");
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowRight" });
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "ArrowLeft" });
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
  });

  it("closes only the lightbox on Escape", async () => {
    renderViewer();
    const trigger = screen.getByRole("button", { name: "Open gallery" });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(trigger).toBeInTheDocument();
  });

  it("opens at a specific image and shows its counter", async () => {
    render(
      <ImageViewer items={ITEMS} defaultIndex={1}>
        <ImageViewerTrigger index={2}>Third photo</ImageViewerTrigger>
      </ImageViewer>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Third photo" }));
    expect(await screen.findByText("3 / 3")).toBeInTheDocument();
  });

  it("renders the counter as 2 / 3 for the second of three images", async () => {
    render(
      <ImageViewer items={ITEMS} defaultIndex={1}>
        <ImageViewerTrigger>Open gallery</ImageViewerTrigger>
        <ImageViewerCounter />
      </ImageViewer>,
    );
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("puts the overlay on the modal layer without a hardcoded z-index", async () => {
    renderViewer();
    fireEvent.click(screen.getByRole("button", { name: "Open gallery" }));
    await screen.findByRole("dialog");
    const overlay = document.querySelector('[data-slot="image-viewer-overlay"]');
    expect(overlay).toHaveClass("z-modal");
    expect(overlay?.className).not.toMatch(/z-\[|\bz-\d/);
    expect(overlay?.getAttribute("style") ?? "").not.toContain("z-index");
  });
});
