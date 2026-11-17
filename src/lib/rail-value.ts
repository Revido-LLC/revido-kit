/**
 * The one inset of every RecordDrawer rail value. Whatever a value holds (text,
 * a switch, a trigger label), its content starts this far inside the value track,
 * so a rail reads as one column. `--size-step-2` is 8px.
 */
export const railValueInset = "ps-(--size-step-2)";

/**
 * A ghost control (select, link or date trigger) in a rail value slot. Its
 * transparent start border would sit between the track and its padding, so the
 * start edge is dropped and padding alone places the content at the shared inset.
 */
export const railValueControl = `${railValueInset} border-s-0`;

/**
 * Container rule for a value slot: a text Button placed directly in the slot
 * (PropertyField's control, a StatGroup rows value) takes the shared inset as
 * its inline-start padding. Icon-only sizes are square and unchanged.
 */
export const railValueSlot = [
  "[&>[data-slot=button]:not([data-size^=icon])]:ps-(--size-step-2)",
  // An outline Button keeps its visible 1px start border (Tailwind `border`), so its padding is
  // the inset minus that border: the label still starts at the shared inset.
  "[&>[data-slot=button][data-variant=outline]:not([data-size^=icon])]:ps-[calc(var(--size-step-2)-1px)]",
].join(" ");
