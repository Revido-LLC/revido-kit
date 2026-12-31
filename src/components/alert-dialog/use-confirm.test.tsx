// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Button } from "../button/button";
import { useConfirm, type Confirm, type ConfirmOptions } from "./use-confirm";

afterEach(cleanup);

const question = { title: "Delete it?", description: "This can't be undone." };
let confirm: Confirm;
function App() {
  confirm = useConfirm();
  return <Button onPress={() => void confirm(question)}>Delete</Button>;
}
const show = () => render(<KitProvider motion={false}><App /></KitProvider>);
function ask(options: Partial<ConfirmOptions> = {}) {
  let answer!: Promise<boolean>;
  act(() => { answer = confirm({ ...question, ...options }); });
  return answer;
}
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const isGone = () => waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

describe("useConfirm", () => {
  it("answers true, false for Cancel and false for Escape", async () => {
    show();
    const yes = ask({ danger: true });
    expect(await screen.findByRole("alertdialog", { name: "Delete it?" })).toHaveTextContent("This can't be undone.");
    press("Delete");
    await expect(yes).resolves.toBe(true);
    await isGone();
    const no = ask();
    press("Cancel");
    await expect(no).resolves.toBe(false);
    await isGone();
    const escaped = ask();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await expect(escaped).resolves.toBe(false);
    await isGone();
  });

  it("stays open until the work is done", async () => {
    show();
    let finish!: () => void;
    const answered = vi.fn();
    void ask({ onConfirm: () => new Promise<void>((resolve) => { finish = resolve; }) }).then(answered);
    press("Confirm");
    await act(async () => undefined);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(answered).not.toHaveBeenCalled();
    await act(async () => finish());
    expect(answered).toHaveBeenCalledWith(true);
    await isGone();
  });

  it("asks two questions one on top of the other, each with its own answer", async () => {
    show();
    const first = ask({ title: "First?" });
    const second = ask({ title: "Second?" });
    expect(await screen.findByRole("alertdialog", { name: "Second?" })).toBeInTheDocument();
    press("Confirm");
    await expect(second).resolves.toBe(true);
    await waitFor(() => expect(screen.queryByText("Second?")).toBeNull());
    press("Cancel");
    await expect(first).resolves.toBe(false);
  });

  it("says that it needs KitProvider", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<App />)).toThrow("useConfirm needs a KitProvider around the app");
    quiet.mockRestore();
  });
});
