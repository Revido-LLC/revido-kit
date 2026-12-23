import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { componentSources, hardcodedCopy, messageUsage } from "../scripts/message-usage";
import { kitMessageKeys } from "./lib/messages";

const root = resolve(__dirname, "..");

describe("Kit messages", () => {
  it("recognises untranslated copy in every form components use", () => {
    for (const sample of [
      "const view = <p>No rows here</p>;",
      'const view = <button aria-label="Close panel" />;',
      "const view = <button aria-label={label ?? `Remove ${name}`} />;",
      'function A({ emptyLabel = "Nothing yet" }) { return null; }',
      "function A({ moreLabel = (count) => `${count} more items` }) { return null; }",
      'const view = <p>{empty ?? "No rows"}</p>;',
      'const errorText = failed ? "Could not load" : undefined;',
    ]) expect(hardcodedCopy(root, "sample.tsx", sample), sample).toHaveLength(1);
    expect(hardcodedCopy(root, "sample.tsx", 'const view = <button aria-label={label ?? t("Close")}>{t("Save")}</button>;')).toEqual([]);
    expect(hardcodedCopy(root, "sample.tsx", "// copy-exception: product name\nconst view = <p>Revido Kit</p>;")).toEqual([]);
  });

  it("routes all component copy through the message catalog", () => {
    const found = componentSources(root).flatMap((file) => hardcodedCopy(root, file));
    expect(found, 'Use t("…") from useKitMessages() and add the key to src/lib/messages.ts, or explain with // copy-exception:').toEqual([]);
  });

  it("has no duplicate or unused keys", () => {
    expect(new Set(kitMessageKeys).size).toBe(kitMessageKeys.length);
    const used = new Set(messageUsage(root, new Set(kitMessageKeys)).flatMap(({ keys }) => keys));
    // Still accepted so an existing `satisfies KitMessages` catalog keeps compiling; remove at 1.0.
    const retired = ["No {label} results", "Send"];
    expect(kitMessageKeys.filter((key) => !used.has(key))).toEqual(retired);
  });
});
