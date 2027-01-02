"use client";

import type { ReactNode, Ref, ReactElement } from "react";
import type { Complete, NeedsHandler, NeedsName } from "../../lib/complete-props";
import { useControllableState } from "../../hooks/use-controllable-state";
import type { FieldChromeProps } from "../field/field";
import { RecipientLine } from "./recipient-line";
import type { Recipient } from "./recipients";

/** Props that RecipientField and RecipientFields share. */
export interface RecipientFieldBaseProps extends Pick<FieldChromeProps, "hideRequiredMark"> {
  /** People to suggest while typing. */
  suggestions?: Recipient[];
  /** Looks people up while typing. `signal` aborts an outdated search. */
  onSearch?: (text: string, signal: AbortSignal) => Recipient[] | Promise<Recipient[]>;
  /** `field` has a frame; `plain` is a row without one, for the top of a composer. */
  variant?: "field" | "plain";
  /** Help under the field. */
  description?: ReactNode;
  /** Error from the form. */
  errorMessage?: string;
  /** Hint in the empty input. */
  placeholder?: string;
  /** Most recipients allowed; more stay in the input as text. */
  maxRecipients?: number;
  /** Form name: one entry per address. */
  name?: string;
  /** Turns typing and changes off. */
  isDisabled?: boolean;
  /** Shows recipients without letting them change. */
  isReadOnly?: boolean;
  /** At least one recipient. */
  isRequired?: boolean;
  /** Placement classes. */
  className?: string;
}

export interface RecipientFieldProps extends RecipientFieldBaseProps {
  /** Ref to the text input. */
  ref?: Ref<HTMLInputElement>;
  /** Visible label. Omit only with an `aria-label`. */
  label?: ReactNode;
  /** The recipients. Wrong addresses stay in the list; check them with `isEmailAddress`. */
  value?: Recipient[];
  /** First recipients when uncontrolled. */
  defaultValue?: Recipient[];
  /** Called with the next list. */
  onChange?: (value: Recipient[]) => void;
  /** Accessible name without a `label`. */
  "aria-label"?: string;
}

const NONE: Recipient[] = [];

/**
 * One line of people with an e-mail address, as chips. Typing filters the suggestions; any other address can be typed or
 * pasted too, also as `Name <a@b.c>` or a whole list. Enter, Tab, a comma, a semicolon and leaving the field make a chip.
 *
 * Nothing is dropped in silence: a wrong address stays as an error chip that can be edited, an address that is already
 * there is named under the field, and what does not fit the maximum stays in the input.
 *
 * Use it for one list of recipients. For To, Cc and Bcc use RecipientFields, for keywords TagField, and for people
 * from a fixed list MultiComboBox.
 */
export function RecipientField<P extends RecipientFieldProps>(props: Complete<P, RecipientFieldProps, NeedsName<P> & NeedsHandler<P, "value", "onChange", "defaultValue">>): ReactElement | null;
export function RecipientField({ ref, value: controlled, defaultValue = NONE, onChange, maxRecipients, ...props }: RecipientFieldProps) {
  const [value, setValue] = useControllableState({ value: controlled, defaultValue, onChange });
  return (
    <RecipientLine
      {...props}
      inputRef={ref}
      value={value}
      onChange={setValue}
      max={maxRecipients}
      room={maxRecipients === undefined ? undefined : maxRecipients - value.length}
    />
  );
}
