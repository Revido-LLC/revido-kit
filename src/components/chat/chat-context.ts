"use client";
import { createContext, type RefObject } from "react";
/** Internal context shared by nested chat compositions. */
export const ChatVariantContext = createContext<"direct" | "group">("group");
/** Internal bubble anchor for actions, shortcuts and touch menus. */
export const ChatBubbleContext = createContext<RefObject<HTMLElement | null> | null>(null);
