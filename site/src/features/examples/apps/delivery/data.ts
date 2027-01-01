export interface Parcel {id: string; text: string}
export type Outcome = {kind: 'delivered'; to: string} | {kind: 'missed'; why: string};
export interface Stop {id: string; name: string; street: string; city: string; window: string; note?: string; phone: string; parcels: Parcel[]; outcome?: Outcome}
const parcels = (...texts: string[]) => texts.map((text, index): Parcel => ({id: String(index + 1), text}));
export const STOPS: Stop[] = [
  {id: 's1', name: 'Bakery Oven Nine', street: 'Mill Square 9', city: 'Eastharbor', window: '08:00 – 08:30', phone: '+31205550101', parcels: parcels('Table flowers, 12 pieces'), outcome: {kind: 'delivered', to: 'Handed over at the door'}},
  {id: 's2', name: 'Noor Haddad', street: 'Lantern Lane 41', city: 'Eastharbor', window: '08:30 – 09:30', phone: '+31205550102', parcels: parcels('Winter bouquet'), outcome: {kind: 'delivered', to: 'Neighbor, number 43'}},
  {id: 's3', name: 'Studio Birch', street: 'Canal Row 118', city: 'Eastharbor', window: '09:30 – 10:30', note: 'The bell is broken. Call when you are at the door.', phone: '+31205550103', parcels: parcels('Crate of tulips, 9 kg', 'Winter bouquet')},
  {id: 's4', name: 'Emil Sørensen', street: 'Tulip Court 7', city: 'Eastharbor', window: '10:00 – 11:00', phone: '+31205550104', parcels: parcels('Winter bouquet')},
  {id: 's5', name: 'Fern & Fable Books', street: 'Market Street 22', city: 'Eastharbor', window: '10:30 – 11:30', note: 'Use the door in the back street.', phone: '+31205550105', parcels: parcels('Crate of roses, 8 kg', 'Crate of roses, 7 kg', 'Card')},
  {id: 's6', name: 'Yara Costa', street: 'Orchard Road 65', city: 'Westbank', window: '11:30 – 12:30', phone: '+31205550106', parcels: parcels('Box of orchids')},
  {id: 's7', name: 'Dock 4 Coffee', street: 'Dock Road 4', city: 'Westbank', window: '12:00 – 13:00', phone: '+31205550107', parcels: parcels('Dried flowers, 4 kg', 'Glass vases, 10 kg')},
];
export const REASONS = [{id: 'nobody', title: 'Nobody is there', text: 'We try again tomorrow.'}, {id: 'address', title: 'The address is wrong', text: 'The office calls the customer.'}, {id: 'refused', title: 'They do not want it', text: 'It goes back to the sender.'}] as const;
export interface Note {id: string; out?: boolean; time: string; text: string}
export const NOTES: Note[] = [{id: 'n1', time: '07:42', text: 'Good morning, Sam. Dock Road has one lane today. Keep ten minutes extra.'}, {id: 'n2', out: true, time: '07:45', text: 'Thanks, I will go there last.'}];
export const QUICK = ['I am ten minutes late', 'The van is full', 'I need help with a heavy parcel'];
