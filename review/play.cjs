module.exports=async(page,run,shot)=>{
 await run(()=>{window.requestAnimationFrame=()=>0;window.tick=(n,paint=true)=>{for(let i=0;i<n;i++){update(1/90);if(i%5===0)frame(5/90)}if(paint)draw(1/60)};start();tick(88)})
 await shot('opening')
 await run(()=>{tick(117)})
 await shot('brawl')
 await run(()=>{let n=0;while(!effects.some(e=>e.type==='arc'&&e.color==='blue'&&e.t>.10)&&n++<300)update(1/90);draw(.02)})
 await shot('slash')
 console.log(await run(()=>[hero.hp,hero.x,hero.z,streak,kills,state,renderer.info.render]))
}
