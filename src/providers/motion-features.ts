// Loaded lazily by KitProvider so the animation features stay out of the initial
// bundle. domMax rather than domAnimation: the app's own `layout`/`layoutId` and
// drag animations run under the same LazyMotion and need the full feature set.
export { domMax as default } from "motion/react";
