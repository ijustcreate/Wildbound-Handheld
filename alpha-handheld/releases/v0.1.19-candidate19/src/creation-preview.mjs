import {getGamepads} from './gamepads.mjs';
import {drawPlayer,playerModelFor,playerMotion,playerRenderPose,playerProjector,directionVector} from './player-motion.mjs';
import {controllerButtonNames,controllerFamily,controllerMenuButtons} from './controls.mjs';
import {HUMANOID_DETAIL_SCALE} from './humanoid-hd.mjs';

// Menu actions use physical positions, independently of gameplay remapping.
export function creationButtonLabels(family='keyboard', buttons=controllerMenuButtons(family)){
 if(family==='keyboard')return {choose:'Enter',back:'Esc',delete:'Backspace',shift:'Shift key button',done:'Ctrl+Enter',adjust:'Space',rotate:'View buttons',move:'Arrows / Tab'};
 const names=controllerButtonNames(family);
 return {choose:names[buttons.confirm],back:names[buttons.back],delete:names[2],shift:names[3],done:names[9],adjust:names[2],rotate:names[4]+' / '+names[5],move:'D-pad / stick'};
}
export function creationHelp(family,keyboard=false,buttons){
 const n=creationButtonLabels(family,buttons);
 return keyboard?`${n.move}: move · ${n.choose}: choose · ${n.delete}: delete · ${n.shift}: shift · ${n.done}: done · ${n.back}: cancel`:`${n.move}: move · ${n.choose}: choose · ${n.back}: back`;
}
export function creationMenuButtons(owner){
 const pad=Array.from(getGamepads()||[]).find(p=>p&&'pad:'+p.index===owner?.device);
 return controllerMenuButtons(pad||owner?.controllerFamily||'generic');
}
export function creationFamily(owner){
 if(owner?.device==='keyboard')return 'keyboard';
 const pad=Array.from(getGamepads()||[]).find(p=>'pad:'+p?.index===owner?.device);
 return pad?controllerFamily(pad):owner?.controllerFamily||'generic';
}
let forestPlate;
let explorerPlate;
let handheldFitCache;
const explorerBounds={left:-24,top:-56,width:48,height:64};
// Fit only the actual painted silhouette, reserving room for idle bobbing.
export function fitExplorerPlate(bounds,width,height){
 const padding=9,w=Math.max(1,bounds.right-bounds.left),h=Math.max(1,bounds.bottom-bounds.top);
 const fit=Math.min(7,(width-padding*2)/w,(height-padding*2)/h);
 const scale=Math.max(.25,Math.floor(fit*4)/4);
 return {scale,x:Math.round(width/2-(bounds.left+bounds.right)/2*scale),y:Math.round(height-padding-bounds.bottom*scale)};
}
function visibleExplorerBounds(pen,plate,left,top,density){
 try{const {data}=pen.getImageData(0,0,plate.width,plate.height);let x0=plate.width,y0=plate.height,x1=-1,y1=-1;
  for(let y=0;y<plate.height;y++)for(let x=0;x<plate.width;x++)if(data[(y*plate.width+x)*4+3]>8){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(x1>=x0&&y1>=y0)return {left:left+x0/density-1.5,top:top+y0/density-2,right:left+(x1+1)/density+1.5,bottom:top+(y1+1)/density+2};
 }catch{}
 return {left,top,right:left+plate.width/density,bottom:top+plate.height/density};
}
function paintPreviewExplorer(c,actor,time,model,pose,fit){
 if(typeof document==='undefined'||!c.drawImage)return drawPlayer(c,actor,time,model,pose);
 const {left,top,width,height}=explorerBounds,density=HUMANOID_DETAIL_SCALE;
 if(!explorerPlate){
  explorerPlate=document.createElement('canvas');
  explorerPlate.width=width*density;explorerPlate.height=height*density;
 }
 const pen=explorerPlate.getContext('2d');
 pen.clearRect(0,0,explorerPlate.width,explorerPlate.height);
 pen.save();
 pen.imageSmoothingEnabled=false;
 pen.scale(density,density);pen.translate(-left,-top);
 drawPlayer(pen,actor,time,model,pose);
 pen.restore();
 let placement;
 if(fit){
  if(handheldFitCache?.key!==fit.key)handheldFitCache={key:fit.key,bounds:visibleExplorerBounds(pen,explorerPlate,left,top,density)};
  placement=fitExplorerPlate(handheldFitCache.bounds,fit.width,fit.height);c.translate(placement.x,placement.y);c.scale(placement.scale,placement.scale);
 }
 // Composite once with nearest-neighbor scaling so half-pixel spans never
 // introduce alpha seams when the UI preview uses an odd zoom factor.
 c.drawImage(explorerPlate,left,top,width,height);return placement;
}
function creationForestPlate(){
 if(!forestPlate&&typeof Image!=='undefined'){forestPlate=new Image();forestPlate.src=new URL('../assets/ui/creation/forest-preview-v1.png',import.meta.url).href;}
 return forestPlate;
}
export function drawCreationPreview(c,appearance,{width=240,height=160,mode='full',direction=0,time=0,model=playerMotion,scene=false}={}){
 const [faceX,faceY]=directionVector(direction),actor={appearance,stockExplorerPreview:true,equipment:{},faceX,faceY,animationAction:'idle',hp:100};
 model=playerModelFor(actor,model);
 const pose=playerRenderPose(actor,time,model);
 const head=playerProjector(model)(pose.head,direction);
 if(model.nativeHumanoidRevision===1)head.y++;
 // drawPlayer scales the rig about its feet before painting the head.
 const rigScale=model.gameplayScale??1;
 const close=mode!=='full',face=mode==='face',longBeard=face&&(appearance.face==='long_beard'||appearance.facialHair==='longbeard');
 // Reserve vertical room for the highest crest and topknot in narrow panels.
 let scale=close
  ?Math.max(1,Math.floor(Math.min((height-10)/(face?(longBeard?30:23):26),width/(face?19:22))/rigScale))
  :Math.max(1,Math.min(7,Math.floor((scene?height*.86:height-10)/(scene?45:48)),Math.floor(width/30)));
 const center=close?(head.y-(longBeard?1.25:4.5))*rigScale:-22;
 c.clearRect(0,0,width,height);c.save();c.imageSmoothingEnabled=false;
 if(c.clip){c.beginPath();c.rect(0,0,width,height);c.clip();}
 c.fillStyle='#102922';c.fillRect(0,0,width,height);
 if(scene&&!close){const plate=creationForestPlate();if(plate?.complete&&plate.naturalWidth)c.drawImage(plate,0,0,width,height);}
 let y=Math.round(scene&&!close?height*.855:height/2-center*scale);
 const fit=scene&&!close&&globalThis.wildboundHandheld?.enabled===true&&typeof document!=='undefined'&&c.drawImage;
 if(fit){
  const placement=paintPreviewExplorer(c,actor,time,model,pose,{width,height,key:JSON.stringify(appearance)+':'+direction});
  if(placement){scale=placement.scale;y=placement.y;}
 }else{c.translate(Math.round(width/2-(close?head.x*rigScale*scale:0)),y);c.scale(scale,scale);paintPreviewExplorer(c,actor,time,model,pose);}
 c.restore();return {scale,mode,headY:y+head.y*rigScale*scale};
}
