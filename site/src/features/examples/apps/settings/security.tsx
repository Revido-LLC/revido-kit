'use client';

import {useState} from 'react';
import {Badge, Button, Callout, Card, Checklist, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, OneTimeCodeField, SectionHeading, TextField, toast} from '@revido/kit';

const TOASTS = {toasterId: 'settings'};

export function Security({studio, onDelete}: {studio: string; onDelete: () => void}) {
  const [twoSteps, setTwoSteps] = useState(false);
  const [dialog, setDialog] = useState<'code' | 'delete' | null>(null);
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const rules = [{id: 'long', label: 'At least 12 characters', ok: password.length >= 12}, {id: 'number', label: 'A number', ok: /\d/.test(password)}, {id: 'case', label: 'A small and a capital letter', ok: /[a-z]/.test(password) && /[A-Z]/.test(password)}];
  const different = again !== '' && again !== password;
  return <div className="flex flex-col gap-4">
    <Card padding="lg"><form className="flex flex-col gap-5" onSubmit={event => {event.preventDefault(); setPassword(''); setAgain(''); toast.success('Password changed', TOASTS);}}>
      <SectionHeading title="Password" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField label="New password" type="password" autoComplete="new-password" value={password} onChange={setPassword} />
        <TextField label="The same again" type="password" autoComplete="new-password" value={again} onChange={setAgain} isInvalid={different} errorMessage="The two passwords are not the same." />
      </div>
      <Checklist items={rules.map(({id, label, ok}) => ({id, label, state: ok ? 'done' : 'missing'}))} />
      <div><Button type="submit" disabled={rules.some(rule => !rule.ok) || again !== password}>Change password</Button></div>
    </form></Card>
    <Card padding="lg"><SectionHeading title={<span className="flex items-center gap-2">Sign in with two steps{twoSteps && <Badge size="sm" tone="success">On</Badge>}</span>} description="A code from your phone, next to your password."
      actions={twoSteps ? <Button variant="outline" onPress={() => {setTwoSteps(false); toast('Two steps turned off', TOASTS);}}>Turn off</Button> : <Button variant="outline" onPress={() => setDialog('code')}>Turn on</Button>} /></Card>
    <Callout tone="danger" title="Delete this studio" description="All firings, classes and invoices are deleted. Nobody can bring them back." actions={<Button variant="danger" onPress={() => setDialog('delete')}>Delete studio</Button>} />
    {dialog === 'code' && <CodeDialog onClose={() => setDialog(null)} onDone={() => {setTwoSteps(true); setDialog(null); toast.success('Two steps turned on', TOASTS);}} />}
    {dialog === 'delete' && <DeleteDialog studio={studio} onClose={() => setDialog(null)} onDelete={() => {setDialog(null); onDelete();}} />}
  </div>;
}

function CodeDialog({onDone, onClose}: {onDone: () => void; onClose: () => void}) {
  const [code, setCode] = useState('');
  const wrong = code.length === 6 && code !== '123456';
  return <Dialog isOpen size="sm" onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" onSubmit={event => {event.preventDefault(); if (code === '123456') onDone();}}>
      <DialogHeader><DialogTitle>Type the code</DialogTitle><DialogDescription>In this sample the code is 123 456.</DialogDescription></DialogHeader>
      <DialogBody><OneTimeCodeField label="Code from your app" autoFocus groupSize={3} value={code} onChange={setCode} isInvalid={wrong} errorMessage="That code is not right. Wait for the next one." /></DialogBody>
      <DialogFooter><DialogClose>Cancel</DialogClose><Button type="submit" disabled={code !== '123456'}>Turn on</Button></DialogFooter>
    </form>
  </Dialog>;
}

function DeleteDialog({studio, onDelete, onClose}: {studio: string; onDelete: () => void; onClose: () => void}) {
  const [typed, setTyped] = useState('');
  return <Dialog isOpen size="sm" role="alertdialog" onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" onSubmit={event => {event.preventDefault(); if (typed === studio) onDelete();}}>
      <DialogHeader><DialogTitle>Delete {studio}?</DialogTitle><DialogDescription>Everybody in the team loses access at once.</DialogDescription></DialogHeader>
      <DialogBody><TextField label={`Type ${studio} to go on`} autoFocus value={typed} onChange={setTyped} autoComplete="off" /></DialogBody>
      <DialogFooter><DialogClose>Keep the studio</DialogClose><Button type="submit" variant="danger" disabled={typed !== studio}>Delete for good</Button></DialogFooter>
    </form>
  </Dialog>;
}
