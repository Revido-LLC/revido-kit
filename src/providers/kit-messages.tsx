"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createKitMessageFormatter, type KitMessages } from "../lib/messages";

const MessagesContext = createContext<KitMessages>({});

/** Override Kit-owned copy for a subtree; missing messages inherit the parent or English default. */
export function KitMessagesProvider({ messages, children }: { messages?: KitMessages; children: ReactNode }) {
  const inherited = useContext(MessagesContext);
  const merged = useMemo(() => messages ? { ...inherited, ...messages } : inherited, [inherited, messages]);
  return <MessagesContext.Provider value={merged}>{children}</MessagesContext.Provider>;
}

/** Resolve complete messages, preserving app-owned labels and React Aria's locale translations. */
export function useKitMessages() {
  const messages = useContext(MessagesContext);
  return useMemo(() => createKitMessageFormatter(messages), [messages]);
}
