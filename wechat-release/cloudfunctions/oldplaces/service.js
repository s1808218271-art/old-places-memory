
const crypto=require('crypto');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const safe=(s,n=200)=>String(s||'').trim().slice(0,n);
function createService({store,files,catalog,segment,now=()=>new Date().toISOString()}){
 const scenes=new Map(catalog.map(s=>[s.id,s]));
 const eligible=s=>s&&s.available&&s.yearVerified&&(s.yearEnd||s.year)<2000;
 function identity(context){if(!context||!context.OPENID)throw Error('LOGIN_REQUIRED');return{openid:context.OPENID,uid:digest(context.OPENID).slice(0,32)}}
 function ownPath(id,uid){if(typeof id!=='string'||!id.startsWith('cloud://')||!id.includes('/private/'+uid+'/'))throw Error('NOT_OWNER');return id}
 async function owner(uid,id){const w=await store.getWork(safe(id,100));if(!w||w.uid!==uid)throw Error('NOT_OWNER');return w}
 function view(w){const{openid,_openid,_id,...data}=w;return data}
 return async(event={},context={})=>{
  const {uid,openid}=identity(context),action=event.action;
  if(action==='health')return{ready:await store.ready(),segmentationReady:!!segment,paymentEnabled:false,publicCommunityEnabled:false};
  if(action==='login'){await store.profile(uid,{uid,openid,_openid:openid,updatedAt:now()});return{uid}}
  if(action==='catalog')return catalog.filter(eligible).map(({image,...s})=>s);
  if(action==='photo'){const s=scenes.get(safe(event.sceneId));if(!eligible(s))throw Error('INVALID_SCENE');const bytes=await files.catalogImage(s.id);return{base64:bytes.toString('base64'),mime:'image/jpeg',sceneId:s.id}}
  if(action==='works')return(await store.works(uid)).map(view);
  if(action==='rankings')return store.ranking();
  if(action==='favorite'){const id=safe(event.sceneId);if(!eligible(scenes.get(id)))throw Error('INVALID_SCENE');await store.favorite(uid,id,event.save!==false,openid);return{saved:event.save!==false}}
  if(action==='favorites')return store.favorites(uid);
  if(action==='readPrivate'){const id=ownPath(event.fileID,uid),bytes=await files.read(id),offset=Number(event.offset)||0;if(bytes.length>8*1024*1024||!Number.isSafeInteger(offset)||offset<0||offset>bytes.length)throw Error('INVALID_IMAGE');const chunk=bytes.subarray(offset,offset+196608);return{base64:chunk.toString('base64'),next:offset+chunk.length,done:offset+chunk.length===bytes.length}}
  if(action==='deleteTemporary'){const id=ownPath(event.fileID,uid);if(!/\/(portraits|segments)\//.test(id))throw Error('NOT_TEMPORARY');await files.remove([id]);return{deleted:true}}
  if(action==='segment'){
   const id=ownPath(event.fileID,uid);if(!id.includes('/portraits/'))throw Error('INVALID_IMAGE');
   try{if(!segment)throw Error('SEGMENTATION_NOT_CONFIGURED');await store.consumeQuota(uid,now().slice(0,10),10);const input=await files.read(id);if(input.length>3.5*1024*1024)throw Error('IMAGE_TOO_LARGE');files.validatePNG(input,1960000);const output=await segment(input);if(!output?.length)throw Error('NO_PERSON');files.validatePNG(output,4000000);const result=await files.write('private/'+uid+'/segments/'+crypto.randomUUID()+'.png',output);return{fileID:result,bytes:output.length}}finally{await files.remove([id]).catch(()=>{})}
  }
  if(action==='saveWork'||action==='saveAlbum'){
   const fileID=ownPath(event.fileID,uid);if(!fileID.includes('/works/'))throw Error('INVALID_IMAGE');const bytes=await files.read(fileID);if(bytes.length>8*1024*1024)throw Error('IMAGE_TOO_LARGE');files.validatePNG(bytes,8000000);
   let sceneId=safe(event.sceneId),scene=scenes.get(sceneId),kind='portrait',parents=[];
   if(action==='saveAlbum'){kind='album';parents=Array.isArray(event.workIds)?[...new Set(event.workIds)].slice(0,4):[];if(!parents.length)throw Error('EMPTY_ALBUM');for(const id of parents)await owner(uid,id);sceneId='';}
   else if(!eligible(scene)&&sceneId!=='custom')throw Error('INVALID_SCENE');
   const hash=digest(bytes),id=digest(uid+':'+hash),existing=await store.getWork(id);
   if(existing){if(existing.uid!==uid)throw Error('NOT_OWNER');if(existing.fileID!==fileID)await files.remove([fileID]);const updated={...existing,caption:safe(event.caption,3000)||existing.caption,captions:Array.isArray(event.captions)?event.captions.slice(0,3).map(x=>safe(x,3000)):existing.captions};await store.saveWork(id,updated);return view(updated)}
   const captions=(Array.isArray(event.captions)?event.captions:[]).slice(0,3).map(x=>safe(x,3000));const row={id,uid,openid,_openid:openid,fileID,imageHash:hash,sceneId,kind,workIds:parents,title:safe(event.title,80)||(scene?scene.title:'我的时光相册'),caption:safe(event.caption,3000)||captions[0]||'',captions,createdAt:now()};
   await store.saveWork(id,row);return view(row)
  }
  if(action==='deleteWork'){const w=await owner(uid,event.id);await files.remove([w.fileID]);await store.deleteWork(w.id);return{deleted:true}}
  if(action==='deleteAccount'){const list=await store.works(uid);for(let i=0;i<list.length;i+=50)await files.remove(list.slice(i,i+50).map(w=>w.fileID));await store.deleteOwner(uid);return{deleted:true}}
  throw Error('UNKNOWN_ACTION')
 }
}
module.exports={createService,digest};
