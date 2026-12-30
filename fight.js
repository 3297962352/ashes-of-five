'use strict';
const waveList=[
 'sssss ssbs sss','sssbm sssb ssbm ssss','bsssm sssbm sssb smsssb','ssbs S ssm sbsss'
]
const kinds={s:'blade',b:'bow',m:'maul',S:'maul'}
const waves=['前哨','伏弩','重甲营','镇关将']
const speed={hero:7.25,blade:3.35,bow:2.88,maul:2.44}
let hero,foes=[],missiles=[],effects=[],stains=[],drops=[],dest,press,held=false
let state='intro',time=0,elapsed=0,stage=0,queue=[],spawnIn=0,nextWave=0,streak=0,grace=0,best=0,kills=0
let freeze=0,focus=0,shout=0,hint=0,lastTap=null,selected=null,life=0
const keys=new Set()
const randRange=(a,b)=>mix(a,b,Math.random()),distance=(a,b)=>hypot(a.x-b.x,a.z-b.z),
 face=(a,b)=>atan2(b.x-a.x,b.z-a.z),diff=(a,b)=>atan2(sin(a-b),cos(a-b))
function limit(f){
 f.x=clamp(f.x,-borderX,borderX);f.z=clamp(f.z,-borderZ,borderZ)
}
function travel(f,a,r){f.x+=sin(a)*r;f.z+=cos(a)*r;limit(f)}
function unit(kind,x,z,boss=false){
 let h=kind==='hero',m=kind==='maul',b=kind==='bow'
 let size=boss?1.68:h?1.23:m?1.34:b?.95:1.017
 let hp=h?220:boss?1660:m?292:b?81:98+stage*10
 let root=group(scene),rig=craft(kind,root,boss)
 let f={kind,x,z,root,rig,size,boss,hp,max:hp,r:.39*size,yaw:h?-0.45:0,
  running:0,stride:0,phase:randRange(0,tau),recoil:0,flash:0,slide:0,dead:0,
  cooldown:h?0:randRange(.42,1.12),action:null,inv:0,roll:0,dx:0,dz:0,stun:0,charge:0,qi:0,dodge:0,
  step:0,id:life++,lift:0,leap:boss?3.4:0}
 if(h){f.ribbon=strip(12,0xcd0918);f.chain=Array.from({length:12},()=>V())}
 return f
}
function dispose(f){
 scene.remove(f.root);f.rig.mat.dispose()
 if(f.ribbon){scene.remove(f.ribbon);f.ribbon.geometry.dispose();f.ribbon.material.dispose()}
}
function text(el,msg){if($(el).textContent!==msg)$(el).textContent=msg}
function announce(s,d=1.35){text('message',s);shout=d}
function assist(s,d=3.1){text('hint',s);hint=d}
function intro(){
 hero=unit('hero',-.28,1.62)
 for(let [k,x,z] of [['blade',-2.12,-2.42],['blade',2.9,-3.3],['maul',.64,-4.9],['bow',-5,-5.3]]){
  let f=unit(k,x,z);f.yaw=face(f,hero);foes.push(f)
 }
 text('desc','孤身守关，击退四阵来敌。')
}
function resetInput(){
 keys.clear();dest=press=lastTap=selected=null;held=false;if(hero)hero.charge=0
}
function start(){
 initAudio();resetInput();dispose(hero);foes.forEach(dispose)
 hero=unit('hero',0,1.4);foes=[];effects=[];stains=[];drops=[];missiles=[]
 elapsed=stage=kills=streak=grace=best=shake=freeze=zoom=focus=cx=cz=0
 state='play';$('veil').hidden=true;$('ui').hidden=false
 beginWave();assist('轻点走位，靠近自动出刀　·　长按蓄力后松开',5)
}
function beginWave(){
 queue=[...waveList[stage]];nextWave=0;spawnIn=.12
 announce('第'+('一二三四'[stage])+'阵　'+waves[stage])
 if(stage===0){
  for(let [x,z] of [[-2.7,-1.7],[2.8,-2.1],[5,.45],[-5.8,2.25],[-.65,-5.9]]){
   let f=unit('blade',x,z);f.yaw=face(f,hero);foes.push(f)
  }
  queue=queue.join('').replace(/ /g,'').slice(5).split('')
 }
 if(stage===1)assist('弩手出现　·　朝敌人快划，穿过箭线近身',4)
 if(stage===2)assist('重锤落下前双击闪身，贴身避开可触发慢动作',4)
 if(stage===3)assist('镇关将半血后连砸两次，注意第二圈落点',4)
}
function spawn(){
 let letter=queue.shift()
 if(letter===' '){spawnIn=1.8;return}
 let a=randRange(0,tau),p
 for(let i=0;i<14;i++){
  p={x:hero.x+sin(a)*10,z:hero.z+cos(a)*8};limit(p)
  if(distance(hero,p)>6&&foes.every(f=>distance(p,f)>1))break
  a+=1.7
 }
 let f=unit(kinds[letter],p.x,p.z,letter==='S');f.yaw=face(f,hero);foes.push(f)
 if(f.boss){shout=0;sfx.breaker()}
 spawnIn=.48
}
function overlay(mode){
 state=mode;resetInput();$('veil').hidden=false;$('ui').hidden=true;$('restart').hidden=mode!=='pause'
 text('title',mode==='pause'?'暂歇':mode==='win'?'守关大捷':'关隘失守')
 text('desc','斩敌 '+kills+'　最高连击 '+best+'　用时 '+Math.floor(elapsed)+' 秒')
 text('start',mode==='pause'?'再 战':'再来一局')
}
function resume(){
 if(state==='pause'){state='play';$('veil').hidden=true;$('ui').hidden=false}
 else if(window.ready)start()
}
function pause(){if(state==='play')overlay('pause');else if(state==='pause')resume()}
function mute(){
 muted=!muted
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'" fill="none" stroke="#ffefce" stroke-width="2"/></svg>'
}
$('sound').onclick=mute;muted=true;mute()
$('start').onclick=resume;$('restart').onclick=start;$('pause').onclick=pause
addEventListener('blur',()=>{if(state==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()})
const axis=()=>[(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0),
 (keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('arrowup')?1:0)]
function heading(){
 let [x,z]=axis()
 return x||z?atan2(x,z):dest?face(hero,dest):hero.yaw
}
function nearest(rad,from=hero,yaw=null){
 let best=Infinity,result=null
 for(let f of foes){
  let d=distance(f,from)
  if(f.dead||d>rad+f.r)continue
  let weigh=d+(yaw==null?0:abs(diff(face(from,f),yaw))*.55)-(f===selected?1.5:0)
  if(weigh<best){best=weigh;result=f}
 }
 return result
}
function dodge(yaw=heading(),cut=false){
 let h=hero
 if(state!=='play'||h.dodge>0)return
 let perfect=foes.some(f=>f.action&&!f.action.hit&&f.action.t>f.action.d*.34&&distance(f.action.smash?f.action.at:f,h)<(f.boss?4.1:3.02))||missiles.some(p=>distance(h,p)<2.25)
 if(perfect){focus=.42;h.counter=1.45;gain(26);popup(h,'险 避','#007292',27);sfx.deflect()}
 h.charge=0;h.action=null;h.roll=.26;h.inv=.35;h.dodge=perfect?.29:cut?1.12:.72
 h.yaw=yaw;h.cut=cut;h.hitSet=new Set();h.cooldown=.05;h.stun=0;dest=press=null;held=false;sfx.dash()
 if(cut)arc(h,yaw,2.3,2.5,.16,1,'blue')
}
function releaseCharge(){
 const h=hero
 if(h.charge>.06&&h.roll<=0){
  let target=nearest(3.55)
  let a=press&&press.moved>.045*min(W,H)?face(h,locate(press.x,press.y)):target?face(h,target):heading()
  strike(h.charge>.49?'heavy':'side',a,h.charge)
 }
 h.charge=0;held=false
}
function breaker(){
 if(state!=='play')return
 if(hero.qi<100){assist('命中积攒怒气，满后可释放破阵',1.4);return}
 hero.qi=0;hero.inv=.72;hero.roll=0;hero.charge=0;press=null;held=false
 strike('nova',hero.yaw);sfx.breaker();zoom=2.1
}
$('evade').onclick=()=>dodge();$('nova').onclick=breaker
view.oncontextmenu=e=>e.preventDefault()
view.onpointerdown=e=>{
 if(state!=='play'||!e.isPrimary)return
 e.preventDefault();initAudio()
 let target=locate(e.clientX,e.clientY),now=e.timeStamp
 if(e.button===2){dodge(face(hero,target));return}
 if(hero.dodge<=0&&lastTap&&now-lastTap.t<266&&hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<min(W,H)*.19){
  dodge(face(hero,target));lastTap=null;return
 }
 view.setPointerCapture(e.pointerId)
 press={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:now,target,moved:0}
}
view.onpointermove=e=>{
 if(press&&press.id===e.pointerId){
  press.x=e.clientX;press.y=e.clientY;press.moved=hypot(press.x-press.x0,press.y-press.y0)
  if(press.moved>min(W,H)*.085&&e.timeStamp-press.t<245&&hero.dodge<=0){
   dodge(atan2(press.x-press.x0,(press.y-press.y0)*1.3),true)
  }
 }
}
view.onpointerup=e=>{
 if(!press||press.id!==e.pointerId||state!=='play')return
 view.onpointermove(e);if(!press)return
 let p=press,now=e.timeStamp
 if(now-p.t>=260){
  hero.charge=max(hero.charge,clamp((now-p.t-200)/680));releaseCharge()
 }else{
  hero.charge=0;lastTap={x:p.x,y:p.y,t:now}
  dest=p.target;selected=nearest(.72,dest)
  if(selected)dest=selected
  ring(dest,.69,.45,'#0081a3')
 }
 press=null
}
view.onpointercancel=()=>{press=null;hero.charge=0}
addEventListener('keydown',e=>{
 let k=e.key.toLowerCase()
 if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='m')mute()
 if(k==='escape'||k==='p'){pause();return}
 if(state!=='play'){if(k==='enter'||k===' ')resume();return}
 keys.add(k)
 if(axis().some(Boolean))dest=null
 if(k===' ')dodge()
 if(k==='j')held=true
 if(k==='e')breaker()
 if(k==='v'){angle=(angle+1)%3;assist(['均衡视角','近身视角','全局视角'][angle],1)}
})
addEventListener('keyup',e=>{
 let k=e.key.toLowerCase();keys.delete(k)
 if(k==='j'&&held)releaseCharge()
})

