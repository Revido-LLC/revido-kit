"use client";

import { useRef, useState } from "react";
import { Lock, Users, FileText, CircleDot, FolderKanban } from "lucide-react";
import { Avatar } from "../components/avatar/avatar";
import { Badge } from "../components/badge/badge";
import { Button } from "../components/button/button";
import { Icon } from "../components/icon/icon";
import { PersonName } from "../components/person-name/person-name";
import { Switch } from "../components/switch/switch";
import { ModelPicker } from "../components/model-picker/model-picker";
import { ContextMeter } from "../components/context-meter/context-meter";
import { DraftStatus } from "../components/draft-status/draft-status";
import { defineExamples } from "../lib/examples";
import {
  Editor,
  EditorComposer,
  EditorProvider,
  EditorReadOnly,
  fromMarkdown,
  type EditorProps,
  type EditorHandle,
  toHtml,
  toWhatsAppMarkup,
  type ReferenceItem,
  type ReferenceSource,
} from "./index";

import DeliveryBrief from "./editor.recipe";
import ProjectComment from "./editor-composer.recipe";
import DeliveryDecision from "./editor-read-only.recipe";

const people: ReferenceItem[] = [
  { id: "ana", label: "Ana Torres", description: "Design lead" },
  { id: "marco", label: "Marco Silva", description: "Engineer" },
];
const docs: ReferenceItem[] = [
  { id: "spec", label: "Delivery spec", description: "Website launch" },
  { id: "design", label: "Design review", description: "Review checklist" },
];
const issues: ReferenceItem[] = [
  { id: "issue-17", label: "Issue 17", description: "In review · Improve checkout" },
  { id: "issue-23", label: "Issue 23", description: "Todo · Mobile navigation" },
];
const projects: ReferenceItem[] = [
  { id: "launch", label: "Website launch", description: "Client delivery" },
  { id: "portal", label: "Client portal", description: "Internal product" },
];

