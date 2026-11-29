const fs=require('node:fs');const path=require('node:path');const os=require('node:os');const {createRequire}=require('node:module');
const root=path.resolve(__dirname,'..');
const backend=process.env.INSULIN_BACKEND_DIR||path.join(os.homedir(),'insuline-calculation/Web-Insulin-calculation');
const req=createRequire(path.join(backend,'package.json'));
req('dotenv').config({path:path.join(backend,'.env'),quiet:true});
const {Client}=req('minio');const {Pool}=req('pg');
const client=new Client({endPoint:process.env.MINIO_ENDPOINT||'localhost',port:Number(process.env.MINIO_PORT||9000),useSSL:process.env.MINIO_USE_SSL==='true',accessKey:process.env.MINIO_ROOT_USER||'root',secretKey:process.env.MINIO_ROOT_PASSWORD||'rootpassword'});
const db=new Pool({host:process.env.DB_HOST||'localhost',port:Number(process.env.DB_PORT||5432),user:process.env.DB_USERNAME||'postgres',password:process.env.DB_PASSWORD,database:process.env.DB_DATABASE||'insulin_calculation'});
const names=['food-salmon-loop','calm-breakfast-loop','calm-insulin-loop','calm-glucose-care-loop'];
const downloads=process.env.INSULIN_MEDIA_SOURCE||'/mnt/c/Users/Huawei/Downloads';
function objectOf(value){if(!value)return null;try{const u=new URL(value);if(!['localhost','127.0.0.1','minio'].includes(u.hostname)||!['9000',''].includes(u.port))return null;const parts=u.pathname.slice(1).split('/');if(parts.length<2||parts.some(p=>p==='..'))throw Error('Unsafe object path');return {bucket:parts.shift(),key:decodeURIComponent(parts.join('/'))};}catch{return null;}}
(async()=>{try{
const {rows}=await db.query('SELECT id,video_url,image_url FROM insulin_services ORDER BY id');
const mapping=new Map(),targets=new Map();
for(const row of rows){const video=objectOf(row.video_url);if(!video)continue;if(!mapping.has(row.video_url))mapping.set(row.video_url,mapping.size%4);const index=mapping.get(row.video_url);targets.set(video.bucket+'/'+video.key,{...video,index,type:'video'});const image=objectOf(row.image_url);if(image&&!targets.has(image.bucket+'/'+image.key))targets.set(image.bucket+'/'+image.key,{...image,index,type:'image'});}
console.log(JSON.stringify({videos:[...mapping.entries()].map(([url,index])=>({url,replacement:names[index]})),objects:targets.size,apply:process.argv.includes('--apply')},null,2));
if(!process.argv.includes('--apply'))return;
const backupArg=process.argv.find(x=>x.startsWith('--backup='));if(!backupArg)throw Error('Backup directory is required');
const backup=path.resolve(root,backupArg.slice(9));if(!backup.startsWith(root+path.sep))throw Error('Backup must stay inside frontend');fs.mkdirSync(backup,{recursive:true});
if(fs.existsSync(path.join(backup,'minio-manifest.json')))throw Error('Backup already used; choose a new backup to preserve originals.');
const manifest=[];
for(const target of targets.values()){
 const source=path.join(downloads,(target.type==='image'&&target.index===0?'food-salmon':names[target.index])+(target.type==='video'?'.mp4':'.png'));if(!fs.existsSync(source))throw Error('Missing generated source');
 const local=path.resolve(backup,'minio',target.bucket,target.key);if(!local.startsWith(backup+path.sep))throw Error('Unsafe backup path');fs.mkdirSync(path.dirname(local),{recursive:true});
 try{const stat=await client.statObject(target.bucket,target.key);await client.fGetObject(target.bucket,target.key,local);target.previousMetadata=stat.metaData;}catch(e){if(!['NoSuchKey','NotFound','NoSuchObject'].includes(e.code))throw e;target.previouslyMissing=true;}
 manifest.push(target);
}
fs.writeFileSync(path.join(backup,'minio-manifest.json'),JSON.stringify(manifest,null,2));
for(const target of manifest){const source=path.join(downloads,(target.type==='image'&&target.index===0?'food-salmon':names[target.index])+(target.type==='video'?'.mp4':'.png'));await client.fPutObject(target.bucket,target.key,source,{'Content-Type':target.type==='video'?'video/mp4':'image/png','Cache-Control':'no-cache'});const stat=await client.statObject(target.bucket,target.key);if(stat.size!==fs.statSync(source).size)throw Error('Upload size mismatch');console.log('Replaced '+target.bucket+'/'+target.key+' -> '+names[target.index]);}
console.log('Media replacement complete; database URLs and backend source unchanged.');
}finally{await db.end();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
