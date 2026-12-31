import { createContext, type ReactNode } from "react";

/** The action beside the current crumb, supplied by a record header without repeating the name of the record. */
export const BreadcrumbCurrentActionContext = createContext<ReactNode>(null);

/**
 * A narrow record header, which names the record itself, has room for the way up only. `back` shows it as a back link,
 * `name` without an arrow because a back button stands beside it.
 */
export const BreadcrumbParentContext = createContext<false | "back" | "name">(false);
