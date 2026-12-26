import { describe, expect, it } from "vitest";
import { groupSizesOf, resolveSeparators } from "../../lib/number-text";
import { createNumberText, entered, written } from "../number-field/use-number-state";
import { EMPTY_TEXT, editCurrencyText } from "./currency-text";

/** One locale per way of writing amounts: side, separators, digits, shortened names, right to left. */
const LOCALES = ["en-US", "en-IN", "de-CH", "nb-NO", "da-DK", "pl-PL", "es-PE", "pt-CV", "hi-IN", "ar-EG"];
const DISPLAYS = ["symbol", "narrowSymbol", "code", "name"] as const;

/** Reads a paste with both fields; null when it is refused. */
function readers(locale: string, currency: string) {
  const format = { style: "currency", currency } as const;
  const unitOf = (currencyDisplay: (typeof DISPLAYS)[number]) => new Intl.NumberFormat(locale, { ...format, currencyDisplay }).formatToParts(2).find((part) => part.type === "currency")!.value.replace(/\p{Cf}/gu, "");
  const units = [...new Set(DISPLAYS.map(unitOf))].filter(Boolean);
  const numberText = createNumberText(locale, format, {});
  const options = {
    separators: resolveSeparators(locale, {}, { numberingSystem: "latn", ...format }), groupSizes: groupSizesOf(locale), allowsNegative: true, code: currency,
    decimals: new Intl.NumberFormat(locale, format).resolvedOptions().maximumFractionDigits!, units: [currency, ...units].map((unit) => unit.toLowerCase()),
  };
  const read = (text: string) => {
    const number = numberText.parse(entered(text));
    return [Number.isNaN(number) ? null : number, editCurrencyText(EMPTY_TEXT, { raw: text, caret: text.length, inserted: text }, options).next.value];
  };
  return { units, read };
}

describe("pasted amounts", () => {
  it.each(LOCALES)("reads every currency right or refuses it: %s", (locale) => {
    const wrong: string[] = [];
    for (const currency of Intl.supportedValuesOf("currency")) {
      const { units, read } = readers(locale, currency);
      for (const unit of units) for (const point of ["", "."]) for (const gap of ["", " "]) for (const text of [`${unit}${point}${gap}500`, `500${gap}${unit}${point}`, `-${unit}${point}${gap}500`]) {
        const expected = text.startsWith("-") ? -500 : 500;
        if (read(text).some((value) => value !== null && value !== expected)) wrong.push(`${currency} ${text}: ${read(text).join(", ")}`);
      }
    }
    expect(wrong).toEqual([]);
  }, 20_000);

  it.each([["nb-NO", "NOK", "kr.500"], ["nb-NO", "NOK", "500 kr."], ["en-US", "NOK", "NOK. 500"], ["es-PE", "PEN", "S/.500"], ["da-DK", "DKK", "kr 500"], ["ja-JP", "JPY", "¥500"], ["ja-JP", "JPY", "￥500"], ["zh-CN", "CNY", "￥500"]])("accepts %s %s %s", (locale, currency, text) => {
    expect(readers(locale, currency).read(text)).toEqual([500, 500]);
  });

  it.each([["en-US", "USD"], ["de-DE", "EUR"], ["fr-FR", "EUR"], ["en-IN", "INR"], ["de-CH", "CHF"]])("reads both ways of writing, typed key by key: %s", (locale, currency) => {
    const options = { separators: resolveSeparators(locale, {}, { numberingSystem: "latn", style: "currency", currency }), groupSizes: groupSizesOf(locale), decimals: 2, allowsNegative: true, units: [], code: currency };
    const type = (text: string) => Array.from(text).reduce((state, key) => {
      const raw = state.text + key;
      return editCurrencyText(state, { raw, caret: raw.length, inserted: key }, options).next;
    }, EMPTY_TEXT).value;
    for (const text of ["1.234,50", "1,234.50", "1.234.567,50", "1,234,567.50"]) expect(type(text), text).toBe(Number(text.replace(/[.,](?=.*[.,])/g, "").replace(",", ".")));
  });

  it("deletes only the group separator while the text waits as typed", () => {
    const options = { separators: { decimal: ".", group: "," }, decimals: 0, allowsNegative: false, units: [] };
    const waiting = { text: "5,651.", value: 5651, refusal: null, pending: "." };
    expect(editCurrencyText(waiting, { raw: "5651.", caret: 1, inserted: "", deleted: "forward" }, options).next.value).toBe(5651);
  });

  it("refuses an accounting amount with one bracket", () => {
    const text = createNumberText("en-US", { style: "currency", currency: "USD", currencySign: "accounting" }, {});
    expect([text.parse(written("($1,234.00)")), text.parse(written("($1,234.00")), text.parse(written("$1,234.00)"))]).toEqual([-1234, NaN, NaN]);
  });

  it("lets a decimal separator of the app be typed first", () => {
    const text = createNumberText("en-US", {}, { decimal: "·" });
    expect(["·", "-·", "··"].map((typed) => text.isPartial(typed))).toEqual([true, true, false]);
  });

  it("tells the decimal $ of Cape Verde from the currency", () => {
    expect(readers("pt-CV", "USD").read("500$00 $")[1]).toBe(500);
    expect(readers("pt-CV", "USD").read("500$00 US$")).toEqual([500, 500]);
  });

  it.each([["en-US", "USD", "USD.500"], ["en-US", "USD", "$.500"], ["en-US", "USD", "US$500 CAD"], ["nb-NO", "NOK", "krkr 500 kr kr"]])("refuses %s %s %s", (locale, currency, text) => {
    expect(readers(locale, currency).read(text)).toEqual([null, null]);
  });

  it.each([...LOCALES, "fa-IR", "he-IL", "ja-JP", "fr-CH", "sd-PK"])("reads back what the number field writes: %s", (locale) => {
    const wrong: string[] = [];
    for (const currency of ["USD", "EUR", "JPY", "KWD", "NOK", "PEN", "CVE", "INR", "IRR"]) for (const currencyDisplay of DISPLAYS) for (const currencySign of ["standard", "accounting"] as const) {
      const text = createNumberText(locale, { style: "currency", currency, currencyDisplay, currencySign }, {});
      for (const value of [-1234, -3, 0, 7, 0.5, 1234567].filter((value) => Number.isInteger(value) || currency !== "JPY" && currency !== "IRR")) if (text.parse(written(text.format(value))) !== value) wrong.push(`${currency} ${currencyDisplay} ${currencySign} ${text.format(value)}: ${text.parse(written(text.format(value)))}`);
    }
    expect(wrong).toEqual([]);
  });
});
