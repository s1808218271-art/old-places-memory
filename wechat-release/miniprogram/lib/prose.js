const {sceneryProfiles,themeMaterial,essayReferences}=require('./essay-memory');

function parseKeywords(value){return [...new Set(String(value||'').split(/[，,、;；\s/]+/).map(x=>x.trim().slice(0,24)).filter(Boolean))].slice(0,6)}
const pick=(a,n)=>a[((n%a.length)+a.length)%a.length];
function subject(w,n){const a=/金婚|银婚|结婚|青婚|夫妻|爱人|相伴/.test(w)?['是寻常日子积攒的温柔','让我更懂得身边人的珍贵','愿这份并肩的心意，往后还长长久久']:/同学|朋友|重逢/.test(w)?['让隔着年岁的笑声，又重新坐到一起','是各自走过远路后，仍没有生疏的情分','愿下回相见，仍有说不完的家常']:/退休|晚年/.test(w)?['给生活打开了另一种宽裕的节奏','让我愿意为喜欢的小事多停留片刻','愿日子有闲，有趣，也有新的盼头']:/家乡|故乡|老家|乡愁/.test(w)?['是走得再远，也舍不得忘记的来处','常藏在旧名字和熟悉的问候里','愿每次想起，心里都有安稳的地方']:/父母|妈妈|爸爸|亲人/.test(w)?['是多年以后，仍想认真回应的牵挂','把朴素的关心留在了一餐一饭里','愿照片替我收好那份没有说完的惦念']:['是今天想写进相册的一份心意','让我把此刻和自己的回忆连在一起','愿这几个字牵挂的事情，想起仍然温暖'];return pick([`说到${w}，${a[0]}。`,`关于${w}，${a[1]}。`,`${w}，${a[2]}。`],n)}
function infer(words){const s=words.join(' ');return /金婚|结婚|青婚|爱人|夫妻/.test(s)?'couple':/同学|朋友|重逢/.test(s)?'reunion':/退休|晚年/.test(s)?'retire':/家乡|故乡|老家|父母/.test(s)?'hometown':'journey'}
function referenceFor(scene){const profile=sceneryProfiles.find(p=>new RegExp(p.match).test(scene.place||''));return essayReferences.map(r=>({r,score:r.places.filter(p=>(scene.city+' '+scene.place).includes(p)).length*5+(r.profiles.includes(profile?.id)?1:0)})).sort((a,b)=>b.score-a.score)[0]?.r}
function captions(scene,value,{theme='auto',style='all',variation=0}={}){
 const reference=referenceFor(scene);variation+=reference?.author==='鲁迅'?1:reference?.author==='郁达夫'?2:0;const words=parseKeywords(value),place=scene.place||'自选风景',city=scene.city||'',location=city&&city!==place?city+'的'+place:place,profile=sceneryProfiles.find(p=>new RegExp(p.match).test(place))||sceneryProfiles[sceneryProfiles.length-1],t=themeMaterial[theme==='auto'?infer(words):theme]||themeMaterial.journey,subjects=words.filter(w=>!location.includes(w));
 const opening=[`把今天的自己放进${location}的画面里，仿佛给一段回忆留了个座位。`,`不急着说去过多少地方，先在${location}停一停。`,`这一次，与${location}合张影。`,`好多话不知从哪里说起，就从眼前的${location}开始吧。`,`相册翻到${location}这一页，想留给自己一段安静的时间。`,`今天不为赶路，只为与${location}留下一点值得回看的光阴。`,`关于${location}，我想记住的，是此刻愿意停留的心情。`],closing=['有些好时光不用说得很大，认真记下来，便能在往后的日子里再暖一次。','等到以后翻开相册，希望还能记起今日的神情，也记得自己曾这样认真地喜欢生活。','把照片留给自己，也捎给牵挂的人；愿下一页，还有新的相逢和好消息。'];
 const custom=scene.custom&&scene.description?`我喜欢这幅风景里的${scene.description.slice(0,100)}。`:'';
 return Array.from({length:3},(_,i)=>{const n=variation*7+i,mode=style==='all'?i:['lyric','plain','bright'].indexOf(style),detail=pick(profile.details,n+variation),memory=pick(profile.memory,n),heart=pick(t.lines,n+variation),keys=subjects.map((w,k)=>subject(w,n+k)).join('');if(mode===1)return `${pick(opening,n+1)}${heart}${keys}${custom}${detail}${memory}${pick(closing,n+1)}`;if(mode===2)return `${pick(opening,n+2)}${keys}${heart}${custom}${pick(closing,n+2)}${detail}今天这一张，是给自己的一份小小鼓励：路可以慢慢走，好日子也可以一页一页地攒。`;return `${pick(opening,n)}${detail}${custom}${memory}${heart}${keys}${pick(closing,n)}`})
}

module.exports={parseKeywords,captions,referenceFor};
