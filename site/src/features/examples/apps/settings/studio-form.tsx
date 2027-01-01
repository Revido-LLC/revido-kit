'use client';

import {useRef, useState} from 'react';
import {Button, Card, ColorPicker, FieldLabel, Notice, PhoneField, SectionHeading, Select, TextField, toast} from '@revido/kit';
import {LANGUAGES, problemsOf, type Studio} from './data';

/** Checks on save, then again with every change. What is wrong gets the focus. */
export function StudioForm({studio, onSave}: {studio: Studio; onSave: (studio: Studio) => void}) {
  const [draft, setDraft] = useState(studio);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const problems = problemsOf(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(studio);
  const set = <Key extends keyof Studio>(key: Key) => (value: Studio[Key]) => setDraft(all => ({...all, [key]: value}));
  const text = (key: 'name' | 'email' | 'website' | 'vat' | 'about') => ({name: key, value: draft[key], onChange: set(key), isInvalid: tried && Boolean(problems[key]), errorMessage: problems[key]});
  const wrong = tried ? Object.keys(problems).length : 0;

  async function save() {
    setTried(true);
    const [first] = Object.keys(problems);
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setSaving(true);
    await new Promise(done => setTimeout(done, 700)); // Your request goes here.
    onSave(draft);
    setSaving(false);
    setTried(false);
    toast.success('Studio saved', {toasterId: 'settings'});
  }

  return <form ref={form} noValidate className="flex flex-col gap-4" onSubmit={event => {event.preventDefault(); void save();}}>
    <Card padding="lg"><div className="flex flex-col gap-5">
      <SectionHeading title="About the studio" description="Customers see this when they book a class." />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField label="Studio name" isRequired {...text('name')} />
        <Select label="Language" items={LANGUAGES} selectedKey={draft.language} onSelectionChange={key => set('language')(String(key))} />
      </div>
      <TextField label="Short text" multiline description={`${draft.about.length} of 160 letters`} {...text('about')} />
      <div className="flex flex-col items-start gap-2"><FieldLabel>Color of your booking page</FieldLabel><ColorPicker aria-label="Color of your booking page" value={draft.color} onChange={set('color')} presets={['#B5542F', '#2F6F73', '#4A5A32', '#1C1A18']} /></div>
    </div></Card>
    <Card padding="lg"><div className="flex flex-col gap-5">
      <SectionHeading title="Contact" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <TextField label="Email" type="email" isRequired {...text('email')} />
        <PhoneField label="Phone" value={draft.phone} onChange={set('phone')} />
        <TextField label="Website" prefix="https://" {...text('website')} />
        <TextField label="VAT number" description="For your invoices." {...text('vat')} />
      </div>
    </div></Card>
    {(changed || wrong > 0) && <div className="sticky bottom-0 z-sticky flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-background-raised p-3 ps-4 shadow-popover">
      {wrong > 0 ? <Notice tone="danger">{wrong === 1 ? 'One field needs your attention' : `${wrong} fields need your attention`}</Notice> : <span className="text-foreground-secondary">You have changes that are not saved.</span>}
      <div className="flex gap-2"><Button variant="ghost" disabled={saving} onPress={() => {setDraft(studio); setTried(false);}}>Discard</Button><Button type="submit" loading={saving}>Save changes</Button></div>
    </div>}
  </form>;
}
