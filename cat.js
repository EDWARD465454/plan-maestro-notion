
import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const c=document.getElementById('cat');
const W=480,H=480,N=36;
const r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true});r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.NoToneMapping;
const s=new T.Scene(),cam=new T.PerspectiveCamera(24.5,1,1,500);
cam.position.set(62,48,128);cam.lookAt(4,21.5,0);
s.add(new T.HemisphereLight(0xfff4e2,0x9a8fb0,1.9));
const L=new T.DirectionalLight(0xffe9c8,2.3);L.position.set(-14,95,48);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-45,right:45,top:55,bottom:-25,far:200});L.shadow.bias=-.0015;L.shadow.normalBias=.3;s.add(L);
const K={o:'#e58a3a',d:'#b85f22',l:'#f3a95c',w:'#fff3e0',p:'#f08f97',k:'#2a1d1c',g:'#6fae5a',G:'#a9d36f',W:'#ffffff',r:'#c8372d',R:'#a5281f',y:'#f0bd3d',b:'#2f5f9e',B:'#6f9fd6'};
const geo=new RoundedBoxGeometry(1,1,1,1,.09),mat=new T.MeshStandardMaterial({roughness:.85});
function build(vox,pivot=[0,0,0]){const e=[...vox],m=new T.InstancedMesh(geo,mat,e.length),M=new T.Matrix4,C=new T.Color;
 e.forEach(([k,c],i)=>{const[x,y,z]=k.split(',').map(Number);M.setPosition(x-pivot[0],y-pivot[1],z-pivot[2]);m.setMatrixAt(i,M);C.set(K[c]);const h=Math.sin(x*12.9+y*78.2+z*37.7)*43758.5;const j=(h-Math.floor(h)-.5)*.05;C.offsetHSL(0,0,j);m.setColorAt(i,C)});
 m.castShadow=m.receiveShadow=true;const g=new T.Group;g.add(m);g.position.set(...pivot);return g}
const ell=(v,cx,cy,cz,rx,ry,rz,col)=>{for(let x=Math.floor(cx-rx);x<=cx+rx;x++)for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let z=Math.floor(cz-rz);z<=cz+rz;z++){const q=((x-cx)/rx)**2+((y-cy)/ry)**2+((z-cz)/rz)**2;if(q<=1){const c=typeof col=='function'?col(x,y,z):col;if(c)v.set(x+','+y+','+z,c)}}};
const front=(v,x,y,c,ex=0)=>{let z=40;while(z>-20&&!v.has(x+','+y+','+z))z--;if(z>-20)v.set(x+','+y+','+(z+ex),c)};
// cuerpo
const B=new Map;
const tab=(x,y,z)=>((y+Math.round(Math.abs(x)*.3))%5==0&&z<5&&Math.abs(x)>3)?'d':(y>14&&z<0&&Math.abs(x)<2?'d':'o');
ell(B,0,10,-3,9,12,9.5,tab);ell(B,-7,5,0,4.5,6,8,tab);ell(B,7,5,0,4.5,6,8,tab);
ell(B,0,12,2.5,5.6,8,6,'w');
ell(B,-7.5,1,7,3,2,3.5,'w');ell(B,7.5,1,7,3,2,3.5,'w');
ell(B,-3.4,6,6,2.6,8,3,(x,y)=>y<4?'w':(y%4==0?'d':'o'));ell(B,-3.4,1,8,2.8,2,3.6,'w');
// collar
for(let a=0;a<360;a+=3){const x=Math.round(8*Math.cos(a/57.3)),z=Math.round(1+7.5*Math.sin(a/57.3));for(const y of[18,19])B.set(x+','+y+','+z,'r')}
ell(B,0,16.5,9.2,1.8,1.8,1.8,'y');
for(const k of[...B.keys()])if(+k.split(',')[1]<0)B.delete(k);
s.add(build(B));
// pata que juega
const P=new Map;ell(P,3.4,6,6,2.6,8,3,(x,y)=>y<4?'w':(y%4==0?'d':'o'));ell(P,3.4,1,8,2.8,2,3.6,'w');for(const k of[...P.keys()])if(+k.split(',')[1]<0)P.delete(k);
const paw=build(P,[3.4,12,5]);s.add(paw);
// cabeza
function head(closed){const v=new Map;
 ell(v,0,27,3,11.4,9.4,9.6,(x,y,z)=>{if(z<8&&Math.abs(x)>7&&(y==25||y==28))return'd';return'o'});
 for(const sx of[-1,1]){for(let h=0;h<8;h++){const w=4-h*.5;for(let a=-w;a<=w;a++)for(let z=1;z<=4;z++){const x=Math.round(sx*(7+h*.25)+a);v.set(x+','+(33+h)+','+z,(z==4&&Math.abs(a)<w-1&&h<6)?'p':(h>6?'d':'o'))}}}
 ell(v,-2.5,22.6,11,3.6,3,2.9,'w');ell(v,2.5,22.6,11,3.6,3,2.9,'w');ell(v,0,20.5,9.5,4,2.5,3,'w');
 for(const[x,y]of[[0,34],[0,33],[0,32],[0,31],[-3,33],[-3,32],[3,33],[3,32]])front(v,x,y,'d');
 for(const x of[-1,0,1])front(v,x,24,'p',x?0:1);front(v,0,23,'p');for(const x of[-1,1])front(v,x,21,'k');front(v,0,22,'k');
 for(const sx of[-1,1]){const E=closed?['.....','.....','k...k','.kkk.','.....']:['.kkk.','kGWkk','kGkkk','kgkgk','.ggg.'];
  E.forEach((R,j)=>[...R].forEach((q,i)=>{if(q!='.')front(v,sx*5+i-2,29-j,q)}));
  for(const x of[7,8])front(v,sx*x,23,'p')}
 return v}
