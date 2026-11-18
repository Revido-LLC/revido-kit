import {expect,test} from '@playwright/test';

// The Revido mark and wordmark must never push the header past the viewport on a phone.
for (const width of [320,360,375,390,414]) {
  test(`header with the Revido mark fits a ${width}px phone`,async({page})=>{
    await page.setViewportSize({width,height:800});
    await page.goto('/');
    const brand=page.getByRole('banner').getByRole('link',{name:'Revido Kit home'});
    await expect(brand).toBeVisible();
    await expect(brand.locator('svg')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}

test('footer carries the mark and links to Revido',async({page})=>{
  await page.goto('/');
  const footer=page.getByRole('contentinfo');
  await expect(footer.getByRole('link',{name:'Revido Kit'}).locator('svg')).toHaveCount(1);
  await expect(footer.getByRole('link',{name:'Meet Revido'})).toHaveAttribute('href','https://revido.co');
});
