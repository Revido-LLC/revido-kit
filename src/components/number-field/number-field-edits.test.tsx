// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { NumberField } from "./number-field";
import { createNumberText, entered, written } from "./use-number-state";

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
    const caret = start + data.length;
    // The caret is in its new place by the time a browser reports the edit.
    fireEvent.input(input, { target: { value: next, selectionStart: caret, selectionEnd: caret }, ...init });
    if (input.value === next) act(() => input.setSelectionRange(caret, caret));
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
    get raw() { return input.value; },
    /** Whether the next edit takes the place of everything. */
    get isAllSelected() { return input.selectionStart === 0 && input.selectionEnd === input.value.length; },
    /** The number the form would send now. */
    get reads() { return container.querySelector<HTMLInputElement>("[name=sum]")!.value; },
    get saved() { return Number.isNaN(saved) ? "" : String(saved); },
    type: (text: string) => { for (const key of text) change("insertText", key); },
    paste: (text: string) => change("insertText", text),
    select: (from: number, to = from) => input.setSelectionRange(from, to),
    backspace: () => { const { selectionStart: from, selectionEnd: to } = input; change("deleteContentBackward", "", from === to ? Math.max(0, from! - 1) : from!, to!); },
    delete: () => { const { selectionStart: from, selectionEnd: to } = input; change("deleteContentForward", "", from!, from === to ? Math.min(input.value.length, to! + 1) : to!); },
    deleteWord: (from: number, to: number) => { input.setSelectionRange(to, to); change("deleteWordBackward", "", from, to); },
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

  it("without what an earlier number was, once a new one took its place", () => {
    const field = edit("en-US");
    field.type("1,23");
    field.select(0, 4);
    field.paste("1,234");
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "123"]);
    // The same when the old number is deleted first.
    field.select(0, 4);
    field.backspace();
    field.type("1,2");
    field.select(0, 3);
    field.backspace();
    field.paste("1,234");
    field.backspace();
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,2", "12"]);
  });

  it("and undo takes a number back with the way it was typed", () => {
    const field = edit("en-US");
    field.type("1,234");
    field.select(0, 5);
    field.type("9");
    field.undo();
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "1.23"]);
  });

  it("with the comma a person typed, not the field's own that stood there before", () => {
    const field = edit("en-US", {}, 1234);
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "123"]);
    field.select(1);
    field.type(",");
    expect([field.text, field.reads]).toEqual(["1,,23", ""]);
    field.delete();
    expect([field.text, field.reads]).toEqual(["1,23", "1.23"]);
  });

  it("knows which of two equal commas a person typed", () => {
    const field = edit("en-US", {}, 1234);
    field.backspace();
    field.select(2);
    field.type(",");
    expect(field.text).toBe("1,,23");
    field.select(2);
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "1.23"]);
    field.select(1);
    field.type(",");
    field.undo();
    field.undo();
    // Now the typed one goes and the field's own stays.
    field.select(3);
    field.backspace();
    expect([field.text, field.reads]).toEqual(["1,23", "123"]);
  });

  it.each([["en-US", "1,234", "1,25", "1.25"], ["nl-NL", "1.234", "1.25", "1.25"]])("after typing over a part of it: %s %s", (locale, typed, text, number) => {
    const field = edit(locale);
    field.type(typed);
    field.select(3, 5);
    field.type("5");
    expect([field.text, field.reads]).toEqual([text, number]);
    field.type("4");
    expect(field.reads).toBe("1254");
    cleanup();
    // The field's own separator only groups, also then.
    const settled = edit(locale, {}, 1234);
    settled.select(3, 5);
    settled.type("5");
    expect([settled.text, settled.reads]).toEqual([text, "125"]);
  });

  it("when other whole digits are pasted over the old ones", () => {
    const field = edit("en-US", {}, 250.5);
    field.select(0, 3);
    field.paste("1,250");
    expect([field.text, field.reads]).toEqual(["1,250.5", "1250.5"]);
    cleanup();
    const euro = edit("nl-NL", EUR, -250.5);
    euro.select(euro.text.indexOf("2"), euro.text.indexOf(","));
    euro.paste("1.250");
    expect([euro.text, euro.reads]).toEqual(["€ -1.250,50", "-1250.5"]);
  });

  it.each([[250.5, 0, 3, "1,50"], [250.5, 0, 3, "1.250"], [250.5, 0, 3, "1,250.5"], [250.5, 0, 2, "1,250"], [250.5, 0, 0, "1,250"], [1250.5, 2, 5, "1,250"]])("and refuses two amounts in one: %s, %s to %s replaced by %s", (value, from, to, text) => {
    const field = edit("en-US", {}, value);
    const before = [field.text, field.reads];
    field.select(from, to);
    field.paste(text);
    expect([field.text, field.reads]).toEqual(before);
  });

  it("after a word is deleted", () => {
    const field = edit("fr-FR", {}, 12345);
    field.deleteWord(3, 6);
    expect([field.text, field.reads]).toEqual(["12 ", "12"]);
    field.undo();
    expect([field.text, field.reads]).toEqual(["12 345", "12345"]);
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

const separatorsOf = (text: string) => text.replace(/[^.,\s’]/gu, "");
const SEEDS = [20261225, 7, 1234, 98765];

describe("NumberField after any row of edits", () => {
  it.each(SEEDS.flatMap((seed) => ([
    ["en-US", {}, NaN], ["en-US", {}, 12345], ["en-US", TWO, NaN], ["en-US", PERCENT, NaN],
    ["nl-NL", {}, 1234], ["nl-NL", EUR, 95], ["de-DE", TWO, 1234.5], ["fr-FR", {}, 12345], ["de-CH", EUR, 1234.5], ["en-IN", {}, 123456],
  ] as const).map((field) => [...field, seed] as const)))("%s %j from %s, seed %i", (locale, formatOptions, start, seed) => {
    const random = randomFrom(seed);
    const numberText = createNumberText(locale, formatOptions, {});
    // What a text can say: with every separator typed, or with every one from formatting.
    const readings = (text: string) => [entered, written].map((origin) => numberText.parse(origin(text))).map((number) => Number.isNaN(number) ? "" : String(number));
    const pick = <T,>(from: readonly T[]) => from[random(from.length)]!;
    for (let round = 0; round < 2; round += 1) {
      const field = edit(locale, formatOptions, start);
      let steps: string[] = [];
      // What every text said when it was last shown, since the number was settled or got another separator.
      let said = new Map([[field.text, field.reads]]);
      // Undo reaches further back: until the field shows a text of its own.
      let shown = new Set([field.text]);
      const does: Record<string, () => void> = {
        type: () => { const key = pick(["1", "2", "3", "0", "5", ",", "."]); steps.push(key); field.type(key); },
        paste: () => { const text = pick(["1,234", "1.234", "12.5", ",50"]); steps.push(text); field.paste(text); },
        move: () => { const at = random(field.text.length + 1); steps.push(String(at)); field.select(at); },
        end: () => field.select(field.text.length),
        all: () => field.select(0, field.text.length),
        part: () => { const from = random(field.text.length + 1); const to = from + random(field.text.length + 1 - from); steps.push(`${from}-${to}`); field.select(from, to); },
        backspace: field.backspace, delete: field.delete, undo: field.undo, redo: field.redo,
        leave: () => { field.blur(); field.focus(); },
      };
      for (let count = 0; count < 25; count += 1) {
        const before = { text: field.text, reads: field.reads, isAllSelected: field.isAllSelected };
        const step = pick(["type", "type", "type", "type", "backspace", "backspace", "undo", "undo", "redo", "delete", "paste", "move", "end", "all", "part", "leave"]);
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
        } else if (text !== before.text && (before.isAllSelected || separatorsOf(text) !== separatorsOf(before.text))) {
          said = new Map();
        } else if ((step === "backspace" || step === "delete") && said.get(text)) {
          expect(reads, where).toBe(said.get(text));
        }
        expect(["", ...readings(field.raw)], where).toContain(reads);
        if (!/\d/.test(text)) expect(reads, where).toBe("");
        said.set(text, reads);
        shown.add(text);
      }
      cleanup();
    }
  }, 30_000);
});
