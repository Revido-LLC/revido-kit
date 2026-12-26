import {describe, expect, it} from 'vitest';
import {change, redo, startHistory, undo} from './history';

const corner = (value: number) => ({'radius.card': value});

describe('undo and redo', () => {
  it('goes back and forward with the name of each change', () => {
    let history = change(startHistory({}), corner(4), 'Cards 4', 'card', 0);
    history = change(history, {...corner(4), density: 'compact'}, 'Density compact', 'density', 10);
    history = undo(history);
    expect(history.now).toEqual({look: corner(4), label: 'Cards 4'});
    history = undo(undo(history));
    expect([history.now.look, history.now.label]).toEqual([{}, '']);
    history = redo(redo(redo(history)));
    expect(history.now.label).toBe('Density compact');
    expect(history.future).toEqual([]);
  });

  it('counts one drag as one step', () => {
    let history = startHistory({});
    for (let value = 1; value <= 20; value++) history = change(history, corner(value), `Cards ${value}`, 'card', value * 50);
    expect(history.past).toHaveLength(1);
    expect(undo(history).now.look).toEqual({});
    // Holding still for a while does not end a drag; letting go does.
    expect(change(history, corner(3), 'Cards 3', 'card', 5000, 40).past).toHaveLength(1);
    expect(change(history, corner(3), 'Cards 3', 'card', 5000, 4990).past).toHaveLength(2);
    // The same slider again, later, is a new step.
    expect(change(history, corner(3), 'Cards 3', 'card', 5000).past).toHaveLength(2);
    // Another value at the same moment is too.
    expect(change(history, {...corner(20), density: 'compact'}, '', 'density', 1010).past).toHaveLength(2);
  });

  it('forgets a drag that ends where it began, and a change that changes nothing', () => {
    let history = change(startHistory({}), corner(4), 'Cards 4', 'card', 0);
    history = change(history, {}, 'Cards 8', 'card', 100);
    expect([history.past, history.now.label]).toEqual([[], '']);
    expect(change(history, {}, 'x', 'y', 0)).toBe(history);
  });

  it('starts a new step after an undo, even with the same control at once', () => {
    let history = change(startHistory({}), corner(4), 'Cards 4', 'card', 0);
    history = change(undo(history), corner(9), 'Cards 9', 'card', 100);
    expect(history.past).toHaveLength(1);
    expect(undo(history).now.look).toEqual({});
  });
});
