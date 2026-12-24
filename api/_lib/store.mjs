import { initialState } from './core.mjs'
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
const PATHNAME='avichi-seat-booking/state.json'
export function fileStore(file){let chain=Promise.resolve();return{transact(fn){const run=async()=>{let state;try{state=JSON.parse(await readFile(file,'utf8'))}catch{state=initialState()}const{result,changed}=fn(state);if(changed){await mkdir(dirname(file),{recursive:true});const tmp=file+'.tmp';await writeFile(tmp,JSON.stringify(state));await rename(tmp,file)}return result};chain=chain.then(run,run);return chain}}}
export function blobStore(){return{async transact(fn){const{get,put,head,BlobPreconditionFailedError}=await import('@vercel/blob');
 for(let attempt=0;attempt<10;attempt++){const found=await get(PATHNAME,{access:'private',useCache:false}).catch(()=>null);
  if(!found){const state=initialState();try{await put(PATHNAME,JSON.stringify(state),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'})}catch{continue}}
  const meta=await head(PATHNAME).catch(()=>null);if(!meta)continue;const current=await get(PATHNAME,{access:'private',useCache:false});if(!current||current.statusCode!==200)continue;
  const state=JSON.parse(await new Response(current.stream).text());const{result,changed}=fn(state);if(!changed)return result;
  try{await put(PATHNAME,JSON.stringify(state),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:meta.etag,contentType:'application/json',cacheControlMaxAge:60});return result}
  catch(e){if(e instanceof BlobPreconditionFailedError||/precondition/i.test(e.message||''))continue;throw e}}
 throw new Error('Storage conflict, please retry')}}}
export function defaultStore(){if(process.env.BLOB_READ_WRITE_TOKEN||process.env.BLOB_STORE_ID)return blobStore();return fileStore(process.env.STATE_FILE||'/tmp/avichi-state.json')}
