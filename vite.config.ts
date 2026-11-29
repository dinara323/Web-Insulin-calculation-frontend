import {defineConfig,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'');
 const proxy={
  '/api':{target:env.API_TARGET||'http://127.0.0.1:3000',changeOrigin:true},
  '/s3':{target:env.S3_TARGET||'http://127.0.0.1:9000',changeOrigin:true,rewrite:(path:string)=>path.replace(/^\/s3/,'')},
 };
 return {plugins:[react()],server:{host:true,port:5173,strictPort:true,proxy},preview:{host:true,port:5173,strictPort:true,proxy}};
});
