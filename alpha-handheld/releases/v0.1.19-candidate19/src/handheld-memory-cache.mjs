// Native H700 reference budgets. RetSurf owns the actual resource release and
// JS garbage collection; these bound only references owned by Wildbound.
export const H700_AUDIO_CACHE_BYTES=24*1024*1024;
export function createBoardImageCache(paths,load,{native=false,extraLimit=2}={}){
 const entries=new Map();
 if(native)entries.set('forest',load(paths.forest));
 else for(const [id,path] of Object.entries(paths))entries.set(id,load(path));
 return {
  get(id){
   if(!Object.hasOwn(paths,id))return null;
   if(entries.has(id)){const image=entries.get(id);if(native&&id!=='forest'){entries.delete(id);entries.set(id,image);}return image;}
   const image=load(paths[id]);entries.set(id,image);
   if(native)while(entries.size>extraLimit+1){const old=[...entries.keys()].find(k=>k!=='forest'&&k!==id);if(old===undefined)break;entries.delete(old);}
   return image;
  },
  stats(){return {entries:entries.size,keys:[...entries.keys()],rgbaBytes:[...entries.values()].reduce((n,image)=>n+(image?.naturalWidth||0)*(image?.naturalHeight||0)*4,0)};}
 };
}
export function createDecodedAudioCache({budget=H700_AUDIO_CACHE_BYTES,limit=96}={}){
 const entries=new Map();let bytes=0;
 function drop(key){const e=entries.get(key);if(e){bytes-=e.bytes;entries.delete(key);}}
 function trim(){while(entries.size>limit||bytes>budget){
  // Do not discard a pending decode to make room for a completed one.
  const key=[...entries].find(([,e])=>e.settled)?.[0]??entries.keys().next().value;
  if(key===undefined)break;drop(key);
 }}
 return {
  get(key){const e=entries.get(key);if(!e)return undefined;entries.delete(key);entries.set(key,e);return e.promise;},
  remember(key,promise){
   drop(key);const entry={promise,bytes:0,settled:false};entries.set(key,entry);trim();
   promise.then(buffer=>{
    if(entries.get(key)!==entry)return; // An old request may finish after eviction.
    if(!buffer){drop(key);return;}
    entry.settled=true;entry.bytes=buffer.length*buffer.numberOfChannels*4;
    if(!Number.isFinite(entry.bytes)||entry.bytes<0||entry.bytes>budget){entry.bytes=0;drop(key);return;}
    bytes+=entry.bytes;trim();
   },()=>{if(entries.get(key)===entry)drop(key);});
   return promise;
  },
  stats(){return {entries:entries.size,decodedBytes:bytes,budget,pending:[...entries.values()].filter(x=>!x.settled).length};}
 };
}
