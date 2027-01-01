// @vitest-environment jsdom
import {createElement} from 'react';
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {brandDirections, guideForDirection} from '../brand/brand-directions';
import {ThemePanel} from './theme-panel';

// The Kit's provider loads animation features with a dynamic import; let it land before jsdom goes away.
afterEach(async () => {
  cleanup();
  await vi.dynamicImportSettled();
  await new Promise(resolve => setTimeout(resolve, 0));
});

const grove = guideForDirection(brandDirections.find(option => option.id === 'grove')!);
function setup(overrides: Partial<Parameters<typeof ThemePanel>[0]> = {}) {
  const props = {brand: null, setBrand: vi.fn(), theme: 'light' as const, toggleTheme: vi.fn(), onFineTune: vi.fn(), onOpenEditor: vi.fn(), ...overrides};
  render(createElement(ThemePanel, props));
  return props;
}
const chosen = () => screen.getAllByRole<HTMLInputElement>('radio').filter(radio => radio.checked).map(radio => radio.value);

describe('ThemePanel', () => {
  it('marks the theme that is on, and light or dark', () => {
    setup();
    expect(chosen()[0]).toBe('kit');
    cleanup();
    setup({brand: grove});
    expect(chosen()[0]).toBe('grove');
  });
  it('applies a theme on top of the saved one and goes back to the Kit default', () => {
    const props = setup({brand: {...grove, notes: 'quiet'}});
    fireEvent.click(screen.getByRole('radio', {name: /Ember/}));
    expect(props.setBrand).toHaveBeenLastCalledWith({...guideForDirection(brandDirections.find(option => option.id === 'ember')!, grove), notes: ''});
    fireEvent.click(screen.getByRole('radio', {name: /Kit default/}));
    expect(props.setBrand).toHaveBeenLastCalledWith(null);
  });
  it('shows a tuned style as a choice of its own, only while it is on', () => {
    setup({brand: {...grove, brand: '#112233'}});
    expect(chosen()[0]).toBe('custom');
    cleanup();
    setup({brand: grove});
    expect(screen.queryByRole('radio', {name: /Your own/})).toBeNull();
  });
  it('shows each theme in its own colors and corners', () => {
    setup();
    for (const option of brandDirections) {
      const style = screen.getByRole('radio', {name: new RegExp(option.title)}).closest('label')!.querySelector<HTMLElement>('.theme-picture')!.style;
      expect(['accent', 'stage', 'neutral', 'radius'].map(name => style.getPropertyValue(`--look-${name}`)), option.id).toEqual([option.accent, option.stage, option.neutral, `${option.radius[1]}px`]);
    }
  });
  it('switches light and dark, and opens fine-tuning', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('radio', {name: 'Dark'}));
    expect(props.toggleTheme).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', {name: 'Fine-tune'}));
    expect(props.onFineTune).toHaveBeenCalledTimes(1);
  });
});
