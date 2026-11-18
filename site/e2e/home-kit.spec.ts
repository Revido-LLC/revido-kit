import {test, expect} from '@playwright/test';

test('example tabs are not actionable before hydration', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('tab',{name:'Tasks'})).toBeDisabled();
  await context.close();
});

test('home showcases interactive Kit components and keeps prompt actions local', async ({page})=>{
  let composeRequests=0;
  page.on('request',request=>{if(request.url().includes('/api/compose')) composeRequests++;});
  await page.goto('/');
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  await expect(page.getByText('Tasks completed')).toBeVisible();
  await page.getByRole('tab',{name:'Tasks'}).click();
  await expect(page.getByRole('tabpanel',{name:'Tasks'}).getByRole('grid',{name:'Project tasks'})).toBeVisible();
  await page.getByRole('radio',{name:'Mobile preview'}).click();
  await expect(page.locator('.app-preview')).toHaveClass(/preview-mobile/);
  await page.getByRole('button',{name:/Client portal/}).click();
  await expect(page.getByLabel('What page do you want to build?')).toHaveValue('Create a client portal');
  expect(composeRequests).toBe(0);
});

test('home Kit preview fits the mobile viewport', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.getByRole('grid',{name:'Project tasks'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('the Kit preview follows light and dark themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  const preview=page.locator('.app-preview');
  const light=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  await page.getByRole('button',{name:'Toggle theme'}).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  const dark=await preview.evaluate(element=>getComputedStyle(element).backgroundColor);
  expect(dark).not.toEqual(light);
});

test('Kit table keeps its semantic surface and readable headers in both themes', async ({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  for (const theme of ['light','dark'] as const) {
    if (theme === 'dark') await page.getByRole('button',{name:'Toggle theme'}).click();
    const colors=await page.getByRole('grid',{name:'Project tasks'}).evaluate(table=>{
      const header=table.querySelector('thead');
      const label=header?.querySelector('button');
      if (!header || !label) throw new Error('Missing table header');
      const root=getComputedStyle(document.documentElement).getPropertyValue('--muted').trim();
      const inherited=getComputedStyle(table).getPropertyValue('--muted').trim();
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
      const context=canvas.getContext('2d');if(!context)throw new Error('Canvas unavailable');
      const rgb=(color:string)=>{context.clearRect(0,0,1,1);context.fillStyle=color;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].slice(0,3)};
      const luminance=(value:number[])=>value.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i]!,0);
      const a=luminance(rgb(getComputedStyle(header).backgroundColor));
      const b=luminance(rgb(getComputedStyle(label).color));
      return {root,inherited,contrast:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
    });
    expect(colors.inherited).toBe(colors.root);
    expect(colors.contrast).toBeGreaterThanOrEqual(4.5);
  }
});

test('composer controls retain Kit form and action styling', async ({page})=>{
  await page.goto('/');
  // The composer is a single input box: chrome lives on the card, the field itself is borderless.
  const composer=page.locator('.composer');
  await expect(composer).toHaveCSS('border-top-width','1px');
  const prompt=page.getByLabel('What page do you want to build?');
  await expect(prompt).toHaveCSS('border-top-width','0px');
  await expect(page.getByRole('button',{name:'Brand guide'})).toBeVisible();
  const button=page.getByRole('button',{name:'Generate a page'});
  await expect(button).toHaveCSS('border-radius','9999px');
  await expect(button).toBeEnabled();
});

test('the curated example uses Kit navigation instead of hand-rolled rows', async ({page})=>{
  await page.goto('/');
  const sidebar=page.locator('.app-preview [data-slot="sidebar"]');
  await expect(sidebar).toBeVisible();
  await expect(sidebar.getByRole('button',{name:'Projects'})).toHaveAttribute('data-active','true');
  // No hand-built active-state divs remain in the preview chrome.
  await expect(page.locator('.app-preview .side-item')).toHaveCount(0);
});
