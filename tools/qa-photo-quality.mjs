import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'file:///C:/Users/18082/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const all=JSON.parse(await fs.readFile('dist/scenes.json','utf8'));
const audit=JSON.parse(await fs.readFile('database/photo-quality-decisions.json','utf8'));
const eligible=all.filter(s=>s.available&&s.yearVerified&&Number.isFinite(s.year)&&(s.yearEnd??s.year)<2000);
for(const {id} of audit.excluded){assert(!eligible.some(s=>s.id===id));assert(all.some(s=>s.id===id),'Preserve original scene metadata')}
for(const {id} of audit.added){const s=eligible.find(s=>s.id===id);assert(s?.qualityReview?.postalMarks===false);assert(s.dateEvidence.text);assert(s.source)}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:1280,height:960}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:4294');await p.waitForSelector('.scene-card');
 const broken=await p.evaluate(async list=>{const result=[];for(const s of list){try{const i=new Image();i.src=s.image;await i.decode();if(i.naturalWidth<250)result.push(s.id)}catch{result.push(s.id)}}return result},eligible);assert.deepEqual(broken,[]);
 assert.equal(await p.locator('#editor-scene optgroup').count(),new Set(eligible.map(s=>s.province)).size);
 // Saved works using an excluded background must remain viewable and exportable.
 await p.evaluate(async()=>{const {write}=await import('./silver-store.js');const works=[];for(let n=0;n<2;n++){const c=document.createElement('canvas');c.width=480;c.height=640;const x=c.getContext('2d');x.fillStyle=n?'#bc3425':'#294b41';x.fillRect(0,0,c.width,c.height);x.fillStyle='white';x.font='28px sans-serif';x.fillText('相册回归测试 '+n,30,70);const blob=await new Promise(r=>c.toBlob(r));works.push({id:'quality-qa-'+n,sceneId:n?'cn-09':'history-19027678',title:n?'上海 · 外滩':'厦门 · 已保存的旧作品',blob,caption:'留在相册里的旧时光',captions:['江边的风，吹过记忆。','岁月远去，故乡仍在。','愿美好与家人一起珍藏。'],createdAt:'2026-11-29T00:00:00Z'})}await write('works',works);await write('albumSettings',{title:'留住旧时光',selected:works.map(w=>w.id)})});
 await p.reload();await p.waitForSelector('.scene-card');await p.goto('http://127.0.0.1:4294/#album');await p.waitForSelector('#album.current');assert.equal(await p.locator('#album-grid .scene-card').count(),2);assert.equal(await p.locator('#album-title').inputValue(),'留住旧时光');
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#export-album').click()]);const html=await fs.readFile(await download.path(),'utf8');assert.match(html,/留住旧时光/);assert.equal((html.match(/data:image\/png;base64,/g)||[]).length,2);for(const text of ['江边的风','岁月远去','家人一起珍藏','厦门'])assert(html.includes(text));
 await p.locator('#preview-book').click();await p.waitForSelector('#book-scene canvas');await p.waitForTimeout(500);assert.equal(await p.locator('#book-scene canvas').evaluate(c=>c.width>100&&c.height>100),true);await p.locator('#book-next').click();assert.equal(await p.locator('#book-page').innerText(),'第 1 页');await p.locator('#book-next').click();assert.equal(await p.locator('#book-page').innerText(),'第 2 页');await p.locator('#book-prev').click();assert.equal(await p.locator('#book-page').innerText(),'第 1 页');await p.screenshot({path:'qa-album-quality.png'});assert.deepEqual(errors,[]);
 console.log('PHOTO QUALITY PASSED:',eligible.length,'decoded photos;',audit.excluded.length,'excluded from new selection;',audit.added.length,'reviewed additions; province groups; existing excluded-background works retained; two-photo/three-caption HTML export; Three.js book and page navigation.');
}finally{await browser.close()}
