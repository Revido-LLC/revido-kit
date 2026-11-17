'use client';

import {useEffect, useState} from 'react';
import {
  Avatar, Badge, Button, ColorPicker, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Icon, Input, Label, NumberField, SegmentedControl, Switch, TextField,
} from '@revido-llc/kit';
import {Maximize2, Minimize2, Moon, SwatchBook, Sun} from 'lucide-react';
import { createTheme, themeVariables, type ThemeInput, type Mode } from '@revido-llc/kit/tokens';

// A localStorage-backed brand guide covering everything the Kit can be themed
// with (see createTheme: brand/gray/error/warning/success/info colors,
// control/card/dialog radii, density, font + features), with a live preview
// rendered from the real token engine (themeVariables on a scoped container).
// Controlled API so it can be mounted from any composer.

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
  fontFeatures: boolean;
  notes: string;
}
export const BRAND_STORAGE_KEY = 'revido-kit-brand';
export const DEFAULT_GUIDE: BrandGuide = {
  name: '', brand: '', gray: '', error: '', warning: '', success: '', info: '',
  radiusControl: 6, radiusCard: 8, radiusDialog: 10,
  density: 'balanced', fontSans: '', fontFeatures: true, notes: '',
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
    radiusControl: clampNum(v.radiusControl, 0, 16, 6),
    radiusCard: clampNum(v.radiusCard, 0, 24, 8),
    radiusDialog: clampNum(v.radiusDialog, 0, 28, 10),
    density,
    fontSans: typeof v.fontSans === 'string' ? v.fontSans.trim().slice(0, 140) : '',
    fontFeatures: typeof v.fontFeatures === 'boolean' ? v.fontFeatures : true,
    notes: typeof v.notes === 'string' ? v.notes.trim().slice(0, 600) : '',
  };
  const untouched =
    !guide.name && !guide.brand && !guide.gray && !guide.error && !guide.warning && !guide.success && !guide.info &&
    guide.radiusControl === 6 && guide.radiusCard === 8 && guide.radiusDialog === 10 &&
    guide.density === 'balanced' && !guide.fontSans && guide.fontFeatures && !guide.notes;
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
  overrides.font = { features: guide.fontFeatures ? '"cv11", "ss01"' : 'normal', ...(guide.fontSans ? { sans: guide.fontSans } : {}) };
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
  if (guide.fontSans) parts.push(`font ${guide.fontSans}`);
  if (guide.notes) parts.push(`voice: ${guide.notes}`);
  return `Brand guide (applies to the whole page): ${parts.join('; ')}.`;
}

// Display defaults for fields left untouched (the editor falls back to the Kit's own defaults).
const SHOWN = { brand: '#4460E6', gray: '#E7E5E0', error: '#C2410C', warning: '#CA8A04', success: '#15803D', info: '#2563EB' } as const;
const PRESETS: Record<keyof typeof SHOWN, string[]> = {
  brand: ['#4460E6', '#16A34A', '#C2410C', '#7E22CE', '#B91C1C', '#0F172A'],
  gray: ['#E7E5E0', '#EDECEA', '#D6D3CE', '#1B1E24'],
  error: ['#C2410C', '#B91C1C', '#9F1239'],
  warning: ['#CA8A04', '#B45309', '#A16207'],
  success: ['#15803D', '#16A34A', '#0F766E'],
  info: ['#2563EB', '#1D4ED8', '#0F766E'],
};
const DENSITY_OPTIONS = [
  { value: 'compact', label: 'Compact' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'comfortable', label: 'Comfortable' },
] as const;
const MODE_OPTIONS = [
  { value: 'light' as const, label: 'Light', leading: { kind: 'icon' as const, icon: <Sun /> } },
  { value: 'dark' as const, label: 'Dark', leading: { kind: 'icon' as const, icon: <Moon /> } },
];

export interface BrandGuideDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  value: BrandGuide | null;
  onChange: (brand: BrandGuide | null) => void;
}

