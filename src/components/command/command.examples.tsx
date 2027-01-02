"use client";

import { FileText, FolderKanban, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { KbdGroup } from "../kbd/kbd";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandSeparator,
} from "./command";

function PaletteContent({ onRun }: { onRun?: (label: string) => void }) {
  return (
    <>
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Navigate">
          <CommandItem leading={{ kind: "icon", icon: <FolderKanban /> }} shortcut="G P" keywords={["work", "tasks"]} onSelect={() => onRun?.("Projects")}>
            Projects
          </CommandItem>
          <CommandItem leading={{ kind: "icon", icon: <Users /> }} shortcut="G C" keywords={["companies", "accounts"]} onSelect={() => onRun?.("Clients")}>
            Clients
          </CommandItem>
          <CommandItem leading={{ kind: "icon", icon: <FileText /> }} shortcut="G D" onSelect={() => onRun?.("Docs")}>
            Docs
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Create">
          <CommandItem leading={{ kind: "icon", icon: <Plus /> }} shortcut="C" onSelect={() => onRun?.("New task")}>
            New task
          </CommandItem>
          <CommandItem leading={{ kind: "icon", icon: <Plus /> }} onSelect={() => onRun?.("New proposal")}>
            New proposal
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

function PreviewPalette() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" size="sm" onPress={() => setOpen(true)}>Search commands</Button>
      <CommandDialog isOpen={open} onOpenChange={setOpen} label="Search commands">
        <PaletteContent onRun={() => setOpen(false)} />
      </CommandDialog>
    </>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "Command",
    category: "navigation",
    status: "stable",
    description: "Searchable action list (cmdk) and the ⌘K palette (CommandDialog).",
    whenToUse: ["The global ⌘K palette (open it with `useShortcut(\"mod+k\")`).", "\"Jump to\" and \"move to\" pickers over many targets.", "Groups own their horizontal inset so separators span the list width without margins."],
    whenNotToUse: ["Choosing a form value — use ComboBox.", "A handful of actions — use Menu."],
    keyboard: [
      "Type — filter (items also match their keywords)",
      "ArrowUp / ArrowDown (or Ctrl+N / Ctrl+P) — move",
      "Home / End — first / last item",
      "Enter — run the highlighted item",
      "Escape — close the dialog",
    ],
    tokens: ["popover", "background-hover", "border-subtle", "foreground-tertiary"],
    subcomponents: [
      "CommandDialog",
      "CommandInput",
      "CommandList",
      "CommandGroup",
      "CommandItem",
      "CommandLoading",
      "CommandEmpty",
      "CommandSeparator",
    ],
    related: ["Menu", "Dialog", "ComboBox", "Kbd"],
    preview: () => <PreviewPalette />,
    controls: { placeholder: { type: "text", default: "Search…" } },
    playground: ({ placeholder }) => (
      <div className="w-(--size-step-96) max-w-full overflow-hidden rounded-card border border-border">
        <Command label="Commands">
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandItem>Projects</CommandItem>
            <CommandItem>Clients</CommandItem>
          </CommandList>
        </Command>
      </div>
    ),
  },
  [
    {
      name: "Inline",
      description: "A \"jump to\" picker in the page. Groups, keywords, shortcut hints and the empty state; the list scrolls inside itself.",
      render: () => (
        <div className="w-(--size-step-96) max-w-full overflow-hidden rounded-card border border-border">
          <Command label="Commands">
            <PaletteContent />
          </Command>
        </div>
      ),
      code: `<Command label="Commands">
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem
        leading={{ kind: "icon", icon: <FolderKanban /> }}
        shortcut="G P"
        keywords={["work", "tasks"]}
        onSelect={() => router.push("/projects")}
      >
        Projects
      </CommandItem>
    </CommandGroup>
  </CommandList>
</Command>`,
    },
    {
      name: "Palette dialog",
      description:
        "Medium dialog (`width` makes it wider), top-aligned at 15vh; the input takes focus, Enter runs the item and the palette closes. Bind ⌘K / Ctrl+K with `useShortcut` as in the code (the kit.revido.co search does); the live demo leaves it unbound so it does not fight the site search.",
      render: () => <DialogExample />,
      code: `const [open, setOpen] = useState(false);
useShortcut("mod+k", () => setOpen((o) => !o));

<Button variant="outline" onPress={() => setOpen(true)}>
  Search <KbdGroup shortcut="mod+k" />
</Button>
<CommandDialog isOpen={open} onOpenChange={setOpen} label="Search">
  <CommandInput placeholder="Type a command or search…" />
  <CommandList>
    <CommandEmpty>No results.</CommandEmpty>
    <CommandGroup heading="Navigate">
      <CommandItem onSelect={() => router.push("/projects")}>Projects</CommandItem>
    </CommandGroup>
  </CommandList>
</CommandDialog>`,
    },
    {
      name: "Your own filtering",
      description:
        "`shouldFilter={false}` when results come from a server or a custom ranking: control the input with `value` / `onValueChange` and render only the matches. `CommandLoading` covers the wait; `CommandEmpty` still shows when nothing is rendered.",
      render: () => <RemoteExample />,
      code: `<Command label="Search" shouldFilter={false}>
  <CommandInput value={query} onValueChange={setQuery} placeholder="Search projects…" />
  <CommandList>
    {isLoading ? <CommandLoading>Searching…</CommandLoading> : null}
    {!isLoading && <CommandEmpty>No projects match.</CommandEmpty>}
    {results.map((p) => (
      <CommandItem key={p.id} value={p.id} onSelect={() => open(p)}>{p.name}</CommandItem>
    ))}
  </CommandList>
</Command>`,
    },

    {
      name: "Commands while loading",
      description: "Show the commands you have, with a loading row for results still on their way.",
      render: () => (
        <Command>
          <CommandInput />
          <CommandList>
            <CommandEmpty>No matching commands.</CommandEmpty>
            <CommandGroup>
              <CommandItem value="new-project">New project</CommandItem>
              <CommandItem value="invite">Invite a teammate</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandLoading label="Loading recent projects" />
          </CommandList>
        </Command>
      ),
      code: `<Command>
  <CommandInput />
  <CommandList>
    <CommandEmpty>No matching commands.</CommandEmpty>
    <CommandGroup>
      <CommandItem value="new-project">New project</CommandItem>
      <CommandItem value="invite">Invite a teammate</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandLoading label="Loading recent projects" />
  </CommandList>
</Command>`,
    },
    {
      name: "Client search dialog",
      description: "Wrap it in a DialogTrigger when a visible button opens the search.",
      render: () => (
        <DialogTrigger>
          <Button variant="outline">Find a client</Button>
          <CommandDialog label="Find a client">
            <CommandInput />
            <CommandList>
              <CommandItem value="harbor-studio">Harbor Studio</CommandItem>
              <CommandItem value="fernwood">Fernwood</CommandItem>
            </CommandList>
          </CommandDialog>
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="outline">Find a client</Button>
  <CommandDialog label="Find a client">
    <CommandInput />
    <CommandList>
      <CommandItem value="harbor-studio">Harbor Studio</CommandItem>
      <CommandItem value="fernwood">Fernwood</CommandItem>
    </CommandList>
  </CommandDialog>
</DialogTrigger>`,
    },
    {
      name: "Palette with a preview",
      description: "`preview` stands beside the list on wide screens and shows more about the marked item, which `value` and `onValueChange` follow. Smaller screens show only the list.",
      render: () => <PreviewExample />,
      code: `const [marked, setMarked] = useState("");
const project = projects.find(({ name }) => name === marked);

<CommandDialog
  isOpen={open}
  onOpenChange={setOpen}
  label="Find a project"
  value={marked}
  onValueChange={setMarked}
  preview={project ? <p>{project.about}</p> : null}
>
  <CommandInput placeholder="Search projects…" />
  <CommandList>
    <CommandEmpty>No projects match.</CommandEmpty>
    {projects.map(({ name }) => <CommandItem key={name} value={name}>{name}</CommandItem>)}
  </CommandList>
</CommandDialog>`,
    },
  ],
);

const ABOUT = [
  { name: "Client portal", about: "Launches in November. Harbor Studio reviews it on Friday." },
  { name: "Fernwood rebrand", about: "The proposal is due this week." },
];

function PreviewExample() {
  const [open, setOpen] = useState(false);
  const [marked, setMarked] = useState("");
  const project = ABOUT.find(({ name }) => name === marked);
  return (
    <>
      <Button variant="outline" onPress={() => setOpen(true)}>Find a project</Button>
      <CommandDialog isOpen={open} onOpenChange={setOpen} label="Find a project" value={marked} onValueChange={setMarked} preview={project ? <p className="text-foreground-secondary">{project.about}</p> : null}>
        <CommandInput placeholder="Search projects…" />
        <CommandList>
          <CommandEmpty>No projects match.</CommandEmpty>
          {ABOUT.map(({ name }) => <CommandItem key={name} value={name}>{name}</CommandItem>)}
        </CommandList>
      </CommandDialog>
    </>
  );
}

function DialogExample() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" onPress={() => setOpen(true)}>
        Open palette
        <KbdGroup shortcut="mod+k" />
      </Button>
      {last ? <span className="text-body text-foreground-secondary">Ran: {last}</span> : null}
      <CommandDialog isOpen={open} onOpenChange={setOpen} label="Search">
        <PaletteContent onRun={setLast} />
      </CommandDialog>
    </div>
  );
}

const PROJECTS = ["Website redesign", "Mobile app", "Billing migration", "Client portal", "Data warehouse"];

function RemoteExample() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState({ query: "", results: PROJECTS });
  const loading = answer.query !== query;
  const results = answer.results;

  useEffect(() => {
    // Stand-in for a server search: answer for the current query after a short delay.
    const timer = setTimeout(() => {
      const q = query.trim().toLowerCase();
      setAnswer({ query, results: PROJECTS.filter((name) => name.toLowerCase().includes(q)) });
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="w-(--size-step-96) max-w-full overflow-hidden rounded-card border border-border">
      <Command label="Search projects" shouldFilter={false}>
        <CommandInput value={query} onValueChange={setQuery} placeholder="Search projects…" />
        <CommandList>
          {loading ? <CommandLoading>Searching…</CommandLoading> : null}
          {!loading ? <CommandEmpty>No projects match.</CommandEmpty> : null}
          {!loading
            ? results.map((name) => (
                <CommandItem key={name} value={name} leading={{ kind: "icon", icon: <FolderKanban /> }}>
                  {name}
                </CommandItem>
              ))
            : null}
        </CommandList>
      </Command>
    </div>
  );
}
