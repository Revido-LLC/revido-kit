import { describe, expect, it } from "vitest";
import { EMPTY_TEXT, editCurrencyText, settleCurrencyText, textFromValue, type CurrencyText, type CurrencyTextOptions } from "./currency-text";

const EN: CurrencyTextOptions = { separators: { decimal: ".", group: "," }, decimals: 2, allowsNegative: false, units: ["€", "eur", "lekë"] };
const SQ: CurrencyTextOptions = { ...EN, separators: { decimal: ",", group: "\u00a0" } };
const DE: CurrencyTextOptions = { ...EN, separators: { decimal: ",", group: "." } };
const whole = (options: CurrencyTextOptions): CurrencyTextOptions => ({ ...options, decimals: 0 });

/** A tiny input: `|` is the caret, `<` Backspace and `>` Delete. */
function press(keys: string, options: CurrencyTextOptions, start = "|") {
  let caret = start.indexOf("|");
  let state: CurrencyText = start === "|" ? EMPTY_TEXT : { ...EMPTY_TEXT, text: start.replaceAll("|", ""), value: 0 };
  const steps: (number | null)[] = [];
  for (const key of keys) {
    const { text } = state;
    const raw = key === "<" ? text.slice(0, Math.max(0, caret - 1)) + text.slice(caret) : key === ">" ? text.slice(0, caret) + text.slice(caret + 1) : text.slice(0, caret) + key + text.slice(caret);
    const at = key === "<" ? Math.max(0, caret - 1) : key === ">" ? caret : caret + 1;
    const result = editCurrencyText(state, { raw, caret: at, inserted: key === "<" || key === ">" ? "" : key, deleted: key === "<" ? "backward" : key === ">" ? "forward" : undefined }, options);
    state = result.next;
    caret = result.caret;
    steps.push(state.value);
  }
  return { text: `${state.text.slice(0, caret)}|${state.text.slice(caret)}`, value: state.value, refusal: state.refusal, steps, state };
}
const paste = (text: string, options: CurrencyTextOptions) => editCurrencyText(EMPTY_TEXT, { raw: text, caret: text.length, inserted: text }, options).next;

