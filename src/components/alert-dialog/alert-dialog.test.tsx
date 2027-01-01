// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { AlertDialog } from "./alert-dialog";

afterEach(cleanup);

describe("AlertDialog", () => {
  it("disables confirmation independently while Cancel and re-preview remain usable", () => {
    const onConfirm = vi.fn(), onPreview = vi.fn();
    const view = render(<AlertDialog isOpen isConfirmDisabled closeOnConfirm={false} title="Confirm preview?" description="Review the newest fingerprint." onConfirm={onConfirm}><Button onPress={onPreview}>Preview again</Button></AlertDialog>);
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "Preview again" })).not.toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Preview again" }));
    expect(onPreview).toHaveBeenCalledOnce();
    view.rerender(<AlertDialog isOpen closeOnConfirm={false} title="Confirm preview?" description="Preview is current." onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
  it("disables both actions and Escape during app-owned pending work", () => {
    const onConfirm = vi.fn(), onCancel = vi.fn();
    render(<AlertDialog isOpen isPending title="Save?" description="Wait for persistence." onConfirm={onConfirm} onCancel={onCancel} />);
    for (const button of screen.getAllByRole("button")) { expect(button).toBeDisabled(); fireEvent.click(button); }
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });
  it("leaves a handled save failure open when the app owns successful dismissal", async () => {
    const onOpenChange = vi.fn(), onConfirm = vi.fn(async () => {});
    render(<AlertDialog defaultOpen closeOnConfirm={false} title="Save?" description="Retry if the save fails." onConfirm={onConfirm} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Confirm" })).not.toHaveAttribute("aria-busy", "true"));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
  it("is an alertdialog named by its title and described by its description", () => {
    render(<AlertDialog isOpen title="Delete project?" description="This cannot be undone." danger />);
    const dialog = screen.getByRole("alertdialog", { name: "Delete project?" });
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
    expect(document.querySelector('[data-slot="dialog-overlay"]')?.className).toContain("z-modal");
  });

  it("uses the danger variant for danger confirms and focuses Cancel", () => {
    render(<AlertDialog isOpen title="Delete project?" description="Gone for good." danger />);
    const confirm = screen.getByRole("button", { name: "Delete" });
    expect(confirm).toHaveAttribute("data-variant", "danger");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("confirms and closes inside a DialogTrigger", async () => {
    const onConfirm = vi.fn();
    render(
      <DialogTrigger>
        <Button>Archive</Button>
        <AlertDialog title="Archive?" description="You can restore it later." confirmLabel="Archive" onConfirm={onConfirm} />
      </DialogTrigger>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    const confirm = screen.getAllByRole("button", { name: "Archive" }).at(-1)!;
    expect(confirm).toHaveAttribute("data-variant", "primary");
    fireEvent.click(confirm);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("keeps the dialog open with a loading button while an async confirm runs", async () => {
    let resolve!: () => void;
    const onOpenChange = vi.fn();
    const onCancel = vi.fn();
    render(
      <AlertDialog
        defaultOpen
        title="Delete?"
        description="Really."
        danger
        onCancel={onCancel}
        onOpenChange={onOpenChange}
        onConfirm={() => new Promise<void>((r) => (resolve = r))}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => resolve());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("in hold mode confirms and closes only after the confirm button is held", async () => {
    vi.useFakeTimers();
    try {
      const onConfirm = vi.fn();
      render(
        <AlertDialog defaultOpen danger confirmMode="hold" holdDurationMs={800} title="Delete?" description="Gone." onConfirm={onConfirm} />,
      );
      const confirm = screen.getByRole("button", { name: "Delete" });
      expect(confirm).toHaveAccessibleDescription("Press and hold for 0.8 seconds to confirm.");
      expect(document.querySelector('[data-slot="alert-dialog-hold-hint"]')).toHaveTextContent("Press and hold the button for 0.8 seconds");

      // A quick key tap is not enough…
      fireEvent.keyDown(confirm, { key: "Enter" });
      act(() => void vi.advanceTimersByTime(400));
      fireEvent.keyUp(confirm, { key: "Enter" });
      act(() => void vi.advanceTimersByTime(2000));
      expect(onConfirm).not.toHaveBeenCalled();
      expect(screen.getByRole("alertdialog")).toBeInTheDocument();

      // …holding the full duration is.
      fireEvent.keyDown(confirm, { key: "Enter" });
      act(() => void vi.advanceTimersByTime(800));
      expect(onConfirm).toHaveBeenCalledTimes(1);
      fireEvent.keyUp(confirm, { key: "Enter" });
    } finally {
      vi.useRealTimers();
    }
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("keeps the plain click confirm by default (no hold hint)", () => {
    render(<AlertDialog isOpen title="Delete?" description="Gone." danger />);
    expect(document.querySelector('[data-slot="alert-dialog-hold-hint"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Delete" })).not.toHaveAccessibleDescription();
  });

  it("reports Escape as a cancel when controlled", () => {
    const onCancel = vi.fn();
    render(<AlertDialog isOpen title="Delete?" description="Really." onCancel={onCancel} />);
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("gives focus to the element of finalFocusRef when it closes", async () => {
    function App() {
      const list = useRef<HTMLHeadingElement>(null);
      return <><h2 ref={list} tabIndex={-1}>Files</h2><AlertDialog defaultOpen finalFocusRef={list} title="Delete it?" description="This can't be undone." /></>;
    }
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Files" })).toHaveFocus());
  });

  for (const [kind, fail] of [["rejects", () => Promise.reject(new Error("offline"))], ["throws", () => { throw new Error("offline"); }]] as const) it(`gives the app the error when onConfirm ${kind}, and stays open to try again`, async () => {
    const onError = vi.fn(), onOpenChange = vi.fn(), onConfirm = vi.fn<() => void | Promise<unknown>>(fail);
    render(<AlertDialog defaultOpen title="Send?" description="By email." onConfirm={onConfirm} onError={onError} onOpenChange={onOpenChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(onError).toHaveBeenCalledExactlyOnceWith(new Error("offline")));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    onConfirm.mockImplementation(() => {});
    await waitFor(() => expect(screen.getByRole("button", { name: "Confirm" })).not.toBeDisabled());
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});
