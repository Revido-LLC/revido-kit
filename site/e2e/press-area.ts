import type {Locator} from '@playwright/test';

/** How far a control can be pressed around its middle, in px. On touch screens that is more than what is drawn of it. */
export const pressArea = (control: Locator) => control.evaluate(element => {
  const {left, top, width, height} = element.getBoundingClientRect();
  const [x, y] = [left + width / 2, top + height / 2];
  const reach = (dx: number, dy: number) => {
    let far = 0;
    while (far < 60 && element.contains(document.elementFromPoint(x + dx * (far + 1), y + dy * (far + 1)))) far++;
    return far;
  };
  return {width: reach(-1, 0) + reach(1, 0) + 1, height: reach(0, -1) + reach(0, 1) + 1};
});
