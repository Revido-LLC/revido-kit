/**
 * Smooth height for a React Aria disclosure panel (Disclosure, Accordion, CollapsibleCard). React Aria sets the height in
 * pixels while it opens or closes, `auto` once open, and hides the panel only after the transition has ended.
 * Padding belongs on a child: on the panel itself it would stay visible when closed. The clip margin keeps focus rings whole.
 * @internal
 */
export const collapsiblePanel =
  "h-(--disclosure-panel-height) overflow-clip [overflow-clip-margin:var(--size-step-1)] outline-none transition-[height] duration-(--duration-slow) ease-emphasized motion-reduce:transition-none";
