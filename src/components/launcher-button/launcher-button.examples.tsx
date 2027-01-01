"use client";

import { Sparkles } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { LauncherButton } from "./launcher-button";

function Mark() {
  return (
    <span className="flex size-full items-center justify-center rounded-full bg-primary text-primary-foreground [&_svg]:size-(--size-step-4)">
      <Sparkles aria-hidden />
    </span>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <LauncherButton className="w-(--size-step-80) max-w-full" leading={<Mark />} title="Ask Rev anything…" description="Projects · clients · meetings · docs" shortcut="mod+j" />,
    component: "LauncherButton", category: "actions", status: "stable",
    description: "Floating pill that opens an assistant or composer: leading mark, prompt with a hint line, and its shortcut.",
    whenToUse: ["A persistent entry point to an assistant or composer floating over page content."],
    whenNotToUse: ["A plain action — use Button.", "Searching the app — use CommandTrigger."],
    keyboard: ["Tab — focus the launcher", "Enter / Space — open it", "The shortcut opens it from anywhere (wire it with useShortcut)"],
    tokens: ["popover", "border", "background-hover", "background-active", "shadow-popover", "radius-pill", "ring", "foreground-tertiary"],
    related: ["Button", "CommandTrigger", "KbdGroup"],
    controls: {
      title: { type: "text", default: "Ask Rev anything…" },
      description: { type: "text", default: "Projects · clients · meetings · docs" },
      shortcut: { type: "text", default: "mod+j" },
    },
    playground: ({ title, description, shortcut }) => <LauncherButton className="w-(--size-step-120) max-w-full" leading={<Mark />} title={title} description={description || undefined} shortcut={shortcut || undefined} />,
  },
  [
    {
      name: "Assistant launcher",
      description: "Mark, prompt, hint line and shortcut, evenly inset. Use it as the floating entry point to an assistant.",
      render: () => <LauncherButton className="w-(--size-step-120) max-w-full" leading={<Mark />} title="Ask Rev anything…" description="Projects · clients · meetings · docs" shortcut="mod+j" />,
      code: `<LauncherButton
  leading={<RevMarkCircle />}
  title="Ask Rev anything…"
  description="Projects · clients · meetings · docs"
  shortcut="mod+j"
  onPress={openRev}
/>`,
    },
    {
      name: "Title only",
      description: "Without a hint line or mark the launcher keeps its height and insets the text from the start.",
      render: () => <LauncherButton className="w-(--size-step-80) max-w-full" title="Write a reply…" shortcut="mod+enter" />,
      code: `<LauncherButton title="Write a reply…" shortcut="mod+enter" onPress={openComposer} />`,
    },
  ],
);
