const assert=require('node:assert/strict')
module.exports=async(page,run,shot)=>{
 const result=await run(()=>{
  window.requestAnimationFrame=()=>0;muted=true
  function step(num){for(let i=0;i<num;i++)update(1/90)}
  function isolate(){
   start();foes.forEach(dispose);foes=[];spawnIn=100
   let f=unit('blade',hero.x,hero.z+1.62)
   f.yaw=PI;f.facing=PI;f.cooldown=10;f.hp=20;hero.yaw=hero.facing=0
   foes.push(f);return f
  }
  let f=isolate()
  strike('side',0);step(7)
  let before=f.hp;step(15)
  let light=[f.hp,fallen.length]
  f=isolate();strike('heavy',0);step(9)
  const noEarlyDamage=f.hp
  step(23)
  let d=fallen[0],arm=[f.hp,fallen.length,d?.root.children.length,d?.root.position.y]
  step(90)
  let bounced=d?.bounces
  step(147)
  const after=fallen.length
  f=isolate();dodge(0,true);step(16)
  const rush=[f.hp,fallen.length]
  start()
  return {before,light,noEarlyDamage,arm,bounced,after,rush,restart:fallen.length}
 })
 console.log(JSON.stringify(result))
 assert.equal(result.before,20);assert.deepEqual(result.light,[0,0]);assert.equal(result.noEarlyDamage,20)
 assert.deepEqual(result.arm.slice(0,3),[0,1,2]);assert(result.arm[3]>.2);assert.equal(result.bounced,2)
 assert.equal(result.after,0);assert.deepEqual(result.rush,[0,1]);assert.equal(result.restart,0)
}
