'use strict';
// Meshes are built once per joint and per troop type. +Z is forward, Y is vertical.
const T=THREE, PI=Math.PI, tau=2*PI, {sin,cos,abs,min,max,sqrt,atan2,hypot}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,f)=>a+(b-a)*f,
 smooth=x=>clamp(x)**2*(3-2*clamp(x)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const geoCache=new Map(),palette=new Map(),ivory=0xffecc0,gold=0xe7a644,dark=0x13162a,steel=0x839db7,red=0xd21a18;
const sharedMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide});
class Carve{
 constructor(){this.p=[];this.c=[];this.n=[]}
 shape(geo,col,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z)
  let a=geo.index?geo.toNonIndexed():geo;
  if(!a.attributes.normal)a.computeVertexNormals();
  this.p.push(...a.attributes.position.array);this.n.push(...a.attributes.normal.array)
  if(!palette.has(col))palette.set(col,new T.Color(col))
  let c=palette.get(col);for(let i=0;i<a.attributes.position.count;i++)this.c.push(c.r,c.g,c.b);
 }
 box(c,x,y,z,w,h,d,...r){this.shape(new T.BoxGeometry(w,h,d),c,x,y,z,...r)}
 oval(c,x,y,z,w,h,d,...r){this.shape(new T.SphereGeometry(1,10,7).scale(w,h,d),c,x,y,z,...r)}
 // Profile rings allow the waist, shoulders, sleeves and boots to taper independently.
 loft(c,x,y,z,rows,N=12,twist=0){
  let p=[],ix=[];
  rows.forEach(([h,w,d=w,dx=0,dz=0],i)=>{
   for(let j=0;j<N;j++){
    let a=(j+.5)*tau/N+twist*i;
    p.push(dx+w*sin(a),h,dz+d*cos(a));let k=i*N+j,l=i*N+(j+1)%N;
    if(i)ix.push(k-N,l-N,l,k-N,l,k);
    if(i===0&&j>0&&j<N-1)ix.push(0,l,k);
    if(i===rows.length-1&&j>0&&j<N-1)ix.push(i*N,k,l);
   }
  })
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  this.shape(g,c,x,y,z)
 }
 line(c,a,b,r,s=r,N=8){
  let u=V(...a),v=V(...b),d=v.clone().sub(u),g=new T.CylinderGeometry(s,r,d.length(),N);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1),d.normalize()));this.shape(g,c,...u.lerp(v,.5).toArray())
 }
 build(){
  let g=new T.BufferGeometry();for(let [k,l] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(l,3))
  return g
 }
}
function carve(parent,key,make,m=sharedMat){
 let geo=geoCache.get(key)
 if(!geo){let b=new Carve();make(b);geo=b.build();geoCache.set(key,geo)}
 let obj=new T.Mesh(geo,m);obj.castShadow=true;parent.add(obj);return obj
}
function craft(kind,root,boss){
 const hero=kind==='hero',brute=kind==='maul',bow=kind==='bow',elite=brute||hero
 const cloth=hero?0x183358:brute?0x942916:bow?0x91502a:0xe1d6b4,
 plate=hero?0x203149:brute?0x382638:bow?0x483037:0x39536a,
 trim=elite?gold:bow?0xe9ae53:0x9aafbe,skin=0xd88957,band=hero?red:0x6a1716
 let mat=sharedMat.clone(),part=(k,b,p=root)=>carve(p,kind+(boss?'captain':'')+k,b,mat)
 const body=group(root),torso=group(body),head=group(torso,0,.65,.025)
 part('chest',b=>{
  b.loft(plate,0,0,0,[[-.11,.18,.13],[.13,.163,.118],[.38,.255,.154],[.50,.263,.133],[.59,.115,.102]])
  b.loft(cloth,0,0,0,[[-.32,.30,.216,0,-.044],[-.275,.284,.21,0,-.04],[.04,.176,.15]],12,.06)
  for(let i=0;i<4;i++){
   let y=.15+.069*i,w=.187+i*.023
   b.loft(i%2?plate:hero?0x334968:0x465266,0,y,0,[[0,w,.128+i*.011],[.065,w+.013,.139+i*.01]])
   for(let j of [-1,1])b.box(trim,j*.12,y+.03,-.118-i*.012,.024,.022,.019)
  }
  for(let s of [-1,1]){
   b.box(0x432532,.117*s,.38,-.125,.055,.32,.028,.15,0,-s*.44)
   for(let i=0;i<3;i++)b.box(i===2?trim:plate,s*(.197+.036*i),-.033-i*.09,0,.079,.113,.30,.01,0,s*.25)
   b.line(trim,[s*.18,.47,.129],[s*.025,.31,.157],.015)
  }
  b.loft(0x41212a,0,0,0,[[.025,.208,.165],[.132,.196,.159]])
  b.loft(trim,0,0,0,[[.04,.212,.168],[.059,.211,.17]])
  b.box(gold,0,.09,.171,.102,.1,.025,0,0,.78)
  if(boss){
   for(let s of [-1,1]){
    b.line(0x4f1410,[s*.11,.21,-.14],[s*.56,1.18,-.39],.027)
    b.line(gold,[s*.56,1.18,-.39],[s*.619,1.31,-.42],.051,.001)
    for(let j=0;j<7;j++){
     let y=1.14-j*.069
     b.box(j===6||j===0?gold:0x901711,s*(.68-j*.038),y,-.39-j*.013,.35-j*.023,.072,.027,.11,0,s*.22)
    }
   }
  }
  if(hero||brute){
   for(let i=0;i<5;i++){
    b.box(i===4?gold:0x172238,0,-.045-i*.074,-.173-i*.019,.33+i*.022,.085,.042,.25)
    for(let j=-2;j<3;j++)b.box(i%2===0?0xb7945a:0x4c688d,j*.061,-.04-i*.074,-.2-i*.019,.019,.049,.012,.25)
   }
  }
  b.oval(skin,0,.60,0,.093,.114,.098)
  b.oval(band,0,.566,0,.197,.062,.173)
  if(hero){
   b.oval(red,0,.595,-.02,.192,.078,.168,.16)
   b.oval(0x9a0a22,.098,.573,-.157,.089,.075,.074)
   b.line(0x261829,[-.22,.06,.16],[-.39,-.38,-1.04],.05,.044)
   for(let t of [0,.06,.8,1])b.line(gold,[-.22-.17*t,.06-.44*t,.16-1.2*t],[-.22-.17*t,.05-.44*t,.13-1.2*t],.054)
  }
 },torso)
 part('head',b=>{
  b.loft(skin,0,0,0,[[-.039,.064,.069,0,.05],[.023,.126,.122],[.16,.14,.139],[.25,.122,.119],[.29,.06,.065]])
  b.oval(0x20192a,0,.147,-.038,.155,.178,.143)
  for(let s of [-1,1]){
   b.box(dark,s*.059,.126,.129,.081,.02,.021,0,0,s*.21)
   b.box(0x302026,s*.056,.1,.133,.046,.018,.012)
   b.oval(skin,s*.132,.074,0,.028,.046,.026)
   b.line(dark,[.113*s,.21,.08],[.116*s,.005,.065],.05,.016)
  }
  b.oval(0xefad77,0,.073,.132,.022,.038,.023)
  if(hero){
   b.oval(0x131b31,0,.214,-.026,.175,.14,.169)
   for(let j=-3;j<=3;j++){
    let x=j*.044
    b.line(j%2?0x24304a:0x101328,[x,.235,.093],[x*1.22,.215-abs(x)*.55,-.217],.057,.012)
   }
   b.oval(0xb71614,0,.19,0,.176,.036,.165)
   b.box(gold,0,.19,.166,.045,.043,.013,0,0,.78)
   b.oval(gold,0,.34,-.081,.079,.063,.073)
   b.oval(0x161a2d,0,.402,-.09,.088,.085,.089)
   b.line(0x161a29,[0,.405,-.10],[.038,.28,-.41],.074,.05)
   b.line(0x182341,[.038,.28,-.4],[.127,.137,-.56],.053,.004)
  }else{
   let h=helmets[bow?'ranged_T1':brute?'infantry_T5':'infantry_T3']
   h.forEach(([p,ix],i)=>{
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
    b.shape(g.scale(1.33,1.25,1.33),(bow?[0x854221,0xc8863e,0xebad52,red]:[brute?0x9c5420:0x465971,trim,plate,red])[i],0,.041,0)
   })
  }
 },head)
 let legs=[],arms=[]
 for(let s of [-1,1]){
  let thigh=group(body,s*.114,0,0),shin=group(thigh,0,-.444,0)
  part('thigh',b=>{
   b.loft(cloth,0,0,0,[[-.475,.078],[-.35,.109,.118],[-.20,.129,.128],[-.02,.115,.12]])
   b.oval(plate,0,-.415,.064,.105,.134,.069)
   b.box(trim,0,-.4,.135,.058,.058,.013,0,0,.78)
  },thigh)
  part('boot',b=>{
   b.loft(0x221929,0,0,0,[[-.418,.084],[-.30,.077],[-.105,.099],[0,.084]])
   for(let y of [-.22,-.094]) b.loft(trim,0,y,0,[[0,.096],[.024,.099]])
   b.oval(0x211725,0,-.42,.065,.095,.082,.174)
   b.box(0x121320,0,-.476,.063,.156,.027,.275)
  },shin)
  legs.push({thigh,shin,s})
  let upper=group(torso,s*.267,.457,0),lower=group(upper,0,-.319,0)
  part('arm',b=>{
   b.loft(cloth,0,0,0,[[-.351,.082],[-.23,.105],[-.055,.119],[.046,.095]])
   b.oval(plate,0,.012,0,.162,.127,.166)
   for(let i=0;i<3;i++){
    let r=.167-i*.012
    b.loft(i===1?trim:plate,0,-i*.053,0,[[-.056,r,r],[0,r-.008,r-.008]],10)
   }
   b.oval(trim,0,.086,0,.119,.063,.128)
   b.oval(plate,0,.119,0,.084,.041,.087)
   if(elite){
    b.box(ivory,0,.16,0,.065,.017,.065,0,.76)
    for(let j of [-1,1])b.oval(gold,.118*j,.064,0,.023,.023,.023)
   }
  },upper)
  part('gauntlet',b=>{
   b.loft(plate,0,0,0,[[-.31,.064],[-.17,.079],[-.037,.092],[.02,.077]])
   for(let y of [-.26,-.09])b.loft(trim,0,y,0,[[0,.084],[.035,.087]])
   b.oval(0x49232a,0,-.318,0,.079,.088,.078)
   for(let j=0;j<4;j++)b.oval(skin,0,-.29-j*.023,.038,.073,.019,.047)
  },lower)
  arms.push({s,upper,lower})
 }
 const weapon=group(torso)
 part('weapon',b=>{
  if(brute){
   b.line(0x43202a,[0,0,-.63],[0,0,1.47],.068)
   b.box(0x1b1a2a,0,0,1.21,.63,.86,.54)
   for(let s of [-1,1]){
    b.box(gold,0,.36*s,1.21,.68,.10,.59)
    b.box(steel,0,.457*s,1.21,.56,.12,.51)
    b.box(gold,s*.32,0,1.21,.028,.29,.29,.78)
   }
   b.box(0x576079,0,0,1.49,.55,.62,.07)
   b.box(0xf3ba52,0,0,1.54,.31,.31,.047,0,0,.785)
   b.oval(gold,0,0,1.5,.115,.115,.10)
  }else if(bow){
   b.box(0x4b1b14,0,0,.15,.096,.14,.96)
   b.line(ivory,[0,.08,-.12],[0,.08,.83],.017)
   for(let s of [-1,1]){
    b.line(0x392238,[0,0,.49],[s*.37,0,.39],.048)
    b.line(gold,[s*.37,0,.39],[s*.56,0,.17],.047,.027)
    b.line(dark,[s*.56,0,.17],[0,0,-.16],.01)
   }
  }else{
   let L=hero?1.94:1.14
   b.line(0x551825,[0,0,-.38],[0,0,.21],.046)
   b.oval(gold,0,0,-.37,.059,.058,.059)
   b.oval(gold,0,0,.17,.162,.103,.048)
   b.oval(0xd9bb7f,0,0,.235,.077,.052,.08)
   let pts=[[0,.23],[.038,L*.7],[.14,L-.13],[.218,L]]
   for(let i=1;i<pts.length;i++){
    let [x,z]=pts[i-1],[u,v]=pts[i]
    for(let j of [-1,1]){
     b.line(j>0?0xfaffff:hero?0x1994c7:0x57748a,[x+.04*j,0,z],[u+.04*j,0,v],.052,i===3?.003:.052,5)
    }
    b.line(0x283952,[x-.081,0,z],[u-.081,0,v],.022,i===3?.001:.022)
   }
  }
 },weapon)
 return {body,torso,head,arms,legs,weapon,mat}
}


