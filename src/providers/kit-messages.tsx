"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createKitMessageFormatter, type KitMessageKey, type KitMessages, type KitMessageValues } from "../lib/messages";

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

/**
 * Only the copy the app translated, else `undefined`. For text the browser or React Aria normally translates (month
 * names, "Previous", "hour"): their own words stay in place until the app supplies a language they do not know.
 * @internal
 */
export function useKitTranslation() {
  const messages = useContext(MessagesContext);
  return useMemo(() => {
    const format = createKitMessageFormatter(messages);
    return (key: KitMessageKey, values?: KitMessageValues) => messages[key] === undefined ? undefined : format(key, values);
  }, [messages]);
}

/** Resolves a message to the app's translation, or to nothing. @internal */
export type KitTranslation = ReturnType<typeof useKitTranslation>;
