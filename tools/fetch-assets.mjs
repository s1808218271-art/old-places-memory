import fs from 'node:fs/promises';
const queries=[['shanghai','Shanghai Nanking Road 1920'],['hangzhou','Hangzhou West Lake 1900'],['paris','Paris street 1900'],['newyork','New York street 1905']];
const photos=[];
for(const [city,q] of queries){
 const u=new URL('https://commons.wikimedia.org/w/api.php');u.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:q+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'4',prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1200',format:'json'});
 try { const d=await (await fetch(u)).json(); for(const p of Object.values(d.query?.pages||{})){const i=p.imageinfo?.[0],m=i?.extmetadata||{};if(!i)continue; photos.push({id:String(p.pageid),city,title:p.title.replace('File:',''),url:i.thumburl||i.url,source:i.descriptionurl,date:m.DateTimeOriginal?.value||'年代待核实',description:m.ImageDescription?.value||'',author:m.Artist?.value||'见原始档案',license:m.LicenseShortName?.value||'待核实',licenseUrl:m.LicenseUrl?.value||''});}}catch(e){console.log(city,e.message)}
}
const first=JSON.parse(await fs.readFile('commons.json','utf8'));const p=Object.values(first.query.pages).find(p=>p.title==='File:1930 Shanghai.jpg');const i=p.imageinfo[0];photos.unshift({id:String(p.pageid),city:'shanghai',title:'上海，1930',url:i.thumburl,source:i.descriptionurl,date:'1930',author:i.extmetadata.Artist?.value||'见原始档案',license:i.extmetadata.LicenseShortName.value,licenseUrl:i.extmetadata.LicenseUrl?.value||''});
await fs.mkdir('dist/assets/photos',{recursive:true});
let n=0;for(const p of photos){try{const url=p.url.replace('thumb.wikimedia.org','upload.wikimedia.org');const r=await fetch(url);if(!r.ok)throw Error(r.status);await fs.writeFile(`dist/assets/photos/${p.id}.jpg`,Buffer.from(await r.arrayBuffer()));p.local=`./assets/photos/${p.id}.jpg`;n++;}catch(e){console.log('photo',p.id,e.message)}}
await fs.writeFile('dist/assets/photos.json',JSON.stringify(photos,null,2));console.log('Downloaded',n,'of',photos.length);