function effect(type,pos,d,opts={}){
 effects.push({type,x:pos.x,z:pos.z,d,t:0,...opts})
}
function arc(f,yaw,r,width,d,dir,color){effect('arc',f,d,{yaw,r,width,dir,color})}
function ring(pos,r,d,color){effect('ring',pos,d,{r,color})}
function popup(f,label,color,size=19){effect('label',f,.58,{label,color,size,y:f.size*1.85,dx:randRange(-20,20)})}
function spatter(f,yaw,hard){
 let specks=[]
 for(let i=0;i<(hard?48:23);i++){
  let a=yaw+randRange(-1.6,1.6),d=Math.random()**2*(hard?2.45:1.26)
  specks.push([sin(a)*d,cos(a)*d,randRange(.016,.102)*(1-d*.2),a])
 }
 stains.push({x:f.x,z:f.z,t:0,specks});if(stains.length>38)stains.shift()
}
function burst(f,yaw,heavy){
 effect('flash',f,.21,{yaw,heavy})
 for(let j=0;j<(heavy?17:9);j++){
  let a=yaw+randRange(-1.8,1.8),d=randRange(.32,heavy?2.9:1.9)
  effect('spark',f,randRange(.17,.37),{vx:d*sin(a),vz:d*cos(a),h:randRange(.3,1.9),color:j%3?'#ffe6a4':'#d4311c'})
 }
}
function gain(v){
 if(hero.qi<100&&hero.qi+v>=100){assist('怒气已满　·　按 E 或点亮起的破阵',2.1);sfx.pickup()}
 hero.qi=min(100,hero.qi+v)
}
function hit(f,dmg,yaw,heavy=false){
 if(f.dead)return
 streak++;best=max(best,streak);grace=2.55
 let m=f.kind==='maul'
 f.hp=max(0,f.hp-dmg);f.flash=.066;f.recoil=f.kind==='maul'?.19:.82
 let push=(heavy?11:3.1)*(m?.36:1)
 f.dx=sin(yaw)*push;f.dz=cos(yaw)*push
 if(!m||!f.hp||heavy&&!f.boss){
  f.stun=heavy?.32:.144;f.action=null
 }
 burst(f,yaw,heavy);spatter(f,yaw,heavy)
 popup(f,String(dmg),heavy?'#ffdf75':'#ffffff',heavy?26:18)
 gain(heavy?6:4)
 freeze=max(freeze,heavy?.057:.023);shake=max(shake,heavy?.37:.125)
 if(f.hp===0){
  if(f.boss){zoom=3.25;freeze=.135;focus=.84;ring(f,6,.6,'#ffc752');sfx.breaker();announce('镇关将已败',1.55)}
  f.dead=.001;f.flying=heavy;f.yaw=yaw+PI;kills++;hero.dodge*=.65
  if(kills%6===0||m&&!f.boss)drops.push({x:f.x,z:f.z,t:0})
 }
}
function hurt(dmg,yaw){
 let h=hero
 if(h.inv>0||h.hp<=0)return
 h.hp=max(0,h.hp-dmg);h.inv=.49;h.flash=.14;h.recoil=1;shake=.48
 h.dx=sin(yaw)*5;h.dz=cos(yaw)*5;streak=0
 effect('hurt',hero,.34);popup(h,'−'+dmg,'#ff9a75',23);sfx.hit(true);noise(.12,.12,760)
 if(h.hp===0)overlay('lost')
}
function strike(type,yaw,power=1){
 let h=hero,ult=type==='nova',heavy=type==='heavy'||ult
 h.yaw=yaw;h.charge=0
 let counter=h.counter>0&&!ult
 if(counter){heavy=true;h.counter=0;popup(h,'反 斩','#8ffaff',24);zoom=.84}
 let d=ult?.56:heavy?.425:.306
 h.action={type,t:0,d,start:heavy?.23:.19,end:heavy?.68:.65,dir:h.step%2===0?1:-1,
  r:ult?6.1:counter?4.25:heavy?3.5:2.6,wide:ult?tau:heavy?4.75:2.76,damage:ult?206:counter?138:heavy?Math.round(67+power*34):38+min(10,Math.floor(streak/4)),heavy}
 h.cooldown=d+.044;h.step++;sfx.slash(heavy?2:h.step%2)
}
function attack(dt){
 let h=hero,a=h.action;if(!a)return
 a.t+=dt;let p=a.t/a.d
 if(!a.drawn&&p>=a.start){
  a.drawn=true
  arc(h,h.yaw,a.r,a.wide,a.heavy?.285:.19,a.dir,a.type==='nova'?'gold':'blue')
  if(a.type==='nova'){ring(h,6.2,.44,'#ffbd3f');ring(h,5.2,.31,'#fff7b1')}
 }
 if(!a.hit&&p>=(a.start+a.end)/2){
  a.hit=true;let count=0
  for(let f of foes){
   if(f.dead||distance(h,f)>a.r+f.r)continue
   let y=face(h,f)
   if(abs(diff(y,h.yaw))<=a.wide/2||distance(h,f)<1.08){hit(f,a.damage,y,a.heavy);count++}
  }
  if(a.heavy)missiles=missiles.filter(m=>distance(m,h)>a.r)
  if(count){sfx.hit(a.heavy);noise(.09,a.heavy?.17:.103,2000);tone(1270,460,.11,'triangle',.032)}
  if(a.heavy&&count)zoom=max(.67,zoom)
 }
 if(p>=1)h.action=null
}
function timers(f,dt){
 for(let key of ['cooldown','flash','stun','inv','dodge'])f[key]=max(0,f[key]-dt)
 f.recoil=max(0,f.recoil-5.6*dt);f.x+=f.dx*dt;f.z+=f.dz*dt
 f.dx*=Math.exp(-8*dt);f.dz*=Math.exp(-8*dt);limit(f)
}
function player(dt){
 const h=hero;timers(h,dt);if(h.counter>0)h.counter-=dt
 let [x,z]=axis(),walking=x||z,move=0
 if(!walking&&dest){
  if(dest.dead||distance(h,dest)<(dest===selected?1.56:.105))dest=null
  else{x=dest.x-h.x;z=dest.z-h.z}
 }
 let aiming=atan2(x,z)
 if(h.roll>0){
  travel(h,h.yaw,18.7*min(dt,h.roll));h.roll=max(0,h.roll-dt)
  move=1
  if(h.cut)for(let f of foes)if(!f.dead&&!h.hitSet.has(f)&&distance(f,h)<1.15+f.r){
   h.hitSet.add(f);hit(f,64,face(h,f),true);sfx.hit(true)
  }
  if(!h.ghostTimer||time>=h.ghostTimer){
   effect('ghost',h,.19,{yaw:h.yaw,cut:h.cut});h.ghostTimer=time+.029
  }
 }else{
  let loading=held||press&&performance.now()-press.t>=260
  if(loading&&(!h.action||h.action.hit)){
   if(!h.charge){h.action=null;dest=null}
   let old=h.charge;h.charge=min(1,h.charge+dt*1.49)
   if(old<.5&&h.charge>=.5){sfx.deflect();ring(h,2,.26,'#efa831')}
   if(press&&press.moved>.045*min(W,H))h.yaw=face(h,locate(press.x,press.y))
  }
  if((x||z)&&(!loading||walking)){
   let rate=h.charge?.5:h.action?.70:1
   travel(h,aiming,min(7.25*rate*dt,walking?999:hypot(x,z)));move=rate
   if(!h.action)h.yaw=aiming
  }
  if(!h.charge&&!h.action&&h.cooldown<=0&&!loading){
   let f=nearest(h.counter>0?4.05:2.42,h,x||z?aiming:h.yaw)
   if(f)strike(h.step%3===2?'heavy':'side',face(h,f),.18)
  }
  if(h.action){
   if(!h.action.hit&&!h.action.heavy&&!walking&&!dest)travel(h,h.yaw,1.74*dt)
   attack(dt)
  }
 }
 h.running=mix(h.running,move,min(1,dt*15));h.stride+=dt*16*h.running
}
function enemy(f,dt){
 timers(f,dt)
 if(f.dead){f.dead+=dt;return}
 let h=hero,d=distance(f,h),y=face(f,h),m=f.kind==='maul',bow=f.kind==='bow',moving=0
 const range=f.boss?3.65:m?2.82:1.88
 if(f.stun>0){f.running=0;return}
 if(f.action){
  let a=f.action;a.t+=dt
  if(a.jump){
   let q=clamp((a.t/a.d-.21)/.35)
   f.x=mix(a.ox,a.at.x,smooth(q));f.z=mix(a.oz,a.at.z,smooth(q));f.lift=3.15*sin(PI*q)
  }
  if(a.t>=a.d*.56&&!a.hit){
   a.hit=true
   if(bow){missiles.push({x:f.x,z:f.z,yaw:f.yaw,t:0});sfx.bow()}
   else if(m){
    ring(a.at,a.radius,.34,'#b84922');burst(a.at,f.yaw,true);shake=.29;sfx.hit(true);noise(.19,.10,720)
    if(a.jump){ring(a.at,a.radius+.56,.57,'#fff2b6');sfx.breaker();zoom=1.08}
    if(distance(a.at,h)<a.radius+.1)hurt(f.boss?31:22,y)
   }else{
    travel(f,f.yaw,.46);arc(f,f.yaw,1.86,2.4,.23,1,'red')
    if(d<2.48&&abs(diff(y,f.yaw))<1.16)hurt(12,y)
   }
  }
  if(a.t>=a.d){
   f.action=null;f.cooldown=f.boss?.8:randRange(.72,1.2)
   if(f.boss&&f.hp<f.max/2&&!a.second&&!a.jump){
    f.yaw=y;f.action={t:0,d:1.03,start:.34,end:.78,smash:true,dir:1,radius:2.58,at:{x:h.x,z:h.z},second:true}
   }
  }
 }else{
  f.yaw=y
  if(f.boss){
   f.leap-=dt
   if(f.leap<0&&f.cooldown<.25){
    f.leap=3.7
    f.action={t:0,d:1.84,start:.27,end:.76,dir:1,smash:true,jump:true,ox:f.x,oz:f.z,at:{x:h.x,z:h.z},radius:3.72}
    popup(f,'震 地','#ffd29a',25);noise(.53,.09,450);return
   }
  }
  let dx=0
  if(bow&&d<4.85)dx=-1
  else if(d>(bow?8.4:range-.28))dx=1
  if(dx){
   let a=y+(bow?0:d>3.1?(f.id%2?1:-1)*.28:0)
   travel(f,a,dx*dt*speed[f.kind]*(f.boss?1.25:1));moving=1
  }
  if(f.cooldown<=0&&d<(bow?9.8:range)){
   let k=m?1.03:.71
   let at={x:f.x+sin(y)*k,z:f.z+cos(y)*k}
   let dur=bow?1.31:f.boss?1.5:m?1.29:.82
   f.action={dir:1,t:0,d:dur,smash:m,at,radius:f.boss?3.03:m?2.24:1.62,start:.38,end:.76}
  }
 }
 f.running=mix(f.running,moving,min(1,dt*13));f.stride+=dt*11*f.running
}
function update(dt){
 time+=dt
 if(state!=='play')return
 elapsed+=dt;freeze-=dt;focus-=dt;shout-=dt;hint-=dt
 shake=max(0,shake-dt*2.25);zoom=mix(zoom,0,dt*5)
 if(freeze>0)return
 if(focus>0)dt*=.44
 grace-=dt;if(grace<0){streak=0;hero.step=0}
 if(queue.length){
  spawnIn-=dt
  if(spawnIn<=0&&foes.filter(f=>!f.dead).length<11)spawn()
 }else if(foes.every(f=>f.dead)){
  nextWave+=dt
  if(nextWave>1.56){
   if(stage===waveList.length-1){overlay('win');return}
   stage++;hero.hp=min(hero.max,hero.hp+15);missiles=[];beginWave()
  }
 }
 player(dt)
 for(let f of foes){
  enemy(f,dt)
  if(state!=='play')return
  if(f.dead)continue
  for(let g of foes){
   if(g.id>=f.id||g.dead)continue
   let overlap=f.r+g.r+.13-distance(f,g)
   if(overlap>0){let a=face(f,g);travel(f,a,-overlap*.5);travel(g,a,overlap*.5)}
  }
  if(distance(f,hero)<.92&&!hero.roll)travel(f,face(f,hero),-.12)
 }
 foes=foes.filter(f=>{if(f.dead<1.45)return true;dispose(f);return false})
 missiles=missiles.filter(p=>{
  p.t+=dt;p.x+=sin(p.yaw)*dt*10.44;p.z+=cos(p.yaw)*dt*10.44
  if(distance(p,hero)<.59){hurt(14,p.yaw);return false}
  return p.t<2.5
 })
 drops=drops.filter(p=>{
  p.t+=dt;let d=distance(hero,p)
  if(d<.72&&p.t>.22){
   hero.hp=min(hero.max,hero.hp+13);gain(9);popup(hero,'+13','#64ffbd');sfx.pickup();return false
  }
  if(d<3.45&&p.t>.3)travel(p,face(p,hero),dt*8)
  return p.t<13
 })
 for(let list of [effects,stains])for(let e of list)e.t+=dt
 effects=effects.filter(e=>e.t<e.d);stains=stains.filter(e=>e.t<16)
}


