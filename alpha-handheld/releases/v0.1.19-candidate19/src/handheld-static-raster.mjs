// Runtime-only exact-transform cache. Moving views paint normally; two matching
// frames establish stability, then the same destination-size pixels are reused.
import {railwayRasterReady,watchRailwayRaster} from './railway-raster-health.mjs';
const states=new WeakMap();
export function paintHandheldLobbyStatic(owner,c,parts,paint,create=()=>document.createElement('canvas')){
 const m=c.getTransform?.(),width=c.canvas?.width,height=c.canvas?.height;
 if(!m||!width||!height||width*height>720*480||[m.a,m.b,m.c,m.d,m.e,m.f].some(v=>!Number.isFinite(v))||
    c.globalAlpha!==1||c.globalCompositeOperation!=='source-over'||c.filter&&c.filter!=='none'){
  paint(c);return 'direct';
 }
 const key=[width,height,m.a,m.b,m.c,m.d,m.e,m.f,...parts].join('|');
 let s=states.get(owner);
 if(!s){s={key:null,seen:null,canvas:null};states.set(owner,s);}
 // No repeated allocations during camera movement. A stationary view must
 // qualify before replacing the sole bounded cache for this lobby.
 if(s.seen!==key){s.seen=key;paint(c);return 'direct';}
 if(s.key!==key||!railwayRasterReady(s.canvas)){
  const surface=railwayRasterReady(s.canvas)?s.canvas:create();
  surface.width=width;surface.height=height;
  const pen=surface.getContext('2d');
  if(!pen){paint(c);return 'direct';}
  watchRailwayRaster(surface,'handheld-lobby-static');
  pen.setTransform(m.a,m.b,m.c,m.d,m.e,m.f);
  pen.imageSmoothingEnabled=false;paint(pen);
  s.canvas=surface;s.key=key;
 }
 c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
 c.drawImage(s.canvas,0,0);c.restore();return 'cached';
}

// Roster portrait canvases are retained by renderRoster. Copy an unchanged
// immutable cached source exactly once, but repaint after size/context changes.
const portraits=new WeakMap(),watched=new WeakSet();
export function presentHandheldPortrait(canvas,image){
 const c=canvas.getContext('2d');
 const old=portraits.get(canvas);
 if(old?.image===image&&old.width===canvas.width&&old.height===canvas.height&&!c.isContextLost?.())return false;
 if(!watched.has(canvas)){
  watched.add(canvas);
  const invalidate=()=>portraits.delete(canvas);
  canvas.addEventListener?.('contextlost',invalidate);
  canvas.addEventListener?.('contextrestored',invalidate);
 }
 c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(image,0,0,canvas.width,canvas.height);
 portraits.set(canvas,{image,width:canvas.width,height:canvas.height});return true;
}
