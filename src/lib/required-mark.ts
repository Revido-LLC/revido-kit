/** The option to leave out the `*` of a required field, for the fields that have it. */
export interface RequiredMarkProps {
  /**
   * Leaves out the `*` of a required field, for a form where every field is required. The field stays required, for
   * screen readers too.
   * @default false
   */
  hideRequiredMark?: boolean;
}

/** For a `FieldLabel` whose field has `hideRequiredMark`. @internal */
export const unmarkedLabel = "group-data-[required]/field:after:content-none";
