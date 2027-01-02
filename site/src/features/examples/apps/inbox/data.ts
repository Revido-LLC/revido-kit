const hanna = {name: 'Hanna Vos', email: 'hanna@example.com'};
export const club = {name: 'Riverside Hiking Club', email: 'club@example.org'};
export const trailhead = {name: 'Trailhead', email: 'hello@trailhead.example', isMe: true};
export const contacts = [hanna, club, {name: 'Tom Okafor', email: 'tom@example.com'}, {name: 'Ana Lima', email: 'ana@example.net'}];

export type Channel = 'chat' | 'email';
type Tone = 'category-1' | 'category-2' | 'category-3' | 'category-4';
export type Folder = 'inbox' | 'snoozed' | 'archive';
export interface Item {id: string; name: string; company?: boolean; channel: Channel; time: string; preview: string; label?: [string, Tone]; reply?: {text: string; value?: string}; owner?: string; folder: Folder; unread?: boolean; address: string}

export const PEOPLE = ['Milan Peters', 'Ines Costa'] as const;
export const ITEMS: Item[] = [
  {id: 'hanna', name: 'Hanna Vos', channel: 'chat', time: '10:32', preview: 'Is there a place for me?', label: ['Hike', 'category-1'], reply: {text: 'A place on Saturday, with snowshoes', value: '€84.50'}, owner: 'Milan Peters', folder: 'inbox', address: '+31 20 555 0142'},
  {id: 'club', name: 'Riverside Hiking Club', company: true, channel: 'email', time: '09:41', preview: 'Spring hike for twelve people', label: ['Quote', 'category-2'], reply: {text: 'Quote with two dates', value: '€1,284.00'}, owner: 'Ines Costa', unread: true, folder: 'inbox', address: 'club@example.org'},
  {id: 'tom', name: 'Tom Okafor', channel: 'chat', time: '09:05', preview: 'Where do we meet on Thursday?', label: ['Hike', 'category-1'], reply: {text: 'The meeting point'}, unread: true, folder: 'inbox', address: '+31 20 555 0177'},
  {id: 'ana', name: 'Ana Lima', channel: 'email', time: 'Yesterday', preview: 'Invoice for the group hike', label: ['Billing', 'category-3'], owner: 'Milan Peters', folder: 'inbox', address: 'ana@example.net'},
  {id: 'sam', name: 'Sam Reyes', channel: 'chat', time: 'Yesterday', preview: 'Thanks, it was a lovely day.', folder: 'inbox', address: '+31 20 555 0119'},
  {id: 'noor', name: 'Noor Haddad', channel: 'email', time: 'Mon', preview: 'Do you rent out snowshoes?', label: ['Rental', 'category-4'], owner: 'Ines Costa', folder: 'inbox', address: 'noor@example.com'},
];

/** The prepared answers in full, per conversation. */
export const replies: Record<string, string> = {
  hanna: 'Hi Hanna, yes, there is a place for you on Saturday. The hike and the snowshoes cost €84.50 together. We start at 09:00 at the lake.',
  club: 'Hi Joris,\n\nA guide can take all twelve people on Tuesday 2 or Thursday 4 March. The total is €1,284.00, lunch included.\n\nWhich day suits the club best?\n\nKind regards,\nInes',
  tom: 'Hi Tom, we meet at the parking place next to the lake, at 08:30. Your guide waits there with a blue flag.',
};
