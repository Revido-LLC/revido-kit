// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { NumberField } from "./number-field";

afterEach(cleanup);

const EUR = { style: "currency", currency: "EUR" } as const;
const TWO = { minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;
const PERCENT = { style: "percent" } as const;

interface Edit { start: number; removed: string; data: string }

/**
 * A field with a browser's undo list. Like Chromium it keeps the list when the field writes a text of its own, and
 * then applies the old steps to the new text.
 */
function edit(locale: string, formatOptions: Intl.NumberFormatOptions = {}, defaultValue = NaN) {
  let saved = defaultValue;
  const { container } = render(<I18nProvider locale={locale}><NumberField aria-label="Sum" name="sum" defaultValue={defaultValue} formatOptions={formatOptions} onChange={(value) => { saved = value; }} /></I18nProvider>);
  const input = screen.getByRole<HTMLInputElement>("textbox");
  const [undone, done]: Edit[][] = [[], []];
  const apply = (inputType: string, { start, removed, data }: Edit) => {
    const next = input.value.slice(0, start) + data + input.value.slice(start + removed.length);
    const init = { inputType, data: inputType.startsWith("insert") ? data : null, bubbles: true, cancelable: true };
    if (!fireEvent(input, new InputEvent("beforeinput", init))) return false;
    fireEvent.input(input, { target: { value: next }, ...init });
    if (input.value === next) act(() => input.setSelectionRange(start + data.length, start + data.length));
    return input.value === next;
  };
  const change = (inputType: string, data: string, from = input.selectionStart!, to = input.selectionEnd!) => {
    const step = { start: from, removed: input.value.slice(from, to), data };
    if (step.removed === data || !apply(inputType, step)) return;
    done!.push(step);
    undone!.length = 0;
  };
  const move = (from: Edit[], to: Edit[], inputType: string) => {
    const step = from.pop();
    if (!step) return;
    to.push(step);
    apply(inputType, inputType === "historyUndo" ? { start: step.start, removed: step.data, data: step.removed } : step);
  };
  const field = {
    get text() { return input.value.replace(/\s/gu, " "); },
    get caret() { return input.selectionStart!; },
    /** The number the form would send now. */
    get reads() { return container.querySelector<HTMLInputElement>("[name=sum]")!.value; },
    get saved() { return Number.isNaN(saved) ? "" : String(saved); },
    type: (text: string) => { for (const key of text) change("insertText", key); },
    paste: (text: string) => change("insertText", text),
    select: (from: number, to = from) => input.setSelectionRange(from, to),
    backspace: () => { const { selectionStart: from, selectionEnd: to } = input; change("deleteContentBackward", "", from === to ? Math.max(0, from! - 1) : from!, to!); },
    undo: () => move(done!, undone!, "historyUndo"),
    redo: () => move(undone!, done!, "historyRedo"),
    focus: () => { act(() => input.focus()); input.setSelectionRange(input.value.length, input.value.length); },
    blur: () => act(() => input.blur()),
  };
  field.focus();
  return field;
}

describe("NumberField saves the number it shows", () => {
  it.each([["en-US", "1,23", 1.23], ["nl-NL", "1.23", 1.23]])("after a digit too many: %s %s", (locale, text, number) => {
    const field = edit(locale);
    field.type(`${text}4`);
    expect(field.reads).toBe("1234");
    field.backspace();
    expect([field.text, field.reads]).toEqual([text, String(number)]);
    field.blur();
    expect(field.saved).toBe(String(number));
  });

  it("after a comma that is taken back", () => {
    const field = edit("en-US", {}, 12345);
    field.type("6,");
    field.backspace();
    expect([field.text, field.reads]).toEqual(["12,3456", "123456"]);
    field.blur();
    expect([field.text, field.saved]).toEqual(["123,456", "123456"]);
  });

  it("when the browser's undo no longer fits the text", () => {
    const field = edit("en-US", TWO);
    field.type("5");
    field.blur();
    field.focus();
    field.undo();
    expect(field.text).toBe("5.00");
    field.redo();
    field.blur();
    expect([field.text, field.saved]).toEqual(["5.00", "5"]);
  });

  it("when a second amount is typed after its decimals", () => {
    const field = edit("nl-NL", EUR, 95);
    field.type(",853");
    expect(field.reads).toBe("");
    field.blur();
    expect([field.text, field.reads]).toEqual(["€ 95,00", "95"]);
  });

  it("the same in a percentage, and nothing for an empty one", () => {
    const field = edit("en-US", PERCENT);
    expect(field.reads).toBe("");
    field.type(",5");
    expect(field.reads).toBe("0.005");
    cleanup();
    const plain = edit("en-US");
    plain.type(",5");
    expect(plain.reads).toBe("0.5");
  });

  it("asks again after the number was settled: 1,234 with its last digit deleted is 123", () => {
    const field = edit("en-US");
    field.type("1,234");
    field.blur();
    field.focus();
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "123"]);
  });
});