// Two-link arm solver: keep the wrist on the hilt even during crossed-body swings.
const down=V(0,-1,0),forward=V(0,0,1)
function reach(arm,target){
 const {upper,lower,s}=arm,d=target.clone().sub(upper.position),len=min(.637,d.length())
 d.normalize()
 const bend=V(.75*s,-1,-.5);bend.addScaledVector(d,-bend.dot(d)).normalize()
 const a=d.clone().multiplyScalar(len*.5).addScaledVector(bend,sqrt(.319**2-(len*.5)**2))
 const b=d.multiplyScalar(len).sub(a)
 upper.quaternion.setFromUnitVectors(down,a.normalize())
 lower.quaternion.setFromUnitVectors(down,b.normalize()).premultiply(upper.quaternion.clone().invert())
 return upper.position.clone().add(a.multiplyScalar(.319)).add(b.multiplyScalar(.319))
}
function pose(f,t){
 let {body,torso,head,arms,legs,weapon,mat}=f.rig
 if(f.kind==='hero'&&state!=='intro')leadPose(f,t)
 else{
 const gait=f.stride,run=f.running,act=f.action,p=act?clamp(act.t/act.d):0,
 bow=f.kind==='bow',big=f.kind==='maul',hero=f.kind==='hero',dead=clamp(f.dead/.39),
 charging=f.charge||0,wind=act?smooth(p/act.start):min(1,charging*3),
 swing=act?smooth((p-act.start)/(act.end-act.start)):0,recover=act?smooth((p-act.end)/(1-act.end)):0,
 power=wind*(1-recover),dir=act?.dir||1,smash=big&&act?.smash,roll=f.roll>0?sin(PI*f.roll/.26):0
 let az=mix(-1.23,-.87,run),up=mix(-.42,-.09,run)
 az=mix(az,dir*mix(-2.04,1.77,swing),power)
 up=mix(up,(.58-.86*swing),power)
 if(smash){az=mix(az,-.18,power);up=mix(up,1.53-2.19*swing,power)}
 if(bow){az=0;up=power*.42-.4}
 let twist=bow?.12:mix(-.32+.26*sin(gait)*run,az*.44,power)
 body.position.set(0, .907+.009*sin(t*3+f.phase)*(1-run)+.052*abs(sin(gait))*run-.135*power-.22*roll-.67*dead,0)
 body.rotation.set(-dead*1.49-.46*f.recoil,0,dead*.21+(f.side||0)*f.recoil*.21)
 torso.rotation.set(.13+.31*run+.78*roll+.021*sin(t*3+f.phase)+.18*power+(smash?.51*swing*power:0),twist,-.08*sin(gait)*run,'YXZ')
 head.rotation.set(-torso.rotation.x*.55,-twist*.83,0)
 for(let {thigh,shin,s} of legs){
  let cycle=sin(gait)*s,step=cos(gait)*s
  thigh.rotation.set(-.32+cycle*.83*run-.45*power-abs(cycle)*run*.21+power*dir*s*.53,-.12*s,.20*s+.12*s*power)
  shin.rotation.x=.54+.54*power+run*(.21-.48*step)
 }
 let v=V(sin(az)*cos(up),sin(up),cos(az)*cos(up))
 let off=V(-.37-.17*power,.05+.18*power,.22+.29*power)
 if(bow)off.set(-.17,.23+.18*power,.39)
 else if(smash)off.set(-.135,.24+.50*power*(1-swing),.48)
 else off.set(-.34+.38*power*sin(az+1.15),.055+.26*power+.34*power*sin(up),.16+.48*power+.15*run*cos(gait))
 if(big&&!act){off.set(-.145,.31,.39);v.set(-.81,.49,.34).normalize()}
 weapon.position.copy(reach(arms[0],off))
 if(power>0 && !bow && !smash){
  const a=dir*(swing-.5)*(act?.wide||2.65)
  const goal=V(2.65*sin(a),-.24+.45*cos(swing*PI),2.65*cos(a))
  goal.applyQuaternion(torso.quaternion.clone().invert()).sub(weapon.position).normalize()
  v.lerp(goal,power).normalize()
 }
 if(bow)v.applyQuaternion(torso.quaternion.clone().invert())
 weapon.quaternion.setFromUnitVectors(forward,v)
 if(big||bow)reach(arms[1],weapon.position.clone().addScaledVector(v,bow?.24:.27))
 else reach(arms[1],V(.38+.26*power,.025+.14*power,.25-.45*run*cos(gait)-.4*power))
 mat.emissive.setRGB(f.flash*5.4,f.flash*2.4,f.flash*.96)
 f.root.rotation.y=f.facing??f.yaw
 f.root.position.set(f.x,dead>0?sin(dead*PI)*(f.flying?1.13:.44):f.lift||0,f.z)
 f.root.scale.setScalar(f.size*(1-smooth((f.dead-1.05)/.38)))
 }
 if(f.ribbon){
  const a=f.ribbon.geometry.attributes.position,base=torso.localToWorld(V(.07,.58,-.115))
  const chain=f.chain
  chain[0].copy(base)
  let tail=V(-sin(f.facing??f.yaw),0,-cos(f.facing??f.yaw))
  for(let i=1;i<chain.length;i++){
   let v=chain[i],prev=chain[i-1]
   if(!v.lengthSq()||v.distanceTo(prev)>3)v.copy(prev).addScaledVector(tail,.22)
   v.sub(prev);v.x-=.131;v.z+=.029*sin(i*.74-5*t);v.addScaledVector(tail,.048+.16*f.running);v.y+=.049*cos(6*t-i*.65)-.002;v.setLength(.219).add(prev);v.y=max(.11,v.y)
  }
  chain.forEach((v,i)=>{
   let w=.181*(1-i/17)
   for(let j of [-1,1])a.setXYZ(i*2+(j+1)/2,v.x+w*j*.25,v.y+w*j*(.64+.25*sin(i*.51+t*4)),v.z-w*j*(.76+.31*cos(i*.35+t*4)))
  })
  a.needsUpdate=true
 }
}
