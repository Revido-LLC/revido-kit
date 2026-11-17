import { describe, expect, it } from 'vitest';
import { DEFAULT_GUIDE, brandPromptSuffix, sanitizeBrandGuide, themeFromGuide } from './brand-guide';

describe('sanitizeBrandGuide', () => {
  it('drops the guide when it is completely default', () => {
    expect(sanitizeBrandGuide(null)).toBeNull();
    expect(sanitizeBrandGuide({})).toBeNull();
    expect(sanitizeBrandGuide(DEFAULT_GUIDE)).toBeNull();
  });

  it('keeps valid overrides and clamps radii', () => {
    expect(sanitizeBrandGuide({ name: ' Acme ', brand: '#a1b2c3', radiusControl: 99, radiusDialog: -4 })).toMatchObject({ name: 'Acme', brand: '#A1B2C3', radiusControl: 16, radiusDialog: 0 });
  });

  it('rejects bad hex and unknown density', () => {
    expect(sanitizeBrandGuide({ brand: 'skyblue', density: 'spacious' })).toBeNull();
  });

  it('migrates the legacy editor shape', () => {
    expect(sanitizeBrandGuide({ name: 'Acme', accent: '#a1b2c3', radius: 'round', notes: ' calm ' })).toEqual({ ...DEFAULT_GUIDE, name: 'Acme', brand: '#A1B2C3', notes: 'calm', radiusControl: 12, radiusCard: 18, radiusDialog: 22 });
  });
});

describe('themeFromGuide', () => {
  it('starts from the Kit defaults when untouched', () => {
    const theme = themeFromGuide({ ...DEFAULT_GUIDE, name: 'Acme' });
    expect(theme.name).toBe('Acme');
    expect(theme.radius).toEqual({ control: 6, card: 8, dialog: 10 });
    expect(theme.density).toBe('balanced');
  });

  it('threads guide overrides into the theme input', () => {
    const theme = themeFromGuide({ ...DEFAULT_GUIDE, name: 'Acme', brand: '#16A34A', density: 'compact', fontSans: '"Geist", system-ui, sans-serif', fontFeatures: false });
    expect(theme.colors.brand).toBe('#16A34A');
    expect(theme.density).toBe('compact');
    expect(theme.font.sans).toBe('"Geist", system-ui, sans-serif');
    expect(theme.font.features).toBe('normal');
  });
});

describe('brandPromptSuffix', () => {
  it('is empty without a guide', () => expect(brandPromptSuffix(null)).toBe(''));

  it('reads as one instruction with every touched field', () =>
    expect(brandPromptSuffix({ ...DEFAULT_GUIDE, name: 'Acme', brand: '#A1B2C3', radiusControl: 8, radiusCard: 12, radiusDialog: 14, notes: 'calm tables' }))
      .toBe('Brand guide (applies to the whole page): brand name "Acme"; accent #A1B2C3; corners 8px control / 12px card / 14px dialog; voice: calm tables.'));
});
