import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
const context=await browser.newContext({ignoreHTTPSErrors:true});
const page=await context.newPage();
let checks=0;
try {
 for(const [width,columns] of [[320,1],[390,1],[590,1],[768,2],[1280,3]]) {
  await page.setViewportSize({width,height:900});
  for(const path of ['/services','/feed/1','/auth','/add']) {
   await page.goto('https://localhost:8443'+path);
   await page.locator('.busyOverlay').waitFor({state:'hidden'});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${path} overflow ${width}`);
   if(path==='/services') {
    await page.locator('.tileCard').first().waitFor();
    const sizes=await page.locator('.tileGrid').evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,width:el.firstElementChild.getBoundingClientRect().width}));
    assert.equal(sizes.columns,columns); assert.equal(Math.round(sizes.width),300);
   }
   checks++;
  }
 }
 await page.goto('https://localhost:8443/services');
 await page.getByRole('textbox',{name:'Название расчёта'}).fill('= 1');
 await page.getByRole('button',{name:'Показать',exact:true}).click();
 await page.locator('.busyOverlay').waitFor({state:'hidden'});
 const count=await page.locator('.tileCard').count();assert(count>0);
 await page.locator('.tileCard a').first().click();
 await page.locator('.busyOverlay').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Плитка',exact:true}).click();
 await page.locator('.busyOverlay').waitFor({state:'hidden'});
 assert.equal(await page.getByRole('textbox',{name:'Название расчёта'}).inputValue(),'= 1');assert.equal(await page.locator('.tileCard').count(),count);checks++;
 assert.equal(await page.evaluate(()=>localStorage.length),0);checks++;
 const manifest=await (await context.request.get('https://localhost:8443/manifest.webmanifest')).json();assert.equal(manifest.display,'standalone');checks++;
 console.log(`PASS: ${checks} checks: real API, four routes at five widths, 300px cards, Redux filter, empty localStorage, PWA manifest`);
} finally {await browser.close();}
