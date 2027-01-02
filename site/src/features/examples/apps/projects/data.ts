import {defineStatuses} from '@revido/kit';

export const taskStatuses = defineStatuses({
  todo: {label: 'To do', category: 'todo'},
  doing: {label: 'In progress', category: 'in-progress'},
  review: {label: 'In review', category: 'in-review'},
  done: {label: 'Done', category: 'done'},
});
export type Lane = 'todo' | 'doing' | 'review' | 'done';
export const LANES = [
  {id: 'todo', name: 'To do', icon: 'todo'},
  {id: 'doing', name: 'In progress', icon: 'in-progress'},
  {id: 'review', name: 'In review', icon: 'in-review'},
  {id: 'done', name: 'Done', icon: 'done'},
] as const satisfies readonly {id: Lane; name: string; icon: string}[];

export const PRIORITIES = [
  {id: 'none', label: 'No priority'}, {id: 'low', label: 'Low'}, {id: 'medium', label: 'Medium'}, {id: 'high', label: 'High'}, {id: 'urgent', label: 'Urgent'},
] as const;
/** The two priorities that a card shows. */
export const priorityStatuses = defineStatuses({high: {label: 'High', tone: 'warning'}, urgent: {label: 'Urgent', tone: 'danger'}});
export type Priority = typeof PRIORITIES[number]['id'];
export const PEOPLE = ['Nora Lind', 'Ben Achterberg', 'Priya Nair', 'Tomas Reyes'] as const;
export const PROJECTS = ['Map', 'Routes', 'Packing', 'Journal'] as const;

export interface Step {id: string; text: string; done: boolean}
export interface Comment {id: string; who: string; when: string; text: string}
export interface Task {
  id: string; title: string; lane: Lane; project: string; who: string; points: number;
  priority: Priority; tag?: string; text: string; steps: Step[]; comments: Comment[];
}

const steps = (done: number, ...texts: string[]): Step[] => texts.map((text, index) => ({id: String(index), text, done: index < done}));
const task = (id: number, title: string, lane: Lane, project: string, who: string, points: number, rest: Partial<Task> = {}): Task =>
  ({id: `TRL-${id}`, title, lane, project, who, points, priority: 'none', text: '', steps: [], comments: [], ...rest});

export const TASKS: Task[] = [
  task(48, 'Trail conditions on the map', 'todo', 'Map', 'Nora Lind', 5, {tag: 'Feature', text: 'Hikers report mud, snow and fallen trees. Show the newest reports as a color on the path.', steps: steps(0, 'Agree on the four colors', 'Draw the layer', 'Explain it in the legend')}),
  task(51, 'Ask before deleting a saved route', 'todo', 'Routes', 'Ben Achterberg', 2, {priority: 'medium', text: 'Two people lost a route last week. Ask first, or offer to bring it back.'}),
  task(52, 'Dutch translation for the gear list', 'todo', 'Packing', 'Priya Nair', 3, {steps: steps(1, 'Collect the words', 'Translate', 'Check on a small phone')}),
  task(39, 'Offline maps for a whole region', 'doing', 'Map', 'Tomas Reyes', 8, {
    priority: 'urgent', tag: 'Feature', text: 'People lose their connection above the tree line. Let them save a region before they leave, with its size up front.',
    steps: steps(2, 'Choose a region on the map', 'Show the download size', 'Continue after a lost connection', 'Delete a saved region'),
    comments: [{id: 'c1', who: 'Nora Lind', when: '09:12', text: 'The size is clear now. Can we round it to whole megabytes?'}, {id: 'c2', who: 'Tomas Reyes', when: '09:40', text: 'Done. Continuing a download is next.'}],
  }),
  task(44, 'Share a route with a link', 'doing', 'Routes', 'Nora Lind', 3, {priority: 'medium', steps: steps(1, 'Make the link', 'Show the route without an account')}),
  task(41, 'Elevation chart jumps on small phones', 'review', 'Routes', 'Ben Achterberg', 2, {priority: 'high', tag: 'Bug', text: 'The chart changes height while it loads. Keep its room free.', comments: [{id: 'c1', who: 'Priya Nair', when: 'Yesterday', text: 'Looks steady on my phone.'}]}),
  task(36, 'Faster search for huts and campsites', 'review', 'Map', 'Priya Nair', 5, {steps: steps(3, 'Search names', 'Search places nearby', 'Keep the last five')}),
  task(30, 'Sign in with a passkey', 'done', 'Journal', 'Tomas Reyes', 5),
  task(28, 'Photo upload from the trail', 'done', 'Journal', 'Nora Lind', 3, {tag: 'Feature'}),
  task(25, 'Weight of the whole backpack', 'done', 'Packing', 'Priya Nair', 2),
];

export interface News {id: string; who: string; text: string; when: string; task: string}
export const NEWS: News[] = [
  {id: 'n1', who: 'Tomas Reyes', text: 'asked you something about offline maps', when: '09:12', task: 'TRL-39'},
  {id: 'n2', who: 'Ben Achterberg', text: 'wants a review of the elevation chart', when: '08:47', task: 'TRL-41'},
  {id: 'n3', who: 'Priya Nair', text: 'finished all steps of the faster search', when: 'Yesterday', task: 'TRL-36'},
];
/** Points finished per week, oldest first. */
export const WEEKS = [['9 Nov', 14], ['16 Nov', 19], ['23 Nov', 11], ['30 Nov', 22], ['7 Dec', 17], ['14 Dec', 26]] as const;
