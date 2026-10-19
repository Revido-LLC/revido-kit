import type { SlashCommand } from "../types";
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
): SlashCommand[] {
  const commands: SlashCommand[] = [
    {
      id: "text",
      label: "Text",
      icon: icon(Type),
      hint: "Plain text paragraph",
      section: "Basic blocks",
      keywords: ["paragraph"],
      run: (e) => {
        e.chain().focus().setParagraph().run();
      },
    },
    ...([1, 2, 3] as const).map((level) => ({
      id: `heading-${level}`,
      label: `Heading ${level}`,
      icon: icon([Heading1, Heading2, Heading3][level - 1]!),
      hint: `${["Large", "Medium", "Small"][level - 1]} section heading`,
      shortcut: "#".repeat(level),
      section: "Basic blocks" as const,
      keywords: [`h${level}`],
      run: (e: Parameters<SlashCommand["run"]>[0]) => {
        e.chain().focus().setHeading({ level }).run();
      },
    })),
    {
      id: "bullet",
      label: "Bullet list",
      icon: icon(List),
      hint: "Unordered list of items",
      shortcut: "-",
      section: "Lists",
      run: (e) => {
        e.chain().focus().toggleBulletList().run();
      },
    },
    {
      id: "numbered",
      label: "Numbered list",
      icon: icon(ListOrdered),
      hint: "Ordered list of items",
      shortcut: "1.",
      section: "Lists",
      run: (e) => {
        e.chain().focus().toggleOrderedList().run();
      },
    },
    {
      id: "task",
      label: "Task list",
      icon: icon(ListChecks),
      hint: "Track items with checkboxes",
      shortcut: "[]",
      section: "Lists",
      keywords: ["todo", "checklist"],
      run: (e) => {
        e.chain().focus().toggleTaskList().run();
      },
    },
    {
      id: "quote",
      label: "Quote",
      icon: icon(Quote),
      hint: "Highlight a quotation",
      shortcut: ">",
      section: "Other",
      run: (e) => {
        e.chain().focus().toggleBlockquote().run();
      },
    },
    {
      id: "code-block",
      label: "Code block",
      icon: icon(Code),
      hint: "Write a block of code",
      shortcut: "```",
      section: "Other",
      run: (e) => {
        e.chain().focus().toggleCodeBlock().run();
      },
    },
    {
      id: "divider",
      label: "Divider",
      icon: icon(Minus),
      hint: "Separate sections with a line",
      shortcut: "---",
      section: "Other",
      keywords: ["rule"],
      run: (e) => {
        e.chain().focus().setHorizontalRule().run();
      },
    },
    {
      id: "table",
      label: "Table",
      icon: icon(Table2),
      hint: "Organize content in rows and columns",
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
            label: "Image",
            icon: icon(Image),
            hint: "Upload an image",
            section: "Other" as const,
            keywords: ["upload", "picture"],
            run: upload,
          },
        ]
      : []),
    ...(video ? [{
      id: "video", label: "Video", icon: icon(Video),
      hint: "Embed a YouTube, Vimeo or Loom video", section: "Other" as const,
      keywords: ["embed", "youtube", "vimeo", "loom"], run: video,
    }] : []),
    ...(uploadVideo ? [{
      id: "upload-video", label: "Upload video", icon: icon(Upload),
      hint: "Upload a video file", section: "Other" as const,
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
