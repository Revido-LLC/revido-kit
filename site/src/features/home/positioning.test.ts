import { describe, expect, it } from 'vitest';
import { positioning } from './positioning';
describe('homepage positioning', () => {
  it('explains the kit and page composer', () => {
    expect(positioning.eyebrow).toBe('Free React UI kit + AI page composer');
    expect(positioning.submit).toBe('Generate a page');
    expect(positioning.headline).toContain('Pages you can make your own.');
  });
});