// Snow remembers each exchange. This transparent layer sits below the feet.
const marks=document.createElement('canvas');marks.width=1536;marks.height=1024
const ink=marks.getContext('2d'),map=new T.CanvasTexture(marks)
map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
const decal=new T.Mesh(new T.PlaneGeometry(36,24),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
scene.add(decal);decal.rotation.x=-PI/2;decal.position.y=.002
let lastPaint=-1,painted=false
function paint(){
 if((!painted&&!stains.length)||time-lastPaint<.14)return
 painted=stains.length>0
 lastPaint=time
 ink.setTransform(1,0,0,1,0,0);ink.clearRect(0,0,1536,1024);ink.setTransform(1536/36,0,0,1024/24,768,512)
 for(let s of stains){
  ink.fillStyle='#69152b';ink.globalAlpha=.67*min(1,(16-s.t)/4)
  ink.beginPath()
  for(let [u,v,w,a] of s.specks){ink.moveTo(s.x+u+w,s.z+v);ink.ellipse(s.x+u,s.z+v,w*1.65,w*.69,PI/2-a,0,tau)}
  ink.fill()
 }
 ink.globalAlpha=1;map.needsUpdate=true
}
const snow=Array.from({length:98},()=>[rand(),rand(),rand()])
function path(coords,fill,stroke,width=1){
 ctx.beginPath();for(let i=0;i<coords.length;i++)ctx[i?'lineTo':'moveTo'](...coords[i])
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
}
function radial(x,y,r,color){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function curve(o,r,y,from=0,to=tau,n=40){
 let p=[]
 for(let i=0;i<=n;i++){
  let a=mix(from,to,i/n);p.push(project(o.x+r*sin(a),y,o.z+r*cos(a)))
 }
 return p
}
function lineAt(pos,r,c,w=1.8){path(curve(pos,r,.053),null,c,w)}
function warn(f){
 let a=f.action
 if(!a||a.hit||f.dead)return
 let p=clamp(a.t/(a.d*.56))
 ctx.save();ctx.globalAlpha=.5+.45*p
 if(f.kind==='bow'){
  let u=sin(f.yaw),v=cos(f.yaw)
  ctx.setLineDash([9,5]);path([project(f.x,.66,f.z),project(f.x+u*11,.66,f.z+v*11)],null,'#bd331d',1.6+p)
 }else if(a.smash){
  path(curve(a.at,a.radius,.05),'#d6271c29','#b82c16',2)
  lineAt(a.at,a.radius*p,'#ff672e',3)
 }else{
  let points=[project(f.x,.07,f.z),...curve(f,2.38,.07,f.yaw-1.05,f.yaw+1.05,21)]
  path(points,'#d233142b')
  path(curve(f,2.38,.07,f.yaw-1.05,f.yaw+1.05,21),null,'#c83e29',1.5)
  path(curve(f,2.38*p,.07,f.yaw-1.05,f.yaw+1.05,16),null,'#ee781f',2.4)
 }
 ctx.restore()
}
function paintFx(e){
 let p=e.t/e.d,q=1-p,[x,y]=project(e.x,e.y||1,e.z)
 ctx.save()
 if(e.type==='arc'){
  let base=e.yaw+e.width*e.dir*(smooth(p*1.43)-.5)
  let end=base-e.width*e.dir*min(.96,smooth(p*1.43),2*q)
  const shades=e.color==='red'?['#aa2516','#ff6838']:e.color==='gold'?['#f66a02','#ffdc53']:['#2242b9','#2be8ff']
  ctx.globalAlpha=min(1,q*2.1)
  for(let k=0;k<3;k++){
   let r=e.r*(.87+.13*p)-.09*k,pts=[],inner=[]
   for(let j=0;j<=32;j++){
    let f=j/32,a=mix(end,base,f),wid=[.62,.39,.19][k]*sin(f*PI*.92)
    for(let s of [0,1]){
     let radius=r-wid*s
     ;(s?inner:pts).push(project(e.x+radius*sin(a),.82+.32*cos(a-e.yaw)-.19*s,e.z+radius*cos(a)))
    }
   }
   if(k===0){ctx.shadowColor=shades[1];ctx.shadowBlur=12}
   path(pts.concat(inner.reverse()),shades[k]||'#ffffff');ctx.shadowBlur=0
  }
 }else if(e.type==='label'){
  ctx.globalAlpha=min(1,q*2.5);ctx.textAlign='center'
  ctx.font='italic 900 '+(e.size*min(1.4,max(.8,H/740))*(1+.25*sin(p*PI*2)))+'px Georgia,KaiTi'
  ctx.lineWidth=3;ctx.strokeStyle='#212038dc';ctx.fillStyle=e.color
  ctx.strokeText(e.label,x+e.dx,y-42*sqrt(p));ctx.fillText(e.label,x+e.dx,y-42*sqrt(p))
 }else if(e.type==='flash'){
  let r=(e.heavy?68:41)*q*H/720
  radial(x,y,r,'#ffba2a');ctx.translate(x,y);ctx.rotate(e.yaw+.63)
  path([[-r,0],[-4,-3],[0,-r*.57],[4,-3],[r,0],[5,4],[0,r*.57],[-5,3]],'#fffce1')
 }else if(e.type==='spark'){
  const pos=t=>project(e.x+e.vx*t,1+sin(t*PI)*e.h-.8*t,e.z+e.vz*t)
  path([pos(p),pos(max(0,p-.19))],null,e.color,2.9*q)
 }else if(e.type==='ring'){ctx.globalAlpha=q;lineAt(e,e.r*(.12+.88*sqrt(p)),e.color,3*q+1)}
 else if(e.type==='ghost'){ctx.globalAlpha=.65*q
  for(let s of [-1,0,1]){
   let u=sin(e.yaw),v=cos(e.yaw),r=s*.32
   let at=(n,b)=>project(e.x+u*n+v*(r+b),.73+s*.37,e.z+v*n-u*(r+b))
   path([at(-1,0),at(.5,.107),at(1.2,0),at(.53,-.107)],s===0?'#fcffff':e.cut?'#19adff':'#d5fcff')
  }}
 else if(e.type==='hurt'){
  let g=ctx.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,W*.67)
  g.addColorStop(0,'transparent');g.addColorStop(1,'#bd1c0d');ctx.globalAlpha=.64*q;ctx.fillStyle=g;ctx.fillRect(0,0,W,H)
 }
 ctx.restore()
}
function hud(){
 const h=hero;let frac=h.hp/h.max
 const boss=foes.find(f=>f.boss&&!f.dead)
 $('captain').hidden=!boss
 if(boss)$('captain').lastElementChild.firstElementChild.style.transform='scaleX('+boss.hp/boss.max+')'
 $('hp').style.transform=$('hurt').style.transform='scaleX('+frac+')'
 $('qi').style.transform='scaleX('+h.qi/100+')'
 text('hpText',h.hp+' / '+h.max);text('wave','第'+'一二三四'[stage]+'阵');text('progress','斩敌 '+kills)
 $('hint').hidden=hint<=0;$('message').hidden=shout<=0;$('streak').hidden=streak<2
 if($('streak').dataset.num!=streak){$('streak').innerHTML='<b>'+streak+'</b>连斩';$('streak').dataset.num=streak}
 $('nova').className=h.qi>=100?'hot':'empty';$('evade').className=h.dodge>0?'empty':''
 let n=h.qi>=100?'破阵 · E':'破阵 '+h.qi+'%'
 if($('nova').lastElementChild.textContent!==n)$('nova').lastElementChild.textContent=n
 let e=h.dodge>0?h.dodge.toFixed(1)+' 秒':'闪身 · 空格'
 if($('evade').lastElementChild.textContent!==e)$('evade').lastElementChild.textContent=e
}
function visuals(){
 ctx.clearRect(0,0,W,H)
 const vignette=ctx.createRadialGradient(W*.5,H*.48,H*.23,W*.5,H*.5,hypot(W,H)*.52)
 vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#17355456');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H)
 for(let f of fires){
  let [x,y]=project(f.x,1.61,f.z),r=H*.032
  if(x<-r||x>W+r||y<-r||y>H+r)continue
  radial(x,y,r*2,'#ff9730');path([[x-r*.38,y+4],[x+r*.09*sin(20*time),y-r*(1+.33*sin(21*time))],[x+r*.39,y+4]],'#ffad28')
  radial(x,y,r*.66,'#ffffbe')
 }
 for(let [x,y,c] of snow){
  let px=(x*W-time*(22+c*47)+sin(time*2+y*21)*7)%W,py=(y*H+time*(36+c*40))%H
  ctx.fillStyle='#ffffffad';ctx.beginPath();ctx.arc(px<0?px+W:px,py,.6+c**4*2.55,0,tau);ctx.fill()
 }
 if(state==='intro')return
 for(let f of foes)warn(f)
 for(let p of missiles){
  let a=project(p.x,.74,p.z),b=project(p.x-sin(p.yaw)*1.45,.74,p.z-cos(p.yaw)*1.45)
  path([a,b],null,'#92211b',5);path([a,b],null,'#ffb433',2.7);radial(...a,10,'#ffffaf')
 }
 for(let p of drops){
  let [x,y]=project(p.x,.36+sin(time*4)*.09,p.z)
  radial(x,y,22,'#08cf9a');path([[x-7,y],[x,y-10],[x+7,y],[x,y+10]],'#22ebba','#135b57',1.6);path([[x-4,y],[x,y-7],[x,y+3]],'#edffff')
 }
 for(let f of foes){
  if(f.dead)continue
  let [x,y]=project(f.x,f.size*2.17+.16+f.lift,f.z),w=clamp(H*.049,22,63)*(f.boss?2.38:f.kind==='maul'?1.25:1)
  if(x<15||x>W-15||y<10||y>H-10){
   let a=atan2(y-H/2,x-W/2)
   ctx.save();ctx.translate(clamp(x,18,W-18),clamp(y,17,H-17));ctx.rotate(a)
   path([[8,0],[-5,-6],[-2,0],[-5,6],[8,0]],'#b42715','#ffe6b8');ctx.restore();continue
  }
  if(f.boss)continue
  ctx.fillStyle='#1d1823';ctx.fillRect(x-w/2-1,y-1,w+2,6)
  ctx.fillStyle=f.boss?'#ffb62d':'#e84126';ctx.fillRect(x-w/2,y,w*f.hp/f.max,4)
  ctx.fillStyle='#ffb366';ctx.fillRect(x-w/2,y,w*f.hp/f.max,1)
 }
 if(hero.charge>0){
  lineAt(hero,1.26,'#6d4a2a',3)
  path(curve(hero,1.27,.063,PI,PI+hero.charge*tau),null,'#ffb32b',5)
  if(hero.charge>=.5)lineAt(hero,1.38,'#fffed0',2)
 }
 for(let e of effects)paintFx(e)
 hud()
}
function draw(dt){
 frame(dt);wind(time);paint()
 for(let f of [hero,...foes])pose(f,time)
 renderer.render(scene,cam);visuals()
 if(!window.ready&&window.groundReady){window.ready=true;$('start').disabled=false}
}
intro()
addEventListener('resize',()=>draw(0))
let stamp=performance.now()
function loop(now){
 let dt=clamp((now-stamp)/1000,0,.09);stamp=now
 if(state==='play'||state==='intro'){
  for(let rest=dt;rest>0;rest-=1/90)update(min(1/90,rest))
  draw(dt)
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
