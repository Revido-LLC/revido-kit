import { describe, expect, it } from "vitest";
import { createKitMessageFormatter, kitMessageKeys, type KitMessages } from "./messages";

describe("createKitMessageFormatter", () => {
  it("retains every English default when no catalog is supplied", () => {
    const t = createKitMessageFormatter();
    for (const key of kitMessageKeys) expect(t(key)).toBe(key);
  });

  it("interpolates complete translated phrases in the consumer's word order", () => {
    const t = createKitMessageFormatter({ "Select row {row}": "Rij {row} selecteren" });
    expect(t("Select row {row}", { row: "A-1" })).toBe("Rij A-1 selecteren");
    expect(t("Remove")).toBe("Remove");
  });

  it("supports plural rules and preserves deliberately empty translations", () => {
    const messages: KitMessages = {
      "{count} more replies": ({ count }) => Number(count) === 1 ? "Nog één antwoord" : `Nog ${count} antwoorden`,
      "(opens in a new tab)": "",
    };
    const t = createKitMessageFormatter(messages);
    expect(t("{count} more replies", { count: 1 })).toBe("Nog één antwoord");
    expect(t("{count} more replies", { count: 3 })).toBe("Nog 3 antwoorden");
    expect(t("(opens in a new tab)")).toBe("");
  });

  it("treats interpolation values as plain text, without reinterpreting placeholders", () => {
    const t = createKitMessageFormatter({ "Choose files for {label}": "Kies {label} {missing}" });
    expect(t("Choose files for {label}", { label: "<img>{missing}" })).toBe("Kies <img>{missing} {missing}");
    expect(t("{count} more", { count: 0 })).toBe("0 more");
  });

  it("rejects misspelled message keys at the public type boundary", () => {
    // @ts-expect-error Consumer catalogs only accept declared Kit source messages.
    const invalid: KitMessages = { "Display optionz": "Weergave" };
    expect(invalid).toBeDefined();
  });
});
