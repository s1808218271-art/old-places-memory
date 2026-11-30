import fs from 'node:fs/promises';import path from 'node:path';import {spawnSync} from 'node:child_process';
const tag=process.argv[2]||'v3';if(!/^v[0-9]+$/.test(tag))throw Error('Use a version such as v2');const root=path.resolve('.'),release=path.join(root,'releases','china-preview-'+tag);
try{await fs.access(release);throw Error('Release directory already exists. Preserve it and choose a new version in this script.')}catch(e){if(e.code!=='ENOENT')throw e}
await fs.mkdir(path.join(release,'web'),{recursive:true});await fs.cp(path.join(root,'dist'),path.join(release,'web'),{recursive:true});
const config={region:'china-preview',auth:{provider:'unconfigured',signInPath:null,signOutPath:null},ai:{restoration:false,segmentation:true,imageGeneration:false},uploads:'browser-only'};
await fs.writeFile(path.join(release,'web','public-config.json'),JSON.stringify(config,null,2));await fs.copyFile(path.join(root,'deploy','china','nginx.conf'),path.join(release,'nginx.conf'));await fs.copyFile(path.join(root,'docs','china-deployment.md'),path.join(release,'部署说明.md'));await fs.copyFile(path.join(root,'docs','archive-sources.md'),path.join(release,'国际档案渠道.md'));
const archive=path.join(root,'releases','old-places-china-preview-'+tag+'.zip');const result=spawnSync('tar.exe',['-a','-cf',archive,'-C',release,'.'],{stdio:'inherit'});if(result.status!==0)throw Error('Archive packaging failed');console.log(JSON.stringify({directory:release,archive,mode:'static browser-only preview; domestic auth and AI not configured'}));

