/* Exact cached loading trail: each quantized cell retains the LAST original index
 * drawn into it. That is important at crossings where points overlap. */
(function(scope){
  function createLoadingTrail(context){
    const cells=new Map(), last=new Map();
    for(let i=0;i<100;i++){
      const t=i/100*Math.PI*2;
      const x=Math.round((110+Math.cos(t)*64)/4)*4,y=Math.round((50+Math.sin(t*2)*23)/4)*4;
      cells.set(x+','+y,{x,y,i});
    }
    let phase=-1;
    return {draw(now){
      const next=Math.floor(now/50)%100;
      if(next===phase)return null;
      let writes=0;
      if(phase<0)context.clearRect(0,0,220,100);
      for(const [key,p] of cells){
        const color=(p.i-next+100)%100<12?'#f4d993':'#51754d';
        if(last.get(key)!==color){context.fillStyle=color;context.fillRect(p.x,p.y,4,4);last.set(key,color);writes++;}
      }
      phase=next;return {phase,writes,painted:true};
    }};
  }
  scope.WildboundLoadingTrail={createLoadingTrail};
})(globalThis);
