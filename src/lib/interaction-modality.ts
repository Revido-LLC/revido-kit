import { getInteractionModality, isFocusVisible } from "react-aria/private/interactions/useFocusVisible";

/**
 * True when the last input was a key press. With a key held down, motion that restarts on every step never comes to rest.
 * React Aria publishes only a hook that renders on every change; its own components use this path, and the Kit pins its version.
 * @internal
 */
export const isKeyboardModality = () => getInteractionModality() === "keyboard";

/** Whether focus should show: it came from the keyboard or a screen reader, not from a press. @internal */
export { isFocusVisible };