function searchFixture(items: ReferenceItem[]): ReferenceSource["search"] {
  return async (query, { signal }) => {
    signal.throwIfAborted();
    return items.filter((item) =>
      `${item.label} ${item.description ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  };
}
const usersSource: ReferenceSource = {
  id: "user",
  label: "People",
  icon: <Users aria-hidden />,
  search: searchFixture(people),
  renderItem: (item) => (
    <span className="flex items-center gap-2">
      <Avatar size="sm" name={item.label} />
      <span className="flex min-w-0 flex-col">
        <span>{item.label}</span>
        <span className="text-xs text-foreground-tertiary">{item.description}</span>
      </span>
    </span>
  ),
  renderChip: (item) => <PersonName name={item.label} size="sm" />,
  href: (item) => `/people/${item.id}`,
};
const docsSource: ReferenceSource = {
  id: "doc",
  label: "Docs",
  icon: <FileText aria-hidden />,
  search: searchFixture(docs),
  renderChip: (item) => <><Icon as={FileText} size="xs" tone="inherit" />{item.label}</>,
  href: (item) => `/docs/${item.id}`,
};
const issuesSource: ReferenceSource = {
  id: "issue",
  label: "Issues",
  icon: <CircleDot aria-hidden />,
  search: searchFixture(issues),
  renderItem: (item) => (
    <span className="flex min-w-0 flex-col">
      <span className="flex items-center gap-2"><Icon as={CircleDot} tone="inherit" />{item.label}</span>
      <span className="text-xs text-foreground-tertiary">{item.description}</span>
    </span>
  ),
  renderChip: (item) => <Badge size="sm" tone="warning"><CircleDot aria-hidden />{item.label}</Badge>,
  href: (item) => `/issues/${item.id}`,
};
const projectsSource: ReferenceSource = {
  id: "project",
  label: "Projects",
  icon: <FolderKanban aria-hidden />,
  search: searchFixture(projects),
  renderChip: (item) => <><Icon as={FolderKanban} size="xs" tone="inherit" />{item.label}</>,
  href: (item) => `/projects/${item.id}`,
};
const allSources = [usersSource, docsSource, issuesSource, projectsSource];
const projectSources = [
  usersSource,
  { ...docsSource, trigger: "[[" },
  { ...issuesSource, trigger: "#" },
  projectsSource,
];
const referenceMarkdown =
  "@[Ana Torres](user:ana) is reviewing [[id:spec|Delivery spec]] for @[Issue 17](issue:issue-17) in @[Website launch](project:launch).";
const imageUrl = "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=960&q=80";
const videoUrl = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

async function demoProgress(onProgress: (progress: number) => void) {
  onProgress(0);
  for (const progress of [25, 50, 75, 100]) {
    await new Promise<void>((resolve) => setTimeout(resolve, 200));
    onProgress(progress);
  }
}
const uploadDemoImage: NonNullable<EditorProps["onUploadImage"]> = async (file, { onProgress }) => {
  await demoProgress(onProgress);
  return { src: imageUrl, alt: file.name, width: 640, height: 427 };
};
const uploadDemoVideo: NonNullable<EditorProps["onUploadVideo"]> = async (file, { onProgress }) => {
  await demoProgress(onProgress);
  return { src: videoUrl, alt: file.name };
};

function PlaygroundExample({ variant, readOnly }: {
  variant: "inline" | "document" | "composer";
  readOnly: boolean;
}) {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    user: true, doc: true, issue: true, project: true,
  });
  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Sources" className="flex flex-wrap items-center gap-4">
        <span className="text-xs font-medium text-foreground-secondary">Sources</span>
        {allSources.map((source) => (
          <Switch
            key={source.id}
            isSelected={enabled[source.id]}
            onChange={(isSelected) => setEnabled((current) => ({ ...current, [source.id]: isSelected }))}
          >
            {source.label}
          </Switch>
        ))}
      </div>
      <Editor
        aria-label="Editor playground"
        variant={variant}
        readOnly={readOnly}
        sources={allSources.filter((source) => enabled[source.id])}
        onUploadImage={uploadDemoImage}
        onUploadVideo={uploadDemoVideo}
        defaultMarkdown="Select this text to format it, or start a new line with /. Try @ for People, Docs, Issues and Projects."
      />
    </div>
  );
}

function ImageRetryExample() {
  const [upload] = useState<NonNullable<EditorProps["onUploadImage"]>>(() => {
    const attempted = new WeakSet<File>();
    const uploader: NonNullable<EditorProps["onUploadImage"]> = async (file, context) => {
      await demoProgress(context.onProgress);
      // Fail once per file so the editor's Retry action can recover the same upload.
      if (!attempted.has(file)) {
        attempted.add(file);
        throw new Error("Demo upload failed. Retry to finish uploading.");
      }
      return { src: imageUrl, alt: file.name, width: 640, height: 427 };
    };
    return uploader;
  });
  return (
    <div className="flex flex-col gap-2">
      <p className="text-body text-foreground-tertiary">Paste, drop or choose an image with /image. The first upload fails; Retry succeeds.</p>
      <Editor aria-label="Retry image upload example" onUploadImage={upload} />
    </div>
  );
}

function CommentExample({ compact = false, label = "Comment", initialDraft = "", focusControl = false }: { compact?: boolean; label?: string; initialDraft?: string; focusControl?: boolean }) {
  const [value, setValue] = useState(fromMarkdown(initialDraft));
  const surface = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const submit = () => {
    setSent(true);
    setValue(fromMarkdown(""));
  };
  return (
    <div ref={surface} className="flex flex-col gap-2">
      {focusControl ? <Button variant="outline" size="sm" onPress={() => surface.current?.querySelector<HTMLElement>('[role="textbox"]')?.focus()}>Focus comment</Button> : null}
      <EditorComposer
        size={compact ? "compact" : "default"}
        aria-label={label}
        value={value}
        onChange={({ json }) => {
          setValue(json);
          setSent(false);
        }}
        onSubmit={submit}
        sources={allSources}
        onUploadImage={uploadDemoImage}
        storageKey="kit-editor-example-height"
        sendAction={compact ? { onPress: submit, label: "Send comment" } : undefined}
        footer={{
          left: (
            <span className="flex items-center gap-1 text-xs text-foreground-tertiary">
              <Icon as={Lock} size="xs" tone="inherit" />
              Internal only
            </span>
          ),
        }}
      />
      {sent ? (
        <p role="status" className="text-xs text-foreground-tertiary">Comment sent</p>
      ) : null}
    </div>
  );
}

function CompactCommentStates() {
  return <div className="grid gap-6">
    <div className="flex flex-col gap-2"><p className="text-xs text-foreground-tertiary">Rest · one line</p><CommentExample compact label="Resting comment" /></div>
    <div className="flex flex-col gap-2"><p className="text-xs text-foreground-tertiary">Focus · reveal tools</p><CommentExample compact label="Focus comment" focusControl /></div>
    <div className="flex flex-col gap-2"><p className="text-xs text-foreground-tertiary">Draft · stays expanded after blur</p><CommentExample compact label="Draft comment" initialDraft="Ready for review" /></div>
    <div className="dark flex flex-col gap-2 rounded-card bg-popover p-4 text-foreground"><p className="text-xs text-foreground-tertiary">Dark · same semantic surfaces</p><CommentExample compact label="Dark comment" /></div>
  </div>;
}

function ChatComposerExample() {
  const [model, setModel] = useState("sonnet");
  return <EditorComposer aria-label="Message" placeholder="Ask anything…" attachAction={{ onFiles: () => {}, multiple: true }} onSubmit={() => {}} footer={{
    left: <ModelPicker models={[{ id: "sonnet", label: "Claude Sonnet", vendor: "Anthropic", contextLength: 200000 }, { id: "opus", label: "Claude Opus", vendor: "Anthropic", contextLength: 200000 }, { id: "gpt", label: "GPT", vendor: "OpenAI", contextLength: 128000 }]} value={model} onChange={setModel} defaultModel="sonnet" size="sm" />,
    right: <ContextMeter value={42} label="Context used" tooltipText="~10k used of 24k" />,
  }} />;
}

function ChannelReplyExample({ email = false }: { email?: boolean }) {
  const editor = useRef<EditorHandle>(null);
  const [value, setValue] = useState(fromMarkdown("Ready for **review**."));
  const [sent, setSent] = useState(false);
  return <div className="flex flex-col gap-3">
    <EditorComposer ref={editor} aria-label={email ? "Email reply" : "WhatsApp reply"}
      profile={email ? "email" : "whatsapp-markup-literal"} toolbar={email}
      submitShortcut={email ? "mod-enter" : "none"} value={value}
      textboxAttributes={{ "aria-describedby": email ? "email-shortcut" : "whatsapp-shortcut" }}
      onChange={({ json }) => { setValue(json); setSent(false); }}
      onSubmit={() => setSent(true)}
      sendAction={{ onPress: () => setSent(true), label: "Send reply" }} />
    <p id={email ? "email-shortcut" : "whatsapp-shortcut"} className="text-xs text-foreground-tertiary">{email ? "Cmd/Ctrl+Enter sends; Enter starts a new line." : "Enter starts a new line. Typed *asterisks* remain literal."}</p>
    <Button size="sm" variant="outline" onPress={() => editor.current?.focus()}>Focus reply</Button>
    <pre className="overflow-x-auto rounded-control bg-muted p-3 text-xs text-foreground-secondary">{email ? toHtml(value, { profile: "email" }) : toWhatsAppMarkup(value)}</pre>
    {sent ? <p role="status" className="text-xs text-foreground-secondary">Reply sent</p> : null}
  </div>;
}
const editorExamples = defineExamples(
  {
    component: "Editor",
    samples: {
      EditorProvider: `<EditorProvider>
  <EditorReadOnly value={{ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Call the supplier." }] }] }} />
</EditorProvider>`,
    },
    category: "forms",
    status: "beta",
    description:
      "Selection formatting, project-configured references, inline media and / commands with channel profiles, optional fixed toolbar, canonical JSON and portable transport codecs.",
    subcomponents: ["EditorComposer", "EditorReadOnly", "EditorProvider"],
    subcomponentPreviews: {EditorComposer: "Composer with mentions", EditorProvider: "Per-project setup", EditorReadOnly: "Read-only with identity links and anchors"},
    preview: () => <DeliveryBrief />,
    whenToUse: [
      "Record descriptions, documents, and comment composers.",
      "Use profile=email for email formatting/alignment, profile=whatsapp for WhatsApp-supported formatting, or profile=whatsapp-markup-literal to preserve typed markup. Custom profiles accept allowedMarks/allowedNodes and inputRules; inputRules on Editor overrides the profile.",
      "Profiles govern initial/controlled content, menus, shortcuts, rules and paste. A pasted fragment with unsupported content degrades entirely to plain text; text style and alignment the profile does not allow are stripped instead, keeping the rest of the paste. Changing profile normalizes the current draft; changing input rules preserves the engine, selection and undo history.",
      "Use toolbar for fixed controls, textboxClassName/textboxAttributes for textbox hooks, ref for focus/blur/getText, isDisabled to block edits, and onPaste to intercept paste (return true or preventDefault).",
      "Composer submitShortcut is enter, mod-enter or none; onSubmit receives the original KeyboardEvent. Omit to retain legacy submission. Shift+Enter adds a block; Mod+Shift+Enter also submits in mod-enter mode.",
      "Import toHtml/fromHtml and toWhatsAppMarkup/fromWhatsAppMarkup from @revido/kit/editor/codec on the server. HTML is a minimal sanitized email subset with safe hrefs. Codecs omit persistence IDs and unsupported formatting, so keep JSON as the source of truth.",
      "Call fromHtml inside try/catch: it throws a RangeError for input over 1,000,000 characters, nesting deeper than 100 elements, or HTML whose document would fail validateRichDoc (over 100,000 nodes or 1,000,000 bytes of JSON). Links beyond 200 keep their text. It is a small subset reader, not a browser parser: do not use it as a server-side gate for untrusted HTML; validate with validateRichDoc.",
      "Text style is the textStyle mark (color, backgroundColor, fontSize, fontFamily) plus paragraph textAlign. Without a profile the full schema applies and text style is kept; profile=email keeps it and adds font, size, text colour and highlight toolbar controls; WhatsApp and custom profiles that do not list textStyle strip pasted styles and keep the rest of the paste. Paste follows the browser and TipTap (span styles and <font> attributes, nested spans merged); fromHtml reads the styles of inline elements. Safe values are normalized (named colours to hex, sizes clamped to 8–72 px/pt, unsafe font names left out); validateRichDoc accepts only canonical values. safeTextColor, safeFontSize, safeFontFamily and FONT_SIZE_PRESETS/FONT_FAMILY_PRESETS come from /editor/codec; setTextStyle sets or clears (null) values.",
      "WhatsApp codecs support backslash escapes for literal delimiters and block prefixes; transport normalizes marks and omits code language/alignment. They are a codec pair, not a full WhatsApp client parser. Inputs over 1,000,000 characters or 100 nested levels are refused.",
      "Configure reference sources once with EditorProvider; editor sources extend the provider and replace sources with the same id for a project.",
      "Use value JSON for saved records; defaultMarkdown loads legacy records. onChange emits both; servers re-derive Markdown from validated JSON.",
      "Paste, drop or pick inline images with onUploadImage; paste YouTube, Vimeo or Loom URLs on their own line, or use /video and onUploadVideo.",
      "Upload callbacks receive file and { onProgress } and return { src, displaySrc?, alt?, width?, height? } or null. src is a durable token-free path; displaySrc is a session-only preview.",
      "Private media uses resolveMediaSrc on EditorProvider, Editor or EditorReadOnly; JSON and Markdown keep the storage path. MCP consumers resolve paths through their own storage.",
      "Import from @revido/kit/editor and install its optional TipTap 3.30.5 peers.",
    ],
    whenNotToUse: [
      "Showing an email someone received or sent: use EmailMessage. The email profile is for writing one.",
      "Single-line names (TextField or EditableTitle).",
      "Editing the JSON and Markdown independently: JSON preserves reference identities, media dimensions, marks and anchors; Markdown serves integrations, search, email and diffs.",
      "Persisting private signed URLs or local previews: upload callbacks return a durable src, with an optional signed displaySrc for immediate preview.",
    ],
    keyboard: [
      "⌘B / ⌘I / ⌘U / ⌘⇧S — formatting",
      "⌘K — inline link field",
      "⌘E — code",
      "⌥F10 — focus the format bar",
      "/ after whitespace or at a block start — insert a block; unmatched commands close the menu",
      "@ — search configured sources; # / [[ — dedicated triggers when configured",
      "@ type words and Ctrl+Shift+← / → — filter reference results when configured",
      "Arrow keys / Tab / Enter / Escape — navigate reference groups, choose or dismiss suggestions",
      "Composer Enter — send by default; submitShortcut chooses Enter, Cmd/Ctrl+Enter or none; Shift+Enter — new line",
      "Fixed toolbar arrows — move between controls; Tab — leave toolbar",
      "Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum",
    ],
    tokens: [
      "foreground", "foreground-secondary", "foreground-tertiary",
      "background-raised", "background-sunken", "muted", "background-hover", "primary-subtle", "primary-text", "border", "border-subtle", "radius-control",
      "warning-subtle", "radius-card", "shadow-popover",
    ],
    related: ["Popover", "Toolbar", "TextField", "Menu", "Avatar", "Badge", "Switch"],
    controls: {
      variant: {
        type: "select",
        options: ["inline", "document", "composer"],
        default: "inline",
      },
      readOnly: { type: "boolean", default: false },
    },
    playground: ({ variant, readOnly }) => (
      <PlaygroundExample variant={variant as "inline" | "document" | "composer"} readOnly={readOnly} />
    ),
    playgroundCode: ({ variant, readOnly }) =>
      `import { Editor, type ReferenceSource } from "@revido/kit/editor";\nconst sources: ReferenceSource[] = [usersSource, docsSource, issuesSource, projectsSource];\n<Editor aria-label="Description" sources={sources} variant="${variant}"${readOnly ? " readOnly" : ""} onUploadImage={uploadImage} onUploadVideo={uploadVideo} />`,
  },
  [
    {
      name: "Delivery brief",
      description: "Edit a Markdown document with task items and a formatting menu.",
      recipeFile: "editor.recipe.tsx",
      render: () => <DeliveryBrief />,
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Delivery brief" defaultMarkdown="Review the delivery plan." />',
    },
    {
      name: "Descriptions and documents",
      description: "Shows descriptions and documents with Editor. Use it for record descriptions, documents, and comment composers.",
      render: () => (
        <div className="flex flex-col gap-6">
          <Editor aria-label="Description" defaultMarkdown="Select a few words to format them. Type / for blocks." />
          <Editor
            aria-label="Document"
            variant="document"
            defaultMarkdown={"# Delivery plan\n\n- [x] Agree on scope\n- [ ] Review the first draft\n\n| Stage | Owner |\n| --- | --- |\n| Review | Ana |"}
            sources={allSources}
          />
        </div>
      ),
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Description" defaultMarkdown={legacyMarkdown} onChange={({ json, markdown }) => save({ json, markdown })} />',
    },
    {
      name: "References",
      description: "One @ search groups People, Docs, Issues and Projects. Each source controls its search row, inline chip and link target.",
      render: () => (
        <div className="flex flex-col gap-4">
          <EditorReadOnly markdown={referenceMarkdown} sources={allSources} />
          <Editor aria-label="Reference example" sources={allSources} placeholder="Type @ to search People, Docs, Issues and Projects" />
        </div>
      ),
      code: 'import { Editor, type ReferenceSource } from "@revido/kit/editor";\nconst usersSource: ReferenceSource = {\n  id: "user", label: "People",\n  search: (query, { signal }) => api.searchPeople(query, { signal }),\n  renderItem: (item) => <PersonRow person={item} />,\n  renderChip: (item) => <PersonChip name={item.label} />,\n  href: (item) => `/people/${item.id}`,\n};\n<Editor aria-label="Description" sources={[usersSource, docsSource, issuesSource, projectsSource]} />',
    },
    {
      name: "Composer triggers",
      description: "An assistant's composer with typed @ filters, $ agents and / skills. Slash formatting is disabled only here.",
      render: () => <EditorComposer aria-label="Message to the assistant" menuPlacement="auto" slashCommands={false} placeholder="Ask anything… @ $ /" sources={[
        { ...usersSource, id: "person" },
        { ...docsSource, id: "doc" },
        { id: "deal", label: "Deals", search: searchFixture([{ id: "willow", label: "Willow retainer", description: "Proposal sent" }]) },
        { id: "agent", label: "Agents", trigger: "$", search: searchFixture([{ id: "developer", label: "Developer advocate", description: "Delivery risk and effort" }]) },
        { id: "skill", label: "Skills", trigger: "/", search: searchFixture([{ id: "fibonacci", label: "Fibonacci sizing", description: "Skill · Size features" }]) },
      ]} triggerMenus={{
        "@": { label: "People and records", filters: [
          { id: "people", label: "People", sourceIds: ["person"], typeWords: ["person", "people"] },
          { id: "clients", label: "Clients", sourceIds: ["client"], typeWords: ["client", "clients"] },
          { id: "projects", label: "Projects", sourceIds: ["project"], typeWords: ["project", "projects"] },
          { id: "deals", label: "Deals", sourceIds: ["deal"], typeWords: ["deal", "deals"] },
          { id: "proposals", label: "Proposals", sourceIds: ["proposal"], typeWords: ["proposal", "proposals"] },
          { id: "work", label: "Work", sourceIds: ["task", "feature"], typeWords: ["work", "task", "tasks", "feature", "features"] },
          { id: "meetings", label: "Meetings", sourceIds: ["meeting"], typeWords: ["meeting", "meetings"] },
          { id: "docs", label: "Docs", sourceIds: ["doc"], typeWords: ["doc", "docs"] },
        ] },
        "$": { label: "Agents", loadingLabel: "Loading agents…", errorLabel: "Couldn't load agents. Try again." },
        "/": { label: "Skills", loadingLabel: "Loading skills…", errorLabel: "Couldn't load skills. Try again.", footer: <div className="px-2 py-1 text-xs text-foreground-tertiary">To format, select text.</div> },
      }} />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer aria-label="Message to the assistant" menuPlacement="auto" slashCommands={false} sources={[people, deals, agentsWithDollarTrigger, skillsWithSlashTrigger]} triggerMenus={{ "@": { label: "People and records", filters }, "$": { label: "Agents" }, "/": { label: "Skills" } }} />',
    },
    {
      name: "Per-project setup",
      description: "Share one registry across a project's document and comment editors. Dedicated # and [[ triggers search Issues and Docs; @ searches People and Projects.",
      render: () => (
        <EditorProvider sources={projectSources}>
          <div className="flex flex-col gap-4">
            <Editor aria-label="Project document" defaultMarkdown={"# Website launch\n\nType @ for people or projects, # for issues, and [[ for docs."} />
            <EditorComposer aria-label="Project comment" placeholder="Mention a person, issue, doc or project" />
          </div>
        </EditorProvider>
      ),
      code: 'import { Editor, EditorComposer, EditorProvider } from "@revido/kit/editor";\nconst projectSources = [\n  usersSource,\n  { ...docsSource, trigger: "[[" },\n  { ...issuesSource, trigger: "#" },\n  projectsSource,\n];\n<EditorProvider sources={projectSources}>\n  <Editor aria-label="Project document" value={document} />\n  <EditorComposer aria-label="Comment" value={draft} onSubmit={send} />\n</EditorProvider>',
    },
    {
      name: "Inline images",
      description: "Paste, drop or choose images with /image. This fixture uploader reports progress and resolves after 800ms; selection, alt text, caption and resize remain in the editor.",
      render: () => (
        <Editor
          aria-label="Image upload example"
          onUploadImage={uploadDemoImage}
          defaultMarkdown={`Paste or drop an image here, or type /image to choose one.\n\n![Workspace inspiration](${imageUrl})`}
        />
      ),
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {\n  const image = await storage.uploadImage(file, { onProgress });\n  return { src: image.url, alt: file.name, width: image.width, height: image.height };\n}} />',
    },
    {
      name: "Private media",
      description: "The document keeps a durable storage path. This demo denies access and shows the neutral placeholder; your app resolves authorized paths to signed display URLs.",
      render: () => <EditorProvider resolveMediaSrc={() => null}><EditorReadOnly markdown="![Private screenshot](attachments/org/asset/shot.png)" /></EditorProvider>,
      code: 'import { Editor, EditorProvider } from "@revido/kit/editor";\n<EditorProvider resolveMediaSrc={(src, { kind, signal }) => storage.signAuthorizedMedia(src, { kind, signal })}>\n  <Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {\n    const media = await storage.uploadImage(file, { onProgress });\n    return { src: media.path, displaySrc: media.signedUrl, alt: file.name };\n  }} />\n</EditorProvider>\n// Signed display URLs stay in the session; JSON and Markdown retain media.path.',
    },
    {
      name: "Image upload failure and retry",
      description: "The demo fails each file's first attempt. Its inline Retry reuses the file; Remove discards the placeholder.",
      render: () => <ImageRetryExample />,
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Description" onUploadImage={async (file, { onProgress }) => {\n  // Throw on failure; the editor keeps the file for Retry and Remove.\n  return storage.uploadImage(file, { onProgress });\n}} />',
    },
    {
      name: "Video embeds and upload",
      description: "Paste a YouTube, Vimeo or Loom URL on its own line for a privacy-friendly embed. /video accepts a URL or a file when onUploadVideo is configured.",
      render: () => (
        <div className="flex flex-col gap-4">
          <EditorReadOnly value={{ type: "doc", content: [
            { type: "video", attrs: { src: "https://youtu.be/aqz-KE-bpKQ", title: "YouTube overview", provider: "youtube" } },
            { type: "video", attrs: { src: "https://www.loom.com/share/0123456789abcdef0123456789abcdef", title: "Loom walkthrough", provider: "loom" } },
            { type: "video", attrs: { src: videoUrl, title: "Uploaded video", provider: "file" } },
          ] }} />
          <Editor aria-label="Video upload example" onUploadVideo={uploadDemoVideo} placeholder="Paste a video URL on a new line, or type /video" />
        </div>
      ),
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Description" onUploadVideo={async (file, { onProgress }) => {\n  const video = await storage.uploadVideo(file, { onProgress });\n  return { src: video.url, alt: file.name };\n}} />\n// JSON stores video nodes; derived Markdown uses a fenced video directive\n// containing JSON attributes so agent edits round-trip hosted and uploaded videos.',
    },
    {
      name: "Comment composer",
      description: "Shows comment composer with Editor. Use it for record descriptions, documents, and comment composers.",
      render: () => <CommentExample />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer aria-label="Comment" sources={projectSources} value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} storageKey="comment-height" footer={{ left: <InternalOnly /> }} />',
    },
    {
      name: "Chat composer with model and context",
      description: "A calm empty composer with model selection and a context ring in its toolbar.",
      render: () => <ChatComposerExample />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\nimport { ModelPicker, ContextMeter } from "@revido/kit";\n<EditorComposer aria-label="Message" onSubmit={send} attachAction={{ onFiles: addFiles }} footer={{ left: <ModelPicker models={models} value={modelId} onChange={setModelId} />, right: <ContextMeter value={usage} label="Context used" tooltipText={usageText} /> }} />',
    },
    {
      name: "Raised page composer",
      description: "A page-level composer with a Kit card shadow and a built-in send action.",
      render: () => <EditorComposer size="default" elevation="raised" aria-label="Message" defaultMarkdown="Ready to send." sendAction={{ onPress: () => {} }} />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer size="default" elevation="raised" aria-label="Message" value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: send }} />',
    },
    {
      name: "Prepared reply",
      description: "Say above the text that a reply is ready and not sent, with quiet tools at the end, and label the send button.",
      render: () => <EditorComposer elevation="raised" aria-label="Reply" defaultMarkdown="Your bike is ready. You can collect it today until 18:00." header={
        <div className="flex items-center gap-2"><DraftStatus status="ready" className="flex-1" /><Button variant="quiet" size="sm">Discard</Button></div>
      } attachAction={{ onFiles: () => {} }} sendAction={{ onPress: () => {}, label: "Send", showLabel: true }} />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\nimport { Button, DraftStatus } from "@revido/kit";\n<EditorComposer elevation="raised" aria-label="Reply" value={draft} onChange={({ json }) => setDraft(json)} header={<div className="flex items-center gap-2"><DraftStatus status="ready" className="flex-1" /><Button variant="quiet" size="sm" onPress={discard}>Discard</Button></div>} sendAction={{ onPress: send, label: "Send", showLabel: true }} />',
    },
    {
      name: "Composer with attachments",
      description: "The file picker and queued PDF stay with an empty message and keep send available.",
      render: () => <EditorComposer size="compact" aria-label="Message" attachments={{ items: [{ id: "report", name: "report.pdf", type: "application/pdf", size: 12288 }], onRemove: () => {} }} attachAction={{ onFiles: () => {}, accept: ".pdf,.docx,.xlsx,.csv,.txt,.md", multiple: true }} sendAction={{ onPress: () => {} }} />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer aria-label="Message" attachments={{ items: files, onRemove: removeFile, onRetry: retryFile }} attachAction={{ onFiles: addFiles, multiple: true }} sendAction={{ onPress: send }} />',
    },
    {
      name: "Compact record comment",
      description: "Rest, focus, retained draft and dark states in a compact side panel shell.",
      render: () => <CompactCommentStates />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer size="compact" aria-label="Comment" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={send} sendAction={{ onPress: send, loading: sending }} storageKey="record-comment-height" footer={{ left: <InternalOnly /> }} />',
    },
    {
      name: "Composer with stop",
      description: "While a response is running the send button becomes a stop button.",
      render: () => <EditorComposer size="compact" aria-label="Message" stopAction={{ onPress: () => {} }} />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer size="compact" aria-label="Message" stopAction={{ onPress: () => {} }} />',
    },
    {
      name: "Read-only with identity links and anchors",
      description: "Shows read-only with identity links and anchors with Editor. Use it for record descriptions, documents, and comment composers.",
      recipeFile: "editor-read-only.recipe.tsx",
      render: () => <DeliveryDecision />,
      code: 'import { EditorProvider, EditorReadOnly } from "@revido/kit/editor";\nconst sources = [{\n  id: "user", label: "People", search: async () => [],\n  renderPreview: ({ label }) => <strong>{label}</strong>,\n}];\n<EditorProvider sources={sources}>\n  <EditorReadOnly markdown="@[Ana Torres](user:ana) approved the brief." />\n</EditorProvider>',
    },
    {
      name: "Email reply with fixed toolbar",
      description: "Email controls and paragraph alignment, a focus ref and Cmd/Ctrl+Enter submission. The preview is the sanitized transport HTML.",
      render: () => <ChannelReplyExample email />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\nimport { toHtml, fromHtml, fromMarkdown } from "@revido/kit/editor/codec";\n<EditorComposer aria-label="Email reply" profile="email" toolbar submitShortcut="mod-enter" value={draft} onChange={({ json }) => setDraft(json)} onSubmit={(event) => send(toHtml(draft, { profile: "email" }), event.shiftKey)} />;\n// Restore a received message; fromHtml throws a RangeError for input over its limits.\nlet restored;\ntry { restored = fromHtml(html); } catch (error) { if (!(error instanceof RangeError)) throw error; restored = fromMarkdown(plainText); }',
    },
    {
      name: "WhatsApp reply without autoformatting",
      description: "Supported WhatsApp formatting with automatic typing rules disabled. Enter remains available for newlines and Send is explicit.",
      render: () => <ChannelReplyExample />,
      code: 'import { EditorComposer, type EditorHandle } from "@revido/kit/editor";\nimport { toWhatsAppMarkup, fromWhatsAppMarkup } from "@revido/kit/editor/codec";\nconst editor = useRef<EditorHandle>(null);\n<EditorComposer ref={editor} aria-label="WhatsApp reply" profile="whatsapp-markup-literal" submitShortcut="none" value={draft} onChange={({ json }) => setDraft(json)} sendAction={{ onPress: () => send(toWhatsAppMarkup(draft)) }} />;\n// Restore transport markup with fromWhatsAppMarkup(text).',
    },
    {
      name: "Portable description",
      description: "A literal Markdown seed composes without application callbacks or reference sources.",
      render: () => <Editor aria-label="Portable description" defaultMarkdown="Write the delivery plan here." />,
      code: 'import { Editor } from "@revido/kit/editor";\n<Editor aria-label="Portable description" defaultMarkdown="Write the delivery plan here." />',
    },
    {
      name: "Composer with mentions",
      description: "Type a comment and use @ to mention people or link records. Send runs a local example action.",
      recipeFile: "editor-composer.recipe.tsx",
      render: () => <ProjectComment />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer aria-label="Project comment" sources={projectSources} submitShortcut="mod-enter" onSubmit={send} sendAction={{ onPress: send }} />',
    },
    {
      name: "Portable composer",
      description: "Shows portable composer with Editor. Use it for record descriptions, documents, and comment composers.",
      render: () => <EditorComposer aria-label="Portable comment" defaultMarkdown="Please review the plan." />,
      code: 'import { EditorComposer } from "@revido/kit/editor";\n<EditorComposer aria-label="Portable comment" defaultMarkdown="Please review the plan." />',
    },
    {
      name: "Portable read-only document",
      description: "Shows portable read-only document with Editor. Use it for record descriptions, documents, and comment composers.",
      render: () => <EditorReadOnly value={{ type: "doc", content: [{ type: "paragraph", attrs: { blockId: "summary" }, content: [{ type: "text", text: "Delivery is ready for review." }] }] }} />,
      code: 'import { EditorReadOnly } from "@revido/kit/editor";\n<EditorReadOnly value={{ type: "doc", content: [{ type: "paragraph", attrs: { blockId: "summary" }, content: [{ type: "text", text: "Delivery is ready for review." }] }] }} />',
    },
  ]
);

// Editors are document surfaces: each preview needs the available line width.
export const meta = { ...editorExamples.meta, playgroundLayout: "fill" as const };
export const examples = editorExamples.examples.map((example) => ({
  ...example,
  layout: "fill" as const,
}));
