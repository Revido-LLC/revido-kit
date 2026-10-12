const DOM_ESCAPE_HATCHES = new Set([
  "dangerouslySetInnerHTML", "ref", "key", "suppressHydrationWarning",
  "suppressContentEditableWarning", "is", "nonce", "__proto__",
]);

/** Schemas describe settable data; mounted references and callbacks belong to the app. */
export function blockedPropReason(name: string): string | undefined {
  if (/^on/i.test(name)) return "Event handlers are not settable props; use component events/actions with an app binding.";
  if (DOM_ESCAPE_HATCHES.has(name)) return "DOM escape hatches and mounted references are not settable manifest props.";
  return undefined;
}

/** The compact aria marker still enforces standard scalar types at composition time. */
export function ariaValueMatches(name: string, value: unknown): boolean {
  const attribute = name.slice(5);
  if (!name.startsWith("aria-")) return false;
  const enums: Record<string, readonly string[]> = {
    autocomplete: ["none", "inline", "list", "both"], live: ["off", "assertive", "polite"], orientation: ["horizontal", "vertical"],
    sort: ["none", "ascending", "descending", "other"], dropeffect: ["none", "copy", "execute", "link", "move", "popup"],
    relevant: ["all", "additions", "removals", "text", "additions removals", "additions text", "removals additions", "removals text", "text additions", "text removals"],
  };
  if (Object.hasOwn(enums, attribute)) return typeof value === "string" && enums[attribute]!.includes(value);
  if (["atomic", "busy", "disabled", "expanded", "grabbed", "hidden", "modal", "multiline", "multiselectable", "readonly", "required", "selected"].includes(attribute)) return typeof value === "boolean" || value === "true" || value === "false";
  if (["checked", "pressed"].includes(attribute)) return typeof value === "boolean" || (typeof value === "string" && ["true", "false", "mixed"].includes(value));
  if (["colcount", "colindex", "colspan", "level", "posinset", "rowcount", "rowindex", "rowspan", "setsize", "valuemax", "valuemin", "valuenow"].includes(attribute)) return typeof value === "number" && Number.isFinite(value);
  if (attribute === "current") return typeof value === "boolean" || (typeof value === "string" && ["true", "false", "page", "step", "location", "date", "time"].includes(value));
  if (attribute === "haspopup") return typeof value === "boolean" || (typeof value === "string" && ["true", "false", "menu", "listbox", "tree", "grid", "dialog"].includes(value));
  if (attribute === "invalid") return typeof value === "boolean" || (typeof value === "string" && ["true", "false", "grammar", "spelling"].includes(value));
  return ["activedescendant", "autocomplete", "braillelabel", "brailleroledescription", "colindextext", "controls", "describedby", "description", "details", "dropeffect", "errormessage", "flowto", "keyshortcuts", "label", "labelledby", "live", "orientation", "owns", "placeholder", "relevant", "roledescription", "rowindextext", "sort", "valuetext"].includes(attribute) && typeof value === "string";
}
