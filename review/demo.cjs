const fs=require("node:fs")
module.exports=async(page,run,shot)=>{
 await run(()=>{
  window.requestAnimationFrame=()=>0
  let seed=2754;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
  const clip=document.createElement('canvas'),c=clip.getContext('2d')
  clip.width=W;clip.height=H
  let sampleT=0
  const offline=new OfflineAudioContext(1,48000*6,48000)
  audioCtx=new Proxy(offline,{get(o,k){if(k==='currentTime')return sampleT;if(k==='state')return 'running';let r=o[k];return typeof r==='function'?r.bind(o):r}})
  window.finishTrack=async()=>{
   const sound=await offline.startRendering(),a=new Uint8Array(sound.getChannelData(0).buffer)
   let s=''
   for(let i=0;i<a.length;i+=4096)s+=String.fromCharCode(...a.subarray(i,i+4096))
   return btoa(s)
  }
  start()
  window.peak=0
  window.capture=i=>{
   if(i===51){let f=nearest(25);if(f){selected=f;dest=f}}
   if(i===65)dodge(face(hero,nearest(30)),true)
   if(i===78){dest=nearest(30);selected=dest}
   if(i===99)held=true
   if(i===119)releaseCharge()
   if(i===140||i===159){selected=dest=nearest(30)}
   for(let n=0;n<3;n++){
    sampleT=(3*i+n)/90
    update(1/90)
   }
   draw(1/30)
   if(peak<fallen.length){peak=fallen.length;console.log('frame',i,'separated',peak)}
   c.drawImage(view,0,0,W,H);c.drawImage(fx,0,0,W,H)
   return clip.toDataURL('image/jpeg',.94).split(',')[1]
  }
 })
 for(let i=0;i<180;i++){
  let data=await page.evaluate(i=>capture(i),i)
  fs.writeFileSync('review/film/f'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
 }
 fs.writeFileSync('review/film/track.raw',Buffer.from(await run(()=>finishTrack()),'base64'))
 console.log(await run(()=>[hero.hp,kills,peak,state]))
}
