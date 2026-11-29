import http from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const prefix='/Web-Insulin-calculation-frontend/';
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith(prefix)){res.writeHead(404);return res.end();}let p=resolve('dist',u.pathname.slice(prefix.length)||'index.html');if(!p.startsWith(resolve('dist')+'/')){res.writeHead(403);return res.end();}if(!existsSync(p)||statSync(p).isDirectory())p=resolve('dist/index.html');res.setHeader('content-type',types[extname(p)]||'application/octet-stream');res.end(readFileSync(p));});
await new Promise(r=>server.listen(54174,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage();let apiCalls=0;
 page.on('request',r=>{if(new URL(r.url()).pathname.includes('/api/'))apiCalls++;});
 await page.goto('http://localhost:54174'+prefix+'services');
 await page.locator('.tileCard').first().waitFor();
 const manifest=await (await page.request.get('http://localhost:54174'+prefix+'manifest.webmanifest')).json();assert.equal(manifest.scope,prefix);assert.equal(manifest.start_url,prefix);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));});
 const image=await page.locator('.tileCard img').first().evaluate(i=>i.complete&&i.naturalWidth>0);assert(image);
 await page.context().setOffline(true);
 await page.reload();await page.locator('.tileCard').first().waitFor();
 await page.locator('.tileCard a').first().click();await page.locator('.serviceContent h1').waitFor();
 await page.getByRole('button',{name:'Вход',exact:true}).click();await page.locator('.registerPage h1').waitFor();
 assert.equal(apiCalls,0);
 console.log('PASS: Pages prefix, manifest scope/start_url, images, service worker, offline reload and navigation, zero API requests');
} finally {await browser.close();await new Promise(r=>server.close(r));}
