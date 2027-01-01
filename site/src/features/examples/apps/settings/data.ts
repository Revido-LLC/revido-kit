export interface Studio {name: string; email: string; phone: string; website: string; vat: string; about: string; language: string; color: string}
export const STUDIO: Studio = {name: 'Petal & Stem', email: 'hello@petalstem.example', phone: '+31205550166', website: 'petalstem.example', vat: 'NL001234567B01', about: 'Flowers, and classes for beginners.', language: 'en', color: '#B5542F'};
export const LANGUAGES = [{id: 'en', label: 'English'}, {id: 'nl', label: 'Dutch'}, {id: 'de', label: 'German'}, {id: 'fr', label: 'French'}, {id: 'es', label: 'Spanish'}];

/** One sentence per field that says how to repair it. Nothing when the form can be saved. */
export function problemsOf(studio: Studio): Partial<Record<keyof Studio, string>> {
  return Object.fromEntries(Object.entries({
    name: studio.name.trim().length < 2 && 'Write the name customers know.',
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studio.email) && 'An email address looks like name@studio.example.',
    website: studio.website !== '' && !/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(studio.website) && 'Leave out https:// and spaces, like studio.example.',
    vat: studio.vat !== '' && !/^[A-Z]{2}[A-Z0-9]{8,12}$/.test(studio.vat) && 'Two letters for the country, then 8 to 12 characters.',
    about: studio.about.length > 160 && `Use at most 160 letters. Now there are ${studio.about.length}.`,
  }).filter(([, problem]) => problem));
}

export const ROLES = [{id: 'owner', label: 'Owner'}, {id: 'teacher', label: 'Teacher'}, {id: 'helper', label: 'Helper'}];
export interface Member {id: string; name: string; email: string; role: string; invited?: boolean}
export const MEMBERS: Member[] = [
  {id: 'vera', name: 'Vera Lindholm', email: 'vera@petalstem.example', role: 'owner'},
  {id: 'idris', name: 'Idris Cole', email: 'idris@petalstem.example', role: 'teacher'},
  {id: 'mei', name: 'Mei Tanaka', email: 'mei@petalstem.example', role: 'teacher'},
  {id: 'ruben', name: 'ruben@example.com', email: 'Invited yesterday', role: 'helper', invited: true},
];

export const PLANS = [
  {id: 'solo', name: 'Solo', text: 'One person and 2 coolers', price: 12, seats: 1},
  {id: 'studio', name: 'Studio', text: 'Up to 8 people and 6 coolers', price: 39, seats: 8},
  {id: 'school', name: 'School', text: 'Up to 30 people, classes and bookings', price: 89, seats: 30},
] as const;
export type PlanId = typeof PLANS[number]['id'];
export const NOTICES = [
  {id: 'done', title: 'A bouquet is delivered', text: 'With the name of the person who took it.'},
  {id: 'warm', title: 'A cooler is too warm', text: 'Always sent, to keep the flowers fresh.', locked: true},
  {id: 'class', title: 'Somebody books a class', text: 'With the name and the number of people.'},
  {id: 'week', title: 'The week in numbers', text: 'Every Monday morning.'},
];
