// Static build for Vercel. Copies the source site and fetches unmodified catalog photos.
import { readFile, readdir, copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const out='dist';
const raw=await readFile('catalog.js','utf8');
const names=[...new Set([...raw.matchAll(/"image":"([^"]+)"/g)].map(m=>m[1]))];
if(names.length!==23)throw new Error(`Expected 23 catalog images, got ${names.length}`);
await mkdir(out+'/assets/products',{recursive:true});
for(const file of ['index.html','app.js','catalog.js','styles.css'])await copyFile(file,out+'/'+file);
for(const kind of ['scenes','notes']){
 await mkdir(`${out}/assets/${kind}`,{recursive:true});
 for(const name of await readdir(`assets/${kind}`))await copyFile(`assets/${kind}/${name}`,`${out}/assets/${kind}/${name}`);
}
// Fetch in small groups to protect the catalog host from bursts.
for(let i=0;i<names.length;i+=4){
 await Promise.all(names.slice(i,i+4).map(async name=>{
  const url=`https://zarium-parfum-catalogo.vercel.app/assets/products/${encodeURIComponent(name)}`;
  const response=await fetch(url,{signal:AbortSignal.timeout(16000)});
  if(!response.ok)throw new Error(`Photo download failed: ${name} (${response.status})`);
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.length<500)throw new Error(`Unexpected photo size: ${name}`);
  await writeFile(`${out}/assets/products/${name}`,bytes);
 }));
}
console.log(`Zarium build: ${names.length} original product photos, 6 scenes and 16 ingredient textures.`);
