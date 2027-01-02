'use client';

import {useState, type CSSProperties, type MouseEvent} from 'react';
import {
  Avatar, KanbanBoard, KanbanCardMenuButton, KanbanCardTag, KanbanColumn, KanbanEmptyState, ListRow, ListRowGroup, ListView, Menu, MenuItem, MenuTrigger,
  Status, WorkItemKanbanCard,
} from '@revido/kit';
import {LANES, priorityStatuses, type Lane, type Task} from './data';

interface BoardProps {tasks: readonly Task[]; openId: string | null; onOpen: (id: string) => void; onMove: (id: string, lane: Lane) => void; onAdd: (lane: Lane) => void}

const progress = (task: Task) => task.steps.length ? `${task.steps.filter(step => step.done).length}/${task.steps.length}` : undefined;

/** On the smallest phones a lane is narrower than usual, so the right side of its cards is in view, and a bit of the next lane. */
const LANE_WIDTH = {'--kanban-column-width': 'min(20rem, calc(100% - 1.5rem))'} as CSSProperties;

/** A press on the menu button, or in its menu, is not a press on the card around it. */
const isOnCard = ({target, currentTarget}: MouseEvent) => target instanceof Element && currentTarget.contains(target) && !target.closest('button');

/** Cards move by dragging, or from the menu on the card. */
export function Board({tasks, openId, onOpen, onMove, onAdd}: BoardProps) {
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<Lane | null>(null);
  return <KanbanBoard aria-label="Tasks by status" style={LANE_WIDTH}>
    {LANES.map(lane => {
      const inLane = tasks.filter(task => task.lane === lane.id);
      return <KanbanColumn key={lane.id} name={lane.name} count={inLane.length} statusIcon={lane.icon} isOver={over === lane.id && dragged !== null}
        addAction={{label: `Add to ${lane.name}`, onPress: () => onAdd(lane.id)}}
        onDragOver={event => {event.preventDefault(); setOver(lane.id);}}
        onDrop={event => {event.preventDefault(); if (dragged) onMove(dragged, lane.id); setDragged(null); setOver(null);}}>
        {inLane.length === 0 && <KanbanEmptyState message="Nothing here" />}
        {inLane.map(task => <WorkItemKanbanCard key={task.id} variant="interactive" isSelected={task.id === openId} isDragging={task.id === dragged}
          draggable onDragStart={() => setDragged(task.id)} onDragEnd={() => {setDragged(null); setOver(null);}} onClick={event => {if (isOnCard(event)) onOpen(task.id);}}
          displayId={task.id} title={task.title} client={task.project} points={[progress(task), `${task.points} pts`].filter(Boolean).join(' · ')}
          priority={task.priority === 'urgent' || task.priority === 'high' ? <Status of={priorityStatuses} value={task.priority} variant="badge" size="sm" /> : undefined}
          tags={task.tag ? <KanbanCardTag>{task.tag}</KanbanCardTag> : undefined}
          assignee={<Avatar size="sm" name={task.who} />}
          menu={<MenuTrigger>
            <KanbanCardMenuButton label={`Actions for ${task.title}`} />
            <Menu aria-label={`Actions for ${task.title}`} onAction={key => key === 'open' ? onOpen(task.id) : onMove(task.id, key as Lane)}>
              <MenuItem id="open">Open</MenuItem>
              {LANES.filter(({id}) => id !== task.lane).map(({id, name}) => <MenuItem key={id} id={id}>Move to {name}</MenuItem>)}
            </Menu>
          </MenuTrigger>}
        />)}
      </KanbanColumn>;
    })}
  </KanbanBoard>;
}

export function TaskList({tasks, onOpen}: Pick<BoardProps, 'tasks' | 'onOpen'>) {
  return <div className="flex flex-col gap-5">{LANES.map(lane => {
    const inLane = tasks.filter(task => task.lane === lane.id);
    return inLane.length > 0 && <ListRowGroup key={lane.id} label={lane.name} count={inLane.length}>
      <ListView aria-label={lane.name} selectionMode="none" onAction={key => onOpen(String(key))}>
        {inLane.map(task => <ListRow key={task.id} id={task.id} textValue={task.title} leading={{kind: 'status', category: lane.icon}} title={task.title} subtitle={`${task.id} · ${task.project}`}
          trailing={<Avatar size="md" name={task.who} />} />)}
      </ListView>
    </ListRowGroup>;
  })}</div>;
}
