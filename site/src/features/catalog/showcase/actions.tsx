'use client';
import {Button, ButtonGroup, DisplayOptions, Icon, InlineAddRow, MenuItem, SortMenu, SplitButton, StatusLabel, Toolbar, ToolbarSeparator} from '@revido/kit';
import {ArrowRight, Download, Pencil, Plus, Trash2} from 'lucide-react';
import {LAYOUTS, SORTS} from './view-data';
import type {Showcase} from './index';

const nothing = () => {};

export const showcase: Showcase = {
  button: () => <div className="flex max-w-full flex-wrap items-center justify-center gap-3">
    <Button size="lg">Save route<Icon as={ArrowRight} /></Button>
    <Button size="lg" variant="outline"><Icon as={Download} />Export</Button>
    <Button size="lg" variant="secondary">Cancel</Button>
    <Button size="lg" variant="danger"><Icon as={Trash2} />Delete</Button>
    <Button size="lg" loading>Saving</Button>
    <Button size="lg" variant="ghost">Skip</Button>
  </div>,
  'split-button': () => <div className="flex flex-wrap justify-center gap-3">
    <SplitButton label="Send invoice" onPress={nothing}><MenuItem>Send later</MenuItem></SplitButton>
    <SplitButton label="Export" variant="outline" onPress={nothing}><MenuItem>Export PDF</MenuItem></SplitButton>
  </div>,
  'button-group': () => <div className="flex flex-col items-center-safe gap-3">
    <ButtonGroup aria-label="Period" isAttached>
      <Button variant="outline">Day</Button><Button variant="outline">Week</Button><Button variant="outline">Month</Button>
    </ButtonGroup>
    <ButtonGroup aria-label="Edit"><Button variant="secondary">Cancel</Button><Button><Icon as={Pencil} />Save</Button></ButtonGroup>
  </div>,
  toolbar: () => <Toolbar aria-label="View controls">
    <SortMenu options={SORTS} value={{field: 'due', direction: 'asc'}} defaultValue={{field: 'due', direction: 'asc'}} onChange={nothing} />
    <DisplayOptions layouts={LAYOUTS} value={{layout: 'board', properties: []}} defaultValue={{layout: 'board', properties: []}} onChange={nothing} />
    <ToolbarSeparator />
    <Button size="sm"><Icon as={Plus} size="sm" />New task</Button>
  </Toolbar>,
  'inline-add-row': () => <div className="flex flex-col gap-2">
    <StatusLabel category="done">Print the trail map</StatusLabel>
    <StatusLabel category="in-progress">Check the huts</StatusLabel>
    <StatusLabel category="todo">Order new signs</StatusLabel>
    <InlineAddRow label="Add task" onCreate={async () => {}} compact />
  </div>,
};
