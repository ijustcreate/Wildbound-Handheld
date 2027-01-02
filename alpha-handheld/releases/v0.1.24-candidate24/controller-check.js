import {normalizeRocknixPrimaryPad,physicalPadFamily,readBrowserGamepads} from './src/gamepads.mjs';
import {controllerButtonNames} from './src/controls.mjs';
// No preflight, preferences or save access; detect whichever actual pad
// the player touches. Printed labels follow the selected controller.
const profile=Object.freeze({enabled:true,edition:'handheld-h700-rocknix-a1',faceInputOrder:'printed-abxy-primary'});
const buttons=[...document.querySelectorAll('[data-p]')];
const left=document.querySelector('#leftstick i'),right=document.querySelector('#rightstick i'),status=document.getElementById('status'),last=document.getElementById('last');
const histories=new Map(),checkedByPad=new Map();
let selected;
function frame(){
 const pads=Array.from(readBrowserGamepads(globalThis.navigator)).filter(Boolean);
 const readings=pads.map(raw=>({raw,pad:normalizeRocknixPrimaryPad(raw,profile)}));
 const events=readings.map(({raw,pad})=>{
  const key=pad.index+':'+pad.id,now=pad.buttons.map(b=>b.pressed||b.value>.5),old=histories.get(key)||[];
  return {raw,pad,key,now,edges:now.flatMap((pressed,i)=>pressed&&!old[i]?[i]:[])};
 });
 const chosen=events.find(e=>e.edges.length)||events.find(e=>e.key===selected)||events[0];
 if(chosen){
  const {raw,pad,key,now,edges}=chosen;selected=key;
  const family=physicalPadFamily(pad,profile),names=controllerButtonNames(family),confirm=family==='handheld'?1:0;
  const checked=checkedByPad.get(key)||new Set();checkedByPad.set(key,checked);
  status.textContent='Pad '+pad.index+' · '+pad.id+' · '+pads.length+' connected · '+(pad===raw?'positional faces':'H700 printed faces corrected')+' · '+names[confirm]+' confirm';
  buttons.forEach(b=>{const i=Number(b.dataset.p);if(i<12)b.textContent=names[i];b.classList.toggle('on',!!now[i]);if(edges.includes(i)){checked.add(i);last.textContent=b.textContent+' · position index '+i+(pad!==raw&&i<4?' · raw index '+[1,0,3,2][i]:'')+' · '+checked.size+'/16 checked';}});
  const stick=(el,x,y)=>el.style.transform='translate('+((pad.axes[x]||0)*20)+'px,'+((pad.axes[y]||0)*20)+'px)';
  stick(left,0,1);stick(right,2,3);
 }else{status.textContent='No controller yet. Press a physical face button.';buttons.forEach(b=>b.classList.remove('on'));selected=undefined;}
 const live=new Set(events.map(e=>e.key));for(const key of histories.keys())if(!live.has(key)){histories.delete(key);checkedByPad.delete(key);}
 for(const e of events)histories.set(e.key,e.now);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
