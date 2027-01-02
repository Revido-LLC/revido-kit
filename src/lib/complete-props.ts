/**
 * What a Kit part needs to work, asked for by its type. The checks read the props that are written in the app, so a
 * wrapper that hands on its own props stays as it is, and the error says what to add.
 *
 * Only what the props show for sure is asked for here. What depends on the code around a part, such as a label beside it
 * or an empty state next to a list, is up to the lint rule `revido-kit/no-misuse`. `eslint/usage.js` has the lists that
 * both follow, and `complete-props.test.tsx` keeps them equal.
 *
 * @internal
 */

/** Every name in the props, also one that only some of its shapes have. */
type Names<P> = P extends unknown ? keyof P : never;
/** A prop may be there: enough to leave the part alone. */
type Has<P, K extends PropertyKey> = [Extract<Names<P>, K>] extends [never] ? false : true;
/** The names that are there for sure. A wrapper that hands on its props has optional ones, which may never be given. */
type Sure<P> = { [N in keyof P]-?: object extends Pick<P, N> ? never : N }[keyof P];
/** A prop is certainly written: only then something can be missing beside it. */
type Writes<P, K extends PropertyKey> = [Extract<Sure<P>, K>] extends [never] ? false : true;

/** Nobody can change it, so no handler is missing. */
type AtRest = "isReadOnly" | "readOnly" | "isDisabled" | "disabled" | "aria-hidden" | "inert";
type Changes = `on${string}Change` | "onCommit" | "onInput" | "onSelect";

/** Its name is the message. An object, because a message beside another text would make TypeScript drop the whole type. */
interface ThisKitPartHasNoSuchProp { "⚠ See its props with `npx @revido/kit docs <Part>`.": never }
/** Props that the part does not have. Names with a hyphen are free, as anywhere in JSX. */
type Known<P, Props> = { [K in Exclude<Sure<P>, keyof Props | `${string}-${string}` | "key" | "ref">]: ThisKitPartHasNoSuchProp };

/** The props of a part that were written, with the needs it has. `P` comes from the use; never pass it. */
export type Complete<P, Props, Needs = unknown> = P & Known<P, Props> & Needs;

/** A field or group needs words that a screen reader can say. */
export type NeedsName<P> = Has<P, "label" | "aria-label" | "aria-labelledby" | "id" | "slot"> extends true ? unknown
  : { label: "⚠ No name. Add `label`. Are the words already on the page? Point to them with `aria-labelledby`, or give the field the `id` of their `htmlFor`. A placeholder is no name." };

/** A control that is named by the words in it. */
export type NeedsWords<P> = Has<P, "children" | "label" | "aria-label" | "aria-labelledby" | "id" | "slot" | "aria-hidden" | "inert"> extends true ? unknown
  : { "aria-label": "⚠ No name. Put the words inside it, or add an `aria-label`." };

/** State that the app holds needs the handler that changes it. `Or` are other props that make it right. */
export type NeedsHandler<P, State extends string, Handler extends string, Initial extends string, Or extends string = never> =
  Writes<P, State> extends false ? unknown : Has<P, Handler | Changes | AtRest | Or> extends true ? unknown
  : { [K in Handler]: `⚠ It never changes when people use it. Add \`${Handler}\`, or use \`${Initial}\` when the app does not need the value.` };

/** Whether something is open. Something that people cannot dismiss is closed by what is in it. */
export type NeedsOpenHandler<P> = NeedsHandler<P, "isOpen", "onOpenChange", "defaultOpen", "onRequestClose" | "isDismissable" | "isKeyboardDismissDisabled" | "inline" | "triggerRef">;

type CanFail = "isInvalid" | "isRequired" | "required" | "validate" | "pattern" | "type" | "name" | "step" | `min${string}` | `max${string}` | "isDateUnavailable";

/** An error shows only while the field is invalid. */
export type NeedsInvalid<P> = Writes<P, "errorMessage"> extends false ? unknown : Has<P, CanFail> extends true ? unknown
  : { isInvalid: "⚠ `errorMessage` shows only while the field is invalid. Add `isInvalid={Boolean(error)}`, and clear the error when people change the value." };

/** Types of an input that people do not type in. */
type NotTyped = { type: "hidden" | "submit" | "reset" | "button" | "radio" | "checkbox" };
/** A plain input holds its value in the same way, apart from the kinds that nobody types in. */
export type NeedsInputHandler<P> = P extends NotTyped ? unknown : NeedsHandler<P, "value", "onChange", "defaultValue">;

/** A button: words for an icon, a condition for its reason, and the props of a link only on a link. */
export type NeedsOfButton<P> = Has<P, "asChild"> extends true ? unknown :
  & (P extends { size: `icon${string}` } ? (Has<P, "aria-label" | "aria-labelledby" | "title" | "id"> extends true ? unknown : { "aria-label": "⚠ No name. An icon has no words: add an `aria-label` with what the button does. A tooltip only describes it." }) : unknown)
  & (Writes<P, "disabledReason"> extends false ? unknown : Has<P, "disabled"> extends true ? unknown : { disabled: "⚠ `disabledReason` shows only on a disabled button. Add `disabled` with the condition." })
  & (Writes<P, "target" | "download" | "reloadDocument"> extends false ? unknown : Has<P, "href"> extends false ? { href: "⚠ `target`, `download` and `reloadDocument` work only on a button with an `href`." } : Has<P, "reloadDocument"> extends true ? unknown : { reloadDocument: "⚠ `target` and `download` work only with `reloadDocument`, which makes the button a plain link." });
