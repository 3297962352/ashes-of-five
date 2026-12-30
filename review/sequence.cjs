module.exports=async(page,run,shot)=>{
 await run(()=>{
  window.requestAnimationFrame=()=>0;muted=true
  let seed=2754;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  start()
  window.tick=(n)=>{for(let i=0;i<n;i++){update(1/90);frame(1/90)}draw(.00001)}
  tick(33)
 })
 for(let i=0;i<19;i++){
  if(i===3)await shot('battle')
  let b=await page.screenshot({clip:{x:418,y:194,width:440,height:318},path:'review/sw'+String(i).padStart(2,'0')+'.png'})
  await run(()=>tick(4))
 }
}