const HO=build(head(0),[0,18,1]),HC=build(head(1),[0,18,1]);s.add(HO,HC);
const wm=new T.MeshBasicMaterial({color:'#fffaf0'});const hats=[];
for(const h of[HO,HC]){for(const sx of[-1,1])for(const j of[0,1]){const m=new T.Mesh(new T.BoxGeometry(8,.28,.28),wm);m.position.set(sx*9.5,4.6-j*1.8,11);m.rotation.z=sx*(.12-j*.2);m.rotation.y=-sx*.3;h.add(m)}
 const v=new Map;for(let y=0;y<11;y++){const R=6.4-y*.52,ox=Math.round((y*y)*.045);ell(v,ox,y,0,R,.9,R,y<2?'W':((y%4)==3?'R':'r'))}ell(v,7,10.5,0,2.1,2.1,2.1,'W');ell(v,0,0,0,7.2,1.2,7,'W');
 const t=build(v);t.position.set(0,18.4,1.5);t.rotation.set(.02,0,-.1);h.add(t);hats.push(t)}
// cola
const segs=[];for(let i=0;i<17;i++){const v=new Map;const R=i>14?1.9:2.35;ell(v,0,0,0,R,R,R,i>12?'w':(i%4==2?'d':'o'));const g=build(v);segs.push(g);s.add(g)}
// ovillo
const Y=new Map;ell(Y,0,0,0,4.8,4.8,4.8,(x,y,z)=>((x+2*y+z+40)%4<1||(2*x-y+z+40)%7<1)?'B':'b');const yarn=build(Y);s.add(yarn);
const th=new T.MeshStandardMaterial({color:'#3f73b4',roughness:.9});let tube;
const fl=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.28,color:'#1a2140'}));fl.rotation.x=-Math.PI/2;fl.position.y=-.55;fl.receiveShadow=true;s.add(fl);
window.N=N;window.go=(f,q,opt={})=>{const t=f/N*2*Math.PI;
 hats.forEach(h=>h.visible=!opt.nohat&&!window.HATOFF);fl.visible=!opt.noshadow;
 const blink=[20,21,24].includes(Math.floor(f));HO.visible=!blink;HC.visible=blink;
 const hit=Math.max(0,Math.sin(t))**2;
 for(const h of[HO,HC]){h.rotation.set(.05+.05*Math.sin(t+.5),.12+.1*Math.sin(t),.05*Math.sin(t+1));h.position.y=18+.25*Math.sin(2*t)}
 paw.rotation.set(-.75*hit,0,.25*hit);
 segs.forEach((g,i)=>{const u=i/16,a=.35*Math.sin(t-u*2.4)*u;g.position.set(7+13*Math.sin(u*1.7)+a*5,2.3+u*u*22,-7-3*u+a*3);g.scale.setScalar(1-.12*u)});
 const yx=11.5+3*Math.sin(t-1.1);yarn.position.set(yx,4.3,17);yarn.rotation.z=-(yx-11.5)/4.8;
 if(tube){s.remove(tube);tube.geometry.dispose()}
 tube=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[yx-3,.2,18],[4,0,22],[-3,0,19],[-9,0,22],[-15,0,17]].map(p=>new T.Vector3(...p))),50,.38,6),th);tube.castShadow=true;s.add(tube);
 r.render(s,cam);return};

