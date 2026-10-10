import { FileText, FolderKanban, Plus, Users } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "./command";

function PaletteContent() {
  return (
    <>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigate">
          <CommandItem icon={<FolderKanban />} shortcut="G P">
            Projects
          </CommandItem>
          <CommandItem icon={<Users />} shortcut="G C">
            Clients
          </CommandItem>
          <CommandItem icon={<FileText />} shortcut="G D">
            Docs
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Create">
          <CommandItem icon={<Plus />} shortcut="C">
            New task
          </CommandItem>
          <CommandItem icon={<Plus />}>New proposal</CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "Command",
    category: "navigation",
    status: "beta",
    description: "Searchable action list (cmdk) and the ⌘K palette (CommandDialog).",
    whenToUse: ["The global ⌘K palette.", "\"Jump to\" and \"move to\" pickers over many targets."],
    whenNotToUse: ["Choosing a form value — use ComboBox.", "A handful of actions — use Menu."],
    keyboard: ["Type — filter", "ArrowUp / ArrowDown — move", "Enter — run", "Escape — close the dialog"],
    tokens: ["popover", "background-hover", "border-subtle", "foreground-tertiary"],
    subcomponents: [
      "CommandDialog",
      "CommandInput",
      "CommandList",
      "CommandGroup",
      "CommandItem",
      "CommandEmpty",
      "CommandSeparator",
    ],
    related: ["Menu", "Dialog", "Kbd"],
    controls: { placeholder: { type: "text", default: "Search…" } },
    playground: ({ placeholder }) => (
      <Command label="Commands" className="w-96 rounded-card border border-border">
        <CommandInput placeholder={placeholder} />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandItem>Projects</CommandItem>
          <CommandItem>Clients</CommandItem>
        </CommandList>
      </Command>
    ),
  },
  [
    {
      name: "Inline",
      render: () => (
        <Command label="Commands" className="w-96 rounded-card border border-border">
          <PaletteContent />
        </Command>
      ),
      code: `<Command label="Commands">
  <CommandInput placeholder="Search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem icon={<FolderKanban />} shortcut="G P" onSelect={() => go("/dash/projects")}>Projects</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    },
    {
      name: "Palette dialog",
      description: "Medium dialog, top-aligned at 15vh; the input takes focus.",
      render: () => <DialogExample />,
      code: `<CommandDialog isOpen={open} onOpenChange={setOpen}>
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>…</CommandList>
</CommandDialog>`,
    },
  ],
);

function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open palette
      </Button>
      <CommandDialog isOpen={open} onOpenChange={setOpen}>
        <PaletteContent />
      </CommandDialog>
    </>
  );
}
