// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { KitThemeScope } from "../../providers/kit-theme-scope";
import { createKitThemeSnapshot } from "../../tokens";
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

  it("opens in the theme of the place that asks", async () => {
    render(<KitProvider motion={false}><KitThemeScope theme={createKitThemeSnapshot(undefined, "dark")}><App /></KitThemeScope></KitProvider>);
    void ask();
    expect((await screen.findByRole("alertdialog")).closest("[data-slot=kit-theme-portals]")).not.toBeNull();
  });

  it("answers false when the app goes away, also in StrictMode", async () => {
    const { unmount } = render(<StrictMode><KitProvider motion={false}><App /></KitProvider></StrictMode>);
    const answered = vi.fn();
    const answer = ask().then(answered);
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(answered).not.toHaveBeenCalled();
    unmount();
    await answer;
    expect(answered).toHaveBeenCalledWith(false);
  });

  it("stops its closing timer when the app goes away while it closes", async () => {
    const start = vi.spyOn(globalThis, "setTimeout"), stop = vi.spyOn(globalThis, "clearTimeout");
    const { unmount } = show();
    const answer = ask();
    press("Cancel");
    await expect(answer).resolves.toBe(false);
    const timer = start.mock.results[start.mock.calls.findIndex(([, delay]) => delay === 400)]!.value;
    unmount();
    expect(stop).toHaveBeenCalledWith(timer);
    vi.restoreAllMocks();
  });

  it("says that it needs KitProvider", () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<App />)).toThrow("useConfirm needs a KitProvider around the app");
    quiet.mockRestore();
  });

  it("stays open when the work fails, says so, and tries again", async () => {
    show();
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const failure = new Error("offline");
    const onConfirm = vi.fn().mockRejectedValueOnce(failure).mockResolvedValueOnce(undefined);
    const answered = vi.fn();
    void ask({ onConfirm }).then(answered);
    press("Confirm");
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't complete the action. Try again.");
    expect(quiet).toHaveBeenCalledWith(failure);
    quiet.mockRestore();
    const confirmButton = screen.getByRole("button", { name: "Confirm" });
    expect(confirmButton).not.toBeDisabled();
    expect(answered).not.toHaveBeenCalled();
    press("Confirm");
    await waitFor(() => expect(answered).toHaveBeenCalledWith(true));
    expect(onConfirm).toHaveBeenCalledTimes(2);
    await isGone();
  });

  it("hands the error to the app, also of work that throws at once", async () => {
    show();
    const failure = new Error("offline"), onError = vi.fn();
    const answer = ask({ onConfirm: () => { throw failure; }, onError });
    press("Confirm");
    await waitFor(() => expect(onError).toHaveBeenCalledWith(failure));
    expect(screen.queryByRole("alert")).toBeNull();
    press("Cancel");
    await expect(answer).resolves.toBe(false);
  });
});
