"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { Button } from "../components/button/button";
import { TextField } from "../components/input/text-field";
import { isSafeRichUrl } from "./codec/schema";
/** Inline link editing keeps the selection and offers actionable URL validation. */
export function LinkField({
  editor,
  onClose,
}: {
  editor: Editor;
  onClose: () => void;
}) {
  const t = useKitMessages();
  const [url, setUrl] = useState(
    String(editor.getAttributes("link").href ?? "")
  );
  const [invalid, setInvalid] = useState(false);
  const apply = () => {
    if (url && (!isSafeRichUrl(url) || /^http:\/\//i.test(url))) {
      setInvalid(true);
      return;
    }
    const chain = editor.chain().focus().extendMarkRange("link");
    if (url) chain.setLink({ href: url }).run();
    else chain.unsetLink().run();
    onClose();
  };
  return (
    <div
      className="flex flex-col gap-2 border-t border-border-subtle pt-2"
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          apply();
        }
      }}
    >
      <TextField
        aria-label={t("Link URL")}
        value={url}
        onChange={(v) => {
          setUrl(v);
          setInvalid(false);
        }}
        placeholder={t("https://…")}
        autoFocus
        isInvalid={invalid}
        errorMessage={t("Use https://, mailto:, or a relative URL.")}
      />
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onPress={onClose}>
          {t("Cancel")}
        </Button>
        <Button size="xs" onPress={apply}>
          {t("Apply link")}
        </Button>
      </div>
    </div>
  );
}
