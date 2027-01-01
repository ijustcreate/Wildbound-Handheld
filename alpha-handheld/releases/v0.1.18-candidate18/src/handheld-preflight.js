// Before the game's modules read saved preferences. This is present only
// in the separate RG34XXSP build. Do not overwrite an existing player choice.
(()=>{
 const allowed=globalThis.wildboundHandheldStorageReady===true;
 Object.defineProperty(globalThis,'wildboundHandheldWebBlocked',{value:!allowed,writable:false,configurable:false});
 if(!allowed)return;
 const profile=Object.freeze({enabled:true,edition:'handheld-h700-web-a1-pages',browserStandardInput:true,faceInputOrder:'standard-positional',hostedGifLoading:true,rasterScale:1,targetFps:30,panelWidth:720,panelHeight:480});
 Object.defineProperty(globalThis,'wildboundHandheld',{value:profile,writable:false,configurable:false});
 document.documentElement.dataset.wildboundHandheld='rg34xxsp';
 // Namespaced browser Storage was installed before this preflight.
 // Do not force any native controller labels.
 try{
  const defaults={
   'wildbound-shadow-style':'simple',
   'wildbound-ambient-occlusion':JSON.stringify({enabled:false,strength:.6}),
   'wildbound-adaptive-effects':'on',
   'wildbound-cel-shading':'off',
   'wildbound-crt-filter':'off',
   'wildbound-multiplayer-view-mode':'together'
  };
  for(const [key,value] of Object.entries(defaults))if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
 }catch{}
})();
