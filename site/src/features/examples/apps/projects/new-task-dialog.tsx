'use client';

import {useState} from 'react';
import {Button, Dialog, DialogBody, DialogClose, DialogFooter, DialogHeader, DialogTitle, Select, TextField} from '@revido/kit';
import {LANES, PEOPLE, PROJECTS, type Lane, type Task} from './data';

const named = (names: readonly string[]) => names.map(name => ({id: name, label: name}));

export function NewTaskDialog({lane, project, onCreate, onClose}: {lane: Lane; project: string; onCreate: (task: Pick<Task, 'title' | 'lane' | 'project' | 'who'>) => void; onClose: () => void}) {
  const [title, setTitle] = useState('');
  const [tried, setTried] = useState(false);
  const missing = tried && title.trim().length < 3;
  return <Dialog isOpen onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" noValidate onSubmit={event => {
      event.preventDefault();
      setTried(true);
      if (title.trim().length < 3) return;
      const form = new FormData(event.currentTarget);
      onCreate({title: title.trim(), lane: String(form.get('lane')) as Lane, project: String(form.get('project')), who: String(form.get('who'))});
    }}>
      <DialogHeader><DialogTitle>New task</DialogTitle></DialogHeader>
      <DialogBody>
        <div className="flex flex-col gap-4">
          <TextField label="Title" autoFocus value={title} onChange={setTitle} isInvalid={missing} errorMessage="Write at least three letters, so others know what it is." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Select label="Status" name="lane" items={LANES.map(({id, name}) => ({id, label: name}))} defaultSelectedKey={lane} />
            <Select label="Project" name="project" items={named(PROJECTS)} defaultSelectedKey={project} />
            <Select label="Assignee" name="who" items={named(PEOPLE)} defaultSelectedKey={PEOPLE[0]} />
          </div>
        </div>
      </DialogBody>
      <DialogFooter><DialogClose>Cancel</DialogClose><Button type="submit">Create task</Button></DialogFooter>
    </form>
  </Dialog>;
}
