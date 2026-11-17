import { chromium, webkit } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = '/Users/rodrig/Documents/GitHub/revido-app/.claude/worktrees/pr-1239-audit-changes-338206/docs/design/rev/evidence/rev-page-polish/ui';
const baseURL = process.env.REV_KIT_PREVIEW_URL ?? 'http://localhost:3100';
const reportPath = join(output, 'report.json');
const report = JSON.parse(await readFile(reportPath, 'utf8'));
const phoneSheetsOnly = process.env.REV_CAPTURE_PHONE_SHEETS === '1';
const newFrames = [];
const failures = [];
const measurements = {};
await mkdir(output, { recursive: true });

function frameName(prefix, width, theme, browser = 'chromium') {
  return `${browser}-run-f-${prefix}-${width}-${theme}.png`;
}

async function assertPixels(page, png, label) {
  const data = await page.evaluate(async (base64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${base64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
    const colors = new Set();
    let min = 255, max = 0;
    for (let y = 0; y < img.height; y += 6) for (let x = 0; x < img.width; x += 6) {
      const p = (y * img.width + x) * 4;
      const r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
      colors.add(`${r >> 4}-${g >> 4}-${b >> 4}`);
      const brightness = (r + g + b) / 3;
      min = Math.min(min, brightness);
      max = Math.max(max, brightness);
    }
    return { distinctColors: colors.size, brightnessRange: max - min, width: img.width, height: img.height };
  }, png.toString('base64'));
  if (data.distinctColors < 8 || data.brightnessRange < 18) throw new Error(`${label}: near-uniform pixels ${JSON.stringify(data)}`);
  return data;
}

async function measureProse(page) {
  return page.locator('[data-slot="example-canvas"] [data-slot="prose"]').evaluate(prose => {
    const link = prose.querySelector('a');
    const table = prose.querySelector('table');
    const header = getComputedStyle(table.querySelector('th')).backgroundColor;
    const row = getComputedStyle(document.querySelector('[data-slot="example-canvas"]')).backgroundColor;
    const linkColor = getComputedStyle(link).color;
    const bodyColor = getComputedStyle(link.parentElement).color;
    const swatch = document.createElement('canvas'); swatch.width = swatch.height = 1;
    const ctx = swatch.getContext('2d', { willReadFrequently: true });
    const luminance = color => {
      ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = color; ctx.fillRect(0, 0, 1, 1);
      const rgb = ctx.getImageData(0, 0, 1, 1).data;
      const linear = [rgb[0], rgb[1], rgb[2]].map(v => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const contrast = (a, b) => { const l = [luminance(a), luminance(b)].sort((x, y) => y - x); return Number(((l[0] + 0.05) / (l[1] + 0.05)).toFixed(2)); };
    const lightness = color => Number(color.match(/lab\(([-\d.]+)/)?.[1] ?? NaN);
    return {
      link: { color: linkColor, underline: getComputedStyle(link).textDecorationLine, bodyColor, background: row, contrastToBackground: contrast(linkColor, row), contrastToBody: contrast(linkColor, bodyColor) },
      tableHeader: { header, row, lightnessStep: Math.abs(lightness(header) - lightness(row)), border: getComputedStyle(table).borderColor },
    };
  });
}

async function waitForPhoneSheet(page) {
  await page.waitForFunction(() => {
    const panel = document.querySelector('[data-slot="sheet-panel"]');
    if (!panel) return false;
    const rect = panel.getBoundingClientRect();
    return Math.abs(rect.left) < 0.5 && panel.getAnimations().every(animation => animation.playState !== 'running');
  });
}

async function capture(engine, { browser = 'chromium', slug, index, width, height = 900, theme = 'light', touch = false, subject, file, state, action, measure }) {
  const name = file ?? frameName(`${slug}-${index}-${state}`, width, theme, browser);
  if (process.env.REV_CAPTURE_ONLY && !name.includes(process.env.REV_CAPTURE_ONLY)) return;
  console.log(`Capturing ${name}`);
  const context = await engine.newContext({ viewport: { width, height }, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  try {
    await page.goto(`${baseURL}/preview/${slug}/${index}`, { waitUntil: 'domcontentloaded' });
    const canvas = page.locator('[data-slot="example-canvas"]');
    await canvas.waitFor();
    await page.waitForFunction(() => {
      const root = document.querySelector('[data-slot="example-canvas"]');
      return root && root.firstElementChild && !['Loading example…', 'Example unavailable'].includes(root.textContent?.trim());
    });
    if (theme === 'dark') {
      await page.getByRole('button', { name: 'Toggle theme' }).click();
      await page.locator('.site[data-theme="dark"]').waitFor();
    }
    const target = page.locator(subject).first();
    await target.waitFor({ state: 'visible' });
    await target.scrollIntoViewIfNeeded();
    if (action) await action(page);
    await target.scrollIntoViewIfNeeded();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const bounds = await target.boundingBox();
    if (!bounds || bounds.width < 16 || bounds.height < 16 || bounds.x + bounds.width < 0 || bounds.y + bounds.height < 0 || bounds.x > width || bounds.y > height) throw new Error(`${name}: example subject is outside the viewport`);
    const root = await canvas.evaluate(node => ({ text: node.textContent?.trim() ?? '', children: node.children.length }));
    if (root.children === 0 || root.text.length < 10) throw new Error(`${name}: empty example DOM root`);
    const canvasPixels = await assertPixels(page, await canvas.screenshot(), `${name} canvas`);
    const screenshot = await page.screenshot();
    await assertPixels(page, screenshot, `${name} viewport`);
    await writeFile(join(output, name), screenshot);
    const extra = measure ? await measure(page) : undefined;
    const introducedInRunF = name.includes('-run-f-');
    const entry = { file: name, component: slug, example: index, state, width, height, theme, browser, touch, introducedInRunF, recapturedInRunF: true, pixels: canvasPixels, ...(extra ? { measurements: extra } : {}) };
    const existing = report.images.findIndex(image => image.file === name);
    report.images[existing < 0 ? report.images.length : existing] = entry;
    newFrames.push({ file: name, status: existing < 0 ? 'new' : 'recaptured' });
    return { page, extra };
  } catch (error) {
    console.error(`Capture failed: ${name}: ${String(error)}`);
    failures.push({ frame: name, reason: String(error) });
  } finally {
    await context.close();
  }
}

const c = await chromium.launch();
const w = await webkit.launch();
try {
  if (!phoneSheetsOnly) {
  for (const width of [1440, 768]) for (const theme of ['light', 'dark']) {
    await capture(c, { slug: 'sidebar', index: 4, width, theme, subject: '[data-slot="example-canvas"] [data-slot="sidebar"]', state: 'desktop-rev-sidebar', file: `chromium-sidebar-4-pinned-chat-view-more-and-empty-state-${width}-${theme}-normal.png` });
    await capture(c, { slug: 'sidebar', index: 5, width, theme, subject: '[data-slot="example-canvas"] [data-slot="sidebar"]', state: 'empty-desktop-sidebar' });
  }
  await capture(c, { slug: 'sidebar', index: 4, width: 1440, theme: 'light', subject: '[data-slot="example-canvas"] [data-slot="sidebar"]', state: 'sidebar-keyboard-focus', file: 'chromium-sidebar-4-keyboard-focus-1440-light-normal.png', action: async page => { await page.locator('[data-slot="sidebar"] [data-slot="sidebar-item"]').first().focus(); } });
  }
  for (const width of [320, 375]) for (const theme of ['light', 'dark']) {
    await capture(c, { slug: 'sidebar', index: 4, width, height: 812, theme, touch: true, subject: '[data-slot="example-canvas"] button[aria-expanded]', state: 'coarse-phone-sheet', action: async page => { await page.locator('[data-slot="example-canvas"] button[aria-expanded]').first().click(); await waitForPhoneSheet(page); }, measure: async page => ({ coarse: await page.evaluate(() => matchMedia('(pointer: coarse)').matches), sheetLeft: await page.locator('[data-slot="sheet-panel"]').evaluate(node => node.getBoundingClientRect().left), rowHeights: await page.locator('[data-slot="sidebar-panel"][data-mobile] [data-slot="sidebar-item"]').evaluateAll(rows => rows.map(row => Math.round(row.getBoundingClientRect().height))) }) });
    await capture(c, { slug: 'sidebar', index: 5, width, height: 812, theme, touch: true, subject: '[data-slot="example-canvas"] button[aria-expanded]', state: 'empty-phone-sheet', action: async page => { await page.locator('[data-slot="example-canvas"] button[aria-expanded]').first().click(); await waitForPhoneSheet(page); }, measure: async page => ({ coarse: await page.evaluate(() => matchMedia('(pointer: coarse)').matches), sheetLeft: await page.locator('[data-slot="sheet-panel"]').evaluate(node => node.getBoundingClientRect().left) }) });
    if (!phoneSheetsOnly) await capture(c, { slug: 'page-header', index: 3, width, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="page-bar"]', state: 'questions-view', action: async page => { await page.getByRole('button', { name: 'More page actions' }).click(); await page.getByRole('menuitem', { name: 'Your questions' }).click(); await page.getByRole('menuitem', { name: 'Back' }).waitFor(); } });
  }
  if (!phoneSheetsOnly) {
  for (const theme of ['light', 'dark']) {
    await capture(c, { slug: 'page-header', index: 3, width: 1440, theme, subject: '[data-slot="example-canvas"] [data-slot="page-bar"]', state: 'questions-desktop', action: async page => { await page.getByRole('button', { name: 'More page actions' }).click(); const entry = page.getByRole('menuitem', { name: 'Your questions' }); await entry.focus(); await entry.press('ArrowRight'); await page.getByRole('menuitem', { name: 'What changed in scope?' }).waitFor(); } });
    await capture(c, { slug: 'message', index: 6, width: 1440, theme, subject: '[data-slot="example-canvas"] [data-slot="message-group"]', state: 'group-time-and-hover', action: async page => { await page.locator('[data-slot="message-group"] [data-slot="message"]').first().hover(); } });
    await capture(c, { slug: 'message', index: 6, width: 1440, theme, subject: '[data-slot="example-canvas"] [data-slot="message-group"]', state: 'message-keyboard-focus', action: async page => { await page.locator('[data-slot="message-group"] [data-slot="message-copy-button"] button').first().focus(); } });
    await capture(c, { slug: 'prose', index: 1, width: 1440, theme, subject: '[data-slot="example-canvas"] [data-slot="prose"] a', state: 'cobalt-underlined-link', measure: measureProse });
    await capture(c, { slug: 'prose', index: 1, width: 375, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="prose"] a', state: 'cobalt-underlined-link-phone', measure: measureProse });
    await capture(c, { slug: 'page-header', index: 0, width: 320, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="page-bar"]', state: 'distinct-save-icons' });
    await capture(c, { slug: 'page-header', index: 1, width: 375, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="page-bar"]', state: 'slack-badge-icon' });
    await capture(c, { slug: 'model-picker', index: 4, width: 375, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="editor-composer"]', state: 'composer-typed-menu-open', action: async page => { await page.locator('[data-slot="example-canvas"] [contenteditable="true"]').first().fill('What are the projects at risk?'); await page.locator('[data-slot="example-canvas"] [data-slot="model-picker"] button').first().click(); } });
    await capture(c, { slug: 'model-picker', index: 4, width: 1440, theme, subject: '[data-slot="example-canvas"] [data-slot="editor-composer"]', state: 'composer-typed-menu-open', action: async page => { await page.locator('[data-slot="example-canvas"] [contenteditable="true"]').first().fill('What are the projects at risk?'); await page.locator('[data-slot="example-canvas"] [data-slot="model-picker"] button').first().click(); } });
    await capture(c, { slug: 'conversation', index: 0, width: 375, height: 812, theme, subject: '[data-slot="example-canvas"] [data-slot="conversation"]', state: 'jump-in-fade-band', action: async page => { await page.locator('[data-slot="conversation-log"]').evaluate(node => { node.scrollTop = 0; node.dispatchEvent(new Event('scroll', { bubbles: true })); }); await page.getByRole('button', { name: 'Jump to latest' }).waitFor(); } });
    await capture(w, { browser: 'webkit', slug: 'message', index: 7, width: 375, height: 812, theme, touch: true, subject: '[data-slot="example-canvas"] [data-slot="message"]', state: 'selected-text-and-actions', action: async page => { const selected = await page.locator('[data-slot="message"]:has-text("The owner approved it") [data-slot="message-body"]').evaluate(node => { const text = node.firstChild; const range = document.createRange(); range.setStart(text, 10); range.setEnd(text, 50); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); return selection.toString(); }); if (selected.length < 20) throw new Error('No meaningful selected text range'); } });
    await capture(w, { browser: 'webkit', slug: 'chat-message-actions', index: 0, width: 375, height: 812, theme, touch: true, subject: '[data-slot="example-canvas"] [data-slot="chat-bubble"]', state: 'long-press-menu-action', action: async page => { const bubble = page.locator('[data-slot="example-canvas"] [data-slot="chat-bubble"]').first(); const box = await bubble.boundingBox(); await bubble.dispatchEvent('pointerdown', { pointerType: 'touch', clientX: box.x + 30, clientY: box.y + 30 }); await page.getByRole('menu', { name: 'Message actions' }).getByRole('menuitem', { name: 'Edit' }).waitFor(); } });
  }
  await capture(c, { slug: 'page-header', index: 5, width: 1440, theme: 'light', subject: '[data-slot="example-canvas"] [data-slot="sidebar"]', state: 'full-page-focus-order', action: async page => { await page.locator('[data-slot="conversation-log"]').evaluate(node => { node.scrollTop = 0; node.dispatchEvent(new Event('scroll', { bubbles: true })); }); await page.getByRole('button', { name: 'Jump to latest' }).waitFor(); await page.locator('[data-slot="sidebar"] [data-slot="sidebar-item"]').first().focus(); }, measure: async page => {
    const order = [];
    for (let i = 0; i < 50; i++) {
      const focused = await page.evaluate(() => { const el = document.activeElement; return { tag: el?.tagName.toLowerCase(), label: el?.getAttribute('aria-label') || el?.textContent?.trim().slice(0, 80), slot: el?.getAttribute('data-slot') || el?.closest('[data-slot]')?.getAttribute('data-slot'), focusVisible: el?.matches(':focus-visible') }; });
      order.push(focused);
      if (focused.label === 'Send') break;
      await page.keyboard.press('Tab');
    }
    return { tabOrder: order, jumpCount: await page.getByRole('button', { name: 'Jump to latest' }).count(), log: await page.locator('[data-slot="conversation-log"]').evaluate(node => ({ scrollTop: node.scrollTop, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight })) };
  } });
  // A three-line paragraph is required; short first paragraphs give a misleading measure.
  const context = await c.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto(`${baseURL}/preview/prose/1`);
  await page.locator('[data-slot="example-canvas"] [data-slot="prose"] p').nth(1).waitFor();
  measurements.charactersPerLine = await page.locator('[data-slot="example-canvas"] [data-slot="prose"] p').nth(1).evaluate(p => {
    const text = p.firstChild;
    const lines = new Map();
    for (let i = 0; i < text.textContent.length; i++) {
      const range = document.createRange(); range.setStart(text, i); range.setEnd(text, i + 1);
      const top = Math.round(range.getBoundingClientRect().top);
      lines.set(top, (lines.get(top) ?? 0) + 1);
    }
    return { paragraph: p.textContent, lineCount: lines.size, maximum: Math.max(...lines.values()), counts: [...lines.values()] };
  });
  if (measurements.charactersPerLine.lineCount < 3) failures.push({ frame: 'characters-per-line', reason: 'Measured paragraph has fewer than three lines' });
  await context.close();
  }
} finally {
  await c.close();
  await w.close();
  report.generatedAt = new Date().toISOString();
  report.images = report.images.filter(image => image.file);
  report.imageCount = report.images.length;
  if (phoneSheetsOnly) {
    report.runKF = { recapturedAt: report.generatedAt, item: 'N31', settlement: 'Sheet panel reached its final left edge and no panel animation remained running before capture.', frames: newFrames };
  } else {
    report.newFrames = newFrames;
    report.measurementsRunF = measurements;
    report.measurementMethod.charactersPerLine = 'DOM Range positions of every character in a paragraph spanning at least three rendered lines; report the maximum line length and every line count.';
    report.measurementSummary.charactersPerLineThreeLine = measurements.charactersPerLine;
    const darkTable = report.images.find(image => image.file === 'chromium-run-f-prose-1-cobalt-underlined-link-1440-dark.png');
    report.measurementSummary.darkTableHeaderLightnessStep = darkTable?.measurements?.tableHeader?.lightnessStep ?? null;
    const focusFrame = report.images.find(image => image.state === 'full-page-focus-order');
    if (focusFrame?.measurements?.tabOrder) report.tabOrder = focusFrame.measurements.tabOrder;
    report.runF = { fixes: ['D05: coarse actions in flow and grouped time at the text gutter', 'D06: phone questions replace the overflow menu content with Back; questions last', 'D07: token-coloured underlined links in both Prose densities', 'D08: visible sidebar and focus frames, blank detection, and honest uncaptured list', 'N22–N27 and N30: fade, examples, identity, icons, empty copy, dark header, Slack icon'], frames: newFrames.length };
  }
  report.blankFrameCheck = 'Each capture requires a nonempty example DOM, a visible subject in the viewport, and nonuniform canvas and viewport PNG pixels (at least eight quantized colors and an 18-level brightness range).';
  report.uncaptured = [
    ...failures,
    { item: 'Portal seed chat, floating and docked panel, Workspace return path, and full 74% phone log height', reason: 'These require the Portal implementation; Kit preview scenes do not contain them.' },
    { item: 'VoiceOver and physical iOS/Android native selection', reason: 'Automation emulates touch in desktop browsers; it cannot establish physical-device or VoiceOver behavior.' },
  ];
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
}
if (failures.length) throw new Error(`${failures.length} required capture(s) failed; see report.json uncaptured`);
console.log(`Captured ${newFrames.length} frames; report: ${reportPath}`);
