import type {Page} from '@playwright/test';

/** How many dialogs lie over the page. One that is drawn `inline` stands in a stage or a still picture and covers nothing. */
export const openLayers = (page: Page) => page.evaluate(() => [...document.querySelectorAll('[role="dialog"]')]
  .filter(dialog => !dialog.closest('.preview-stage, .stage-picture')).length);
