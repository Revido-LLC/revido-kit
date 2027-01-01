'use client';
import {Editor, type EditorProps, type ReferenceSource} from '@revido/kit/editor';
import {EDITOR_BRIEF} from '../site-stages';
import type {ControlValues} from '../use-live-module';

const team = ['Nora Lind', 'Tomas Reyes', 'Priya Nair'].map(name => ({id: name.split(' ')[0]!.toLowerCase(), label: name}));
const people: ReferenceSource = {id: 'user', label: 'People', search: async query => team.filter(({label}) => label.toLowerCase().includes(query.toLowerCase()))};
const sources = [people];

/** What editorCode in site-stages.ts says. The Kit's own playground holds one line of text, which shows little of an editor. */
export default function EditorStage({variant, readOnly}: ControlValues) {
  return <div className="w-full"><Editor key={String(variant)} aria-label="Plan for the winter routes" variant={variant as NonNullable<EditorProps['variant']>} readOnly={readOnly === true} sources={sources} defaultMarkdown={EDITOR_BRIEF} /></div>;
}
