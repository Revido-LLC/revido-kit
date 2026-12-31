import {createTheme, type Mode, type ThemeInput} from '@revido/kit/tokens';
import {findTypeface} from './typefaces';

export interface BrandGuide {
  name: string;
  brand: string;
  gray: string;
  error: string;
  warning: string;
  success: string;
  info: string;
  radiusControl: number;
  radiusCard: number;
  radiusDialog: number;
  density: 'compact' | 'balanced' | 'comfortable';
  fontSans: string;
  fontHeading: string;
  fontFeatures: boolean;
  notes: string;
  previewMode?: Mode;
}
export const BRAND_STORAGE_KEY = 'revido-kit-brand';
export const DEFAULT_GUIDE: BrandGuide = {
  name: '', brand: '', gray: '', error: '', warning: '', success: '', info: '',
  radiusControl: 8, radiusCard: 12, radiusDialog: 16,
  density: 'balanced', fontSans: '', fontHeading: '', fontFeatures: true, notes: '',
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const pickHex = (x: unknown): string => (typeof x === 'string' && HEX.test(x) ? x.toUpperCase() : '');
const clampNum = (x: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof x === 'number' ? x : Number(x);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

// The first cut of this editor stored {name, accent, radius, notes}.
function migrateLegacy(v: Record<string, unknown>): BrandGuide | null {
  const name = typeof v.name === 'string' ? v.name.trim().slice(0, 80) : '';
  const brand = pickHex(v.accent);
  const notes = typeof v.notes === 'string' ? v.notes.trim().slice(0, 600) : '';
  if (!name && !brand && !notes) return null;
  const radius = v.radius === 'sharp' ? {radiusControl: 0, radiusCard: 0, radiusDialog: 2} : v.radius === 'round' ? {radiusControl: 12, radiusCard: 18, radiusDialog: 22} : {};
  return { ...DEFAULT_GUIDE, name, brand, notes, ...radius };
}

export function sanitizeBrandGuide(input: unknown): BrandGuide | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const v = input as Record<string, unknown>;
  if ('accent' in v && !('brand' in v)) return migrateLegacy(v);
  const density = v.density === 'compact' || v.density === 'comfortable' ? v.density : 'balanced';
  const guide: BrandGuide = {
    name: typeof v.name === 'string' ? v.name.trim().slice(0, 80) : '',
    brand: pickHex(v.brand),
    gray: pickHex(v.gray),
    error: pickHex(v.error),
    warning: pickHex(v.warning),
    success: pickHex(v.success),
    info: pickHex(v.info),
    radiusControl: clampNum(v.radiusControl, 0, 16, DEFAULT_GUIDE.radiusControl),
    radiusCard: clampNum(v.radiusCard, 0, 24, DEFAULT_GUIDE.radiusCard),
    radiusDialog: clampNum(v.radiusDialog, 0, 28, DEFAULT_GUIDE.radiusDialog),
    density,
    fontSans: typeof v.fontSans === 'string' ? v.fontSans.trim().slice(0, 140) : '',
    fontHeading: typeof v.fontHeading === 'string' ? findTypeface(v.fontHeading)?.id ?? '' : '',
    fontFeatures: typeof v.fontFeatures === 'boolean' ? v.fontFeatures : true,
    notes: typeof v.notes === 'string' ? v.notes.trim().slice(0, 600) : '',
  };
  if (v.previewMode === 'light' || v.previewMode === 'dark') guide.previewMode = v.previewMode;
  const untouched =
    !guide.name && !guide.brand && !guide.gray && !guide.error && !guide.warning && !guide.success && !guide.info &&
    guide.radiusControl === DEFAULT_GUIDE.radiusControl && guide.radiusCard === DEFAULT_GUIDE.radiusCard && guide.radiusDialog === DEFAULT_GUIDE.radiusDialog &&
    guide.density === 'balanced' && !guide.fontSans && !guide.fontHeading && guide.fontFeatures && !guide.notes && !guide.previewMode;
  return untouched ? null : guide;
}

export function loadBrandGuide(): BrandGuide | null {
  try {
    return sanitizeBrandGuide(JSON.parse(localStorage.getItem(BRAND_STORAGE_KEY) ?? 'null'));
  } catch {
    return null;
  }
}

export function saveBrandGuide(guide: BrandGuide | null): void {
  try {
    if (guide) localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(guide));
    else localStorage.removeItem(BRAND_STORAGE_KEY);
  } catch { /* Storage is optional. */ }
}

/** The kit theme input for a guide, used by the live preview (and the model prompt). */
export function themeFromGuide(guide: BrandGuide): ThemeInput {
  const overrides: Parameters<typeof createTheme>[0] = { name: guide.name.trim() || 'brand' };
  const colors: Partial<Record<'brand' | 'gray' | 'error' | 'warning' | 'success' | 'info', string>> = {};
  if (guide.brand) colors.brand = guide.brand;
  if (guide.gray) colors.gray = guide.gray;
  if (guide.error) colors.error = guide.error;
  if (guide.warning) colors.warning = guide.warning;
  if (guide.success) colors.success = guide.success;
  if (guide.info) colors.info = guide.info;
  if (Object.keys(colors).length > 0) overrides.colors = colors;
  overrides.radius = { control: guide.radiusControl, card: guide.radiusCard, dialog: guide.radiusDialog };
  overrides.density = guide.density;
  const bodyTypeface = findTypeface(guide.fontSans);
  const interFeatures = guide.fontFeatures && (!bodyTypeface || bodyTypeface.id === 'inter');
  overrides.font = {features: interFeatures ? '"cv11", "ss01"' : 'normal'};
  if (guide.fontSans) overrides.font.sans = bodyTypeface?.family ?? guide.fontSans;
  return createTheme(overrides);
}

/** A compact instruction appended to the generation prompt. Empty when no guide is set. */
export function brandPromptSuffix(guide: BrandGuide | null): string {
  if (!guide) return '';
  const parts: string[] = [];
  if (guide.name) parts.push(`brand name "${guide.name}"`);
  if (guide.brand) parts.push(`accent ${guide.brand}`);
  if (guide.gray) parts.push(`neutral ${guide.gray}`);
  for (const [key, label] of [['error', 'error'], ['warning', 'warning'], ['success', 'success'], ['info', 'info']] as const) {
    const value = guide[key];
    if (value) parts.push(`${label} ${value}`);
  }
  parts.push(`corners ${guide.radiusControl}px control / ${guide.radiusCard}px card / ${guide.radiusDialog}px dialog`);
  if (guide.density !== 'balanced') parts.push(`density ${guide.density}`);
  if (guide.fontHeading) parts.push(`heading font ${findTypeface(guide.fontHeading)?.label ?? guide.fontHeading}`);
  if (guide.fontSans) parts.push(`body font ${findTypeface(guide.fontSans)?.label ?? guide.fontSans}`);
  if (guide.previewMode) parts.push(`${guide.previewMode} theme`);
  if (guide.notes) parts.push(`voice: ${guide.notes}`);
  return `Brand guide (applies to the whole page): ${parts.join('; ')}.`;
}
