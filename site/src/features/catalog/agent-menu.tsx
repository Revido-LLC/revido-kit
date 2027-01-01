'use client';
import {useEffect, useRef, useState} from 'react';
import {Button, Icon, InlineStatus, Menu, MenuItem, MenuSeparator, MenuTrigger, Textarea} from '@revido/kit';
import {ChevronDown, Copy, ExternalLink, FileText} from 'lucide-react';
import {agentLinks, buildAgentPrompt} from './agent-prompt';
import {AssistantMark} from '../brand/assistant-mark';
import {RELEASE} from '../docs/commands';

export interface AgentMenuProps {
  slug: string;
  name: string;
  description: string;
  importLine: string;
  /** A representative example to put in the prompt; the first one by default. */
  example?: {name: string; code: string};
}

/**
 * Hands this component to a coding agent. One press copies a prompt that works in any agent; the "Use with AI" menu has
 * the Markdown page and the Open in links, which prefill Claude, ChatGPT or Cursor with a short prompt that cites the component's Markdown page.
 * If the browser blocks clipboard access the text is shown, selected, instead of failing silently.
 */
export function AgentMenu({slug, name, description, importLine, example}: AgentMenuProps) {
  const links = agentLinks({slug, name});
  const [status, setStatus] = useState<{tone: 'success' | 'danger'; text: string} | null>(null);
  const [manual, setManual] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const announce = (tone: 'success' | 'danger', text: string, keep = false) => {
    setStatus({tone, text});
    clearTimeout(timer.current);
    if (!keep) timer.current = setTimeout(() => setStatus(null), 2500);
  };
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setManual(null);
      announce('success', done);
    } catch {
      setManual(text);
      announce('danger', 'Your browser blocked copying. The text is below, ready to select.', true);
    }
  };
  const copyPrompt = () => copy(buildAgentPrompt({name, slug, description, importLine, version: RELEASE, exampleName: example?.name, exampleCode: example?.code}), 'Prompt copied. Paste it into your AI agent.');
  const copyMarkdown = async () => {
    const markdown = fetch(`/components/${slug}.md`).then(response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.text();
    });
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        // The write starts now, inside the click, and takes the text as a promise: Safari drops the click's permission
        // if the write waits for the download first.
        await navigator.clipboard.write([new ClipboardItem({'text/plain': markdown.then(text => new Blob([text], {type: 'text/plain'}))})]);
        setManual(null);
        announce('success', 'Markdown copied.');
      } else {
        await copy(await markdown, 'Markdown copied.');
      }
    } catch {
      // A blocked clipboard still gets the visible, selectable fallback; a failed download says so.
      try { await copy(await markdown, 'Markdown copied.'); } catch { announce('danger', 'Could not load the Markdown page.'); }
    }
  };

  return (
    <div className="agent-menu">
      <Button onPress={copyPrompt}><Icon as={Copy} />Copy for your agent</Button>
      <MenuTrigger>
        <Button variant="outline"><AssistantMark size="md" /> Use with AI<Icon as={ChevronDown} /></Button>
        <Menu aria-label="Use with your AI agent" placement="bottom end">
          <MenuItem onAction={copyPrompt} leading={{kind: 'icon', icon: <Copy />}} description="Works in Codex, Claude Code, and Cursor">Copy prompt for your AI agent</MenuItem>
          <MenuItem onAction={copyMarkdown} leading={{kind: 'icon', icon: <FileText />}}>Copy page as Markdown</MenuItem>
          <MenuItem href={links.markdownUrl.replace(/^https:\/\/kit\.revido\.co/, '')} target="_blank" leading={{kind: 'icon', icon: <FileText />}}>View as Markdown</MenuItem>
          <MenuSeparator />
          <MenuItem href={links.claude} target="_blank" rel="noopener noreferrer" leading={{kind: 'icon', icon: <ExternalLink />}}>Open in Claude</MenuItem>
          <MenuItem href={links.chatgpt} target="_blank" rel="noopener noreferrer" leading={{kind: 'icon', icon: <ExternalLink />}}>Open in ChatGPT</MenuItem>
          <MenuItem href={links.cursor} target="_blank" rel="noopener noreferrer" leading={{kind: 'icon', icon: <ExternalLink />}}>Open in Cursor</MenuItem>
        </Menu>
      </MenuTrigger>
      <div role="status" aria-live="polite" className="agent-menu-status">
        {status ? <InlineStatus tone={status.tone}>{status.text}</InlineStatus> : null}
      </div>
      {manual ? <Textarea aria-label="Text to copy" readOnly value={manual} rows={8} className="agent-menu-manual" onFocus={event => event.currentTarget.select()} /> : null}
    </div>
  );
}
