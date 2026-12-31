"use client";

import { createContext } from "react";

/** Internal: the place at the bottom of a narrow record that a RecordDecisionBar in its banner moves to. */
export const RecordDockContext = createContext<HTMLElement | null>(null);
