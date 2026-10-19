// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./alert-dialog.examples";

afterEach(cleanup);

describe("AlertDialog examples", () => {
  it("provides a compact, focused gallery preview", () => {
    render(<>{meta.preview!()}</>);
    const trigger = screen.getByRole("button", { name: "Delete project" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole("alertdialog", { name: "Delete project?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });
});
