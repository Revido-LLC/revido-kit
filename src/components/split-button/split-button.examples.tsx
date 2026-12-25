"use client";

import { Copy, Download, ExternalLink, FileText, GitMerge, GitPullRequest, Link, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { ExampleMatrix } from "../../lib/example-matrix";
import { defineExamples } from "../../lib/examples";
import { MenuItem, MenuSection, MenuSeparator } from "../menu/menu";
import { SplitButton, type SplitButtonProps } from "./split-button";

const VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;
const OPTIONS = [
  { id: "close", label: "Save and close", leading: { kind: "icon", icon: <Save /> }, description: "Save changes and return to the list.", shortcut: "⌘↵" },
  { id: "template", label: "Save as template", leading: { kind: "icon", icon: <FileText /> }, description: "Reuse these fields for future records." },
  { id: "duplicate", label: "Duplicate", leading: { kind: "icon", icon: <Copy /> }, description: "Create another record with the same fields." },
  { id: "link", label: "Copy link", leading: { kind: "icon", icon: <Link /> }, description: "Share a direct link to this record." },
  { id: "delete", label: "Delete draft", leading: { kind: "icon", icon: <Trash2 /> }, description: "Remove this unsaved draft.", tone: "danger" },
] as const;

const demoAction = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <div className="flex items-center gap-2">
        <SplitButton label="Save" size="sm" onPress={demoAction} successLabel="Saved">
          <MenuItem onAction={() => void demoAction()}>Save and close</MenuItem>
        </SplitButton>
        <SplitButton label="Export" variant="outline" size="sm" onPress={demoAction}>
          <MenuItem onAction={() => void demoAction()}>Export PDF</MenuItem>
        </SplitButton>
      </div>
    ),
    component: "SplitButton",
    category: "actions",
    status: "beta",
    description: "Primary action plus alternatives in one button: label names the action, onPress runs it (or href navigates), and children are MenuItem options dispatched through onAction.",
    whenToUse: [
      "A frequent primary action with related alternatives: Save and close, export formats, or creation from a template.",
      "Async actions that need pending, success and error feedback without changing the control's width.",
      "Set successLabel for async completion; isPending/isDisabled affect the primary action, while menuDisabled controls the alternatives.",
    ],
    whenNotToUse: [
      "A single action with no related alternatives — use Button.",
      "Options without a primary action — use Menu.",
      "Choosing a form value — use Select or ComboBox.",
    ],
    keyboard: [
      "Tab — reach the primary action and chevron separately",
      "Enter / Space — run the focused action or open the menu",
      "ArrowDown / Alt+ArrowDown on either part — open options",
      "ArrowUp / ArrowDown in the menu — move between items",
      "Escape — close the menu and return focus to the chevron",
    ],
    tokens: ["primary", "primary-hover", "primary-foreground", "secondary", "border", "input", "popover", "ring", "radius-button", "size-control"],
    related: ["Button", "Menu", "Toaster"],
    controls: {
      label: { type: "text", default: "Save" },
      icon: { type: "boolean", default: true, description: "Leading action icon" },
      variant: { type: "select", options: VARIANTS, default: "primary" },
      size: { type: "select", options: SIZES, default: "md" },
      successLabel: { type: "text", default: "Saved" },
      menuItems: { type: "number", default: 3, min: 1, max: OPTIONS.length, step: 1, description: "Number of menu options" },
      isDisabled: { type: "boolean", default: false },
      menuDisabled: { type: "boolean", default: false },
    },
    playground: ({ label, icon, variant, size, successLabel, menuItems, isDisabled, menuDisabled }) => (
      <SplitButton
        label={label}
        icon={icon ? <Save /> : undefined}
        variant={variant as SplitButtonProps["variant"]}
        size={size as SplitButtonProps["size"]}
        successLabel={successLabel}
        onPress={demoAction}
        onAction={demoAction}
        isDisabled={isDisabled}
        menuDisabled={menuDisabled}
      >
        {OPTIONS.slice(0, menuItems).map(({ label: optionLabel, ...option }) => <MenuItem key={option.id} {...option}>{optionLabel}</MenuItem>)}
      </SplitButton>
    ),
    playgroundCode: ({ label, icon, variant, size, successLabel, menuItems, isDisabled, menuDisabled }) => {
      const attrs = [
        `label=${JSON.stringify(label)}`,
        icon && "icon={<Save />}",
        variant !== "primary" && `variant="${variant}"`,
        size !== "md" && `size="${size}"`,
        `successLabel=${JSON.stringify(successLabel)}`,
        "onPress={save}",
        "onAction={runOption}",
        isDisabled && "isDisabled",
        menuDisabled && "menuDisabled",
      ].filter(Boolean);
      const items = OPTIONS.slice(0, menuItems).map((option) => `  <MenuItem id="${option.id}"${"tone" in option ? ' tone="danger"' : ""}>${option.label}</MenuItem>`);
      return `<SplitButton ${attrs.join(" ")}>\n${items.join("\n")}\n</SplitButton>`;
    },
  },
  [
    {
      name: "Variants and sizes",
      description: "The same primary, secondary, outline and ghost intents and 24/28/32/36px heights as Button.",
      render: () => (
        <ExampleMatrix label="SplitButton variants and sizes" rows={VARIANTS} columns={SIZES} renderCell={(variant, size) => (
          <SplitButton label="Save" variant={variant} size={size} onPress={demoAction} successLabel="Saved">
            <MenuItem onAction={() => void demoAction()}>Save and close</MenuItem>
          </SplitButton>
        )} />
      ),
      code: `<SplitButton label="Save" onPress={save} successLabel="Saved">
  <MenuItem onAction={saveAndClose}>Save and close</MenuItem>
</SplitButton>
<SplitButton label="Export" variant="outline" size="sm" onPress={exportCSV}>
  <MenuItem onAction={exportPDF}>Export PDF</MenuItem>
</SplitButton>`,
    },
    {
      name: "Feedback and disabled states",
      description: "Press Save to try pending and success feedback. Errors restore the action label and show a Kit toast.",
      render: () => (
        <ExampleMatrix label="SplitButton feedback states" rows={["Ready", "Pending", "Disabled", "Menu disabled", "Error"] as const} columns={["Save"] as const}
          renderCell={(state) => (
            <SplitButton label={state === "Error" ? "Retry save" : "Save"} icon={state === "Ready" || state === "Pending" ? <Save /> : undefined}
              variant={state === "Error" ? "outline" : "primary"} isPending={state === "Pending"} isDisabled={state === "Disabled"}
              menuDisabled={state === "Menu disabled"} successLabel="Saved"
              onPress={state === "Error" ? async () => { throw new Error("The draft could not be saved."); } : demoAction}>
              <MenuItem>{state === "Error" ? "Save a copy" : state === "Pending" || state === "Menu disabled" ? "Save as template" : "Save and close"}</MenuItem>
            </SplitButton>
          )} />
      ),
      code: `<SplitButton label="Save" onPress={save} successLabel="Saved">
  <MenuItem>Save and close</MenuItem>
</SplitButton>
<SplitButton label="Save" isPending>…</SplitButton>
<SplitButton label="Save" isDisabled>…</SplitButton>
<SplitButton label="Save" menuDisabled onPress={save}>…</SplitButton>`,
    },
    {
      name: "Copy page in docs",
      description: "The docs-page pattern: copy the page as Markdown, with viewing it and handing it to an AI agent as options.",
      render: () => (
        <SplitButton label="Copy page" icon={<Copy />} successLabel="Copied" menuLabel="More page actions" onPress={demoAction}>
          <MenuItem id="copy-markdown" leading={{ kind: "icon", icon: <Copy /> }} description="Copy the full page to your clipboard.">Copy as Markdown</MenuItem>
          <MenuItem id="view-markdown" leading={{ kind: "icon", icon: <ExternalLink /> }} description="Open the Markdown page in a new tab.">View as Markdown</MenuItem>
          <MenuItem id="copy-agent-link" leading={{ kind: "icon", icon: <Link /> }} description="Copy an instruction with this page's Markdown URL.">Copy link for AI agents</MenuItem>
        </SplitButton>
      ),
      code: `<SplitButton label="Copy page" icon={<Copy />} successLabel="Copied" menuLabel="More page actions" onPress={copyMarkdown}>
  <MenuItem id="copy-markdown" leading={{ kind: "icon", icon: <Copy /> }} description="Copy the full page to your clipboard.">Copy as Markdown</MenuItem>
  <MenuItem id="view-markdown" leading={{ kind: "icon", icon: <ExternalLink /> }} href={markdownUrl} target="_blank">View as Markdown</MenuItem>
  <MenuItem id="copy-agent-link" leading={{ kind: "icon", icon: <Link /> }} description="Copy an instruction with this page's Markdown URL.">Copy link for AI agents</MenuItem>
</SplitButton>`,
    },
    {
      name: "Save and create a deal",
      description: "Keep the frequent action on the left; put alternate save paths and creation methods in the menu.",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton label="Save" icon={<Save />} onPress={demoAction} onAction={demoAction} successLabel="Saved">
            <MenuItem id="close" leading={{ kind: "icon", icon: <Save /> }} shortcut="⌘↵" description="Save this draft and return to the list.">Save and close</MenuItem>
            <MenuItem id="template" leading={{ kind: "icon", icon: <FileText /> }} description="Reuse this record's fields.">Save as template</MenuItem>
          </SplitButton>
          <SplitButton label="Create deal" icon={<Plus />} onPress={demoAction} onAction={demoAction} successLabel="Created">
            <MenuItem id="template" leading={{ kind: "icon", icon: <FileText /> }} description="Start with your team's standard deal fields.">From template</MenuItem>
            <MenuItem id="ai" leading={{ kind: "icon", icon: <Sparkles /> }} description="Draft a deal from a brief.">With AI</MenuItem>
          </SplitButton>
        </div>
      ),
      code: `<SplitButton label="Save" icon={<Save />} onPress={save} onAction={saveOption} successLabel="Saved">
  <MenuItem id="close">Save and close</MenuItem>
  <MenuItem id="template">Save as template</MenuItem>
</SplitButton>
<SplitButton label="Create deal" icon={<Plus />} onPress={createDeal} onAction={createOption} successLabel="Created">
  <MenuItem id="template">From template</MenuItem>
  <MenuItem id="ai" leading={{ kind: "icon", icon: <Sparkles /> }}>With AI</MenuItem>
</SplitButton>`,
    },
    {
      name: "Export and merge",
      description: "Format choices and merge strategies use ordinary menu items, sections and separators.",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton label="Export" icon={<Download />} variant="outline" onPress={demoAction} onAction={demoAction}>
            <MenuSection title="Download">
              <MenuItem id="csv" leading={{ kind: "icon", icon: <FileText /> }} description="A spreadsheet of the current records.">CSV</MenuItem>
              <MenuItem id="pdf" leading={{ kind: "icon", icon: <FileText /> }} description="A printable report.">PDF</MenuItem>
            </MenuSection>
            <MenuSeparator />
            <MenuItem id="link" leading={{ kind: "icon", icon: <Link /> }} description="Share this view with your team.">Copy link</MenuItem>
          </SplitButton>
          <SplitButton label="Merge" icon={<GitMerge />} variant="secondary" onPress={demoAction} onAction={demoAction} successLabel="Merged">
            <MenuItem id="squash" leading={{ kind: "icon", icon: <GitMerge /> }} description="Combine changes into a single commit.">Squash</MenuItem>
            <MenuItem id="rebase" leading={{ kind: "icon", icon: <GitPullRequest /> }} description="Replay commits on the target branch.">Rebase</MenuItem>
          </SplitButton>
        </div>
      ),
      code: `<SplitButton label="Export" icon={<Download />} variant="outline" onPress={exportCSV} onAction={exportOption}>
  <MenuSection title="Download">
    <MenuItem id="csv">CSV</MenuItem>
    <MenuItem id="pdf">PDF</MenuItem>
  </MenuSection>
  <MenuSeparator />
  <MenuItem id="link">Copy link</MenuItem>
</SplitButton>
<SplitButton label="Merge" icon={<GitMerge />} variant="secondary" onPress={merge} onAction={mergeOption} successLabel="Merged">
  <MenuItem id="squash">Squash</MenuItem>
  <MenuItem id="rebase">Rebase</MenuItem>
</SplitButton>`,
    },

    {
      name: "Main action as a link",
      description: "Pass href when the main action opens a page, and keep the other ways to start in the menu.",
      render: () => (
        <SplitButton label="New invoice" href="/invoices/new">
          <MenuItem id="duplicate">Duplicate the last invoice</MenuItem>
          <MenuItem id="import">Import from a file</MenuItem>
        </SplitButton>
      ),
      code: `<SplitButton label="New invoice" href="/invoices/new">
  <MenuItem id="duplicate">Duplicate the last invoice</MenuItem>
  <MenuItem id="import">Import from a file</MenuItem>
</SplitButton>`,
    },
  ],
);
