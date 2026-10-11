import type { SlashCommand } from "../types";
/** All surfaces share these blocks; upload is offered only when a handler exists. */
export function slashCommands(
  extra: SlashCommand[] = [],
  upload?: () => void
): SlashCommand[] {
  return [
    {
      id: "text",
      label: "Text",
      keywords: ["paragraph"],
      run: (e) => {
        e.chain().focus().setParagraph().run();
      },
    },
    ...([1, 2, 3] as const).map((level) => ({
      id: `heading-${level}`,
      label: `Heading ${level}`,
      keywords: [`h${level}`],
      run: (e: Parameters<SlashCommand["run"]>[0]) => {
        e.chain().focus().setHeading({ level }).run();
      },
    })),
    {
      id: "bullet",
      label: "Bullet list",
      run: (e) => {
        e.chain().focus().toggleBulletList().run();
      },
    },
    {
      id: "numbered",
      label: "Numbered list",
      run: (e) => {
        e.chain().focus().toggleOrderedList().run();
      },
    },
    {
      id: "task",
      label: "Task list",
      keywords: ["todo", "checklist"],
      run: (e) => {
        e.chain().focus().toggleTaskList().run();
      },
    },
    {
      id: "quote",
      label: "Quote",
      run: (e) => {
        e.chain().focus().toggleBlockquote().run();
      },
    },
    {
      id: "code-block",
      label: "Code block",
      run: (e) => {
        e.chain().focus().toggleCodeBlock().run();
      },
    },
    {
      id: "divider",
      label: "Divider",
      keywords: ["rule"],
      run: (e) => {
        e.chain().focus().setHorizontalRule().run();
      },
    },
    {
      id: "table",
      label: "Table",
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
            keywords: ["upload", "picture"],
            run: upload,
          },
        ]
      : []),
    ...extra,
  ];
}
