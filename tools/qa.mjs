import {chromium} from 'file:///C:/Users/18082/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--no-sandbox']});
const p=await b.newPage({viewport:{width:1440,height:1050}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:4286');await p.waitForSelector('.photo-card');await p.waitForTimeout(2500);
console.log('cards',await p.locator('#photo-grid .photo-card').count(),'images',await p.locator('#photo-grid img').evaluateAll(a=>a.every(i=>i.complete&&i.naturalWidth>0)),'canvas',await p.locator('#book-scene canvas').count());
await p.screenshot({path:'qa-desktop.png',fullPage:true});
await p.locator('#photo-grid .save-photo').first().click();console.log('saved',await p.locator('#saved-count').innerText());
await p.locator('#photo-grid .photo-open').first().click();console.log('source',await p.locator('#detail-source').getAttribute('href'));await p.locator('#photo-dialog .close').click();
await p.locator('[data-studio]').first().click();await p.waitForSelector('#studio-scene canvas');await p.locator('#book-title').fill('爸爸的上海记忆');await p.locator('#book-recipient').fill('爸爸');await p.locator('#book-message').fill('还记得我们一起走过的街道吗？');await p.locator('[data-color="#713f35"]').click();await p.locator('#next-page').click();console.log('page',await p.locator('#page-indicator').innerText());
await p.waitForTimeout(1200);await p.screenshot({path:'qa-studio.png'});const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#book-form button[type=submit]').click()]);console.log('download',download.suggestedFilename());await p.locator('#studio-dialog .close').click();
await p.reload();await p.waitForSelector('.photo-card');console.log('persistence',await p.locator('#saved-count').innerText(),await p.locator('#book-title').inputValue());
await p.locator('[data-city=hangzhou]').click();console.log('hangzhou',await p.locator('#photo-grid .photo-card').count());
await p.locator('#place').fill('Shanghai Nanjing Road');await p.locator('#from-year').fill('1920');await p.locator('#to-year').fill('1940');await p.locator('#search-submit').click();await p.waitForFunction(()=>!document.querySelector('#search-submit').disabled,{timeout:26000});console.log('search',await p.locator('#gallery-meta').innerText(),await p.locator('#search-status').innerText());
await p.setViewportSize({width:390,height:844});await p.locator('[data-city=all]').click();await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(500);console.log('mobileOverflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await p.screenshot({path:'qa-mobile.png',fullPage:true});console.log('errors',JSON.stringify(errors));await b.close();

