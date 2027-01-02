// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditableTitle } from "./editable-title";

afterEach(cleanup);

describe("EditableTitle", () => {
  it("keeps a centered title centered in both display and edit mode", () => {
    render(<EditableTitle align="center" value="Alpha" onChange={() => {}} />);
    const title = screen.getByRole("button", {name: "Edit Alpha"});
    expect(title).toHaveClass("text-center");
    fireEvent.click(title);
    expect(screen.getByRole("textbox")).toHaveClass("text-center");
  });
  it.each(["change", "blur"] as const)("restores the title and trigger focus on Escape in %s mode", commitMode => {
    const changed = vi.fn();
    function Title() {
      const [value, setValue] = useState("Alpha");
      return <EditableTitle value={value} commitMode={commitMode} onChange={next => { setValue(next); changed(next); }} />;
    }
    render(<Title />);
    fireEvent.click(screen.getByRole("button", {name: "Edit Alpha"}));
    const input = screen.getByRole("textbox");
    fireEvent.change(input, {target: {value: "Draft"}});
    fireEvent.keyDown(input, {key: "Escape"});
    expect(screen.getByRole("button", {name: "Edit Alpha"})).toHaveFocus();
    expect(changed.mock.calls.map(([name]) => name)).toEqual(commitMode === "change" ? ["Draft", "Alpha"] : []);
  });

  it("keeps the title type scale consistent before and during editing", () => {
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={() => {}} />);
    const restingTitle = screen.getByRole("button", { name: "Edit Alpha" });
    expect(restingTitle).toHaveClass("text-2xl");
    fireEvent.click(restingTitle);
    expect(screen.getByRole("textbox")).toHaveClass("text-2xl");
  });

  it("uses the one-row header scale when compact, at rest and while editing", () => {
    const view = render(<EditableTitle mode="clickToEdit" size="compact" value="Router" onChange={() => {}} />);
    const resting = screen.getByRole("button", { name: "Edit Router" });
    expect(resting).toHaveClass("text-lg");
    expect(resting).not.toHaveClass("text-2xl");
    fireEvent.click(resting);
    expect(screen.getByRole("textbox")).toHaveClass("text-lg");
    view.rerender(<EditableTitle mode="input" size="compact" value="Router" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).not.toHaveClass("text-2xl");
  });

  it("shows a button in click-to-edit and switches to a textarea on click", () => {
    const onChange = vi.fn();
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Alpha" }));
    const input = screen.getByRole("textbox");
    expect(input).toBeTruthy();
    fireEvent.change(input, { target: { value: "Beta" } });
    expect(onChange).toHaveBeenCalledWith("Beta");
  });

  it("keeps an always-on input in input mode", () => {
    render(<EditableTitle mode="input" value="Draft" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("grows a focused input to two rows and scrolls beyond maxRows, including after value changes", () => {
    const view = render(<EditableTitle mode="input" maxRows={2} value="First line" onChange={() => {}} />);
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    input.style.lineHeight = "24px";
    input.style.padding = "0px";
    input.style.borderWidth = "0px";
    let contentHeight = 48;
    Object.defineProperty(input, "scrollHeight", { configurable: true, get: () => contentHeight });

    fireEvent.focus(input);
    expect(input).toHaveAttribute("rows", "1");
    expect(input.style.height).toBe("48px");
    expect(input.style.overflowY).toBe("hidden");

    contentHeight = 96;
    view.rerender(<EditableTitle mode="input" maxRows={2} value="First line\nSecond line\nThird line" onChange={() => {}} />);
    expect(input.style.height).toBe("48px");
    expect(input.style.overflowY).toBe("auto");

    fireEvent.blur(input);
    contentHeight = 24;
    fireEvent.focus(input);
    expect(input.style.height).toBe("24px");
    expect(input.style.overflowY).toBe("hidden");
  });

  it("keeps the original one-row input sizing by default", () => {
    render(<EditableTitle mode="input" value="First line\nSecond line" onChange={() => {}} />);
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.focus(input);
    expect(input).toHaveAttribute("rows", "1");
    expect(input.style.height).toBe("");
    expect(input.style.overflowY).toBe("");
  });

  it("shows one ellipsized visual line while blurred and the full editable value on focus", () => {
    const value = "[Synthetic demo] Private REV-104 estimate investigation";
    const view = render(<EditableTitle mode="input" size="compact" truncate maxRows={2} value={value} onChange={() => {}} />);
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    const visual = view.container.querySelector('[data-slot="editable-title-ellipsis"]');
    expect(input).toHaveValue(value);
    expect(input).toHaveClass("text-transparent");
    expect(visual).toHaveClass("truncate");
    expect(visual).toHaveAttribute("aria-hidden", "true");
    expect(visual).toHaveTextContent(value);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);

    fireEvent.focus(input);
    expect(input).toHaveValue(value);
    expect(input).not.toHaveClass("text-transparent");
    expect(view.container.querySelector('[data-slot="editable-title-ellipsis"]')).toBeNull();
    fireEvent.blur(input);
    expect(view.container.querySelector('[data-slot="editable-title-ellipsis"]')).toHaveClass("truncate");
  });

  it("offers the full non-empty value as a title when truncation is enabled", () => {
    const view = render(<EditableTitle mode="input" truncate value="Long name" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("title", "Long name");
    view.rerender(<EditableTitle mode="input" truncate value="" onChange={() => {}} />);
    expect(screen.getByRole("textbox")).not.toHaveAttribute("title");
    view.unmount();
    render(<EditableTitle mode="clickToEdit" truncate value="Long name" onChange={() => {}} />);
    expect(screen.getByRole("button")).toHaveAttribute("title", "Long name");
  });

  it("preserves Enter and Escape handling in both modes with the new props", () => {
    const onKeyDown = vi.fn();
    const onBlur = vi.fn();
    const view = render(<EditableTitle mode="input" truncate maxRows={2} value="Long name" onChange={() => {}} onKeyDown={onKeyDown} onBlur={onBlur} />);
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    input.focus();
    expect(fireEvent.keyDown(input, { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(input, { key: "Escape" })).toBe(true);
    expect(input).toHaveFocus();
    expect(onBlur).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(2);

    view.unmount();
    render(<EditableTitle mode="clickToEdit" truncate maxRows={2} value="Long name" onChange={() => {}} onKeyDown={onKeyDown} onBlur={onBlur} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(onBlur).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button"));
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(onKeyDown).toHaveBeenCalledTimes(4);
  });

  it("blurs on Enter in click-to-edit", () => {
    const onBlur = vi.fn();
    render(<EditableTitle mode="clickToEdit" value="Alpha" onChange={() => {}} onBlur={onBlur} />);
    fireEvent.click(screen.getByRole("button"));
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onBlur).toHaveBeenCalled();
  });
  it("dims the truncated overlay like the disabled input", () => {
    const view = render(<EditableTitle mode="input" truncate disabled value="A very long locked name" onChange={() => {}} />);
    expect(view.container.querySelector('[data-slot="editable-title-ellipsis"]')).toHaveClass("opacity-50");
  });

  it("follows the alignment of the text around it, and its own when it has one", () => {
    for (const mode of ["clickToEdit", "input"] as const) {
      const { rerender } = render(<EditableTitle mode={mode} value="Website" aria-label="Name" onChange={() => {}} />);
      const title = () => screen.getByRole(mode === "input" ? "textbox" : "button");
      expect(title()).toHaveClass("[text-align:inherit]");
      rerender(<EditableTitle mode={mode} align="end" value="Website" aria-label="Name" onChange={() => {}} />);
      expect(title()).toHaveClass("text-end");
      expect(title()).not.toHaveClass("[text-align:inherit]");
      cleanup();
    }
  });
});
