import {test} from '@playwright/test';
test('debug overflow',async({page})=>{
  await page.setViewportSize({width:375,height:812});
  await page.goto('/preview/page-header/0');
  await page.waitForTimeout(800);
  const r=await page.evaluate(()=>{const iw=innerWidth;const bad:string[]=[];
    for(const el of document.querySelectorAll('body *')){const b=el.getBoundingClientRect();if(b.right>iw+0.5&&b.width>0){bad.push(el.tagName+'.'+String(el.className).slice(0,50)+' right='+Math.round(b.right)+' w='+Math.round(b.width))}}
    const brand=document.querySelector('header .brand')?.getBoundingClientRect();const navEnd=document.querySelector('.nav-end')?.getBoundingClientRect();
    return {iw,sw:document.documentElement.scrollWidth,brandW:brand&&Math.round(brand.width),navEndLeft:navEnd&&Math.round(navEnd.left),navEndRight:navEnd&&Math.round(navEnd.right),bad:bad.slice(0,8)}});
  console.log('RESULT '+JSON.stringify(r));
});
