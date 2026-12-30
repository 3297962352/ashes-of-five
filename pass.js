'use strict';
const $=id=>document.getElementById(id)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.2,110)
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
const view=renderer.domElement,fx=$('fx'),ctx=fx.getContext('2d')
$('field').append(view)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color(0xa4bbce)
scene.fog=new T.FogExp2(0xc8dcea,.008)
let W,H,ratio
function resize(){
 W=innerWidth;H=innerHeight;ratio=min(devicePixelRatio,1.7,2100/max(W,H))
 cam.aspect=W/H;cam.updateProjectionMatrix();renderer.setPixelRatio(ratio);renderer.setSize(W,H)
 fx.width=W*ratio;fx.height=H*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
}
resize();addEventListener('resize',resize)
const sun=new T.DirectionalLight(0xffe6c8,2.48)
sun.position.set(-9,16,7);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-21,right:21,top:19,bottom:-19,near:.5,far:58})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.normalBias=.025
scene.add(sun,new T.HemisphereLight(0xe6f4ff,0xdbd2e2,1.74))
const rim=new T.DirectionalLight(0xb5e4ff,1.05);rim.position.set(2,2,-5);scene.add(rim)
const floorTexture=new T.TextureLoader().load(snowURL,()=>{window.groundReady=true},undefined,()=>{$('desc').textContent='未找到雪地贴图，请检查 assets 文件夹'})
floorTexture.colorSpace=T.SRGBColorSpace;floorTexture.anisotropy=4;floorTexture.wrapS=floorTexture.wrapT=T.MirroredRepeatWrapping
floorTexture.repeat.set(3,3);floorTexture.offset.set(-1,-1)
function floorLayer(material,y){
 let m=new T.Mesh(new T.PlaneGeometry(116,87),material);m.rotation.x=-PI/2;m.position.y=y;scene.add(m);return m
}
floorLayer(new T.MeshBasicMaterial({map:floorTexture}),-.009)
floorLayer(new T.ShadowMaterial({opacity:.32,color:0x13305a,depthWrite:false}),-.004).receiveShadow=true
const borderX=14.8,borderZ=10.1
let seed=712
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const silk=[],fires=[]
function strip(n,color){
 let g=new T.BufferGeometry(),ids=[]
 for(let i=2;i<n*2;i+=2)ids.push(i-2,i-1,i,i-1,i,i+1)
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));g.setIndex(ids)
 let m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}));m.frustumCulled=false;scene.add(m);return m
}
function banner(x,z,h){
 const m=strip(13,0xb72016),hem=strip(13,0xf2b853)
 silk.push({m,hem,x,z,h})
}
const fort=carve(scene,'fort',b=>{
 const wood=0x522c27,oak=0x83462c,tile=0x283e50,frost=0xd8ecf2
 // Broken north gate, with layered eaves and tile ridges.
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   let x=s*(4.25+i*3.1),h=i>3?1.6:2.48
   b.box(0x46576a,x,h/2,-13.4,3.1,h,1.6)
   for(let row=0;row<5;row++)for(let j=0;j<3;j++){
    let bx=x-1+j+(row%2?.23:-.23)
    b.box([0x46596a,0x53657a,0x394d5d,0x435367][(i+row+j*3)%4],bx,(row+.5)*h/5,-12.58,.972,h/5-.032,.12)
   }
   b.box(frost,x,h,-13.4,3.15,.13,1.68)
   for(let j of [-1,1]){
    b.box(0x364659,x+j*.81,h+.34,-13,1,.73,.8)
    b.box(frost,x+j*.81,h+.74,-13,1.03,.115,.85)
   }
  }
  for(let z of [-14.2,-12.25]){
   b.line(0x862b1d,[s*2.6,0,z],[s*2.6,4.55,z],.29,.24,12)
   for(let y of [.2,3.46,4.13])b.line(gold,[s*2.6,y,z],[s*2.6,y+.12,z],.32)
  }
  b.box(wood,0,3.87,-13.25+s*1.04,6.88,.44,.36)
  for(let i=0;i<26;i++){
   let x=i*.308-3.85,y=4.26+Math.pow(x/4,6)*.52
   b.line(tile,[x,y+1.2,-13.25],[x,y,-13.25+2.3*s],.2,.18)
   b.line(frost,[x,y+1.32,-13.25],[x,y+.09,-13.25+2.29*s],.17,.135)
  }
 }
 b.box(tile,0,5.52,-13.25,8.3,.37,.39)
 b.box(frost,0,5.76,-13.25,8.4,.16,.42)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let y=3.56+j*.18
   b.box(wood,s*2.6,y,-12.12,.65+j*.32,.145,.96+j*.4)
  }
  b.line(0x532a23,[1.73*s,4.18,-11.43],[1.73*s,3.54,-11.43],.022)
  b.oval(0xe83319,s*1.73,3.25,-11.43,.29,.37,.29)
  for(let y of [2.94,3.56])b.box(gold,s*1.73,y,-11.43,.29,.1,.29)
  b.line(0xcb2919,[s*1.73,2.87,-11.43],[s*1.73,2.51,-11.43],.042,.063)
 }
 for(let i=0;i<60;i++){
  let x=rand()*38-19
  b.box(0x536b83,x,0,-17-rand()*5,2+rand()*3,6+rand()*9,2,0,rand(),rand()-.5)
 }
 for(let s of [-1,1]){
  for(let i=0;i<38;i++){
   let z=rand()*31-15,x=s*(16.7+rand()*2.6),h=.37+rand()*2.4,w=.81+rand()*1.62
   b.loft(i%2?0x405268:0x647d91,x,0,z,[[-1,w,w],[h*.69,w*.9,w*.8],[h,w*.63,w*.69]],6,.14)
   b.loft(0xe2eff5,x,h,z,[[-.14,w*.73,w*.79],[.07,w*.64,w*.72],[.12,w*.55,w*.56]],6)
  }
  for(let j=0;j<26;j++){
   let x=(j-13)*1.52,z=12.4+rand()
   b.box(wood,x,.59,z,.18,1.87,.21,.28,.3,rand()*.35)
   b.box(oak,x,.62,z,1.62,.156,.14)
   b.box(frost,x,.707,z,1.65,.06,.15)
  }
  for(let [x,z,h] of [[5.4,-11.86,4],[15.8,5,4.2],[15.5,-6.8,3.5],[11,12.4,2.35]]){
   x*=s;b.line(wood,[x,0,z],[x,h+.5,z],.081,.052);b.line(gold,[x,h+.42,z],[x,h+.87,z],.115,.001)
   b.box(oak,x-.6,h,z,1.8,.067,.068);banner(x,z,h)
  }
  for(let [x,z] of [[3.6,-11.65],[15.72,-2],[15.61,8.4],[6.8,11.45]]){
   x*=s;b.loft(tile,x,0,z,[[0,.49],[.23,.44],[.32,.285],[1.07,.223],[1.35,.48],[1.45,.46]],8)
   b.loft(gold,x,1.29,z,[[0,.46],[.065,.48]],8);fires.push({x,z})
  }
  for(let i=0;i<55;i++){
   let x=rand()*32-16,z=s*(10.85+rand()*1.27)
   if(i%2){x=(15.5+rand())*s;z=rand()*22-11}
   let w=.06+rand()*.4;b.loft(steel,x,0,z,[[0,w,w*.69],[w*.7,w*.55,w*.49]],5)
  }
 }
})
function wind(t){
 for(let {x,z,h,m,hem} of silk){
  for(let obj of [m,hem]){
   let a=obj.geometry.attributes.position
   for(let i=0;i<=12;i++){
    let u=i/12
    for(let j=0;j<2;j++){
     let w=obj===hem?.045+.038*j:j
     a.setXYZ(i*2+j,x-.13-1.15*w-u*(.64+.36*sin(5*t+x-4*u)),h-2*u+.25*u*u*w+.11*u*sin(x+t*4+w*6),z+.28*u*sin(5*t+x-5*u+2*w)+(obj===hem?.017:0))
    }
   }
   a.needsUpdate=true
  }
 }
}
const point=V(),ray=new T.Raycaster(),flat=new T.Plane(V(0,1,0),0)
function project(x,y,z){
 point.set(x,y,z).project(cam)
 return [(point.x+1)*W/2,(1-point.y)*H/2]
}
function locate(x,y){
 ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam)
 ray.ray.intersectPlane(flat,point)
 return {x:clamp(point.x,-borderX,borderX),z:clamp(point.z,-borderZ,borderZ)}
}
// Follow translation only. Closed-form critically damped spring, no kick from attacks or facing.
let cx=0,cz=0,angle=0
const views=[[51,31.5],[43,26.4],[56,35.2]]
const follow={x:0,z:0,dx:0,dz:0,pitch:51,distance:31.5}
function resetCamera(){
 Object.assign(follow,{x:hero.x,z:hero.z,dx:0,dz:0,pitch:views[angle][0],distance:views[angle][1]})
 cx=hero.x;cz=hero.z
}
function damp(k,v,goal,dt){
 let y=follow[k]-goal,w=10,decay=Math.exp(-w*dt),b=follow[v]+w*y
 let step=(y+b*dt)*decay-y
 follow[k]+=clamp(step,-dt*9.7,dt*9.7)
 follow[v]=clamp((follow[v]-b*w*dt)*decay,-9.7,9.7)
}
function frame(dt){
 let [pitch,dist]=views[angle]
 if(state==='intro'){pitch=29;dist=W>H?10:13;cx=-2;cz=.1}
 else{
  const w=1-Math.exp(-dt*6)
  pitch=follow.pitch=mix(follow.pitch,pitch,w);dist=follow.distance=mix(follow.distance,dist,w)
  const lateral=clamp((cam.aspect-1)*.44,0,.34)
  const sx=hero.x-clamp((abs(hero.x)-5)*.58,0,5)*Math.sign(hero.x)*lateral/.34
  const sz=hero.z-clamp((abs(hero.z)-4)*.52,0,3.4)*Math.sign(hero.z)
  const zoneX=.72*min(1,cam.aspect),zoneZ=.62
  const tx=sx+clamp(cx-sx,-zoneX,zoneX),tz=sz+clamp(cz-sz,-zoneZ,zoneZ)
  damp('x','dx',tx,dt);damp('z','dz',tz,dt)
  cx=follow.x;cz=follow.z
  dist*=max(1,min(1.45,1.42/cam.aspect))
 }
 let rad=pitch*PI/180
 cam.position.set(cx,dist*sin(rad)+.75,cz+dist*cos(rad));cam.lookAt(cx,.75,cz)
 cam.updateMatrixWorld()
}