describe("typing", () => {
  it("groups digits and reports every step", () => {
    expect(press("1234567", EN)).toMatchObject({ text: "1,234,567|", value: 1234567, steps: [1, 12, 123, 1234, 12345, 123456, 1234567] });
    expect(press("12500,5", SQ)).toMatchObject({ text: "12\u00a0500,5|", value: 12500.5 });
  });

  it("keeps the caret next to the same digit", () => {
    expect(press("9", EN, "1|,234").text).toBe("19|,234");
    expect(press("9", EN, "|1,234").text).toBe("9|1,234");
    expect(press("9", EN, "12|3,456").text).toBe("1,29|3,456");
    expect(press("<", EN, "1,234,5|67").text).toBe("123,4|67");
  });

  it("deletes the digit next to a separator instead of getting stuck on it", () => {
    expect(press("<", EN, "1,|234").text).toBe("|234");
    expect(press(">", EN, "1|,234").text).toBe("1|34");
  });

  it("steps over the decimal separator instead of making the number a hundred times larger", () => {
    expect(press("<", EN, "3.|80").text).toBe("3|.80");
    expect(press(">", EN, "3|.80").text).toBe("3.|80");
    expect(press("3.<", EN)).toMatchObject({ text: "3|", value: 3 });
  });

  it("steps over a decimal separator of the other notation too", () => {
    const { state } = press("3,80", EN);
    expect(editCurrencyText(state, { raw: "380", caret: 1, inserted: "", deleted: "backward" }, EN)).toMatchObject({ next: { text: "3,80", value: 3.8 }, caret: 1 });
  });

  it("groups by the locale's sizes", () => {
    expect(press("1234567", { ...EN, groupSizes: [3, 2] })).toMatchObject({ text: "12,34,567|", value: 1234567 });
  });

  it("reads Arabic separators and amounts with direction marks", () => {
    const KWD = { ...EN, decimals: 3, units: ["د.ك."] };
    expect(paste("١٢٫٥٠٠", KWD)).toMatchObject({ value: 12.5, refusal: null });
    expect(paste("١٬٢٣٤٫٥٠٠", KWD)).toMatchObject({ value: 1234.5, refusal: null });
    expect(paste("\u200f1,234.50\u00a0\u200f€", EN)).toMatchObject({ value: 1234.5, refusal: null });
    expect(paste("\u200e-5", EN)).toMatchObject({ value: null, refusal: "minus" });
  });

  it("does not take the point of a shortened currency name for a decimal separator", () => {
    const NOK = { ...DE, units: ["kr", "nok"] };
    for (const text of ["kr.500", "kr. 500", "500 kr."]) expect(paste(text, NOK), text).toMatchObject({ value: 500, refusal: null });
    expect(paste("kr.1.500,50", NOK)).toMatchObject({ value: 1500.5, refusal: null });
    expect(paste("kr.500", { ...NOK, units: ["kr."] })).toMatchObject({ value: 500, refusal: null });
    const LKR = { ...EN, allowsNegative: true, units: ["rs", "lkr"] };
    for (const [text, value] of [["Rs.500", 500], ["Rs.1500", 1500], ["Rs.1,500.00", 1500], ["-Rs.50", -50], ["Rs..50", 0.5], ["Rs .50", 0.5], ["LKR.50", 0.5], [".50", 0.5]] as const) {
      expect(paste(text, LKR), text).toMatchObject({ value, refusal: null });
    }
  });

  it("refuses a second amount pasted into one that keeps its decimals", () => {
    const pasteInto = (value: number, at: number, inserted: string, end = at) => {
      const { text } = textFromValue(value, EN);
      return editCurrencyText(textFromValue(value, EN), { raw: text.slice(0, at) + inserted + text.slice(end), caret: at + inserted.length, inserted }, EN).next;
    };
    for (const text of [".500", ",500", "1,500.00"]) expect(pasteInto(7, 4, text), text).toMatchObject({ value: null, refusal: "text" });
    expect(pasteInto(12, 0, "1,")).toMatchObject({ value: null, refusal: "text" });
    // Digits only, a paste over the old decimals and one over all the whole digits are plain edits.
    expect(pasteInto(250.5, 0, "1,250", 3)).toMatchObject({ value: 1250.5, refusal: null });
    for (const text of ["1,50", "1.250", "1,250.5"]) expect(pasteInto(250.5, 0, text, 3), text).toMatchObject({ value: null, refusal: "text" });
    expect(pasteInto(7, 0, "50")).toMatchObject({ value: 507, refusal: null });
    expect(pasteInto(7, 1, ".50", 4)).toMatchObject({ value: 7.5, refusal: null });
  });

  it("refuses a second amount typed after the field's own decimals", () => {
    const euro = textFromValue(95, DE);
    const typeInto = (start: CurrencyText, at: number, keys: string, options = DE) => Array.from(keys).reduce((state, key, index) => {
      const caret = at + index;
      return editCurrencyText(state, { raw: state.text.slice(0, caret) + key + state.text.slice(caret), caret: caret + 1, inserted: key }, options).next;
    }, start);
    for (const keys of [",853", "٫853"]) expect(typeInto(euro, 5, keys), keys).toMatchObject({ text: `95,00${keys}`, value: null, refusal: "text" });
    // Taking it back leaves the amount.
    expect(editCurrencyText(typeInto(euro, 5, ","), { raw: "95,00", caret: 5, inserted: "", deleted: "backward" }, DE).next).toMatchObject({ value: 95, refusal: null });
    // The Arabic sign is a decimal separator too: 152,015 has one already.
    const three = { ...DE, decimals: 3 };
    expect(typeInto(textFromValue(152.015, three), 1, "٫", three)).toMatchObject({ text: "1٫52,015", value: null, refusal: "text" });
  });

  it("keeps the zeros of a number whose first digit is replaced", () => {
    expect(press("<2", EN, "1|,000")).toMatchObject({ text: "2|,000", value: 2000 });
  });

  it("reads the other notation without ever growing the number", () => {
    expect(press("3,80", EN)).toMatchObject({ text: "3,80|", value: 3.8, steps: [3, 3, 3.8, 3.8] });
    expect(press("3.80", DE)).toMatchObject({ text: "3.80|", value: 3.8 });
    expect(settleCurrencyText(press("3,80", EN).state, EN).text).toBe("3.80");
    expect(press("12.500", DE)).toMatchObject({ text: "12.500|", value: 12500 });
    expect(press("1,234,567", EN)).toMatchObject({ text: "1,234,567|", value: 1234567 });
    expect(press("1,234,50", EN)).toMatchObject({ text: "1,234,50|", value: null, refusal: "text" });
  });

  it("ignores letters", () => {
    expect(press("1a2€", EN)).toMatchObject({ text: "12|", value: 12 });
  });
});

