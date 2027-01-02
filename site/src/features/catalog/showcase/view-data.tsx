import {Icon, statusOption, type OptionLeading} from '@revido/kit';
import {CalendarDays, Columns3, Flag, LayoutList, Text, UserRound} from 'lucide-react';

const icon = (glyph: typeof Flag): OptionLeading => ({kind: 'icon', icon: <Icon as={glyph} />});

export const LAYOUTS = [{id: 'board', label: 'Board', leading: icon(Columns3)}, {id: 'list', label: 'List', leading: icon(LayoutList)}];
export const SORTS = [
  {id: 'due', label: 'Due date', leading: icon(CalendarDays)},
  {id: 'priority', label: 'Priority', leading: icon(Flag)},
  {id: 'owner', label: 'Owner', leading: icon(UserRound)},
  {id: 'name', label: 'Name', leading: icon(Text)},
];
export const STATUSES = [
  statusOption('todo', 'To do', 'todo'),
  statusOption('doing', 'In progress', 'in-progress'),
  statusOption('review', 'In review', 'in-review'),
  statusOption('done', 'Done', 'done'),
];
export const PEOPLE = ['Nora Lind', 'Ben Achterberg', 'Tomas Reyes', 'Priya Nair'];
