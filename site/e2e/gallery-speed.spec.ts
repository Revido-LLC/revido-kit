import {existsSync} from 'node:fs';
import {expect,test} from '@playwright/test';

test.use({baseURL:'http://localhost:3188'});
test.beforeEach(()=>test.skip(!existsSync(new URL('../out/components.html',import.meta.url)),'needs the production export: run pnpm build first'));

// Each tile is a live component, and drawing one takes time. Someone who scrolls fast still has to see components.
test('tiles are there for a reader who scrolls down the gallery',async({page})=>{
 await page.goto('/components');
 await expect(page.locator('[data-thumbnail="ready"]').first()).toBeAttached({timeout:30000});
 // The first move tells the page that somebody is reading on; the rest of the gallery is drawn from then on.
 await page.mouse.move(600,500);
 await page.mouse.wheel(0,300);
 await expect.poll(()=>page.locator('[data-thumbnail="pending"]').count(),{timeout:60000}).toBe(0);
 // Nothing that was drawn is taken away again.
 await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
 await page.evaluate(()=>scrollTo(0,0));
 await expect(page.locator('[data-thumbnail="pending"]')).toHaveCount(0);
});

test('a tile that is not drawn yet shows a placeholder, not an empty box',async({browser})=>{
 const context=await browser.newContext({baseURL:'http://localhost:3188',javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('/components');
 const tile=page.locator('[data-thumbnail="pending"]').first();
 await expect(tile).toBeAttached();
 const mark=await tile.evaluate(element=>{const {inlineSize,maskImage}=getComputedStyle(element,'::before');return {inlineSize:parseFloat(inlineSize),maskImage}});
 expect(mark.inlineSize).toBeGreaterThan(60);
 expect(mark.maskImage).toContain('svg');
 await context.close();
});
