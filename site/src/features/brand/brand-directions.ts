import {DEFAULT_GUIDE, type BrandGuide} from './brand-model';

export const brandDirections = [
  {id: 'orbit', title: 'Orbit', description: 'Clear, cool, precise', accent: '#5749CC', neutral: '#E5E4F3', stage: '#B9ABFF', radius: [7, 12, 16], density: 'balanced'},
  {id: 'grove', title: 'Grove', description: 'Green, soft, spacious', accent: '#136F53', neutral: '#E4EBDF', stage: '#B8DB9F', radius: [12, 18, 22], density: 'comfortable'},
  {id: 'ember', title: 'Ember', description: 'Warm, sharp, editorial', accent: '#AA4825', neutral: '#EFE3DB', stage: '#F9B776', radius: [3, 6, 8], density: 'compact'},
] as const;

export function guideForDirection(direction: (typeof brandDirections)[number], current?: BrandGuide | null): BrandGuide {
  const [radiusControl, radiusCard, radiusDialog] = direction.radius;
  return {...DEFAULT_GUIDE, ...current, brand: direction.accent, gray: direction.neutral, radiusControl, radiusCard, radiusDialog, density: direction.density};
}

export const defaultBrandDirection = guideForDirection(brandDirections[0]);

export function matchingBrandDirection(guide: BrandGuide | null) {
  if (!guide) return undefined;
  return brandDirections.find(({accent, neutral, density, radius}) =>
    guide.brand === accent && guide.gray === neutral && guide.density === density &&
    guide.radiusControl === radius[0] && guide.radiusCard === radius[1] && guide.radiusDialog === radius[2]);
}

const accents = [
  [/\b(?:violet|purple|lilac|lavender|indigo)\b/i, '#6546C8'],
  [/\b(?:blue|cobalt|navy)\b/i, '#284DC4'],
  [/\bteal\b/i, '#08766E'],
  [/\b(?:green|forest|emerald|olive)\b/i, '#136F53'],
  [/\b(?:orange|coral|copper|terracotta)\b/i, '#AA4825'],
  [/\b(?:yellow|ochre|gold|mustard)\b/i, '#936100'],
  [/\b(?:pink|rose|magenta)\b/i, '#A02E66'],
  [/\b(?:red|burgundy|wine)\b/i, '#A0243C'],
  [/\b(?:monochrome|grayscale|charcoal)\b/i, '#414554'],
] as const;

export function guideFromDescription(description: string, current: BrandGuide): {guide: BrandGuide; applied: boolean} {
  const notes = description.trim();
  const direction = brandDirections.find(choice => new RegExp(`\\b${choice.id}\\b`, 'i').test(notes));
  const guide = direction ? guideForDirection(direction, current) : {...current};
  const neutral = /\bneutral(?:s| color)?\s*(?:to|=|:)?\s*(#[0-9a-f]{6})(?![0-9a-f])/i.exec(notes);
  const accentText = neutral ? notes.replace(neutral[0], '') : notes;
  const hex = /#[0-9a-f]{6}(?![0-9a-f])/i.exec(accentText);
  const accent = hex?.[0].toUpperCase() ?? accents.find(([color]) => color.test(notes))?.[1];
  const warm = /\b(?:warm|cream|ivory|sand|paper)\b/i.test(notes);
  const cool = /\b(?:cool|slate|crisp)\b/i.test(notes);
  if (accent) guide.brand = accent;
  if (neutral || warm || cool) guide.gray = neutral?.[1].toUpperCase() ?? (warm ? '#EEE4D7' : '#E2E6EF');

  const softer = /\b(?:round(?:er|ed)?|soft(?:er)?|pill)\b/i.test(notes);
  const sharper = /\b(?:sharp(?:er)?|square|angular)\b/i.test(notes);
  if (softer || sharper) {
    [guide.radiusControl, guide.radiusCard, guide.radiusDialog] = sharper ? [2, 4, 6] : [12, 18, 22];
  }

  const compact = /\b(?:compact|dense|tight)\b/i.test(notes);
  const spacious = /\b(?:airy|spacious|comfortable|roomy)\b/i.test(notes);
  if (compact || spacious) guide.density = compact ? 'compact' : 'comfortable';
  const mode = /\b(dark|light) (?:mode|theme|interface)\b/i.exec(notes)?.[1].toLowerCase();
  if (mode === 'dark' || mode === 'light') guide.previewMode = mode;
  guide.notes = notes;

  return {guide, applied: Boolean(direction || accent || neutral || warm || cool || softer || sharper || compact || spacious || mode)};
}
