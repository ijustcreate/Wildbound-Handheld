// Handheld-only CPU diagnostic; only created while developer metrics are enabled.
// Nested render subpasses are diagnostic subsets, never additive with render total.
const fields=['update','render','shadow','shadowStatic','shadowPlayer','shadowFrodo','shadowDepth','lighting','actors','seat','backdrop','shade','roster','heroUI'];
export function createHandheldLobbyProbe(metrics,enabled,now=()=>performance.now()){
  if(!enabled||!metrics?.enabled)return null;
  const cost=Object.fromEntries(fields.map(k=>[k,0]));
  let flushed=false;
  return {
    start:()=>now(),
    end(key,start){
      if(!Object.hasOwn(cost,key)||!Number.isFinite(start))return;
      const elapsed=now()-start;
      if(Number.isFinite(elapsed)&&elapsed>=0)cost[key]+=elapsed;
    },
    flush(){
      if(flushed)return;flushed=true;
      metrics.record('lobbySimulation',Math.max(0,cost.update-cost.render));
      metrics.record('lobbyRender',cost.render);
      for(const key of ['shadow','shadowStatic','shadowPlayer','shadowFrodo','shadowDepth','lighting','actors','seat','backdrop','shade','roster','heroUI'])
        metrics.record('lobby'+key[0].toUpperCase()+key.slice(1),cost[key]);
    }
  };
}
