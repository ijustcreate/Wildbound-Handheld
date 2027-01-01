// Handheld Web Alpha only. Same-origin key isolation, not a security boundary.
// Installed synchronously before preferences, loader, or any game modules.
(()=>{
 const prefix='wildbound-handheld-alpha:';
 const host=String(location.hostname||'').toLowerCase(),path=String(location.pathname||'');
 const exactPath=/^\/Wildbound-Handheld\/alpha-handheld\/(?:index\.html|releases\/v[0-9]+\.[0-9]+\.[0-9]+-candidate[0-9]+(?:-web1)?\/(?:index\.html)?)?$/.test(path);
 const publicPath=location.protocol==='https:'&&host==='ijustcreate.github.io'&&exactPath;
 const loopback=location.protocol==='http:'&&(host==='localhost'||host==='127.0.0.1')&&exactPath&&new URLSearchParams(location.search).get('handheldQA')==='1';
 const allowed=publicPath||loopback;
 let ready=false;
 if(allowed)try{
  const storage=window.localStorage;
  if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function'||!Number.isFinite(storage.length))throw Error('Browser storage unavailable');
  const keys=()=>Array.from({length:storage.length},(_,i)=>storage.key(i)).filter(k=>typeof k==='string'&&k.startsWith(prefix));
  const keyFor=key=>prefix+String(key);
  // Capture only the native Storage object in the closure. The game sees
  // the same method surface as regular Alpha; no unscoped Storage exposed.
  const scoped=Object.freeze({
   getItem(key){return storage.getItem(keyFor(key));},
   setItem(key,value){storage.setItem(keyFor(key),String(value));},
   removeItem(key){storage.removeItem(keyFor(key));},
   clear(){for(const key of keys())storage.removeItem(key);},
   key(index){const n=Number(index);if(!Number.isFinite(n)||n<0||Math.trunc(n)!==n)return null;return keys()[n]?.slice(prefix.length)??null;},
   get length(){return keys().length;}
  });
  Object.defineProperty(window,'localStorage',{value:scoped,writable:false,configurable:false});
  ready=window.localStorage===scoped;
 }catch{}
 Object.defineProperty(globalThis,'wildboundHandheldStorageReady',{value:ready,writable:false,configurable:false});
})();
