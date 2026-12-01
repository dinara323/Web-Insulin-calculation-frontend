import {chromium} from '@playwright/test';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist');
const clips=JSON.parse(readFileSync('scripts/media-catalog.json','utf8'));
const item={id:1,name:'Коэффициент чувствительности = 1',description:'Учебный расчёт',age:25,weight:60,sensitivityCoefficient:1,imageUrl:'/media/breakfast.png',videoUrl:'/media/'+clips[0].file,isCreator:0};
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.mp4':'video/mp4','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
// CSS display-mode and OS insets are modeled explicitly; this does not install a real PWA.
let standalone=false;
let systemInsets=null;
const browser=await chromium.launch({headless:true});
try{
 const context=await browser.newContext({serviceWorkers:'block'});
 await context.route('http://localhost:54170/**',route=>{
  const url=new URL(route.request().url());
  if(url.pathname.startsWith('/api/')){
   let body;
   if(url.pathname==='/api/users/auth')body={user:{id:77,name:'Тест адаптивности'}};
   else if(url.pathname==='/api/services/draft')body=null;
   else if(url.pathname==='/api/services/feed')body=item;
   else if(url.pathname==='/api/services')body=[item,{...item,id:4},{...item,id:9}];
   else return route.fulfill({status:404,contentType:'application/json',body:'{}'});
   return route.fulfill({contentType:'application/json',body:JSON.stringify(body)});
  }
  let file=resolve(root,'.'+decodeURIComponent(url.pathname));
  if(file!==root&&!file.startsWith(root+'/'))return route.abort();
  if(!existsSync(file)||statSync(file).isDirectory())file=resolve(root,'index.html');
  let body=readFileSync(file);
  if(standalone && extname(file)==='.css'){
   let css=body.toString().replaceAll('(display-mode:standalone)','(min-width:0px)').replaceAll('(display-mode: standalone)','(min-width: 0px)');
   if(systemInsets)css=css.replace(/env\(safe-area-inset-top(?:,\s*0px)?\)/g,systemInsets.top+'px').replace(/env\(safe-area-inset-bottom(?:,\s*0px)?\)/g,systemInsets.bottom+'px');
   body=Buffer.from(css);
  }
  return route.fulfill({contentType:mime[extname(file)]||'application/octet-stream',body});
 });
 const page=await context.newPage();
 for(const [width,columns] of [[320,1],[390,1],[590,1],[768,2],[1280,3]]){
  await page.setViewportSize({width,height:844});
  for(const path of ['/services','/feed/1','/auth','/add']){
   await page.goto('http://localhost:54170'+path);await page.locator('.busyOverlay').waitFor({state:'hidden'});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Overflow ${path} ${width}`);
   if(path==='/services'){
    await page.locator('.tileCard').first().waitFor();
    const grid=await page.locator('.tileGrid').evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,width:el.firstElementChild.getBoundingClientRect().width}));assert.equal(grid.columns,columns);assert.equal(Math.round(grid.width),300);
   }
   if(path==='/feed/1'){
    await page.locator('.feedOverlay').waitFor();
    const boxes=await page.evaluate(()=>{const v=document.querySelector('video').getBoundingClientRect(),o=document.querySelector('.feedOverlay').getBoundingClientRect(),n=document.querySelector('.bottomNav').getBoundingClientRect();return {position:getComputedStyle(document.querySelector('.feedOverlay')).position,inside:o.top>=v.top&&o.bottom<=v.bottom,aboveNav:o.bottom<=n.top};});
    assert.equal(boxes.position,'absolute');assert(boxes.inside,`Overlay outside video at ${width}`);assert(boxes.aboveNav,`Overlay covered by navigation at ${width}`);
   }
  }
 }
 console.log('PASS: 4 routes at 5 widths, 300px cards, 1/2/3 columns, overlay on video above navigation.');
 await page.goto('http://localhost:54170/auth');
 await page.locator('input[name=username]').fill('layout-test');await page.locator('input[name=password]').fill('test-only-password');await page.getByRole('button',{name:'Войти',exact:true}).click();await page.waitForURL('**/services');
 for(const width of [320,1280]){
  await page.setViewportSize({width,height:844});await page.getByRole('button',{name:'Добавление',exact:true}).click();await page.locator('#name').waitFor();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert(await page.locator('#video').isVisible());assert(await page.locator('#image').isVisible());
  await page.getByRole('button',{name:'Плитка',exact:true}).click();
 }
 standalone=true;
 for(const insets of [null,{top:44,bottom:48}]){
  systemInsets=insets;
  const top=insets?.top||24,bottom=insets?.bottom||32;
  for(const [width,height] of [[320,568],[390,844],[844,390]]){
   await page.setViewportSize({width,height});
   for(const path of ['/services','/feed/1','/auth','/add']){
    await page.goto('http://localhost:54170'+path);await page.locator('.busyOverlay').waitFor({state:'hidden'});
    if(path==='/feed/1')await page.locator('.feedOverlay').waitFor();
    if(path==='/add'){
     await page.getByRole('link',{name:'войти',exact:true}).click();
     await page.locator('input[name=username]').fill('layout-test');await page.locator('input[name=password]').fill('test-only-password');
     await page.getByRole('button',{name:'Войти',exact:true}).click();await page.waitForURL('**/services');
     await page.getByRole('button',{name:'Добавление',exact:true}).click();await page.locator('#name').waitFor();
    }
    await page.evaluate(()=>window.scrollTo(0,0));
    const layout=await page.evaluate(()=>{
     const n=document.querySelector('.bottomNav').getBoundingClientRect();
     const first=document.querySelector('.page > :first-child')?.getBoundingClientRect();
     const overlay=document.querySelector('.feedOverlay')?.getBoundingClientRect();
     const video=document.querySelector('video')?.getBoundingClientRect();
     return {navTop:n.top,navBottom:n.bottom,firstTop:first?.top,videoTop:video?.top,overlayTop:overlay?.top,overlayBottom:overlay?.bottom,overflow:document.documentElement.scrollWidth>innerWidth,
      links:[...document.querySelectorAll('.bottomNav button')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom};})};
    });
    assert(!layout.overflow,`PWA overflow ${path} ${width}`);
    assert(layout.navBottom<=height-bottom,`PWA navigation behind system bar ${path}`);
    assert(layout.links.every(r=>r.top>=top && r.bottom<=height-bottom),`PWA navigation buttons clipped ${path}`);
    if(path==='/feed/1'){
     assert(layout.videoTop>=top,'PWA video under status bar');
     assert(layout.overlayTop>=top,'PWA overlay under status bar');
     assert(layout.overlayBottom<=layout.navTop,'PWA overlay under navigation');
    }else{
     assert(layout.firstTop>=top,`PWA form under status bar ${path} ${width} ${JSON.stringify(layout)}`);
     await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
     const last=await page.locator('.page').evaluate(el=>el.lastElementChild.getBoundingClientRect().bottom);
     const navTop=await page.locator('.bottomNav').evaluate(el=>el.getBoundingClientRect().top);
     assert(last<=navTop,`PWA last content hidden by navigation ${path}`);
    }
   }
  }
 }
 console.log('PASS: modeled standalone PWA at 3 portrait/landscape sizes with Android fallback and larger OS insets; forms, feed and all navigation buttons stay outside system bars.');
 console.log('PASS: authenticated add form fits 320px and 1280px using isolated mocked API; no actual login or database writes.');
}finally{await browser.close();}
