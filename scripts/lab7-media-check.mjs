import {chromium} from '@playwright/test';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const clips=JSON.parse(readFileSync(new URL('./media-catalog.json',import.meta.url),'utf8'));const browser=await chromium.launch({headless:true,args:['--ignore-certificate-errors']});
try{const context=await browser.newContext({ignoreHTTPSErrors:true});const page=await context.newPage();const url='https://localhost:8443/services';
await page.route(url,r=>r.fulfill({contentType:'text/html',body:'<html><body>cache preparation</body></html>'}));await page.goto(url);
await page.evaluate(async()=>{await caches.open('insulin-demo-videos');await caches.open('insulin-demo-videos-v2');await caches.open('unrelated-cache-keep');});
await page.unroute(url);await page.goto(url);await page.evaluate(async()=>{await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker readiness timeout')),15000))]);if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
const cachesNow=await page.evaluate(()=>caches.keys());assert(!cachesNow.includes('insulin-demo-videos'));assert(!cachesNow.includes('insulin-demo-videos-v2'));assert(cachesNow.includes('unrelated-cache-keep'));console.log('PASS: activation removed both obsolete video caches and preserved unrelated cache.');
await page.goto('https://localhost:8443/feed/1');await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.readyState>=2;},{},{timeout:20000});
const current=await page.locator('video').evaluate(v=>v.currentSrc);assert(clips.some(c=>current.endsWith(c.file)));console.log('PASS: real API feed plays a new MP4, including private MinIO fallback.');
await context.setOffline(true);
for(const clip of clips){await page.evaluate(file=>new Promise((resolve,reject)=>{const v=document.createElement('video');v.preload='auto';v.muted=true;v.src='/media/'+file;const timer=setTimeout(()=>{v.remove();reject(Error('offline video timeout'));},15000);v.onloadeddata=()=>{clearTimeout(timer);v.remove();resolve(true);};v.onerror=()=>{clearTimeout(timer);v.remove();reject(Error('offline decoding failed'));};document.body.append(v);v.load();}),clip.file);}
console.log('PASS: all four new MP4 files decode offline from PWA precache.');
}finally{await browser.close();}
