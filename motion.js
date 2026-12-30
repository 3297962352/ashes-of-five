'use strict';
// Animation channels are in the fighter's frame. The handle is solved from the
// shoulder; the tip that paints the trail is the very same mesh used in combat.
// phase, pelvis turn, ribs turn, lean, side bend, sink, drive, blade azimuth,
// blade elevation, arm extension, lead foot, free arm
const forms={
 cut:[
 [0, -.09,-.30,.22,-.04,.036,0,-1.35,-.24,.52,0,0],
 [.20,-.40,-.97,.33,-.22,.142,-.13,-2.22,.35,.73,-.23,-.26],
 [.31,-.06,-.61,.51,-.25,.21,.02,-1.77,.25,.94,.17,-.11],
 [.455,.46,.13,.52,-.05,.204,.24,.02,-.12,1,.46,.41],
 [.60,.62,1.02,.34,.20,.137,.27,1.87,-.24,.92,.56,.55],
 [.74,.45,1.19,.27,.15,.09,.20,2.27,-.09,.58,.43,.30],
 [1,.24,.59,.2,.06,.055,.08,1.56,.02,.48,.21,.04]],
 return:[
 [0,.24,.59,.2,.06,.055,.08,1.56,.02,.48,.21,.04],
 [.21,.45,1.1,.37,.27,.17,-.05,2.29,-.18,.76,.22,-.30],
 [.32,.18,.71,.40,.23,.181,.05,1.65,-.33,.94,.02,-.12],
 [.455,-.22,.15,.32,0,.123,.19,0,.02,1,-.30,.28],
 [.60,-.51,-.74,.11,-.18,.06,.15,-1.77,.47,.89,-.49,.51],
 [.77,-.44,-.88,.08,-.11,.034,.06,-2.06,.71,.68,-.36,.26],
 [1,-.23,-.47,.15,-.02,.035,0,-1.62,.41,.6,-.16,.08]],
 finish:[
 [0,-.23,-.47,.15,-.02,.035,0,-1.62,.41,.6,-.16,.08],
 [.21,-.64,-1.32,.23,-.23,.175,-.17,-2.42,.77,.79,-.35,-.2],
 [.33,-.22,-.86,.42,-.22,.24,-.04,-2.23,.55,.96,-.08,-.16],
 [.49,.43,.19,.64,.04,.262,.33,0,-.2,1,.61,.39],
 [.63,.83,1.66,.51,.19,.221,.28,2.24,-.34,.96,.63,.64],
 [.74,.68,1.44,.36,.23,.179,.22,2.32,.11,.77,.53,.33],
 [.88,.34,.52,.27,.12,.102,.11,.53,1.22,.55,.33,.15],
 [1,-.09,-.30,.22,-.04,.036,0,-1.35,-.24,.52,0,0]],
 burst:[
 [0,-.2,-.33,.23,0,.05,0,-1.21,-.24,.52,0,0],
 [.2,-.84,-1.6,.44,-.25,.24,-.12,-2.74,.46,.8,-.27,-.25],
 [.32,-1.0,-1.39,.56,-.16,.27,.04,-2.56,.32,1,.04,.2],
 [.50,.11,.25,.47,0,.15,.19,.15,-.09,1,.51,.53],
 [.7,2.82,3.7,.29,.17,.09,.08,3.82,.11,1,.3,.59],
 [.85,5.31,5.7,.28,.12,.16,.18,5.46,.31,.87,-.22,.25],
 [1,6.13,6.02,.16,0,.05,0,5.01,-.12,.53,0,0]]
}
function samplePose(track,t){
 let i=0
 while(i<track.length-2&&t>track[i+1][0])i++
 const a=track[max(0,i-1)],b=track[i],c=track[i+1],d=track[min(track.length-1,i+2)]
 let u=clamp((t-b[0])/(c[0]-b[0])),v=1-u
 return b.map((x,j)=>mix(x,c[j],smooth(u))+.5*u*v*(v*(c[j]-a[j])-u*(d[j]-x)))
}
function restPose(f){
 let run=f.running,g=f.stride
 return [0,.11*sin(g)*run,-.29-.24*sin(g)*run,.16+.42*run,-.05*sin(g)*run,
 .022+(.065+.038*cos(2*g))*run,0,-1.27-.72*run,-.34+.25*run,.54+.16*run,0,-.45*run*cos(g)]
}
function blendPose(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
function windPose(f){
 const a=f.action,base=restPose(f)
 if(f.roll>0){
  let p=clamp(1-f.roll/.26),v=sin(PI*p)
  let rush=f.cut?[0,-.51,-.86,1.03,-.42,.299,.24,-2.18,-.04,.88,.44,.36]:
   [0,-.41,-.74,1.11,.35,.395,.21,-2.45,.13,.67,.51,.5]
  let end=f.cut?[0,.33,.77,.48,.18,.14,.13,1.66,.21,.97,-.33,.36]:base
  let key=blendPose(f.evadeFrom,rush,smooth(p/.26))
  return blendPose(key,end,smooth((p-.38)/.62))
 }
 if(f.charge>0){
  let v=smooth(f.charge*3.6)
  return blendPose(f.chargeFrom||base,forms.finish[1],v)
 }
 if(!a){
  if(!f.guard)return base
  let g=f.guard.slice()
  if(abs(g[1])>4)for(let i of [1,2,7])g[i]-=tau
  return blendPose(g,base,smooth((f.relax-.068)/.3))
 }
 let p=clamp(a.t/a.d),sample=samplePose(forms[a.form],p)
 return blendPose(a.from,sample,smooth(p/.21))
}
// Solve a planted, bent leg from ground contact instead of rotating a rigid pair of rods.
function plant({thigh,shin,s},downward,step,outward){
 let y=max(.38,downward),z=step
 const yaw=-s*.135,roll=s*Math.atan2(outward,y)
 const flex=Math.acos(clamp((y*y+z*z+outward*outward-.444**2-.432**2)/(2*.444*.432),-.96,.999))
 thigh.rotation.set(-atan2(z,y)-atan2(.432*sin(flex),.444+.432*cos(flex)),yaw,roll,'YZX')
 shin.rotation.set(flex,0,0)
}
function leadPose(f,t,trace=false){
 const {body,torso,head,arms,legs,weapon,mat}=f.rig
 const a=f.action,run=f.running,g=f.stride
 let [,hip,chest,lean,tilt,sink,drive,az,elev,extend,lead,free]=windPose(f)
 let engaged=a||f.charge||f.roll?1:clamp(1-f.relax*5),stride=run*(1-.72*engaged)
 const breath=.009*sin(t*3.2)*(1-engaged),lift=f.roll?sin(PI*f.roll/.26)*.075:0
 body.position.set(.063*sin(chest)+.034*stride*sin(g),.915+breath-sink+lift,drive)
 body.rotation.set(-.25*f.recoil,hip,0,'YXZ')
 torso.rotation.set(lean,chest-hip,tilt,'YXZ')
 const headYaw=diff(0,chest)
 head.rotation.set(-lean*.6,clamp(headYaw*.72,-.91,.91),-tilt*.5,'YXZ')
 if(!trace)for(const leg of legs){
  let s=leg.s,foot=cos(g)*s,legLift=max(0,-sin(g)*s)*.255*stride
  let z=-.071*s+.365*stride*foot+lead*s*.62-drive*.56
  plant(leg,body.position.y-.064-legLift,z,.09+.40*sink+.095*abs(lead))
 }
 const orient=body.quaternion.clone().multiply(torso.quaternion).invert()
 const heading=V(sin(az)*cos(elev),sin(elev),cos(az)*cos(elev))
 // Elbow leads, wrist trails. Carry the edge through impact and across the chest.
 const armAngle=az+clamp(diff(0,az),-.46,.46)*.68
 const reachVec=V(sin(armAngle),.43*sin(elev)-.07,cos(armAngle)).applyQuaternion(orient)
 const off=arms[0].upper.position.clone().addScaledVector(reachVec,.588*extend)
 off.y-=(1-extend)*.74
 off.x+=.16*extend
 weapon.position.copy(reach(arms[0],off))
 weapon.quaternion.setFromUnitVectors(forward,heading.applyQuaternion(orient))
 if(!trace){
  reach(arms[1],V(.39+.33*abs(free),.04+.25*abs(free),.29-free))
  mat.emissive.setHex(f.flash>0?0x6b220c:f.charge>.5?0x572200:0)
 }
 f.root.rotation.y=f.facing
 f.root.position.set(f.x,0,f.z)
 f.root.scale.setScalar(f.size)
 if(trace){
  weapon.updateWorldMatrix(true,false)
  let inner=V(.045,0,.74).applyMatrix4(weapon.matrixWorld),tip=V(.22,0,1.94).applyMatrix4(weapon.matrixWorld)
  return {inner,tip,t:0,burst:a?.form==='burst',heavy:a?.heavy||f.roll>0}
 }
}
function turnFighter(f,dt){
 if(f.facing===undefined)f.facing=f.yaw
 const speed=f.roll?27:f.action?23:13
 f.facing+=clamp(diff(f.yaw,f.facing),-speed*dt,speed*dt)
 if(f===hero){
  f.relax+=dt
  for(let i=f.trails.length-1;i>=0;i--){
   let strip=f.trails[i]
   for(let pt of strip)pt.t+=dt
   while(strip.length&&strip[0].t>.125)strip.shift()
   if(!strip.length&&strip!==f.action?.strip&&!(f.roll>0&&strip===f.cutStrip))f.trails.splice(i,1)
  }
 }
}
function drawSteel(f){
 ctx.save()
 for(let strip of f.trails){
  if(strip.length<2)continue
  for(let layer=0;layer<3;layer++){
   let outside=[],inside=[]
   for(let j=0;j<strip.length;j++){
    const {inner,tip,t,heavy}=strip[j]
    const w=(heavy?1:.82)*[.92,.55,.18][layer]*Math.pow(1-t/.125,1.45)*min(1,(j+.1)/3)
    let outer=tip.clone().lerp(inner,.035*layer)
    outside.push(project(outer.x,outer.y,outer.z))
    let p=outer.lerp(inner,w);inside.push(project(p.x,p.y,p.z))
   }
   const last=strip[strip.length-1]
   ctx.globalAlpha=[.32,.73,.96][layer]*clamp(1-last.t/.125)
   const start=outside[0],end=outside.at(-1)
   const grad=ctx.createLinearGradient(...start,...end)
   const tint=(last.burst?['#fb7618','#ffcf4e','#fffee1']:['#5250bc','#79caff','#ffffff'])[layer]
   grad.addColorStop(0,tint+'00');grad.addColorStop(.52,tint+'b0');grad.addColorStop(1,tint)
   ctx.beginPath()
   for(let side of [outside,inside.reverse()]){
    ctx.lineTo(...side[0])
    for(let i=1;i<side.length-1;i++){
     const a=side[i],b=side[i+1]
     ctx.quadraticCurveTo(...a,(a[0]+b[0])*.5,(a[1]+b[1])*.5)
    }
    ctx.lineTo(...side.at(-1))
   }
   ctx.fillStyle=grad;ctx.fill()
  }
 }
 ctx.restore()
}

// A lethal edge can separate one armoured forearm. Clone only the moving
// subtree, share its geometry, then simulate it independently of the body.
const fallen=[]
function clearFallen(i){
 const item=fallen[i]
 scene.remove(item.root);item.mat.dispose();fallen.splice(i,1)
}
function cleave(f,yaw){
 if(f.kind==='maul'&&!f.boss)return
 const cutSign=hero.action?.form==='return'?-1:1
 const side=sin(yaw+PI-(f.facing??f.yaw))
 const right=f.boss||side<.32
 const arm=f.rig.arms[right?0:1]
 if(!arm.lower.visible)return
 pose(f,time)
 f.root.updateMatrixWorld(true)
 const hand=arm.lower.localToWorld(V(0,-.256,0))
 const root=group(scene)
 root.position.copy(hand)
 const mat=sharedMat.clone()
 function separate(node){
  const copy=node.clone()
  copy.traverse(m=>{if(m.isMesh)m.material=mat})
  node.matrixWorld.decompose(copy.position,copy.quaternion,copy.scale)
  copy.position.sub(hand)
  root.add(copy);node.visible=false
 }
 separate(arm.lower)
 if(right)separate(f.rig.weapon)
 const direction=yaw+cutSign*randRange(.52,1.26),speed=randRange(3.0,5.3)
 const velocity=V(sin(direction)*speed,randRange(2.1,3.8),cos(direction)*speed)
 const axis=V(cos(direction),.37,-sin(direction)).normalize()
 const floorQuat=root.quaternion.clone()
 if(right){
  // Rest the weapon flat, retaining its grip at the wrist.
  const weapon=root.children[1]
  floorQuat.setFromEuler(new T.Euler(0,direction+.81,.16,'YXZ')).multiply(weapon.quaternion.clone().invert())
 }
 fallen.push({root,mat,axis,velocity,age:0,bounces:0,spin:cutSign*randRange(8,13),height:f.boss?.49:right&&f.kind==='bow'?.16:.106,floorQuat})
 if(fallen.length>9)clearFallen(0)
}
function debrisStep(dt){
 for(let i=fallen.length-1;i>=0;i--){
  const d=fallen[i],p=d.root.position,v=d.velocity
  d.age+=dt
  if(d.age>=2.55){clearFallen(i);continue}
  if(d.bounces<2){
   v.y-=15.8*dt
   d.root.rotateOnWorldAxis(d.axis,d.spin*dt)
  }else{
   d.root.quaternion.slerp(d.floorQuat,1-Math.exp(-dt*19))
   v.multiplyScalar(Math.exp(-dt*6.4))
  }
  p.addScaledVector(v,dt)
  if(p.y<=d.height&&v.y<0){
   p.y=d.height
   if(++d.bounces===1){
    v.y*=-.31;d.spin*=.47;v.x*=.52;v.z*=.52
    effect('powder',p,.27,{})
    tone(625,230,.073,'triangle',.017);noise(.054,.021,1550)
   }else v.y=0
  }
  if(abs(p.x)>borderX+.35){p.x=clamp(p.x,-borderX,borderX);v.x*=-.25}
  if(abs(p.z)>borderZ+.35){p.z=clamp(p.z,-borderZ,borderZ);v.z*=-.25}
  d.root.scale.setScalar(1-smooth((d.age-2.05)/.5))
 }
}
