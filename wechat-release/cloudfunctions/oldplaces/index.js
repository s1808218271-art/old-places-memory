
const cloud=require('wx-server-sdk'),fs=require('fs'),path=require('path'),{PNG}=require('pngjs'),{createService,digest}=require('./service'),{segmentPortrait}=require('./segment');
cloud.init({env:cloud.DYNAMIC_CURRENT_ENV});const db=cloud.database(),A=db.command.aggregate;
const names={profiles:'op_profiles',works:'op_works',favorites:'op_favorites',limits:'op_limits'};
async function get(collection,id){try{return(await db.collection(collection).doc(id).get()).data}catch(e){if(/not exist|not found|-502005/i.test(String(e.message||e.errMsg)))return null;throw e}}
const store={
 async ready(){const result={};for(const n of Object.values(names)){try{await db.collection(n).limit(1).get();result[n]=true}catch{result[n]=false}}return result},
 async consumeQuota(uid,date,max){await db.collection(names.limits).where({expiresAt:db.command.lt(new Date())}).remove();await db.runTransaction(async tx=>{const ref=tx.collection(names.limits).doc(digest(uid+':'+date));let previous=null;try{previous=(await ref.get()).data}catch(e){if(!/not exist|not found|-502005/i.test(String(e.message||e.errMsg)))throw e}if((previous?.count||0)>=max)throw Error('DAILY_LIMIT');await ref.set({data:{date,count:(previous?.count||0)+1,expiresAt:new Date(Date.now()+48*3600000)}})})},
 async profile(id,row){const old=await get(names.profiles,id);await db.collection(names.profiles).doc(id).set({data:{...row,createdAt:old?.createdAt||new Date().toISOString()}})},
 getWork:id=>get(names.works,id),
 async saveWork(id,row){await db.collection(names.works).doc(id).set({data:row})},
 async works(uid){let rows=[],offset=0;while(offset<2000){const page=(await db.collection(names.works).where({uid}).orderBy('createdAt','desc').skip(offset).limit(100).get()).data;rows.push(...page);if(page.length<100)break;offset+=100}return rows},
 async favorite(uid,sceneId,save,openid){const id=uid+'-'+sceneId;if(save)await db.collection(names.favorites).doc(id).set({data:{uid,sceneId,_openid:openid}});else await db.collection(names.favorites).doc(id).remove()},
 async favorites(uid){return(await db.collection(names.favorites).where({uid}).limit(100).get()).data.map(x=>x.sceneId)},
 async ranking(){return(await db.collection(names.works).aggregate().match({kind:'portrait',sceneId:db.command.neq('custom')}).group({_id:'$sceneId',count:A.sum(1)}).sort({count:-1,_id:1}).limit(20).end()).list.map(x=>({sceneId:x._id,count:x.count}))},
 async deleteWork(id){await db.collection(names.works).doc(id).remove()},
 async deleteOwner(uid){await db.collection(names.works).where({uid}).remove();await db.collection(names.favorites).where({uid}).remove();await db.collection(names.profiles).doc(uid).remove()}
};
const files={
 catalogImage:id=>fs.promises.readFile(path.join(__dirname,'catalog-assets',id+'.jpg')),
 async read(id){return(await cloud.downloadFile({fileID:id})).fileContent},
 async write(cloudPath,fileContent){return(await cloud.uploadFile({cloudPath,fileContent})).fileID},
 async remove(fileList){if(fileList.length)await cloud.deleteFile({fileList})},
 validatePNG(bytes,maxPixels){if(bytes.length<24||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('INVALID_IMAGE');const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);if(!w||!h||w*h>maxPixels)throw Error('IMAGE_TOO_LARGE');const decoded=PNG.sync.read(bytes,{checkCRC:true});if(decoded.width!==w||decoded.height!==h)throw Error('INVALID_IMAGE');return{width:w,height:h}}
};
const segment=process.env.TENCENTCLOUD_SECRET_ID&&process.env.TENCENTCLOUD_SECRET_KEY?segmentPortrait:null;
const service=createService({store,files,catalog:require('./catalog.json'),segment});
exports.main=async event=>{try{return{ok:true,data:await service(event,cloud.getWXContext())}}catch(e){const permitted=['LOGIN_REQUIRED','NOT_OWNER','INVALID_IMAGE','INVALID_SCENE','IMAGE_TOO_LARGE','NO_PERSON','SEGMENTATION_NOT_CONFIGURED','NOT_TEMPORARY','EMPTY_ALBUM','UNKNOWN_ACTION','DAILY_LIMIT'];return{ok:false,error:permitted.includes(e.message)?e.message:'SERVICE_UNAVAILABLE'}}};