// ---- caminar y dormir
const sit=s.children.filter(o=>o.isGroup||o===yarn);
const G=new T.Group;s.add(G);
const tb=(x,y,z)=>(((z+60)%5==0)&&y>9)?'d':(Math.abs(x)<2&&y>16?'d':'o');
const WB=new Map;ell(WB,0,13,-6,6.6,6.3,12.5,tb);ell(WB,0,11,-5,4.6,5,10,(x,y)=>y<9?'w':null);ell(WB,0,14,4,5.4,5.6,5,'w');ell(WB,0,16,0,6,5,6,tb);
for(let a=0;a<360;a+=3){const x=Math.round(6*Math.cos(a/57.3)),y=Math.round(19+3*Math.sin(a/57.3));WB.set(x+','+y+','+(6),'r')}
const wb=build(WB);G.add(wb);
const legs=[[-3.6,2],[3.6,2],[-3.6,-14],[3.6,-14]].map(([x,z])=>{const v=new Map;ell(v,x,6,z,2.5,7,2.8,(X,y)=>y<3?'w':(y%4==0?'d':'o'));ell(v,x,1,z+1,2.6,1.9,3.2,'w');for(const k of[...v.keys()])if(+k.split(',')[1]<0)v.delete(k);const g=build(v,[x,11,z]);G.add(g);return g});
const wsegs=[];for(let i=0;i<15;i++){const v=new Map;const R=i>12?1.8:2.2;ell(v,0,0,0,R,R,R,i>11?'w':(i%4==2?'d':'o'));const g=build(v);wsegs.push(g);G.add(g)}
const hideSit=v=>{sit.forEach(o=>o.visible=v);if(tube)tube.visible=v;G.visible=!v};
const go0=window.go;window.go=(f,q,o={})=>{s.add(HO,HC);HO.scale.setScalar(1);HC.scale.setScalar(1);HO.position.set(0,18,1);HC.position.set(0,18,1);sit.forEach(o=>o.visible=true);G.visible=false;return go0(f,q,o)};
const shot=()=>{if(window.HATOFF)hats.forEach(h=>h.visible=false);r.render(s,cam);return};
window.walk=(f,N)=>{const t=f/N*2*Math.PI;hideSit(false);G.rotation.set(0,1.12,0);G.position.set(4,0,2);G.scale.setScalar(.92);
 legs.forEach((g,i)=>{g.visible=true;const p=t+[0,Math.PI,Math.PI*.9,-.1*Math.PI][i];g.rotation.set(-.55*Math.sin(p),0,0);g.position.y=11+Math.max(0,Math.cos(p))*1.6});
 const by=.5*Math.cos(2*t);wb.position.set(0,by,0);wb.rotation.set(0,0,0);wb.scale.set(1,1,1);
 G.add(HO,HC);HO.visible=f!=N-1||1;HC.visible=false;HO.scale.setScalar(.86);HO.position.set(0,19+by*.7,10);HO.rotation.set(.04*Math.sin(2*t),-.32,.03*Math.sin(t));
 wsegs.forEach((g,i)=>{const u=i/14,a=.5*Math.sin(t-u*2)*u;g.position.set(a*6,15+u*u*17+by,-17-9*Math.sin(u*2));g.scale.setScalar(1-.12*u)});return shot()};
