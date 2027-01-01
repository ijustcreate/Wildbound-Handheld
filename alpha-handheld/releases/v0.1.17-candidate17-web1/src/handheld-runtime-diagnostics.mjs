// Small, handheld-only runtime log. No user IDs, room names, URLs, input, or saved data.
const screens=new Set(['home','lobby','play','workshop']);
const phases=new Set(['lobby','play','won','lost']);
const stages=new Set(['frame-begin','simulation-begin','simulation-end','lobby-begin','lobby-end','world-draw-begin','world-draw-end','frame-end']);
const errorKinds=new Set(['Error','TypeError','RangeError','ReferenceError','SyntaxError','URIError','EvalError','DOMException','AbortError','QuotaExceededError']);
const fmt=n=>Number.isFinite(n)?n.toFixed(1):'-';
const label=(set,val)=>set.has(val)?val:'other';
function sourceName(filename){
  if(typeof filename!=='string')return '-';
  const m=filename.match(/\/(?:src\/)?([a-z0-9_.-]{1,65}\.m?js)$/i);
  return m?m[1]:'-';
}
export function createHandheldRuntimeDiagnostics(enabled,{now=()=>performance.now(),log=console.info}={}){
  if(!enabled)return null;
  let previous,map=0,nextReport=0,lastErrorWindow=-Infinity,errorCount=0,active=null,windowSamples=[];
  const gpuCache=new WeakMap();
  const seen=new Set();
  const emit=text=>log('[Wildbound handheld runtime] '+text);
  return {
    request(screen){emit('screen request '+label(screens,screen));},
    observe({screen,game,paused,metrics}){
      const room=game?.players?.[0]?.room??null,world=game?.localWorld?.id??game;
      const key=[screen,game,world,room,game?.generatedEnvironment,!!paused];
      const changed=!previous||key.some((v,i)=>v!==previous[i]);
      if(changed){
        previous=key;map++;seen.clear();nextReport=now()+10000;active=null;windowSamples=[];
        if(metrics?.enabled)metrics.reset();
        emit('map#'+map+' screen='+label(screens,screen)+' phase='+label(phases,game?.phase)+' layer='+(room?'interior':'outside')+' paused='+Number(!!paused)+' players='+Math.min(4,game?.players?.length||0));
      }
      return changed;
    },
    stage(name,collect=false){
      if(!stages.has(name))return;
      if(!seen.has(name)){seen.add(name);emit('map#'+map+' '+name);}
      if(!collect){active=null;return;}
      const time=now();
      if(name==='frame-begin'){active={start:time};return;}
      if(!active)return;
      if(name.endsWith('-begin'))active[name.slice(0,-6)]=time;
      else if(name.endsWith('-end')&&name!=='frame-end'){
        const key=name.slice(0,-4);
        if(Number.isFinite(active[key]))active[key+'Ms']=Math.max(0,time-active[key]);
      }else if(name==='frame-end'){
        active.cpuMs=Math.max(0,time-active.start);
        windowSamples.push(active);
        if(windowSamples.length>300)windowSamples.shift();
        active=null;
      }
    },
    report(metrics,{game,renderer,canvas}={}){
      if(!metrics?.enabled||now()<nextReport)return;
      nextReport=now()+10000;
      const values=[];
      for(const k of ['frame','cpu','simulation','world','simSteps','simAuthoritative','simMotion','simJournal','simTrainCapture','lobbySimulation','lobbyRender','lobbyShadow','lobbyShadowStatic','lobbyShadowPlayer','lobbyShadowFrodo','lobbyShadowDepth','lobbyLighting','lobbyActors','lobbyRoster','lobbyHeroUI']){
        const s=metrics.stats(k);if(s)values.push(k+' n='+s.count+' avg/p95/max='+fmt(s.mean)+'/'+fmt(s.p95)+'/'+fmt(s.max));
      }
      if(values.length)emit('map#'+map+' app elapsed ms (simSteps=count) '+values.join('; '));
      // Same completed frames, only measured subpasses. Averages are subset
      // counts rather than an ambiguous cross-screen rolling total.
      const paired=windowSamples;windowSamples=[];
      if(paired.length){
        const report=[];
        for(const key of ['cpu','simulation','world-draw','lobby']){
          const list=paired.map(x=>x[key+'Ms']).filter(Number.isFinite).sort((a,b)=>a-b);
          if(list.length)report.push(key+' n='+list.length+' mean/p95/max='+fmt(list.reduce((a,b)=>a+b,0)/list.length)+'/'+fmt(list[Math.ceil(list.length*.95)-1])+'/'+fmt(list.at(-1)));
        }
        const seconds=(paired.at(-1).start-paired[0].start)/1000;
        emit('map#'+map+' completed frame stages '+(seconds>0?fmt((paired.length-1)/seconds)+' frame callbacks/s ':'')+report.join('; '));
      }
      const t=game?.trainTest,s=t?.terrainStream,coverage=t?.streamCoverage;
      const mode=typeof Worker==='undefined'?'missing-api':t?.streamDisabled?'disabled':s?.hasWorkerReply?'replied':s?'pending':'not-created';
      const stop=new Set(['worker-error','unavailable','cold-timeout','job-timeout','startup-timeout']);
      const parts=['worker='+mode,'offscreen='+Number(typeof OffscreenCanvas!=='undefined')];
      if(canvas)parts.push('canvas='+Math.trunc(canvas.width)+'x'+Math.trunc(canvas.height));
      if(t){
        if(stop.has(t.streamStop?.reason))parts.push('stream-stop='+t.streamStop.reason);
        for(const key of ['groundPending','propPending','grassPending','grassHoles']){
          const n=coverage?.[key];if(Number.isFinite(n))parts.push(key+'='+Math.trunc(n));
        }
        const keys=['setup','props','terrain','ground-stations-track','subjects','effects-hud'];
        for(const k of keys)if(Number.isFinite(t.drawCosts?.[k]))parts.push('last-world-'+k+'='+fmt(t.drawCosts[k]));
        if(t.shaderGrass!==undefined)parts.push('shader-grass='+Number(!!t.shaderGrass));
      }
      const gl=renderer?.grassField?.gl||renderer?.courtBlades?.gl||renderer?.railwayGrass?.gl;
      if(gl){
        if(!gpuCache.has(gl)){
          let value='unknown';try{
            const ext=gl.getExtension('WEBGL_debug_renderer_info'),name=String(gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)||'');
            value=/swiftshader|llvmpipe|softpipe|software/i.test(name)?'software':/mali|panfrost/i.test(name)?'mali-panfrost':'other';
          }catch{}gpuCache.set(gl,value);
        }
        parts.push('existing-webgl='+gpuCache.get(gl));
      }else parts.push('existing-webgl=not-observed');
      parts.push('canvas2d-backend=unverified');
      emit('map#'+map+' backend '+parts.join(' '));
    },
    error(kind,error,filename,line,column){
      const t=now();if(t-lastErrorWindow>=10000){errorCount=0;lastErrorWindow=t;}
      if(errorCount++>=8)return;
      emit('map#'+map+' '+(kind==='rejection'?'unhandled-rejection':'js-error')+' type='+label(errorKinds,error?.name)+' source='+sourceName(filename)+' line='+(Number.isSafeInteger(line)&&line>0?line:0)+' col='+(Number.isSafeInteger(column)&&column>0?column:0));
    },
    lifecycle(event){if(['hidden','visible','pagehide'].includes(event))emit('map#'+map+' '+event);}
  };
}
// Count actual authoritative updates and nested costs, not synthetic FPS.
// No timing allocations while disabled; record one sample per simulating frame.
export function createMapSimulationProbe(metrics,enabled,now=()=>performance.now()){
  if(!enabled||!metrics?.enabled)return null;
  const costs={Authoritative:0,Motion:0,Journal:0,TrainCapture:0};
  let steps=0,flushed=false;
  return {start:()=>now(),step(){steps++;},end(key,start){if(Object.hasOwn(costs,key)&&Number.isFinite(start))costs[key]+=Math.max(0,now()-start);},
    flush(){if(flushed)return;flushed=true;metrics.record('simSteps',steps);for(const [k,v] of Object.entries(costs))metrics.record('sim'+k,v);}};
}
