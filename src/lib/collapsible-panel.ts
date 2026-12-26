/**
 * Smooth height for a React Aria disclosure panel (Disclosure, Accordion, CollapsibleCard). React Aria sets the height in
 * pixels while it opens or closes, `auto` once open, and hides the panel only after the transition has ended.
 * Padding belongs on a child: on the panel itself it would stay visible when closed. Only a moving panel clips: once
 * open, a focus ring, a shadow or a list of the content may reach outside it.
 * @internal
 */
export const collapsiblePanel =
  "h-(--disclosure-panel-height) [&[style*='-panel-height:']:not([style*='-panel-height:_auto']):not([style*='-panel-height:auto'])]:overflow-clip outline-none transition-[height] duration-(--duration-slow) ease-emphasized motion-reduce:transition-none";
