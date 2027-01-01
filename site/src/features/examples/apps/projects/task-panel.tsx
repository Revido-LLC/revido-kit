'use client';

import {useState} from 'react';
import {
  Button, Checkbox, EditableTitle, InlineAddRow, PersonName, Peek, PeekBody, PeekDescription, PeekFooter, PeekHeader, ProgressPill, PropertyField, PropertySelect,
  SectionHeading, Textarea, Icon,
} from '@revido/kit';
import {Trash2, X} from 'lucide-react';
import {PEOPLE, PRIORITIES, PROJECTS, taskStatuses, type Lane, type Priority, type Task} from './data';

const people = PEOPLE.map(name => ({id: name, label: name, leading: {kind: 'avatar' as const, name}}));
const priorities = PRIORITIES.map(({id, label}) => ({id, label, leading: {kind: 'priority' as const, level: id}}));
const projects = PROJECTS.map(name => ({id: name, label: name}));

/** One task beside the board. Every change is saved at once. */
export function TaskPanel({task, onChange, onDelete, onClose}: {task: Task; onChange: (change: Partial<Task>) => void; onDelete: () => void; onClose: () => void}) {
  const [comment, setComment] = useState('');
  const done = task.steps.filter(step => step.done).length;
  const send = () => {
    if (!comment.trim()) return;
    onChange({comments: [...task.comments, {id: `c${task.comments.length + 1}`, who: 'Nora Lind', when: 'Now', text: comment.trim()}]});
    setComment('');
  };
  return <Peek isOpen onOpenChange={open => {if (!open) onClose();}} aria-label={`Task ${task.id}`}>
    <PeekHeader><div className="flex items-start gap-1">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <PeekDescription>{task.id}</PeekDescription>
        <EditableTitle mode="clickToEdit" aria-label="Title" value={task.title} onChange={title => onChange({title})} />
      </div>
      <Button variant="quiet" size="icon-sm" aria-label="Delete task" onPress={onDelete}><Icon as={Trash2} /></Button>
      <Button variant="quiet" size="icon-sm" aria-label="Close task" onPress={onClose}><Icon as={X} /></Button>
    </div></PeekHeader>
    <PeekBody>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <PropertyField label="Status"><PropertySelect label="Status" options={taskStatuses.options()} value={task.lane} onChange={lane => {if (lane) onChange({lane: lane as Lane});}} /></PropertyField>
          <PropertyField label="Priority"><PropertySelect label="Priority" options={priorities} value={task.priority} onChange={priority => onChange({priority: (priority ?? 'none') as Priority})} /></PropertyField>
          <PropertyField label="Assignee"><PropertySelect label="Assignee" options={people} value={task.who} onChange={who => {if (who) onChange({who});}} /></PropertyField>
          <PropertyField label="Project"><PropertySelect label="Project" options={projects} value={task.project} onChange={project => {if (project) onChange({project});}} /></PropertyField>
        </div>
        <Textarea aria-label="Description" rows={3} placeholder="Add a description" value={task.text} onChange={event => onChange({text: event.target.value})} />
        <section className="flex flex-col gap-3">
          <SectionHeading level={3} size="sm" title="Steps" count={task.steps.length} actions={task.steps.length > 0 ? <ProgressPill value={Math.round(done / task.steps.length * 100)} detail={`${done} of ${task.steps.length} steps done`} /> : undefined} />
          {task.steps.map(step => <Checkbox key={step.id} isSelected={step.done} onChange={checked => onChange({steps: task.steps.map(item => item.id === step.id ? {...item, done: checked} : item)})}>{step.text}</Checkbox>)}
          <InlineAddRow label="Add a step" placeholder="What has to happen?" onCreate={text => onChange({steps: [...task.steps, {id: `s${task.steps.length}`, text, done: false}]})} />
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeading level={3} size="sm" title="Comments" count={task.comments.length} />
          {task.comments.length === 0 && <p className="text-foreground-secondary">No comments yet.</p>}
          {task.comments.map(item => <div key={item.id} className="flex flex-col gap-1.5"><PersonName name={item.who} description={item.when} /><p className="text-pretty text-foreground">{item.text}</p></div>)}
        </section>
      </div>
    </PeekBody>
    <PeekFooter>
      <div className="flex min-w-0 flex-1 items-end gap-2">
        <div className="min-w-0 flex-1"><Textarea aria-label="Comment" placeholder="Write a comment" value={comment} onChange={event => setComment(event.target.value)} /></div>
        <Button disabled={!comment.trim()} onPress={send}>Send</Button>
      </div>
    </PeekFooter>
  </Peek>;
}
