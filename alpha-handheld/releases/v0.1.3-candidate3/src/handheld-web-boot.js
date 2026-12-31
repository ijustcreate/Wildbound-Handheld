// All hosted game startup is gated behind the path and namespace shim.
(()=>{
 if(globalThis.wildboundHandheldWebBlocked!==false||globalThis.wildboundHandheldStorageReady!==true){
  const loader=document.getElementById('loading'),text=loader?.querySelector('p');
  if(text)text.textContent='Wildbound Handheld Alpha needs its dedicated page and isolated browser saves. This copy cannot safely start here.';
  const stage=document.getElementById('loading-stage');if(stage)stage.textContent='Browser storage or release path unavailable';
  return;
 }
 const script=document.createElement('script');script.src='src/boot.js';
 script.onerror=()=>{const p=document.querySelector('#loading p');if(p)p.textContent='Could not load Handheld Alpha. Reload this page.';};
 document.head.appendChild(script);
})();
