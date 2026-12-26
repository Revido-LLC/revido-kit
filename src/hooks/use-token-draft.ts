"use client";

import { useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useAfterPress } from "./use-after-press";

export interface UseTokenDraftOptions {
  /** Turns text into tokens. Returns the text that could not be used and has to stay in the input. */
  onCommit: (text: string) => string;
  /** Whether typed text is finished without Enter, for example because it ends with a comma. */
  isFinished: (text: string) => boolean;
  /** The text to turn into tokens after a paste, or `null` when the browser should insert the pasted text. */
  readPaste: (before: string, text: string, after: string) => string | null;
  /** Backspace in the empty input. A held key does not get here, so clearing text never runs on into the tokens. */
  onBackspace: () => void;
}

/** Enter that confirms IME text (Japanese, Chinese) belongs to the text. Safari sends it after the composition, as 229. */
const isComposing = (event: KeyboardEvent) => event.nativeEvent.isComposing || event.keyCode === 229;

/**
 * The text input of a field that turns text into tokens (TagField, RecipientField): Enter, Tab, a separator, a pasted
 * list and leaving the field all end in one `onCommit`. Characters are read from the text as well as from the key, since
 * the on-screen keyboards of phones do not say which key was pressed.
 * @internal
 */
export function useTokenDraft({ onCommit, isFinished, readPaste, onBackspace }: UseTokenDraftOptions) {
  const [draft, setDraft] = useState("");
  // The newest text, for a blur or key that comes in the same tick as a change.
  const latest = useRef("");
  const latestCommit = useRef(onCommit);
  latestCommit.current = onCommit;
  const afterPress = useAfterPress();

  function change(text: string) {
    latest.current = text;
    setDraft(text);
  }
  function commit(text = latest.current) {
    change(text.trim() ? latestCommit.current(text) : "");
  }

  return {
    draft,
    /** Replaces the text without reading it. */
    setDraft: change,
    /** Turns the text, or the current draft, into tokens. */
    commit,
    /** Typing. Text that is finished becomes tokens at once. */
    onTextChange(text: string) {
      if (isFinished(text)) commit(text);
      else change(text);
    },
    onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      if (isComposing(event)) return;
      const pressed = event["key"];
      const hasText = latest.current.trim() !== "";
      if (pressed === "Enter" && (event.ctrlKey || event.metaKey)) {
        // A send shortcut of the app: it must see the address that is still text, so render before it runs.
        if (hasText) flushSync(() => commit());
      } else if (pressed === "Enter") {
        event.preventDefault();
        if (hasText) commit();
      } else if (pressed === "Tab" && !event.shiftKey) {
        if (!hasText) return;
        event.preventDefault();
        commit();
      } else if (pressed === "Backspace") {
        if (latest.current === "" && !event.repeat) onBackspace();
      } else if (pressed.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const { selectionStart, selectionEnd } = event.currentTarget;
        const text = latest.current.slice(0, selectionStart ?? undefined) + pressed + latest.current.slice(selectionEnd ?? latest.current.length);
        if (!isFinished(text)) return;
        event.preventDefault();
        commit(text);
      }
    },
    onPaste(event: ClipboardEvent<HTMLInputElement>) {
      const { selectionStart, selectionEnd } = event.currentTarget;
      const text = readPaste(
        latest.current.slice(0, selectionStart ?? undefined),
        event.clipboardData.getData("text"),
        latest.current.slice(selectionEnd ?? latest.current.length),
      );
      if (text === null) return;
      event.preventDefault();
      commit(text);
    },
    /** Leaving the field. Switching to another window keeps the text: the person is still typing. */
    onBlur(event: { target: Element }) {
      if (event.target.ownerDocument.activeElement !== event.target && latest.current.trim()) afterPress(() => commit());
    },
  };
}
