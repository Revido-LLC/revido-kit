// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMeter } from "../context-meter/context-meter";
import { EditorComposer } from "../../editor/composer";
import { ModelPicker, type ModelOption } from "./model-picker";

afterEach(cleanup);
const models: ModelOption[] = [
  { id: "a", label: "Sonnet", vendor: "Anthropic", contextLength: 200000, pricing: { inputPerMillion: 3, outputPerMillion: 15 } },
  { id: "b", label: "Opus", vendor: "Anthropic" },
  { id: "c", label: "GPT", vendor: "OpenAI" },
  { id: "d", label: "Gemini", vendor: "Google" },
  { id: "e", label: "Flash", vendor: "Google" },
  { id: "f", label: "Grok", vendor: "xAI" },
  { id: "g", label: "Other", vendor: "xAI" },
];

describe("ModelPicker", () => {
  it("shows a short name but keeps the full catalog label as its accessible name", () => {
    render(<ModelPicker models={[{ id: "a", label: "DeepSeek V4.1 Flash 1017", shortLabel: "DeepSeek Flash", vendor: "DeepSeek" }]} value="a" onChange={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Model: DeepSeek V4.1 Flash 1017" })).toHaveTextContent("DeepSeek Flash");
  });
  it("uses the smaller trigger by default while keeping its accessible name", () => {
    render(<ModelPicker models={models} value="a" onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: "Model: Sonnet" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(trigger).toHaveClass("h-control-height-sm", "text-xs", "px-1.5", "gap-0.5", "text-foreground-tertiary", "hover:text-foreground", "max-w-(--size-step-48)");
    expect(trigger.className).toContain("[&_svg:not([class*='size-'])]:size-(--size-step-3-5)");
  });
  it("keeps the previous medium trigger styling when size is md", () => {
    render(<ModelPicker models={models} value="a" onChange={vi.fn()} size="md" />);
    const trigger = screen.getByRole("button", { name: "Model: Sonnet" });
    expect(trigger).toHaveAttribute("data-size", "md");
    expect(trigger).toHaveClass("h-control-height-md", "text-body", "px-2", "gap-1", "text-foreground-secondary");
    expect(trigger.className).toContain("[&_svg:not([class*='size-'])]:size-(--size-step-4)");
  });
  it("sits between attach and the context ring in the centered composer footer", () => {
    const { container } = render(<EditorComposer aria-label="Message" attachAction={{ onFiles: vi.fn() }} footer={{ left: <ModelPicker models={models} value="a" onChange={vi.fn()} />, right: <ContextMeter value={30} tooltipText="30% used" /> }} sendAction={{ onPress: vi.fn(), label: "Send" }} />);
    const footer = container.querySelector('[data-slot="editor-composer-footer"]')!;
    expect(footer).toHaveClass("flex", "items-center");
    expect(footer.firstElementChild).toHaveClass("flex", "items-center");
    expect(footer.lastElementChild).toHaveClass("flex", "items-center");
    const attach = screen.getByRole("button", { name: "Attach file" });
    const picker = screen.getByRole("button", { name: "Model: Sonnet" });
    const ring = screen.getByRole("progressbar", { name: "Context used" });
    const send = screen.getByRole("button", { name: "Send" });
    expect(attach).toHaveAttribute("data-size", "icon-sm");
    expect(picker).toHaveAttribute("data-size", "sm");
    expect(send).toHaveAttribute("data-size", "icon");
    expect(attach.compareDocumentPosition(picker) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(picker.compareDocumentPosition(ring) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ring.compareDocumentPosition(send) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it("names its trigger and groups models by vendor with a default badge", async () => {
    render(<ModelPicker models={models} value="a" onChange={vi.fn()} defaultModel="a" />);
    fireEvent.click(screen.getByRole("button", { name: "Model: Sonnet" }));
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    expect(screen.getByText("Anthropic")).toBeInTheDocument();
    expect(screen.getByText("OpenAI")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Sonnet/ })).toHaveTextContent("200k context");
    expect(screen.getByRole("option", { name: /Sonnet/ })).toHaveTextContent("$3 / $15 per M");
    expect(screen.getByText("Default")).toBeInTheDocument();
  });
  it("filters after six models and selects one", async () => {
    const onChange = vi.fn();
    render(<ModelPicker models={models} value="a" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Model: Sonnet" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Search models" }), { target: { value: "Gemini" } });
    expect(screen.getByRole("option", { name: /Gemini/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Sonnet/ })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: /Gemini/ }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("d");
  });
  it("shows empty and loading states", async () => {
    const { rerender } = render(<ModelPicker models={models} value="a" onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Model: Sonnet" }));
    fireEvent.change(screen.getByRole("searchbox", { name: "Search models" }), { target: { value: "missing" } });
    expect(screen.getByText("No models match")).toBeInTheDocument();
    rerender(<ModelPicker models={models} value="a" onChange={vi.fn()} loading />);
    await waitFor(() => expect(screen.getByText("Loading models…")).toBeInTheDocument());
  });
  it("supports keyboard opening, arrows, Enter, Escape and type-ahead", async () => {
    const onChange = vi.fn();
    render(<ModelPicker models={models.slice(0, 3)} value="a" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Model: Sonnet" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    fireEvent.keyUp(trigger, { key: "Enter" });
    const listbox = await screen.findByRole("listbox");
    listbox.focus();
    fireEvent.keyDown(listbox, { key: "ArrowDown" });
    fireEvent.keyUp(listbox, { key: "ArrowDown" });
    fireEvent.keyDown(listbox, { key: "g" });
    fireEvent.keyUp(listbox, { key: "g" });
    const choice = screen.getByRole("option", { name: /GPT/ });
    choice.focus();
    fireEvent.keyDown(choice, { key: "Enter" });
    fireEvent.keyUp(choice, { key: "Enter" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("c"));
    fireEvent.click(trigger);
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });
});
