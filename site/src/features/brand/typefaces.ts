type Typeface = {id: string; label: string; family: string; category: string};

export const typefaces: readonly Typeface[] = [
  {id:'bricolage', label:'Bricolage Grotesque', family:'var(--font-landing-display), system-ui, sans-serif', category:'Expressive sans'},
  {id:'inter', label:'Inter', family:'var(--font-inter, "Inter Variable"), system-ui, sans-serif', category:'Interface sans'},
  {id:'dm-sans', label:'DM Sans', family:'var(--font-dm-sans), system-ui, sans-serif', category:'Geometric sans'},
  {id:'instrument-serif', label:'Instrument Serif', family:'var(--font-instrument-serif), Georgia, serif', category:'Editorial serif'},
  {id:'georgia', label:'Georgia', family:'Georgia, "Times New Roman", serif', category:'Classic serif'},
  {id:'system', label:'System UI', family:'system-ui, sans-serif', category:'Native sans'},
  {id:'mono', label:'System Mono', family:'var(--font-mono), monospace', category:'Monospace'},
];

export function findTypeface(id: string) {
  return typefaces.find(font => font.id === id);
}
