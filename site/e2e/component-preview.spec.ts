import {test,expect} from '@playwright/test';
test('shows the real component preview and fails closed for unknown pages',async({page})=>{
 await page.goto('/components/badge');
 // A freshly compiled page can take a while under a busy dev server (the whole suite runs in parallel), so allow headroom.
 await expect(page.getByRole('heading',{name:'Badge',exact:true})).toBeVisible({timeout:30000});
 await expect(page.locator('.doc-preview [data-slot="badge"]').first()).toBeVisible({timeout:30000});
 const missing=await page.goto('/components/does-not-exist');
 expect(missing?.status()).toBe(404);
});
