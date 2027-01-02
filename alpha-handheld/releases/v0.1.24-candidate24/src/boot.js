// Start the loader independently before importing the game/editor graph.
(()=>{
  const loader=document.getElementById("loading");
  let canvas=document.getElementById("infinity");
  const boot=(window.wildboundBoot={frames:[],painted:false,mode:"worker"});
  let worker,fallbackTimer,watchdog,resolvePaint,settled=false;
  const nativeImage=document.getElementById('infinity-native');
  const stage=document.getElementById('loading-stage'),track=document.getElementById('loading-progress-track'),
    fill=document.getElementById('loading-progress-fill'),count=document.getElementById('loading-stage-count'),panel=document.getElementById('loading-progress');
  const progress=globalThis.WildboundLoadingProgress?.createLoadingProgress(state=>{
    if(!stage||!track||!fill||!count||!panel)return;
    stage.textContent=state.label;
    const later=state.mode!=='startup';
    track.hidden=later;count.hidden=later;
    count.textContent=state.count+' of '+state.total+' stages complete';
    track.setAttribute('aria-valuenow',String(state.count));
    fill.style.transform='scaleX('+state.ratio+')';
    panel.dataset.failed=String(state.failed);
  });
  boot.reportPhase=phase=>progress?.mark(phase);
  boot.beginWarmup=()=>progress?.warmup();
  boot.finishWarmup=()=>progress?.finish();
  boot.failLoading=()=>{progress?.fail();boot.stopAnimation?.();};
  progress?.state();
  const firstPaint=new Promise(resolve=>{resolvePaint=resolve;});
  const log=(message)=>console.info("[Wildbound handheld loader] "+message);
  function settle(){if(settled)return;settled=true;clearTimeout(watchdog);resolvePaint();}
  function painted(data){
    boot.painted=true;boot.frames.push(data);
    if(boot.frames.length>40)boot.frames.shift();
    if(boot.firstDraw===undefined){boot.firstDraw=performance.now();log("first paint mode="+boot.mode);settle();}
  }
  function fallback(reason){
    if(boot.mode==="fallback"||boot.mode==="text-only")return;
    clearTimeout(watchdog);boot.mode="fallback";log("fallback reason="+reason);
    worker?.terminate();worker=null;
    // A transferred canvas cannot acquire a main-thread context again.
    const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;
    let c=null;
    try{c=canvas.getContext("2d");}catch{}
    if(!c||!globalThis.WildboundLoadingTrail){
      boot.mode="text-only";log("canvas unavailable; continuing with text cover");
      boot.startAnimation=()=>{};boot.stopAnimation=()=>{};settle();return;
    }
    const trail=WildboundLoadingTrail.createLoadingTrail(c);let lastRecord=-Infinity;
    boot.startAnimation=()=>{
      clearInterval(fallbackTimer);
      const draw=()=>{
        const now=performance.now(),result=trail.draw(now);
        if(result&&(boot.firstDraw===undefined||now-lastRecord>=250)){lastRecord=now;painted({time:Date.now(),phase:result.phase,painted:true});}
      };
      draw();fallbackTimer=setInterval(draw,50);
    };
    boot.stopAnimation=()=>clearInterval(fallbackTimer);
    if(!loader.classList.contains("done"))boot.startAnimation();else settle();
  }
  function startWorker(){
  boot.mode="worker";
  try{
    worker=new Worker("src/loading-worker.js");
    worker.onmessage=({data})=>{if(data.type==="frame")painted(data);else if(data.type==="unavailable")fallback("worker-context-unavailable");};
    worker.onerror=()=>fallback("worker-error");
    const offscreen=canvas.transferControlToOffscreen();
    boot.startAnimation=()=>worker?.postMessage({type:"start"});
    boot.stopAnimation=()=>worker?.postMessage({type:"stop"});
    worker.postMessage({canvas:offscreen},[offscreen]);log("worker requested");
    if(!settled)watchdog=setTimeout(()=>fallback("worker-no-first-paint"),3000);
  }catch{fallback("worker-or-offscreen-unsupported");}
  }
  // Servo supports native animated GIFs. The image contains the exact old
  // hundred pixel phases; no JS interval or canvas transfers in this path.
  // Native presentation can still stall if the embedded renderer is busy.
  function startNative(){
    boot.mode="native-image-loading";
    let resolved=false;
    const useWorker=reason=>{
      if(resolved)return;resolved=true;clearTimeout(watchdog);
      log("native image fallback reason="+reason);
      nativeImage.hidden=true;canvas.hidden=false;
      startWorker();
    };
    nativeImage.onload=()=>{
      if(resolved)return;resolved=true;clearTimeout(watchdog);
      boot.mode="native-image";nativeImage.hidden=false;canvas.hidden=true;
      boot.startAnimation=()=>{nativeImage.hidden=false;};
      boot.stopAnimation=()=>{nativeImage.hidden=true;};
      boot.firstDraw=performance.now();
      log("native image decoded; paint opportunity before import");
      // Decode is NOT proof of screen presentation; wait for the normal two
      // animation-frame opportunities before importing the game.
      settle();
    };
    nativeImage.onerror=()=>useWorker("image-error");
    watchdog=setTimeout(()=>useWorker("image-timeout"),3000);
    nativeImage.src="assets/loading-infinity.gif";
  }
  if(window.wildboundHandheld?.edition==="handheld-h700-rocknix-a1"&&nativeImage)startNative();
  else startWorker();
  new MutationObserver(()=>{if(loader.classList.contains("done"))boot.stopAnimation();}).observe(loader,{attributes:true,attributeFilter:["class"]});
  // Boot the saved display preference independently of the large game graph.
  // It covers the startup loader, lobby title, and later application UI.
  const earlyCrt=import('./crt-filter.mjs').then(m=>m.bindCrtFilter(null,document.getElementById('crt-screen-effect'))).catch(()=>{});
  const domReady=new Promise(resolve=>{
    if(document.readyState!=="loading")resolve();
    else document.addEventListener("DOMContentLoaded",resolve,{once:true});
  });
  boot.ready=Promise.all([firstPaint, domReady, earlyCrt])
    .then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    .then(async()=>{
      boot.importStarted=performance.now();log("module import started");
      try{await import("../app.mjs");boot.finished=performance.now();log("module import completed");}
      catch(error){boot.error=String(error);boot.stopAnimation();boot.failLoading();loader.querySelector("p").textContent=`Could not start Wildbound: ${error?.message||error}. Restart the app.`;log("module import failed");console.error(error);}
    });
})();
