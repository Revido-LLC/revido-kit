'use client';

import {useState} from 'react';
import {AlertDialog, Button, Checkbox, CheckboxGroup, DialogTrigger, NumberField, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, TextField} from '@revido/kit';
import type {Channel, Monitor} from './data';

const isUrl = (text: string) => {try {return ['http:', 'https:'].includes(new URL(text).protocol);} catch {return false;}};

/** Changes a monitor, or makes a new one when there is none yet. */
export function MonitorSheet({monitor, onSave, onDelete, onClose}: {monitor?: Monitor; onSave: (values: Pick<Monitor, 'name' | 'url' | 'seconds' | 'enabled' | 'alerts'>) => void; onDelete?: () => void; onClose: () => void}) {
  const [name, setName] = useState(monitor?.name ?? '');
  const [url, setUrl] = useState(monitor?.url ?? 'https://');
  const [seconds, setSeconds] = useState(monitor?.seconds ?? 60);
  const [enabled, setEnabled] = useState(monitor?.enabled ?? true);
  const [alerts, setAlerts] = useState<Channel[]>(monitor?.alerts ?? ['email']);
  const [tried, setTried] = useState(false);
  const problems = {name: !name.trim(), url: !isUrl(url), seconds: !(seconds >= 30 && seconds <= 3600)};
  return <Sheet isOpen onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" noValidate onSubmit={event => {
      event.preventDefault();
      setTried(true);
      if (!Object.values(problems).some(Boolean)) onSave({name: name.trim(), url, seconds, enabled, alerts});
    }}>
      <SheetHeader><SheetTitle>{monitor ? `${monitor.name} settings` : 'New monitor'}</SheetTitle><SheetDescription>{monitor ? 'Changes start with the next check.' : 'The first check runs right away.'}</SheetDescription></SheetHeader>
      <SheetBody><div className="flex flex-col gap-5">
        {!monitor && <TextField label="Name" autoFocus value={name} onChange={setName} isInvalid={tried && problems.name} errorMessage="Give the monitor a name." />}
        <TextField label="Check URL" type="url" value={url} onChange={setUrl} isInvalid={tried && problems.url} errorMessage="Use a full address that starts with https://" />
        <NumberField label="Check interval (seconds)" showStepper step={30} value={seconds} onChange={setSeconds} isInvalid={tried && problems.seconds} description="From 30 seconds to one hour." errorMessage="Choose between 30 and 3600 seconds." />
        <CheckboxGroup label="Tell me by" value={alerts} onChange={values => setAlerts(values as Channel[])}>
          <Checkbox value="email">Email</Checkbox><Checkbox value="chat">Team chat</Checkbox><Checkbox value="phone">Phone call</Checkbox>
        </CheckboxGroup>
        <Checkbox isSelected={enabled} onChange={setEnabled} description="Paused monitors keep their history.">Monitoring enabled</Checkbox>
      </div></SheetBody>
      <SheetFooter>
        {monitor && onDelete && <DialogTrigger><Button variant="danger">Delete</Button><AlertDialog danger title={`Delete ${monitor.name}?`} description="Its history of 30 days is deleted too." confirmLabel="Delete monitor" onConfirm={onDelete} /></DialogTrigger>}
        <SheetClose>Cancel</SheetClose><Button type="submit">{monitor ? 'Save settings' : 'Start checking'}</Button>
      </SheetFooter>
    </form>
  </Sheet>;
}