describe("refused text", () => {
  it("keeps a minus and reports no number", () => {
    expect(press("-5", EN)).toMatchObject({ text: "-5|", value: null, refusal: "minus" });
    expect(press("-5", { ...EN, allowsNegative: true })).toMatchObject({ text: "-5|", value: -5, refusal: null });
    expect(press("-", EN, "|50")).toMatchObject({ value: null, refusal: "minus" });
    expect(paste("-1,500", EN)).toMatchObject({ text: "-1,500", value: null, refusal: "minus" });
    expect(press("5-3", { ...EN, allowsNegative: true })).toMatchObject({ value: null, refusal: "text" });
  });

  it("keeps decimals it cannot hold and reports no number", () => {
    expect(press("3.8", whole(EN))).toMatchObject({ text: "3.8|", value: null, refusal: "decimals" });
    expect(press("3,80", whole(EN))).toMatchObject({ text: "3,80|", value: null, refusal: "decimals" });
    expect(press("3.805", EN)).toMatchObject({ text: "3.805|", value: null, refusal: "decimals" });
    expect(press("3.805<", EN)).toMatchObject({ value: 3.8, refusal: null });
    expect(settleCurrencyText(press("3.8", whole(EN)).state, whole(EN)).text).toBe("3.8");
  });

  it("refuses more digits than a number can hold", () => {
    expect(press("1234567890123456", whole(EN))).toMatchObject({ value: null, refusal: "text" });
  });
});

describe("pasting", () => {
  it.each([
    ["12 500", 12500, 12500, 12500],
    ["12.500", 12.5, 12500, 12500],
    ["12,500", 12500, 12.5, 12.5],
    ["12.500,00", 12500, 12500, 12500],
    ["12,500.00", 12500, 12500, 12500],
    ["12 500 Lekë", 12500, 12500, 12500],
    ["€ 3,80", 3.8, 3.8, 3.8],
    ["EUR 1.234.567,89", 1234567.89, 1234567.89, 1234567.89],
    ["١٢٣", 123, 123, 123],
    ["12 pieces", null, null, null],
    ["1.2.3", null, null, null],
  ] as const)("%s", (text, english, german, albanian) => {
    expect([paste(text, EN).value, paste(text, DE).value, paste(text, SQ).value]).toEqual([english, german, albanian]);
  });

  it("accepts empty decimals in a whole amount and shows it grouped", () => {
    expect(paste("12.500,00", whole(SQ))).toMatchObject({ text: "12\u00a0500", value: 12500 });
    expect(paste("12.500,50", whole(SQ))).toMatchObject({ text: "12.500,50", value: null, refusal: "decimals" });
  });

  it("pastes into the middle of a number", () => {
    const raw = "1,99234";
    expect(editCurrencyText(textFromValue(1234, whole(EN)), { raw, caret: 4, inserted: "99" }, whole(EN))).toMatchObject({ next: { text: "199,234" }, caret: 3 });
  });
});

describe("textFromValue", () => {
  it("shows all decimals", () => {
    expect(textFromValue(12500.5, SQ).text).toBe("12\u00a0500,50");
    expect(textFromValue(0.1 + 0.2, EN).text).toBe("0.30");
    expect(textFromValue(-1234, EN).text).toBe("-1,234.00");
    expect(textFromValue(null, EN).text).toBe("");
    expect(textFromValue(Number.NaN, EN).text).toBe("");
  });
});
