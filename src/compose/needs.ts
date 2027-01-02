import { HELD_STATE, LISTS, NAMED_BOXES, NAMED_FIELDS, NAMED_GROUPS, NAMED_SURFACES, SILENT_ERRORS } from "../../eslint/usage.js";
import type { RuntimeManifestComponent } from "../manifest/types";
import type { SpecValidationError } from "./types";

const NAMES = ["label", "aria-label", "aria-labelledby", "id"];
const AT_REST = ["isReadOnly", "readOnly", "isDisabled", "disabled"];
const CAN_FAIL = /^(?:isInvalid|isRequired|required|validate|pattern|type|name|step|min\w*|max\w*)$/;

/** What an element has: its props, slots, children and events under one name each. */
export interface SpecParts {
  has: (name: string) => boolean;
  /** True for a list that is written out with rows in it, which can never be empty. */
  filled: (name: string) => boolean;
  /** A button with the size of an icon. */
  isIconOnly: boolean;
  /** The types of the elements below it. */
  inside: string[];
}

/**
 * What a Kit part needs to work, in a page that is described as JSON. The same list as the types and the lint rule
 * `revido-kit/no-misuse`, so a page that an agent composes is held to what an app is held to.
 */
export function missingNeeds(component: RuntimeManifestComponent, parts: SpecParts, path: string): SpecValidationError[] {
  const { name } = component;
  const { has, filled, isIconOnly, inside } = parts;
  const errors: SpecValidationError[] = [];
  const miss = (prop: string, message: string) => errors.push({ path: `${path}.props.${prop}`, code: "incomplete", message: `${name}: ${message}`, expected: prop });
  const some = (names: readonly string[]) => names.some(has);
  const declares = (prop: string) => Object.hasOwn(component.props.properties ?? {}, prop) || component.events.some((event) => event.name === prop) || component.slots.includes(prop);

  if ((NAMED_FIELDS.includes(name) || NAMED_GROUPS.includes(name)) && !some(NAMES)) miss(declares("label") ? "label" : "aria-label", "has no name. Add label, or aria-label when the words are already beside it. A placeholder is no name.");
  if (NAMED_BOXES.includes(name) && !some([...NAMES, "children"])) miss("children", "has no name. Put the words inside it, or add aria-label.");
  const title = (NAMED_SURFACES as Record<string, string>)[name];
  if (title && !some(["aria-label", "aria-labelledby"]) && !inside.some((type) => /Title$|^RecordHeader$/.test(type))) miss("aria-label", `has no name. Put a ${title} in it, or add aria-label.`);

  const list = (LISTS as Record<string, { empty: string; rows: string }>)[name];
  if (list && declares(list.empty) && has(list.rows) && !filled(list.rows) && !has(list.empty)) miss(list.empty, "says nothing helpful when there are no rows. Add an EmptyState that says what belongs here.");

  for (const [state, { handler, initial }] of Object.entries((HELD_STATE as Record<string, Record<string, { handler: string; initial: string }>>)[name] ?? {})) {
    if (has(state) && declares(handler) && declares(initial) && !some([handler, ...AT_REST])) miss(state, `never changes when people use it. Bind ${handler}, or use ${initial}.`);
  }
  if (SILENT_ERRORS.includes(name) && has("errorMessage") && ![...Object.keys(component.props.properties ?? {})].some((prop) => CAN_FAIL.test(prop) && has(prop))) miss("isInvalid", "shows errorMessage only while it is invalid. Add isInvalid.");
  if (name === "Button") {
    if (isIconOnly && !some(["aria-label", "aria-labelledby", "title", "id"])) miss("aria-label", "has no name. An icon has no words: add aria-label with what the button does.");
    if (has("disabledReason") && !has("disabled")) miss("disabled", "shows disabledReason only while it is disabled. Add disabled.");
    if (some(["target", "download"]) && !(has("href") && has("reloadDocument"))) miss(has("href") ? "reloadDocument" : "href", "uses target and download only with href and reloadDocument.");
  }
  return errors;
}
