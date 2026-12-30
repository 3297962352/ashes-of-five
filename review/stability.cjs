const assert=require('node:assert/strict')
module.exports=async(page,run,shot)=>{
 const result=await run(()=>{
  window.requestAnimationFrame=()=>0;muted=true
  let seed=2784;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  start()
  const modern=typeof resetCamera==='function'
  const height=()=>Math.abs(project(0,2.09*hero.size,hero.z)[1]-project(0,0,hero.z)[1])
  const stats=[]
  hero.x=hero.z=0
  if(modern)resetCamera()
  frame(1)
  const px=height()
  function phase(label,walk){
   let p=project(2,0,0),v=[0,0],speed=[],acc=[],span=[],angular=[]
   for(let i=0;i<240;i++){
    hero.x=walk?6*Math.sin(i/60*2):0
    hero.running=walk?1:0
    if(i%24===0){
     const side=(i/24)%2===0?1:-1
     hero.yaw=side*1.6
     if(!modern){shake=.37;zoom=.67}
    }
    if(!modern){shake=Math.max(0,shake-2.25/60);zoom*=1-5/60}
    frame(1/60)
    const q=project(2,0,0),u=q.map((n,j)=>n-p[j])
    speed.push(Math.hypot(...u))
    acc.push(Math.hypot(...u.map((n,j)=>n-v[j])))
    span.push(height());p=q;v=u
   }
   let round=n=>+n.toFixed(3)
   stats.push({label,peakPx:round(Math.max(...speed)),rmsStepChange:round(Math.hypot(...acc)/Math.sqrt(acc.length)),heightRange:round(Math.max(...span)-Math.min(...span))})
  }
  phase('still',false);phase('moving',true)
  return {modern,height:px,stats}
 })
 console.log(JSON.stringify(result))
 if(result.modern)assert(result.stats[0].peakPx<.01 && result.stats[1].heightRange<.01)
}
