import type { SlashCommand } from "../types";
import { createKitMessageFormatter, type KitMessageFormatter } from "../../lib/messages";
import { createElement } from "react";
import {
  Type, Heading1, Heading2, Heading3, List, ListOrdered, ListChecks,
  Quote, Code, Minus, Table2, Image, Video, Upload, type LucideIcon,
} from "lucide-react";
import { Icon } from "../../components/icon/icon";

const sections = ["Basic blocks", "Lists", "Other"] as const;
const icon = (as: LucideIcon) => createElement(Icon, { as, tone: "tertiary" });
/** All surfaces share these blocks; upload is offered only when a handler exists. */
export function slashCommands(
  extra: SlashCommand[] = [],
  upload?: () => void,
  video?: () => void,
  uploadVideo?: () => void,
  t: KitMessageFormatter = createKitMessageFormatter(),
): SlashCommand[] {
  const commands: SlashCommand[] = [
    {
      id: "text",
      label: t("Text"),
      icon: icon(Type),
      hint: t("Plain text paragraph"),
      section: "Basic blocks",
      keywords: ["paragraph"],
      run: (e) => {
        e.chain().focus().setParagraph().run();
      },
    },
    ...([1, 2, 3] as const).map((level) => ({
      id: `heading-${level}`,
      label: t("Heading {level}", { level }),
      icon: icon([Heading1, Heading2, Heading3][level - 1]!),
      hint: [t("Large section heading"), t("Medium section heading"), t("Small section heading")][level - 1],
      shortcut: "#".repeat(level),
      section: "Basic blocks" as const,
      keywords: [`h${level}`],
      run: (e: Parameters<SlashCommand["run"]>[0]) => {
        e.chain().focus().setHeading({ level }).run();
      },
    })),
    {
      id: "bullet",
      label: t("Bullet list"),
      icon: icon(List),
      hint: t("Unordered list of items"),
      shortcut: "-",
      section: "Lists",
      run: (e) => {
        e.chain().focus().toggleBulletList().run();
      },
    },
    {
      id: "numbered",
      label: t("Numbered list"),
      icon: icon(ListOrdered),
      hint: t("Ordered list of items"),
      shortcut: "1.",
      section: "Lists",
      run: (e) => {
        e.chain().focus().toggleOrderedList().run();
      },
    },
    {
      id: "task",
      label: t("Task list"),
      icon: icon(ListChecks),
      hint: t("Track items with checkboxes"),
      shortcut: "[]",
      section: "Lists",
      keywords: ["todo", "checklist"],
      run: (e) => {
        e.chain().focus().toggleTaskList().run();
      },
    },
    {
      id: "quote",
      label: t("Quote"),
      icon: icon(Quote),
      hint: t("Highlight a quotation"),
      shortcut: ">",
      section: "Other",
      run: (e) => {
        e.chain().focus().toggleBlockquote().run();
      },
    },
    {
      id: "code-block",
      label: t("Code block"),
      icon: icon(Code),
      hint: t("Write a block of code"),
      shortcut: "```",
      section: "Other",
      run: (e) => {
        e.chain().focus().toggleCodeBlock().run();
      },
    },
    {
      id: "divider",
      label: t("Divider"),
      icon: icon(Minus),
      hint: t("Separate sections with a line"),
      shortcut: "---",
      section: "Other",
      keywords: ["rule"],
      run: (e) => {
        e.chain().focus().setHorizontalRule().run();
      },
    },
    {
      id: "table",
      label: t("Table"),
      icon: icon(Table2),
      hint: t("Organize content in rows and columns"),
      section: "Other",
      run: (e) => {
        e.chain()
          .focus()
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run();
      },
    },
    ...(upload
      ? [
          {
            id: "image",
            label: t("Image"),
            icon: icon(Image),
            hint: t("Upload an image"),
            section: "Other" as const,
            keywords: ["upload", "picture"],
            run: upload,
          },
        ]
      : []),
    ...(video ? [{
      id: "video", label: t("Video"), icon: icon(Video),
      hint: t("Embed a YouTube, Vimeo or Loom video"), section: "Other" as const,
      keywords: ["embed", "youtube", "vimeo", "loom"], run: video,
    }] : []),
    ...(uploadVideo ? [{
      id: "upload-video", label: t("Upload video"), icon: icon(Upload),
      hint: t("Upload a video file"), section: "Other" as const,
      keywords: ["file", "movie"], run: uploadVideo,
    }] : []),
    ...extra,
  ];
  // Match visual section order so arrow navigation walks adjacent rows even
  // when a consumer adds a command to one of the built-in sections.
  return commands.sort((a, b) =>
    sections.indexOf(a.section ?? "Other") - sections.indexOf(b.section ?? "Other")
  );
}
