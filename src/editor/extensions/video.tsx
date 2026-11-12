"use client";

import { Extension, Node, mergeAttributes } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react";
import { VideoMedia } from "../video-media";
import { parseVideoUrl } from "../media-url";
import { isSafeRichUrl } from "../codec/schema";
import { isValidVideoAttrs } from "../codec/schema";

function VideoView({ node }: NodeViewProps) {
  return (
    <NodeViewWrapper contentEditable={false}>
      <VideoMedia attrs={node.attrs} />
    </NodeViewWrapper>
  );
}
/** Explicit video intent is stored in JSON, with embed URLs derived from a host allowlist. */
export const Video = Node.create({
  name: "video",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      title: { default: null },
      provider: { default: null },
      width: { default: null },
      height: { default: null },
    };
  },
  parseHTML() {
    return [
      {
        tag: "div[data-video]",
        getAttrs: (element) => {
          const attrs: Record<string, unknown> = {
            src: element.getAttribute("src"),
            title: element.getAttribute("title"),
            provider: element.getAttribute("provider"),
          };
          for (const key of ["width", "height"]) {
            const value = element.getAttribute(key);
            if (value !== null) attrs[key] = Number(value);
          }
          return isValidVideoAttrs(attrs) ? attrs : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-video": "true" })];
  },
  addNodeView() {
    return ReactNodeViewRenderer(VideoView);
  },
});
/** Only a complete URL pasted on its own line becomes an embed; inline URLs stay links. */
export const VideoPaste = Extension.create({
  name: "kit-video-paste",
  addOptions() {
    return { allowVideo: () => true, allowLink: () => true };
  },
  addProseMirrorPlugins() {
    return [
      new Plugin({
        props: {
          handlePaste: (_, event) => {
            if (!this.editor.isEditable || event.clipboardData?.files.length)
              return false;
            const text =
              event.clipboardData?.getData("text/plain").trim() ?? "";
            if (!/^https?:\/\//i.test(text) || !isSafeRichUrl(text))
              return false;
            const selection = this.editor.state.selection;
            const { $from, $to } = selection;
            let blank = true;
            $from.parent.forEach((child) => {
              if (!child.isText || child.text?.trim()) blank = false;
            });
            const ownLine =
              !$from.parent.type.spec.code &&
              $from.sameParent($to) &&
              (blank ||
                ($from.parentOffset === 0 &&
                  $to.parentOffset === $from.parent.content.size));
            const embed = ownLine && this.options.allowVideo() ? parseVideoUrl(text) : null;
            if (embed)
              this.editor
                .chain()
                .focus()
                .insertContent({
                  type: "video",
                  attrs: { src: text, provider: embed.provider },
                })
                .run();
            else if (!$from.parent.type.spec.code && this.options.allowLink())
              this.editor
                .chain()
                .focus()
                .insertContent({
                  type: "text",
                  text,
                  marks: [{ type: "link", attrs: { href: text } }],
                })
                .run();
            else return false;
            return true;
          },
        },
      }),
    ];
  },
});