/** The same row of numbers on every run (mulberry32). */
function randomFrom(seed: number) {
  let state = seed;
  return (below: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * below);
  };
}

describe("NumberField after any row of edits", () => {
  it.each([
    ["en-US", {}, NaN], ["en-US", {}, 12345], ["en-US", TWO, NaN], ["en-US", PERCENT, NaN],
    ["nl-NL", {}, 1234], ["nl-NL", EUR, 95], ["de-DE", TWO, 1234.5], ["fr-FR", {}, 12345], ["de-CH", EUR, 1234.5], ["en-IN", {}, 123456],
  ] as const)("%s %j from %s", (locale, formatOptions, start) => {
    const random = randomFrom(20261225);
    const pick = <T,>(from: readonly T[]) => from[random(from.length)]!;
    for (let round = 0; round < 4; round += 1) {
      const field = edit(locale, formatOptions, start);
      let steps: string[] = [];
      // What every text said when it was last shown, since the field last wrote the number itself.
      let said = new Map([[field.text, field.reads]]);
      // Undo reaches further back: until the field shows a text of its own.
      let shown = new Set([field.text]);
      const does: Record<string, () => void> = {
        type: () => { const key = pick(["1", "2", "3", "0", "5", ",", "."]); steps.push(key); field.type(key); },
        paste: () => { const text = pick(["1,234", "1.234", "12.5", ",50"]); steps.push(text); field.paste(text); },
        move: () => { const at = random(field.text.length + 1); steps.push(String(at)); field.select(at); },
        end: () => field.select(field.text.length),
        all: () => field.select(0, field.text.length),
        backspace: field.backspace, undo: field.undo, redo: field.redo,
        leave: () => { field.blur(); field.focus(); },
      };
      for (let count = 0; count < 25; count += 1) {
        const before = { text: field.text, reads: field.reads };
        const step = pick(["type", "type", "type", "type", "backspace", "backspace", "undo", "undo", "redo", "paste", "move", "end", "all", "leave"]);
        steps.push(step);
        does[step]!();
        const where = `${steps.join(" ")}: ${before.text} (${before.reads}) became ${field.text} (${field.reads})`;
        const { text, reads } = field;
        if (step === "leave") {
          // Leaving rounds to the decimals of the format and never does anything else to the number.
          const digits = new Intl.NumberFormat(locale, formatOptions).resolvedOptions().maximumFractionDigits! + (formatOptions === PERCENT ? 2 : 0);
          if (before.reads !== "") expect(Math.abs(Number(reads) - Number(before.reads)), where).toBeLessThanOrEqual(0.5 * 10 ** -digits * (1 + 1e-9) + Math.abs(Number(reads)) * 1e-12);
          expect(reads, where).toBe(field.saved);
          said = new Map();
          if (text !== before.text) { shown = new Set(); steps = [text]; }
        } else if (step === "undo" || step === "redo") {
          if (text !== before.text) expect(shown.has(text), where).toBe(true);
        } else if (step === "backspace" && said.get(text)) {
          expect(reads, where).toBe(said.get(text));
        }
        if (!/\d/.test(text)) expect(reads, where).toBe("");
        said.set(text, reads);
        shown.add(text);
      }
      cleanup();
    }
  }, 30_000);
});
