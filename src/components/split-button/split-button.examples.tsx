import { Copy, Download, FileText, GitMerge, GitPullRequest, Link, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { CopyPageMenu } from "../copy-page-menu/copy-page-menu";
import { MenuItem, MenuSection, MenuSeparator } from "../menu/menu";
import { SplitButton, type SplitButtonProps } from "./split-button";

const VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;
const SIZES = ["xs", "sm", "md", "lg"] as const;
const OPTIONS = [
  { id: "close", label: "Save and close", icon: <Save />, description: "Save changes and return to the list.", shortcut: "⌘↵" },
  { id: "template", label: "Save as template", icon: <FileText />, description: "Reuse these fields for future records." },
  { id: "duplicate", label: "Duplicate", icon: <Copy />, description: "Create another record with the same fields." },
  { id: "link", label: "Copy link", icon: <Link />, description: "Share a direct link to this record." },
  { id: "delete", label: "Delete draft", icon: <Trash2 />, description: "Remove this unsaved draft.", tone: "danger" },
] as const;

const demoAction = () => new Promise<void>((resolve) => setTimeout(resolve, 600));
const markdown = "# SplitButton\n\nA primary action with related Kit Menu options. Use CopyPageMenu as the docs preset.";

export const { meta, examples } = defineExamples(
  {
    component: "SplitButton",
    category: "actions",
    status: "beta",
    description: "One pill with a primary action and a menu of related options. Reusable for copy, save, export, create and merge.",
    whenToUse: [
      "A frequent primary action with related alternatives: Save and close, export formats, or creation from a template.",
      "Async actions that need pending, success and error feedback without changing the control's width.",
      "Docs headers through the CopyPageMenu preset.",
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
    tokens: ["primary", "primary-hover", "primary-foreground", "secondary", "border", "input", "popover", "ring", "radius-pill", "size-control"],
    related: ["Button", "Menu", "CopyPageMenu", "Toaster"],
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
        <div className="grid gap-3">
          {VARIANTS.map((variant) => (
            <div key={variant} className="flex flex-wrap items-center gap-2">
              {SIZES.map((size) => (
                <SplitButton key={size} label="Save" variant={variant} size={size} onPress={demoAction} successLabel="Saved">
                  <MenuItem onAction={() => void demoAction()}>Save and close</MenuItem>
                </SplitButton>
              ))}
              <span className="text-xs text-foreground-tertiary">{variant}</span>
            </div>
          ))}
        </div>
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
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton label="Save" icon={<Save />} onPress={demoAction} successLabel="Saved"><MenuItem>Save and close</MenuItem></SplitButton>
          <SplitButton label="Save" icon={<Save />} isPending><MenuItem>Save as template</MenuItem></SplitButton>
          <SplitButton label="Save" isDisabled><MenuItem>Save and close</MenuItem></SplitButton>
          <SplitButton label="Save" onPress={demoAction} successLabel="Saved" menuDisabled><MenuItem>Save as template</MenuItem></SplitButton>
          <SplitButton label="Retry save" variant="outline" onPress={async () => { throw new Error("The draft could not be saved."); }}><MenuItem>Save a copy</MenuItem></SplitButton>
        </div>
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
      description: "A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.",
      render: () => <CopyPageMenu markdownUrl="/design/docs/split-button.md" getMarkdown={async () => markdown} />,
      code: `<CopyPageMenu markdownUrl="/design/docs/split-button.md" />`,
    },
    {
      name: "Save and create a deal",
      description: "Keep the frequent action on the left; put alternate save paths and creation methods in the menu.",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton label="Save" icon={<Save />} onPress={demoAction} onAction={demoAction} successLabel="Saved">
            <MenuItem id="close" icon={<Save />} shortcut="⌘↵" description="Save this draft and return to the list.">Save and close</MenuItem>
            <MenuItem id="template" icon={<FileText />} description="Reuse this record's fields.">Save as template</MenuItem>
          </SplitButton>
          <SplitButton label="Create deal" icon={<Plus />} onPress={demoAction} onAction={demoAction} successLabel="Created">
            <MenuItem id="template" icon={<FileText />} description="Start with your team's standard deal fields.">From template</MenuItem>
            <MenuItem id="ai" icon={<Sparkles />} description="Draft a deal from a brief.">With AI</MenuItem>
          </SplitButton>
        </div>
      ),
      code: `<SplitButton label="Save" icon={<Save />} onPress={save} onAction={saveOption} successLabel="Saved">
  <MenuItem id="close">Save and close</MenuItem>
  <MenuItem id="template">Save as template</MenuItem>
</SplitButton>
<SplitButton label="Create deal" icon={<Plus />} onPress={createDeal} onAction={createOption} successLabel="Created">
  <MenuItem id="template">From template</MenuItem>
  <MenuItem id="ai" icon={<Sparkles />}>With AI</MenuItem>
</SplitButton>`,
    },
    {
      name: "Export and merge",
      description: "Format choices and merge strategies use ordinary menu items, sections and separators.",
      render: () => (
        <div className="flex flex-wrap items-center gap-3">
          <SplitButton label="Export" icon={<Download />} variant="outline" onPress={demoAction} onAction={demoAction}>
            <MenuSection title="Download">
              <MenuItem id="csv" icon={<FileText />} description="A spreadsheet of the current records.">CSV</MenuItem>
              <MenuItem id="pdf" icon={<FileText />} description="A printable report.">PDF</MenuItem>
            </MenuSection>
            <MenuSeparator />
            <MenuItem id="link" icon={<Link />} description="Share this view with your team.">Copy link</MenuItem>
          </SplitButton>
          <SplitButton label="Merge" icon={<GitMerge />} variant="secondary" onPress={demoAction} onAction={demoAction} successLabel="Merged">
            <MenuItem id="squash" icon={<GitMerge />} description="Combine changes into a single commit.">Squash</MenuItem>
            <MenuItem id="rebase" icon={<GitPullRequest />} description="Replay commits on the target branch.">Rebase</MenuItem>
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
  ],
);
