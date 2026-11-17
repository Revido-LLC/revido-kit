// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitMessagesProvider } from "../../providers/kit-messages";
import { OneTimeCodeField } from "./one-time-code-field";

afterEach(cleanup);

const boxes = () => screen.getAllByRole("textbox") as HTMLInputElement[];
const values = () => boxes().map((box) => box.value).join("");
const type = (text: string) => {
  for (const key of text) fireEvent.keyDown(document.activeElement!, { key });
};
const paste = (box: HTMLElement, text: string) =>
  fireEvent.paste(box, { clipboardData: { getData: () => text } });

describe("OneTimeCodeField", () => {
  it("renders one labelled group with a named box per digit", () => {
    render(<OneTimeCodeField label="Authentication code" description="From your app" />);
    const group = screen.getByRole("group", { name: "Authentication code" });
    expect(group).toHaveAccessibleDescription("From your app");
    expect(boxes()).toHaveLength(6);
    expect(screen.getByRole("textbox", { name: "Digit 1 of 6" })).toHaveAttribute("autocomplete", "one-time-code");
    expect(screen.getByRole("textbox", { name: "Digit 6 of 6" })).toHaveAttribute("inputmode", "numeric");
  });

  it("advances focus while typing and ignores letters", () => {
    const onChange = vi.fn();
    render(<OneTimeCodeField aria-label="Code" onChange={onChange} />);
    boxes()[0]!.focus();
    type("1a2");
    expect(values()).toBe("12");
    expect(document.activeElement).toBe(boxes()[2]);
    expect(onChange).toHaveBeenLastCalledWith("12");
    type("2");
    expect(values()).toBe("122");
  });

  it("fills every box when a full code is pasted into any box, dropping separators", () => {
    const onComplete = vi.fn();
    render(<OneTimeCodeField aria-label="Code" defaultValue="9" onComplete={onComplete} />);
    paste(boxes()[1]!, "123 456");
    expect(values()).toBe("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
    expect(document.activeElement).toBe(boxes()[5]);
  });

  it("accepts a whole code autofilled into the first box (touch keyboards)", () => {
    render(<OneTimeCodeField aria-label="Code" />);
    fireEvent.change(boxes()[0]!, { target: { value: "654321" } });
    expect(values()).toBe("654321");
  });

  it("goes back on Backspace in an empty box and moves with the arrow keys", () => {
    render(<OneTimeCodeField aria-label="Code" defaultValue="123" />);
    boxes()[3]!.focus();
    fireEvent.keyDown(boxes()[3]!, { key: "Backspace" });
    expect(values()).toBe("12");
    expect(document.activeElement).toBe(boxes()[2]);
    fireEvent.keyDown(boxes()[2]!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(boxes()[1]);
    fireEvent.keyDown(boxes()[1]!, { key: "Backspace" });
    expect(values()).toBe("1");
    expect(document.activeElement).toBe(boxes()[1]);
    fireEvent.keyDown(boxes()[1]!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(boxes()[1]);
  });

  it("lands on the first empty box when a later box is focused", () => {
    render(<OneTimeCodeField aria-label="Code" defaultValue="12" />);
    boxes()[5]!.focus();
    expect(document.activeElement).toBe(boxes()[2]);
  });

  it("fires onComplete once per completion", () => {
    const onComplete = vi.fn();
    render(<OneTimeCodeField aria-label="Code" length={4} onComplete={onComplete} />);
    boxes()[0]!.focus();
    type("1234");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("1234");
    fireEvent.keyDown(boxes()[3]!, { key: "Backspace" });
    expect(onComplete).toHaveBeenCalledTimes(1);
    type("9");
    expect(onComplete).toHaveBeenCalledTimes(2);
    expect(onComplete).toHaveBeenLastCalledWith("1239");
  });

  it("follows a controlled value and can be reset by its owner", () => {
    function Controlled() {
      const [code, setCode] = useState("12");
      return (
        <>
          <OneTimeCodeField aria-label="Code" value={code} onChange={setCode} />
          <button type="button" onClick={() => setCode("")}>Reset</button>
        </>
      );
    }
    render(<Controlled />);
    expect(values()).toBe("12");
    boxes()[2]!.focus();
    type("3");
    expect(values()).toBe("123");
    fireEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(values()).toBe("");
  });

  it("does not change a controlled value its owner rejects", () => {
    render(<OneTimeCodeField aria-label="Code" value="1" onChange={() => {}} />);
    boxes()[1]!.focus();
    type("2");
    expect(values()).toBe("1");
  });

  it("disables every box and the hidden form value", () => {
    const { container } = render(<OneTimeCodeField aria-label="Code" name="otp" defaultValue="123456" isDisabled />);
    for (const box of boxes()) expect(box).toBeDisabled();
    expect(container.querySelector("[data-slot=one-time-code-field]")).toHaveAttribute("data-disabled", "true");
    expect(container.querySelector("input[type=hidden]")).toBeDisabled();
  });

  it("submits the whole code through one hidden input", () => {
    const { container } = render(<OneTimeCodeField aria-label="Code" name="otp" defaultValue="4821" />);
    const hidden = container.querySelectorAll("input[type=hidden][name=otp]");
    expect(hidden).toHaveLength(1);
    expect(hidden[0]).toHaveValue("4821");
  });

  it("announces the error and marks every box invalid", () => {
    render(<OneTimeCodeField label="Code" isInvalid errorMessage="That code didn't work." isRequired />);
    expect(screen.getByRole("alert")).toHaveTextContent("That code didn't work.");
    expect(screen.getByRole("group", { name: "Code" })).toHaveAccessibleDescription("That code didn't work.");
    for (const box of boxes()) {
      expect(box).toHaveAttribute("aria-invalid", "true");
      expect(box).toBeRequired();
    }
  });

  it("splits the boxes into visual groups without changing the code", () => {
    const { container } = render(<OneTimeCodeField aria-label="Code" groupSize={3} defaultValue="123456" />);
    const group = screen.getByRole("group", { name: "Code" });
    expect(group.children).toHaveLength(2);
    expect(container.querySelectorAll("[data-slot=one-time-code-box]")).toHaveLength(6);
    expect(values()).toBe("123456");
  });

  it("upper-cases alphanumeric codes and uses the text keyboard", () => {
    render(<OneTimeCodeField aria-label="Code" length={4} characters="alphanumeric" />);
    paste(boxes()[0]!, "ab-12");
    expect(values()).toBe("AB12");
    expect(boxes()[0]).toHaveAttribute("inputmode", "text");
  });

  it("focuses the first empty box with autoFocus", () => {
    render(<OneTimeCodeField aria-label="Code" defaultValue="12" autoFocus />);
    expect(document.activeElement).toBe(boxes()[2]);
  });

  it("takes the box names from the Kit message catalog", () => {
    render(
      <KitMessagesProvider messages={{ "Digit {index} of {count}": "Cijfer {index} van {count}" }}>
        <OneTimeCodeField aria-label="Code" length={4} />
      </KitMessagesProvider>,
    );
    expect(screen.getByRole("textbox", { name: "Cijfer 4 van 4" })).toBeInTheDocument();
  });
});
