// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { AlertDialog } from "./alert-dialog";

afterEach(cleanup);

describe("AlertDialog", () => {
  it("is an alertdialog named by its title and described by its description", () => {
    render(<AlertDialog isOpen title="Delete project?" description="This cannot be undone." destructive />);
    const dialog = screen.getByRole("alertdialog", { name: "Delete project?" });
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
    expect(document.querySelector('[data-slot="dialog-overlay"]')?.className).toContain("z-confirmation");
  });

  it("uses the danger variant for destructive confirms and focuses Cancel", () => {
    render(<AlertDialog isOpen title="Delete project?" description="Gone for good." destructive />);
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
        destructive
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

  it("reports Escape as a cancel when controlled", () => {
    const onCancel = vi.fn();
    render(<AlertDialog isOpen title="Delete?" description="Really." onCancel={onCancel} />);
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
