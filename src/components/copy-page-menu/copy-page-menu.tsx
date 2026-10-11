"use client";

import { Check, ChevronDown, Copy, ExternalLink, Link } from "lucide-react";
import { useEffect, useRef, useState, type HTMLAttributes, type Ref } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";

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
 * A split action for documentation: copy the page as Markdown, view it in a
 * new tab, or copy a ready-to-paste AI instruction. Use in documentation page
 * headers; use Button or Menu for ordinary product actions.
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
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const copying = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (forAgent = false) => {
    if (copying.current) return;
    copying.current = true;
    clearTimeout(timer.current);
    setStatus("copying");
    try {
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
      setStatus("copied");
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
    } finally {
      copying.current = false;
    }
  };

  return (
    <div
      ref={ref}
      data-slot="copy-page-menu"
      role="group"
      aria-label={`${label} actions`}
      className={cn("inline-flex shrink-0 items-center", className)}
      {...props}
    >
      <Button loading={status === "copying"} onPress={() => void copy()} className="rounded-r-none">
        {status === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        {status === "copied" ? "Copied" : label}
      </Button>
      <MenuTrigger>
        <Button
          size="icon"
          aria-label="More page actions"
          className="rounded-l-none border-l border-primary-foreground/20"
        >
          <ChevronDown aria-hidden />
        </Button>
        <Menu aria-label="Page copy options" placement="bottom end">
          <MenuItem
            id="copy-markdown"
            icon={<Copy />}
            description="Copy the full page to your clipboard."
            isDisabled={status === "copying"}
            onAction={() => void copy()}
          >
            Copy page as Markdown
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
          <MenuItem
            id="copy-agent-link"
            icon={<Link />}
            description="Copy an instruction with this page's Markdown URL."
            isDisabled={status === "copying"}
            onAction={() => void copy(true)}
          >
            Copy link for AI agents
          </MenuItem>
        </Menu>
      </MenuTrigger>
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {status === "copied" ? "Copied" : status === "error" ? "Unable to copy. Try View as Markdown." : ""}
      </span>
    </div>
  );
}
