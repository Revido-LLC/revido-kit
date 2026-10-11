"use client";

import { Copy, ExternalLink, Link } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { MenuItem } from "../menu/menu";
import { SplitButton } from "../split-button/split-button";

/** Options for copying documentation or handing its Markdown URL to an AI agent. */
export interface CopyPageMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  ref?: Ref<HTMLDivElement>;
  /** Markdown document to fetch, view and include in the agent instruction. */
  markdownUrl: string;
  /** Supply Markdown directly; by default the component fetches `markdownUrl`. */
  getMarkdown?: () => Promise<string>;
  /** Customize the instruction copied for agents. Receives an absolute Markdown URL. */
  agentInstruction?: (absoluteUrl: string) => string;
  /** Primary button label. Default: "Copy page". */
  label?: string;
}

/**
 * A SplitButton preset for docs pages; for any other primary-action-plus-options use SplitButton.
 * Copies Markdown, opens its source in a new tab, or copies an AI instruction.
 * Use in documentation headers; use Button for copying a single value.
 */
export function CopyPageMenu({
  markdownUrl,
  getMarkdown,
  agentInstruction = (url) => `Read ${url} and follow it when building with Revido Kit.`,
  label = "Copy page",
  className,
  ref,
  ...props
}: CopyPageMenuProps) {
  const copy = async (forAgent = false) => {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      throw new Error("Clipboard unavailable");
    }
    let text: string;
    if (forAgent) {
      if (typeof window === "undefined") throw new Error("Page URL unavailable");
      text = agentInstruction(new URL(markdownUrl, window.location.href).href);
    } else if (getMarkdown) {
      text = await getMarkdown();
    } else {
      const response = await fetch(markdownUrl);
      // A denied docs route returns plain text too; never copy that as documentation.
      if (!response.ok) throw new Error(`Markdown request failed: ${response.status}`);
      text = await response.text();
    }
    await navigator.clipboard.writeText(text);
  };

  return (
    <SplitButton
      ref={ref}
      data-slot="copy-page-menu"
      label={label}
      icon={<Copy />}
      successLabel="Copied"
      errorMessage="Unable to copy. Try View as Markdown."
      menuLabel="More page actions"
      onPress={() => copy()}
      onAction={(key) => {
        if (key === "copy-markdown") return copy();
        if (key === "copy-agent-link") return copy(true);
      }}
      className={className}
      {...props}
    >
      <MenuItem id="copy-markdown" icon={<Copy />} description="Copy the full page to your clipboard.">
        Copy as Markdown
      </MenuItem>
      <MenuItem
        id="view-markdown"
        icon={<ExternalLink />}
        description="Open the Markdown page in a new tab."
        href={markdownUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        View as Markdown
      </MenuItem>
      <MenuItem id="copy-agent-link" icon={<Link />} description="Copy an instruction with this page's Markdown URL.">
        Copy link for AI agents
      </MenuItem>
    </SplitButton>
  );
}
