// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileDropZone } from "./file-drop-zone";

import { KitProvider } from "../../providers/kit-provider";

afterEach(cleanup);
const buildFile = (name = "plan.pdf", type = "application/pdf", size = 4) => new File([new Uint8Array(size)], name, { type });
function choose(container: HTMLElement, files: File[]) { fireEvent.change(container.querySelector('input[type="file"]')!, { target: { files } }); }

describe("FileDropZone", () => {
  it("localizes chooser names, help and validation alerts", () => {
    const onFiles = vi.fn();
    const { container } = render(<KitProvider motion={false} messages={{ "Choose files": "Bestanden kiezen", "Choose files for {label}": "Bestanden kiezen voor {label}", "{label} errors": "Fouten bij {label}", "Choose only one file.": "Kies één bestand.", "Accepted: {types}. ": "Toegestaan: {types}. " }}>
      <FileDropZone label="Bijlagen" multiple={false} accept={[".pdf"]} onFiles={onFiles} />
    </KitProvider>);
    expect(screen.getByRole("button", { name: "Bestanden kiezen voor Bijlagen" })).toHaveTextContent("Bestanden kiezen");
    expect(screen.getByRole("button", { name: "Bestanden kiezen voor Bijlagen" })).toHaveAccessibleDescription("Toegestaan: .pdf.");
    choose(container, [buildFile(), buildFile("other.pdf")]);
    expect(screen.getByRole("alert", { name: "Fouten bij Bijlagen" })).toHaveTextContent("Kies één bestand.");
    expect(onFiles).not.toHaveBeenCalled();
  });
  it("labels the chooser and forwards valid files including case-insensitive extensions", () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropZone label="Attachments" accept={[".pdf"]} maxSize={10} onFiles={onFiles} />);
    expect(screen.getByRole("button", { name: "Choose files for Attachments" })).toBeEnabled();
    expect(container.querySelector('input[type="file"]')).toHaveAttribute("accept", ".pdf");
    expect(container.querySelector('input[type="file"]')).toHaveAttribute("multiple");
    const files = [buildFile("PLAN.PDF")];
    choose(container, files);
    expect(onFiles).toHaveBeenCalledExactlyOnceWith(files);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("button", { name: "Choose files for Attachments" })).toHaveAccessibleDescription(/Accepted: .pdf.*Maximum 10 B per file/);
  });
  it("rejects an invalid batch atomically and clears errors after a valid selection", () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropZone label="Attachments" accept={["image/*"]} maxSize={5} onFiles={onFiles} />);
    choose(container, [buildFile("valid.png", "image/png"), buildFile("bad.pdf", "application/pdf", 6)]);
    expect(onFiles).not.toHaveBeenCalled();
    expect(screen.getByRole("alert", { name: "Attachments errors" })).toHaveTextContent("bad.pdf: file type is not accepted");
    expect(screen.getByRole("alert")).toHaveTextContent("bad.pdf: larger than 5 B.");
    expect(screen.getByRole("button", { name: "Choose files for Attachments" })).toHaveAccessibleDescription(/bad.pdf/);
    choose(container, [buildFile("valid.png", "image/png", 5)]);
    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("writes the size limit as people read it, also in an app that still translates the earlier messages", () => {
    const zone = <FileDropZone label="Import" maxSize={5_000_000} onFiles={vi.fn()} />;
    const { rerender } = render(<KitProvider motion={false} locale="en-US">{zone}</KitProvider>);
    const button = () => screen.getByRole("button", { name: "Choose files for Import" });
    expect(button()).toHaveAccessibleDescription("All file types. Maximum 5 MB per file.");
    rerender(<KitProvider motion={false} messages={{ "Maximum {maxSize} bytes per file.": "Maximaal {maxSize} bytes." }}>{zone}</KitProvider>);
    expect(button()).toHaveAccessibleDescription("All file types. Maximaal 5000000 bytes.");
    rerender(<KitProvider motion={false} messages={{ "Maximum {maxSize} bytes per file.": "Maximaal {maxSize} bytes.", "Maximum {size} per file.": "Maximaal {size}." }}>{zone}</KitProvider>);
    expect(button()).toHaveAccessibleDescription("All file types. Maximaal 5 MB.");
  });
  it("enforces single selection and ignores canceled selections", () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropZone label="Import" multiple={false} onFiles={onFiles} />);
    expect(container.querySelector('input[type="file"]')).not.toHaveAttribute("multiple");
    choose(container, []);
    expect(onFiles).not.toHaveBeenCalled();
    choose(container, [buildFile(), buildFile("other.pdf")]);
    expect(screen.getByRole("alert")).toHaveTextContent("Choose only one file");
    expect(onFiles).not.toHaveBeenCalled();
  });
  it("opens the chooser with Enter and blocks disabled selections", () => {
    const onFiles = vi.fn();
    const { container, rerender } = render(<FileDropZone label="Import" onFiles={onFiles} />);
    const click = vi.spyOn(container.querySelector<HTMLInputElement>('input[type="file"]')!, "click");
    const button = screen.getByRole("button", { name: "Choose files for Import" });
    act(() => button.focus());
    fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
    fireEvent.keyUp(button, { key: "Enter", code: "Enter" });
    expect(click).toHaveBeenCalledTimes(1);
    rerender(<FileDropZone label="Import" isDisabled onFiles={onFiles} />);
    expect(button).toBeDisabled();
    choose(container, [buildFile()]);
    expect(onFiles).not.toHaveBeenCalled();
  });
  it("accepts file drop data through React Aria", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropZone label="Import" accept={["application/pdf"]} onFiles={onFiles} />);
    const file = buildFile();
    const zone = container.querySelector('[data-slot="file-drop-zone"]')!;
    const dataTransfer = { types: ["Files"], files: [file], items: [{ kind: "file", type: file.type, getAsFile: () => file }], dropEffect: "copy", effectAllowed: "all", getData: () => "" };
    fireEvent.dragEnter(zone, { dataTransfer });
    fireEvent.dragOver(zone, { dataTransfer });
    await act(async () => { fireEvent.drop(zone, { dataTransfer }); });
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  });

  it("gives the chooser pressed feedback and dims the zone while reading dropped files", async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileDropZone label="Import" accept={["application/pdf"]} onFiles={onFiles} />);
    const zone = container.querySelector<HTMLElement>('[data-slot="file-drop-zone"]')!;
    const button = screen.getByRole("button", { name: "Choose files for Import" });
    expect(button).toHaveClass("pressed:bg-background-active", "duration-(--duration-fast)", "motion-reduce:transition-none");
    expect(zone).toHaveClass("transition-opacity", "motion-reduce:transition-none");
    const file = buildFile();
    const dataTransfer = { types: ["Files"], files: [file], items: [{ kind: "file", type: file.type, getAsFile: () => file }], dropEffect: "copy", effectAllowed: "all", getData: () => "" };
    fireEvent.dragEnter(zone, { dataTransfer });
    fireEvent.dragOver(zone, { dataTransfer });
    fireEvent.drop(zone, { dataTransfer });
    expect(zone).toHaveClass("opacity-70");
    expect(button).toBeDisabled();
    await act(async () => {});
    expect(zone).not.toHaveClass("opacity-70");
    expect(button).toBeEnabled();
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([file]);
  });
});
