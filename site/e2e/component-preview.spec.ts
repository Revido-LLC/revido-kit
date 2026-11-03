import {test,expect} from '@playwright/test';
test('shows the real component preview and fails closed for unknown pages',async({page})=>{
 await page.goto('/components/badge');
 await expect(page.getByRole('heading',{name:'Badge',exact:true})).toBeVisible();
 await expect(page.locator('.doc-preview [data-slot="badge"]').first()).toBeVisible();
 const missing=await page.goto('/components/does-not-exist');
 expect(missing?.status()).toBe(404);
});
