'use client';

import {useMemo, useState} from 'react';
import {Button, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Icon, SegmentedControl, Textarea} from '@revido/kit';
import {X} from 'lucide-react';
import {CodeBlock} from '../catalog/code-block';
import {agentText, codeText, cssText, jsonText} from './export-theme';
import {importTheme} from './import-theme';
import type {Look} from './model';
import {CopyButton} from './copy-button';

const FORMS = [
  {value: 'agent', label: 'For your agent', about: 'Paste this in Claude Code, Cursor or any other agent, in your app’s folder.'},
  {value: 'code', label: 'Code', about: 'The theme as code. Only what differs from the Kit is in it.'},
  {value: 'css', label: 'CSS', about: 'Save this as a file and import it after @revido/kit/css. It restyles the whole app.'},
  {value: 'json', label: 'JSON', about: 'The theme as data, for app settings. createTheme() takes it as it is.'},
] as const;
type Form = (typeof FORMS)[number]['value'];

export function UseThemeDialog({isOpen, onOpenChange, look, name, link}: {isOpen: boolean; onOpenChange: (open: boolean) => void; look: Look; name: string; link: () => string}) {
  const [form, setForm] = useState<Form>('agent');
  const text = useMemo(() => {
    if (!isOpen) return '';
    return {agent: () => agentText(look, name, link()), code: () => codeText(look, name), css: () => cssText(look, name, link()), json: () => jsonText(look, name)}[form]();
  }, [isOpen, form, look, name, link]);
  return <Dialog isOpen={isOpen} onOpenChange={onOpenChange} size="lg">
    <DialogHeader className="flex-row items-center justify-between"><DialogTitle>Use this theme</DialogTitle><DialogClose variant="ghost" size="icon-sm" aria-label="Close"><Icon as={X} /></DialogClose></DialogHeader>
    <DialogBody>
      <div className="flex min-w-0 flex-col items-start gap-3">
        <SegmentedControl aria-label="Form" value={form} onChange={setForm} options={FORMS.map(({value, label}) => ({value, label}))} />
        <DialogDescription>{FORMS.find(each => each.value === form)!.about}</DialogDescription>
        <div className="playground-code w-full min-w-0"><CodeBlock label="Theme">{text}</CodeBlock></div>
      </div>
    </DialogBody>
    <DialogFooter><CopyButton text={link} label="Copy link" done="Link copied" /><CopyButton text={() => text} label="Copy" done="Copied" variant="primary" /></DialogFooter>
  </Dialog>;
}

/** Also gives the empty field its height: it is as tall as its text. */
const EXAMPLE = '#0F766E\n\nor\n\n:root {\n  --primary: #0F766E;\n  --radius: 0.5rem;\n}';

export function PasteDialog({isOpen, onOpenChange, onTheme}: {isOpen: boolean; onOpenChange: (open: boolean) => void; onTheme: (theme: Extract<ReturnType<typeof importTheme>, {look: Look}>) => void}) {
  const [text, setText] = useState('');
  const read = useMemo(() => importTheme(text), [text]);
  const usable = 'look' in read;
  const wrong = !usable && read.problem !== '';
  const close = (open: boolean) => {
    if (!open) setText('');
    onOpenChange(open);
  };
  return <Dialog isOpen={isOpen} onOpenChange={close} size="md">
    <DialogHeader>
      <DialogTitle>Paste a theme</DialogTitle>
      <DialogDescription>A brand color, a playground link, createTheme() code, theme JSON, or the CSS variables of another kit such as shadcn/ui.</DialogDescription>
    </DialogHeader>
    <DialogBody>
      <div className="flex flex-col gap-2">
        <Textarea aria-label="Theme" autoFocus value={text} onChange={event => setText(event.target.value)} placeholder={EXAMPLE} spellCheck="false" aria-invalid={wrong || undefined} aria-describedby="paste-note" />
        <p id="paste-note" role="status" className={wrong ? 'text-xs text-destructive' : 'text-xs text-foreground-tertiary'}>{usable ? read.skipped.length > 0 ? `Not in a Kit theme, so left out: ${read.skipped.join(', ')}.` : read.colorOnly ? 'This becomes the brand color. The rest of your theme stays.' : read.linkOnly ? 'This comes from the link in the text; changes to the CSS itself are not read. Undo brings your theme back.' : 'This replaces your theme. Undo brings it back.' : read.problem}</p>
      </div>
    </DialogBody>
    <DialogFooter><DialogClose>Cancel</DialogClose><Button disabled={!usable} onPress={() => { if (usable) { onTheme(read); close(false); } }}>Use this</Button></DialogFooter>
  </Dialog>;
}
