// Native H700 raster is deliberately half resolution. Bright, sufficiently
// large labels on a solid backing stay legible after nearest-neighbour scale.
export const handheldTextEnabled=(scope=globalThis)=>scope.wildboundHandheld?.enabled===true;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const overlaps=(a,b)=>a.left<b.left+b.width+2&&a.left+a.width+2>b.left&&a.top<b.top+b.height+2&&a.top+a.height+2>b.top;
function wrapPrompt(ctx,text,maxWidth){
 const words=String(text).split(/\s+/).filter(Boolean),lines=[];let line='';
 // A single long word is split at a character boundary rather than squashed.
 for(const word of words){
  const next=line?line+' '+word:word;
  if(ctx.measureText(next).width<=maxWidth){line=next;continue;}
  if(line)lines.push(line);line='';
  for(const ch of word){
   if(line&&ctx.measureText(line+ch).width>maxWidth){lines.push(line);line='';}
   line+=ch;
  }
 }
 if(line)lines.push(line);
 return lines.length?lines:[''];
}
export function layoutHandheldHint(ctx,text,x,y,width,height,{fontSize=21,iconWidth=0,placed=[],preferBelow=false}={}){
 if(width<24||height<16)return null;
 const margin=Math.max(3,Math.round(fontSize*.23)),padX=Math.max(3,Math.round(fontSize*.29)),padY=Math.max(2,Math.round(fontSize*.18));
 const gap=Math.max(2,Math.round(fontSize*.12)),lineHeight=Math.ceil(fontSize*1.16);
 ctx.save();ctx.font='700 '+fontSize+'px system-ui';
 const maxText=Math.max(4,Math.min(width-2*margin,(width*.76|0))-padX*2-iconWidth);
 const lines=wrapPrompt(ctx,text,maxText),contentWidth=Math.ceil(Math.max(...lines.map(line=>ctx.measureText(line).width)));
 ctx.restore();
 const boxWidth=Math.min(width-2*margin,contentWidth+2*padX+iconWidth),boxHeight=lines.length*lineHeight+2*padY;
 if(boxHeight>height-2*margin)return null;
 const left=Math.round(clamp(x-boxWidth/2,margin,width-margin-boxWidth));
 const start=clamp(Math.round(y-boxHeight/2),margin,height-margin-boxHeight),step=boxHeight+gap;
 const offsets=[0];for(let i=1;i*step<height+step;i++)offsets.push((preferBelow?1:-1)*i*step,(preferBelow?-1:1)*i*step);
 for(const offset of offsets){
  const top=clamp(start+offset,margin,height-margin-boxHeight);
  const rect={left,top,width:boxWidth,height:boxHeight,fontSize,lineHeight,lines,padX,padY,iconWidth};
  if(!placed.some(p=>overlaps(p,rect)))return rect;
 }
 return null;
}
export function paintHandheldHint(ctx,box,{accent='#eacb80',alpha=1,drawIcon=null}={}){
 if(!box)return;
 const {left,top,width,height,fontSize,lineHeight,lines,padY,iconWidth}=box;
 ctx.save();ctx.globalAlpha=alpha;
 ctx.fillStyle='#112522';ctx.fillRect(left,top,width,height);
 ctx.lineWidth=Math.max(1,Math.round(fontSize*.07));ctx.strokeStyle='#dbc68e';
 ctx.strokeRect(left+.5,top+.5,width-1,height-1);
 // Preserve identity as a narrow colored marker, never as low-contrast copy.
 ctx.fillStyle=accent;ctx.fillRect(left+1,top+1,Math.max(1,Math.round(fontSize*.1)),height-2);
 ctx.font='700 '+fontSize+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff9e4';
 if(drawIcon&&iconWidth)drawIcon(left+box.padX+iconWidth/2,top+height/2);
 for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],left+(width+iconWidth)/2,top+padY+lineHeight*(i+.5));
 ctx.restore();
}
// Solo handheld conversations use more of the 720x480 panel. Split panes
// and alternate devices are bounded by their original available dimensions.
export function handheldDialogueWidth(width,{portrait=false,rich=false,enabled=handheldTextEnabled()}={}){
 return Math.min(width,portrait?Math.max(1,width):enabled?(rich?560:520):rich?400:330);
}
