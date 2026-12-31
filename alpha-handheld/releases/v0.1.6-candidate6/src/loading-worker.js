// Independent of game module evaluation. Cache exact pixels and throttle IPC.
importScripts("loading-trail.js");
let trail,timer,frame=0,lastSend=-Infinity;
function draw(force=false){
  if(!trail)return;
  const clock=performance.now(),result=trail.draw(clock);
  if(result)frame++;
  if((result||force)&&(force||clock-lastSend>=250)){
    lastSend=clock;self.postMessage({type:"frame",time:Date.now(),frame,phase:result?.phase??Math.floor(clock/50)%100,painted:true});
  }
}
self.onmessage=({data})=>{
  if(data.canvas){
    const c=data.canvas.getContext("2d");
    if(!c){self.postMessage({type:"unavailable"});return;}
    trail=WildboundLoadingTrail.createLoadingTrail(c);
  }
  if(data.type==="stop"){clearInterval(timer);timer=null;return;}
  if((data.type==="start"||data.canvas)&&trail){
    clearInterval(timer);draw(true);timer=setInterval(draw,50);
  }
};
