
const assert=require('node:assert/strict'),{createHash}=require('node:crypto'),{PNG}=require('pngjs'),{createService,digest}=require('../cloudfunctions/oldplaces/service'),{sha256}=require('../miniprogram/lib/hash'),catalog=require('../cloudfunctions/oldplaces/catalog.json'),{captions}=require('../miniprogram/lib/prose'),{tone}=require('../miniprogram/lib/canvas');
for(const text of['','abc','我自己的照片']){const b=Buffer.from(text);assert.equal(sha256(b),createHash('sha256').update(b).digest('hex'))}
const png=new PNG({width:3,height:4});png.data.fill(180);const bytes=PNG.sync.write(png),uidA=digest('wechat-a').slice(0,32),uidB=digest('wechat-b').slice(0,32),ctxA={OPENID:'wechat-a'},ctxB={OPENID:'wechat-b'},works=new Map(),blob=new Map(),profiles=new Map(),quota=new Map();
const file=(uid,name)=>'cloud://env.bucket/private/'+uid+'/'+name;
const files={async catalogImage(id){assert(catalog.some(s=>s.id===id));return bytes},async read(id){if(!blob.has(id))throw Error('missing');return blob.get(id)},async write(p,b){const id='cloud://env.bucket/'+p;blob.set(id,b);return id},async remove(ids){ids.forEach(x=>blob.delete(x))},validatePNG(b,max){const d=PNG.sync.read(b);if(d.width*d.height>max)throw Error('IMAGE_TOO_LARGE');return d}};
const store={async ready(){return{op_profiles:true,op_works:true,op_favorites:true,op_limits:true}},async consumeQuota(uid,date,max){const k=uid+date,n=quota.get(k)||0;if(n>=max)throw Error('DAILY_LIMIT');quota.set(k,n+1)},async profile(id,row){profiles.set(id,row)},async getWork(id){return works.get(id)},async saveWork(id,row){works.set(id,row)},async works(uid){return[...works.values()].filter(w=>w.uid===uid)},async ranking(){const map=new Map();for(const w of works.values())if(w.kind==='portrait'&&w.sceneId!=='custom')map.set(w.sceneId,(map.get(w.sceneId)||0)+1);return[...map].map(([sceneId,count])=>({sceneId,count}))},async favorite(){},async favorites(){return[]},async deleteWork(id){works.delete(id)},async deleteOwner(uid){for(const[id,w]of works)if(w.uid===uid)works.delete(id);profiles.delete(uid)}};
const service=createService({store,files,catalog,segment:async()=>bytes,now:()=> '2026-11-30T10:00:00Z'});
(async()=>{
 await assert.rejects(()=>service({action:'works'},{}),/LOGIN_REQUIRED/);
 assert.equal((await service({action:'catalog'},ctxA)).length,55);
 await assert.rejects(()=>service({action:'photo',sceneId:'../../private'},ctxA),/INVALID_SCENE/);
 const a=file(uidA,'works/a.png');blob.set(a,bytes);
 const saved=await service({action:'saveWork',fileID:a,sceneId:'cn-09',caption:'亲笔文字',captions:['一','二','三'],uid:uidB},ctxA);assert.equal(saved.uid,uidA);assert.equal(saved.openid,undefined);assert.equal(saved._openid,undefined);
 await assert.rejects(()=>service({action:'readPrivate',fileID:a},ctxB),/NOT_OWNER/);
 await assert.rejects(()=>service({action:'saveWork',fileID:a,sceneId:'cn-09'},ctxB),/NOT_OWNER/);
 const repeated=file(uidA,'works/repeat.png');blob.set(repeated,bytes);const again=await service({action:'saveWork',fileID:repeated,sceneId:'cn-09',caption:'修改后的亲笔文字'},ctxA);assert.equal(saved.id,again.id);assert.equal(again.caption,'修改后的亲笔文字');assert.equal(blob.has(repeated),false);assert.equal((await service({action:'rankings'},ctxA))[0].count,1);
 const b=file(uidB,'works/b.png');blob.set(b,bytes);const savedB=await service({action:'saveWork',fileID:b,sceneId:'cn-09'},ctxB);assert.equal((await service({action:'rankings'},ctxA))[0].count,2);
 const ownAlbum=file(uidA,'works/album.png');const otherBytes=Buffer.from(bytes);blob.set(ownAlbum,otherBytes);
 await assert.rejects(()=>service({action:'saveAlbum',fileID:ownAlbum,workIds:[savedB.id]},ctxA),/NOT_OWNER/);
 await assert.rejects(()=>service({action:'deleteWork',id:savedB.id},ctxA),/NOT_OWNER/);
 const p=file(uidA,'portraits/a.png');blob.set(p,bytes);const cut=await service({action:'segment',fileID:p},ctxA);assert.equal(blob.has(p),false);const read=await service({action:'readPrivate',fileID:cut.fileID},ctxA);assert(Buffer.from(read.base64,'base64').equals(bytes));await service({action:'deleteTemporary',fileID:cut.fileID},ctxA);assert.equal(blob.has(cut.fileID),false);await assert.rejects(()=>service({action:'deleteTemporary',fileID:a},ctxA),/NOT_TEMPORARY/);
 for(let n=0;n<9;n++){const p=file(uidA,'portraits/'+n+'.png');blob.set(p,bytes);await service({action:'segment',fileID:p},ctxA)}
 const limited=file(uidA,'portraits/limit.png');blob.set(limited,bytes);await assert.rejects(()=>service({action:'segment',fileID:limited},ctxA),/DAILY_LIMIT/);assert.equal(blob.has(limited),false);
 const unavailable=createService({store,files,catalog,segment:null});const noConfig=file(uidB,'portraits/no-config.png');blob.set(noConfig,bytes);await assert.rejects(()=>unavailable({action:'segment',fileID:noConfig},ctxB),/SEGMENTATION_NOT_CONFIGURED/);assert.equal(blob.has(noConfig),false);
 const prose=captions({city:'上海',place:'外滩'},'金婚、老同学',{variation:1});assert.equal(prose.length,3);assert(prose.every(t=>t.includes('金婚')&&t.includes('老同学')));assert.notDeepEqual(prose,captions({city:'上海',place:'外滩'},'金婚、老同学',{variation:2}));
 const sample={data:new Uint8ClampedArray([200,80,50,255])};let written;tone({getImageData:()=>sample,putImageData:x=>written=x},1,1,'经典黑白');assert.equal(written.data[0],written.data[1]);assert.equal(written.data[1],written.data[2]);assert.equal(written.data[3],255);
 await service({action:'deleteAccount'},ctxA);assert.equal((await service({action:'works'},ctxA)).length,0);assert.equal((await service({action:'works'},ctxB)).length,1);
 console.log('PASS: true caller identity; private file/album ownership; duplicate image dedup; cross-user aggregate ranking; caption updates; full PNG decode; segmentation transport contract and raw-file cleanup; daily quota; nonconfigured service cannot fake cutout; original prose variations; real pixel filters; owner-only deletion. No live cloud or vision service was invoked.');
})().catch(e=>{console.error(e);process.exitCode=1});
