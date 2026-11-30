
const crypto=require('crypto'),https=require('https');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const hmac=(key,text,encoding)=>crypto.createHmac('sha256',key).update(text).digest(encoding);
async function segmentPortrait(input){
 const secretId=process.env.TENCENTCLOUD_SECRET_ID,secretKey=process.env.TENCENTCLOUD_SECRET_KEY;if(!secretId||!secretKey)throw Error('SEGMENTATION_NOT_CONFIGURED');
 const timestamp=Math.floor(Date.now()/1000),date=new Date(timestamp*1000).toISOString().slice(0,10),service='bda',host='bda.tencentcloudapi.com',action='SegmentPortraitPic',body=JSON.stringify({Image:input.toString('base64'),RspImgType:'base64',Scene:'GEN'});
 const canonical='POST\n/\n\ncontent-type:application/json; charset=utf-8\nhost:'+host+'\n\ncontent-type;host\n'+sha(body),scope=date+'/'+service+'/tc3_request',stringToSign='TC3-HMAC-SHA256\n'+timestamp+'\n'+scope+'\n'+sha(canonical),dateKey=hmac('TC3'+secretKey,date),serviceKey=hmac(dateKey,service),signingKey=hmac(serviceKey,'tc3_request'),signature=hmac(signingKey,stringToSign,'hex');
 const authorization='TC3-HMAC-SHA256 Credential='+secretId+'/'+scope+', SignedHeaders=content-type;host, Signature='+signature;
 const response=await new Promise((resolve,reject)=>{const req=https.request({hostname:host,method:'POST',path:'/',timeout:25000,headers:{Authorization:authorization,'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(body),'X-TC-Action':action,'X-TC-Version':'2020-03-24','X-TC-Timestamp':timestamp,'X-TC-Region':process.env.TENCENTCLOUD_REGION||'ap-shanghai',...(process.env.TENCENTCLOUD_TOKEN?{'X-TC-Token':process.env.TENCENTCLOUD_TOKEN}:{})}},res=>{let out='';res.on('data',b=>{out+=b;if(out.length>12*1024*1024)req.destroy(Error('IMAGE_TOO_LARGE'))});res.on('end',()=>{try{resolve(JSON.parse(out).Response)}catch{reject(Error('SERVICE_UNAVAILABLE'))}})});req.on('timeout',()=>req.destroy(Error('SERVICE_UNAVAILABLE')));req.on('error',reject);req.end(body)});
 if(response.Error)throw Error('SERVICE_UNAVAILABLE');if(response.HasForeground===false||!response.ResultImage)throw Error('NO_PERSON');return Buffer.from(response.ResultImage,'base64')
}
module.exports={segmentPortrait};
