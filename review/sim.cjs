module.exports=async(page,run,shot)=>{
console.log(await run(()=>{
 window.requestAnimationFrame=()=>0;muted=true
 let stateSeed=84825;Math.random=()=>{stateSeed=stateSeed*16807%2147483647;return stateSeed/2147483647}
 window.playtest=(mode,stop=5)=>{
 start();let next=0,arr=[],maxIdle=0,idle=0,bossSeen=false
 for(let i=0;i<90*160&&state==='play';i++){
  if(i%18===0){
   let f=nearest(40)
   if(f&&mode>0){selected=f;dest=f
    if(mode>=2&&hero.qi>=100&&distance(hero,f)<4.65)breaker()
    if(mode>=3&&foes.some(e=>e.action?.smash&&!e.action.hit&&distance(hero,e.action.at)<e.action.radius&&e.action.t>e.action.d*.38))dodge(face(hero,f)+PI)
   }
   if(!arr[stage])arr.push([stage+1,hero.hp,kills,Math.round(elapsed)])
   if(foes.some(e=>e.boss))bossSeen=true
   if(stage>=stop&&bossSeen)break
  }
  update(1/90)
 }
 return {mode,arr,end:[state,hero.hp,kills,Math.round(elapsed),best],bossSeen}
 }
 return JSON.stringify([0,1,2,3].map(n=>playtest(n)))
}))
await run(()=>{playtest(3,3);for(let i=0;i<120;i++){update(1/90);frame(.02)}draw(.03)})
await shot('boss')
}