export function BrandGuideDialog({ isOpen, onOpenChange, value, onChange }: BrandGuideDialogProps) {
  const [draft, setDraft] = useState<BrandGuide>(value ?? DEFAULT_GUIDE);
  const [fullscreen, setFullscreen] = useState(false);
  const [mode, setMode] = useState<Mode>('light');
  useEffect(() => {
    if (isOpen) setDraft(value ?? DEFAULT_GUIDE);
  }, [isOpen, value]);
  const set = (patch: Partial<BrandGuide>) => setDraft(d => ({ ...d, ...patch }));
  const save = () => { onChange(sanitizeBrandGuide(draft)); onOpenChange(false) };
  const previewVars = themeVariables(themeFromGuide(draft), mode) as React.CSSProperties;

  const colorField = (key: keyof typeof SHOWN, label: string) => (
    <div className="flex items-center justify-between gap-3" key={key}>
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-foreground-secondary" aria-hidden="true">{draft[key] || SHOWN[key]}</span>
        <ColorPicker aria-label={`${label} color`} value={draft[key] || SHOWN[key]} onChange={hex => set({ [key]: hex } as Partial<BrandGuide>)} presets={PRESETS[key]} />
      </div>
    </div>
  );

  return (
    <Dialog size={fullscreen ? 'full' : 'xl'} isOpen={isOpen} onOpenChange={onOpenChange}>
      <DialogHeader className="flex-row items-start justify-between">
        <div className="flex flex-col gap-1">
          <DialogTitle>Brand guide</DialogTitle>
          <DialogDescription>Every design token the Kit supports, saved on this device and applied to every page you generate.</DialogDescription>
        </div>
        <Button variant="ghost" size="icon" aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} title={fullscreen ? 'Exit full screen' : 'Full screen'} onPress={() => setFullscreen(f => !f)}>
          <Icon as={fullscreen ? Minimize2 : Maximize2} />
        </Button>
      </DialogHeader>
      <DialogBody className="grid gap-8 overflow-y-auto md:grid-cols-[minmax(0,1fr)_minmax(16rem,24rem)]">
        <div className="flex flex-col gap-6">
          <section aria-label="Brand colors" className="flex flex-col gap-3">
            <Label>Brand · colors</Label>
            <TextField label="Brand name" value={draft.name} onChange={name => set({ name })} placeholder="Acme Co." />
            <div className="grid gap-2 sm:grid-cols-2">
              {colorField('brand', 'Accent')}
              {colorField('gray', 'Neutral')}
              {colorField('error', 'Error')}
              {colorField('warning', 'Warning')}
              {colorField('success', 'Success')}
              {colorField('info', 'Info')}
            </div>
          </section>
          <section aria-label="Shape and density" className="flex flex-col gap-3">
            <Label>Shape · density</Label>
            <div className="grid grid-cols-3 gap-3">
              <NumberField label="Control radius (px)" minValue={0} maxValue={16} step={1} value={draft.radiusControl} onChange={radiusControl => set({ radiusControl: clampNum(radiusControl, 0, 16, 6) })} size="compact" />
              <NumberField label="Card radius (px)" minValue={0} maxValue={24} step={1} value={draft.radiusCard} onChange={radiusCard => set({ radiusCard: clampNum(radiusCard, 0, 24, 8) })} size="compact" />
              <NumberField label="Dialog radius (px)" minValue={0} maxValue={28} step={1} value={draft.radiusDialog} onChange={radiusDialog => set({ radiusDialog: clampNum(radiusDialog, 0, 28, 10) })} size="compact" />
            </div>
            <SegmentedControl aria-label="Density" size="sm" value={draft.density} onChange={(density: BrandGuide['density']) => set({ density })} options={[...DENSITY_OPTIONS]} />
          </section>
          <section aria-label="Type" className="flex flex-col gap-3">
            <Label>Type</Label>
            <TextField label="Font family" value={draft.fontSans} onChange={fontSans => set({ fontSans })} placeholder='"Geist", system-ui, sans-serif' description="Leave empty for Inter. Load the font yourself with @font-face; the Kit just consumes the family name." />
            <div className="flex items-center justify-between gap-3">
              <Label>Inter features <span className="text-foreground-tertiary">(cv11, ss01)</span></Label>
              <Switch isSelected={draft.fontFeatures} onChange={fontFeatures => set({ fontFeatures })} aria-label="Enable Inter font features" />
            </div>
          </section>
          <section aria-label="Voice" className="flex flex-col gap-3">
            <Label>Voice</Label>
            <TextField multiline label="Style notes" value={draft.notes} onChange={notes => set({ notes })} placeholder="Voice, density, imagery — anything the composer should keep in mind." />
          </section>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Label>Preview</Label>
            <SegmentedControl aria-label="Preview mode" size="sm" iconOnly value={mode} onChange={(next: Mode) => setMode(next)} options={MODE_OPTIONS} />
          </div>
          <div
            className="flex h-full min-h-80 flex-col justify-center gap-4 rounded-(--radius-card) border border-(--border) bg-(--background) p-5 text-(--foreground) [--font-sans:var(--font-inter)]"
            style={{ ...previewVars, fontFamily: 'var(--font-sans)' }}
            data-preview-mode={mode}
          >
            <div className="flex items-center gap-3">
              <Avatar name={draft.name || 'Acme Co'} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold tracking-tight">{draft.name || 'Acme Co.'}</p>
                <p className="text-xs text-(--foreground-secondary)">Design systems for the curious</p>
              </div>
            </div>
            <Input placeholder="Search projects…" aria-label="Search projects" />
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm">Start free</Button>
              <Button size="sm" variant="outline">Book a demo</Button>
              <Badge tone="success">Live</Badge>
              <Badge tone="warning">Beta</Badge>
              <Badge tone="info">New</Badge>
            </div>
          </div>
          <p className="text-xs text-foreground-secondary">Rendered from the Kit's own token engine as you edit — colors, radius, density and type all update live.</p>
        </div>
      </DialogBody>
      <DialogFooter>
        {value && <Button variant="ghost" onPress={() => { onChange(null); onOpenChange(false) }}>Clear guide</Button>}
        <DialogClose />
        <Button onPress={save}>Save guide</Button>
      </DialogFooter>
    </Dialog>
  );
}
