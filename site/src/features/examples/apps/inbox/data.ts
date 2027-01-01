const hanna = {name: 'Hanna Vos', email: 'hanna@example.com'};
export const club = {name: 'Riverside Cycling Club', email: 'club@example.org'};
export const workshop = {name: 'Spoke Workshop', email: 'hello@spoke.example', isMe: true};
export const contacts = [hanna, club, {name: 'Tom Okafor', email: 'tom@example.com'}, {name: 'Ana Lima', email: 'ana@example.net'}];

export type Channel = 'chat' | 'email';
type Tone = 'category-1' | 'category-2' | 'category-3' | 'category-4';
export type Folder = 'inbox' | 'snoozed' | 'archive';
export interface Item {id: string; name: string; company?: boolean; channel: Channel; time: string; preview: string; label?: [string, Tone]; reply?: {text: string; value?: string}; owner?: string; folder: Folder; unread?: boolean; address: string}

export const PEOPLE = ['Milan Peters', 'Ines Costa'] as const;
export const ITEMS: Item[] = [
  {id: 'hanna', name: 'Hanna Vos', channel: 'chat', time: '10:32', preview: 'Is my bike ready today?', label: ['Repair', 'category-1'], reply: {text: 'Chain and brake pads replaced', value: '€\u00a084.50'}, owner: 'Milan Peters', folder: 'inbox', address: '+31 20 555 0142'},
  {id: 'club', name: 'Riverside Cycling Club', company: true, channel: 'email', time: '09:41', preview: 'Spring check for twelve bikes', label: ['Quote', 'category-2'], reply: {text: 'Quote with two dates', value: '€\u00a01,284.00'}, owner: 'Ines Costa', unread: true, folder: 'inbox', address: 'club@example.org'},
  {id: 'tom', name: 'Tom Okafor', channel: 'chat', time: '09:05', preview: 'My rear wheel clicks when I ride uphill', label: ['Repair', 'category-1'], reply: {text: 'Free check on Thursday'}, unread: true, folder: 'inbox', address: '+31 20 555 0177'},
  {id: 'ana', name: 'Ana Lima', channel: 'email', time: 'Yesterday', preview: 'Invoice for the new saddle', label: ['Billing', 'category-3'], owner: 'Milan Peters', folder: 'inbox', address: 'ana@example.net'},
  {id: 'sam', name: 'Sam Reyes', channel: 'chat', time: 'Yesterday', preview: 'Thanks, it rides like new!', folder: 'inbox', address: '+31 20 555 0119'},
  {id: 'noor', name: 'Noor Haddad', channel: 'email', time: 'Mon', preview: 'Do you rent out cargo bikes?', label: ['Rental', 'category-4'], owner: 'Ines Costa', folder: 'inbox', address: 'noor@example.com'},
];

/** The prepared answers in full, per conversation. */
export const replies: Record<string, string> = {
  hanna: 'Hi Hanna, your bike is ready. We replaced the chain and both brake pads. The total is €\u00a084.50. You can collect it today until 18:00.',
  club: 'Hi Joris,\n\nWe can check all twelve bikes on Tuesday 3 or Thursday 5 March. The total is €\u00a01,284.00, small parts included.\n\nWhich day suits the club best?\n\nKind regards,\nInes',
  tom: 'Hi Tom, that sounds like a loose spoke. Can you bring the bike on Thursday? The check is free.',
};
