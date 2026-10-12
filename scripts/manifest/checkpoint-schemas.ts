import { iconRegistry } from "../../src/components/icon/icon-registry";
import { richDocSchema } from "../../src/editor/codec/schema";
import type { JSONSchema7 } from "../../src/manifest/types";
import type { PropsSchemaResult } from "./props-schema";

const iconName: JSONSchema7 = { type: "string", enum: Object.keys(iconRegistry) };
const scalar: JSONSchema7 = { anyOf: [{ type: "string" }, { type: "number" }, { type: "boolean" }, { type: "null" }] };

/** Explicit JSON contracts for values whose runtime types include functions or recursion. */
export function checkpointSchema(name: string, extracted?: PropsSchemaResult): PropsSchemaResult {
  const result: PropsSchemaResult = structuredClone(extracted ?? { schema: { type: "object", properties: {}, additionalProperties: false }, slots: [], events: [], unsupported: [] });
  const props = result.schema.properties ??= {};
  const replaced: string[] = [];
  const replace = (key: string, schema: JSONSchema7) => { props[key] = schema; replaced.push(key); };
  if (name === "Icon" || name === "IconTile") {
    replace("name", iconName);
    delete props.as;
    result.schema.required = [...new Set([...(result.schema.required ?? []).filter((key) => key !== "as"), "name"])];
  }
  if (name === "EmptyState") replace("icon", iconName);
  if (name === "DataTable") {
    replace("data", { type: "array", items: { type: "object", properties: { id: { type: "string", minLength: 1 } }, required: ["id"], additionalProperties: scalar } });
    replace("columns", { type: "array", minItems: 1, items: { type: "object", properties: { accessorKey: { type: "string", minLength: 1 }, header: { type: "string" }, id: { type: "string" }, enableSorting: { type: "boolean" } }, required: ["accessorKey", "header"], additionalProperties: false } });
    props["aria-label"] ??= { type: "string" };
    result.schema.required = [...new Set([...(result.schema.required ?? []), "data", "columns", "aria-label"])];
  }
  if (["Editor", "EditorComposer", "EditorReadOnly"].includes(name) && props.value) replace("value", richDocSchema);

  // The option model is reused in controls, so named leading glyphs share the registry everywhere.
  const namedLeading = (schema: JSONSchema7) => {
    if (schema.properties?.kind?.const === "icon" && schema.properties.icon) schema.properties.icon = structuredClone(iconName);
    [...Object.values(schema.properties ?? {}), ...Object.values(schema.definitions ?? {}), ...(schema.items ? [schema.items] : []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? []), ...(schema.allOf ?? []), ...(typeof schema.additionalProperties === "object" ? [schema.additionalProperties] : [])].forEach(namedLeading);
  };
  namedLeading(result.schema);
  result.unsupported = result.unsupported.filter((entry) => !replaced.some((key) => entry.prop === key || entry.prop.startsWith(`${key}.`) || entry.prop.startsWith(`${key}[]`)));
  return result;
}