window.sleep=(f,N)=>{const t=f/N*2*Math.PI;hideSit(false);G.rotation.set(0,1.25,0);G.position.set(3,0,3);G.scale.setScalar(.95);const b=1+.035*Math.sin(t);
 legs.forEach((g,i)=>{g.visible=i<2;g.position.y=4.2;g.rotation.set(-1.45,0,0)});
 wb.rotation.set(0,0,0);wb.scale.set(1.12*b,.86*b,1);wb.position.set(0,-6.2,0);
 G.add(HO,HC);HO.visible=false;HC.visible=true;HC.scale.setScalar(.86);HC.position.set(0,7+.25*Math.sin(t),11);HC.rotation.set(.14,-.75,.14);
 wsegs.forEach((g,i)=>{const u=i/14,a=u*2.5;g.position.set(5+8*Math.sin(a),2.1,-17+u*24);g.scale.setScalar(1-.12*u)});return shot()};

// ---- pescar, meditar, comer
const wood=new T.MeshStandardMaterial({color:'#8a5a2b',roughness:.8});
const tip=new T.Vector3(25,27,17);
const rod=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-1,8,12),new T.Vector3(11,18,15),tip]),30,.55,6),wood);rod.castShadow=true;s.add(rod);rod.visible=false;
const fishV=new Map;ell(fishV,0,0,0,5,2.6,1.5,(x,y)=>y<0?'w':'B');for(let i=0;i<4;i++)for(let y=-i;y<=i;y++)fishV.set((-5-i)+','+y+',0','b');fishV.set('3,1,2','k');
const fish=build(fishV);s.add(fish);fish.visible=false;
const sitPose=(closed,o={})=>{go0(0,0,o);s.add(HO,HC);sit.forEach(x=>x.visible=true);G.visible=false;yarn.visible=false;if(tube)tube.visible=false;rod.visible=false;fish.visible=false;HO.visible=!closed;HC.visible=closed;paw.rotation.set(0,0,0)};
const g1=window.go,w1=window.walk,z1=window.sleep;
window.go=(f,q,o)=>{rod.visible=fish.visible=false;yarn.visible=true;return g1(f,q,o)};
window.walk=(f,N)=>{rod.visible=fish.visible=false;return w1(f,N)};
window.sleep=(f,N)=>{rod.visible=fish.visible=false;return z1(f,N)};
window.meditate=(f,N)=>{const t=f/N*2*Math.PI;sitPose(true);HC.rotation.set(-.04+.04*Math.sin(t),.2,0);HC.position.set(0,18+.6*Math.sin(t),1);return shot()};
window.fishing=(f,N)=>{const t=f/N*2*Math.PI;sitPose(Math.floor(f)==5);rod.visible=true;paw.rotation.set(-1.15+.05*Math.sin(t),0,.3);
 for(const h of[HO,HC]){h.rotation.set(.06,.42+.1*Math.sin(t),.04*Math.sin(t));h.position.set(0,18+.2*Math.sin(t),1)}return shot()};
window.eat=(f,N)=>{const t=f/N*2*Math.PI;window.walk(0,12);legs.forEach(g=>{g.rotation.set(0,0,0);g.position.y=11});const bite=Math.max(0,Math.sin(t));
 wb.position.set(0,0,0);HO.visible=false;HC.visible=true;HC.position.set(0,12-3*bite,13);HC.rotation.set(.45+.15*bite,-.25,0);
 fish.visible=true;fish.position.set(22,2.6,4);fish.rotation.set(0,.5,.05*Math.sin(t*2));fish.scale.setScalar(.9);return shot()};
window.tipXY=()=>{const v=tip.clone().project(cam);return[(v.x+1)/2,(1-v.y)/2]};
window.ready=1;

/* vida del gato: juega, camina, pesca, medita y come; de noche duerme. Tocarlo cambia. */
const ACT=[window.go,window.walk,window.fishing,window.meditate,window.eat];
let act=0,f=0,last=0,since=0,awake=0;
const night=()=>{const h=new Date().getHours();return h>=22||h<5};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function step(a){const sl=night()&&performance.now()>awake;(sl?window.sleep:ACT[a])(Math.floor(f*4)/4,N)}
c.addEventListener('click',()=>{act=(act+1)%ACT.length;since=performance.now();awake=since+20000;if(still)step(act)});
function loop(t){requestAnimationFrame(loop);if(t-last<50||document.hidden)return;f=(f+(t-last>500?1:(t-last)/90))%N;last=t;if(t-since>14000){act=(act+1)%ACT.length;since=t}step(act)}
if(still)step(0);else requestAnimationFrame(loop);
/* gorrito solo del 1 de diciembre al 6 de enero */
{const d=new Date();window.HATOFF=!(d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6))}
