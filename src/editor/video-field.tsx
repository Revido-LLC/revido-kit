"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { Button } from "../components/button/button";
import { TextField } from "../components/input/text-field";
import { parseVideoUrl } from "./media-url";

/** URL entry for /video; the stored source remains portable rather than an iframe URL. */
export function VideoField({
  editor,
  onClose,
}: {
  editor: Editor;
  onClose: () => void;
}) {
  const [url, setUrl] = useState("");
  const [invalid, setInvalid] = useState(false);
  const apply = () => {
    const embed = parseVideoUrl(url.trim());
    if (!embed) {
      setInvalid(true);
      return;
    }
    editor
      .chain()
      .focus()
      .insertContent({
        type: "video",
        attrs: { src: embed.src, provider: embed.provider },
      })
      .run();
    onClose();
  };
  return (
    <div
      className="flex flex-col gap-2"
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          apply();
        }
      }}
    >
      <TextField
        label="Video URL"
        value={url}
        onChange={(value) => {
          setUrl(value);
          setInvalid(false);
        }}
        autoFocus
        isInvalid={invalid}
        errorMessage="Use a YouTube, Vimeo, or Loom URL."
        placeholder="https://…"
      />
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onPress={onClose}>
          Cancel
        </Button>
        <Button size="xs" onPress={apply}>
          Embed video
        </Button>
      </div>
    </div>
  );
}
