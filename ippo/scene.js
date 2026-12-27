/* Isla viva: maqueta renderizada + gato y animales que la recorren (con oclusión por profundidad) + clima */
{
const $=id=>document.getElementById(id),box=$('scene'),stage=$('stage'),cv=$('life'),g=cv.getContext('2d'),fx=$('fx'),w=fx.getContext('2d'),sk=$('stars'),sg=sk.getContext('2d'),gi=$('giro')||cv.parentNode.insertBefore(Object.assign(document.createElement('canvas'),{id:'giro',width:880,height:827,style:'position:absolute;inset:0;width:100%;height:100%'}),cv),gg=gi.getContext('2d');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=1400,NH=Math.floor(N*.94),Q=Math.min(1,Math.max(.7,Math.min(innerWidth,820)*Math.min(devicePixelRatio||1,3)/1400)); /* tan nítido como la pantalla lo permita */
cv.width=Math.round(N*Q);cv.height=Math.round(NH*Q);g.setTransform(Q,0,0,Q,0,0);
/* mundo -> imagen (cámara de r3d/render.py) */
let rc=1,rs=0; /* giro actual de la maqueta */
const P=(x,y,z=0)=>{const X=rc*x+rs*y,Y=rc*y-rs*x;return[(.5+.04746*(X+Y))*N,(.5826+.02602*(X-Y)-.06122*z)*NH]};
const toward=(x,y,z)=>.606*(rc*x+rs*y-(rc*y-rs*x))+.515*z;
const rnd=n=>{const v=Math.sin(n*127.1+11)*43758.5;return v-Math.floor(v)};
const pick=a=>a[Math.random()*a.length|0];
const img=src=>{const i=new Image;i.src=src;return i};
const d0=new Date(),hat=d0.getMonth()===11||(d0.getMonth()===0&&d0.getDate()<=6)?'_hat':'';
const CAT=img(`img/a/cat${hat}.webp`),PETS=img('img/a/pets.webp');
const zl=2.8,zr=2.0,bridge=t=>[-2.75+5.4*t,1.3,zl+(zr-zl)*t-Math.sin(t*Math.PI)*.45+.04];
const ter=i=>.4*(i+1)+.06,ty=i=>-1.1+i*.55+.3;

/* lugares: puntos donde pisa el gato, caminos entre ellos y cosas que hace en cada uno */
const MAP={
fuji:{n:{home:[-2.2,-3.2,0],refugio:[-3.6,-3.9,.08],puerta:[-3.1,-3.2,0],estanque:[-.7,-2.5,.02],sur:[-.3,-4.3,0],arbol:[-1.7,-4.2,0],orilla:[1.6,-4.3,0],este:[4.2,-3],norte:[4.3,-1,0]},
 e:'home-puerta home-refugio home-arbol refugio-puerta arbol-sur home-estanque estanque-sur sur-orilla orilla-este este-norte',
 acts:{estanque:['fish','fish','sit'],refugio:['sit','sleep'],puerta:['sleep','sit'],arbol:['swat','sit'],orilla:['fish','sit'],norte:['sit','swat'],home:['sit'],sur:['eat','sit']},
 pets:[['koi',2.6,-2.3],['koi',1.2,-1.6],['pajaro',-1.6,-3.6,0],['mariposa',-2.6,-4.2,0],['conejo',3.6,-2.8,0]]},
tokio:{n:{home:[-2.6,-3.8,0],refugio:[-1.9,-4.15,.08],banca:[-3.4,-4.3,0],cruceS:[-.62,-3.2,.05],cruceN:[-.62,-.7,.05],puerta:[-1.55,-.35,0],oeste:[-4.3,-3.9,0],sur:[-.2,-4.3,0]},
 e:'home-refugio home-banca home-cruceS home-oeste refugio-cruceS refugio-sur cruceS-cruceN cruceN-puerta banca-oeste',
 acts:{refugio:['sit','sleep'],banca:['sit','eat'],puerta:['sit','swat'],oeste:['swat','sit'],sur:['sit'],home:['sit']},
 pets:[['pajaro',-3.6,-3.6,0],['pajaro',-.2,-4,0],['pajaro',-1.9,-.3,0],['mariposa',-4,-4.4,0]]},
machu:{n:{home:[-.2,-.4,1.45],refugio:[2.7,-2.55,1.5],oeste:[-2.2,-.4,1.45],andenes:[-2.9,-.6,1.45],inti:[-2.35,.65,1.45],templo:[-1.75,-1.05,1.45],llamas:[1.1,-.6,1.45],casas:[.6,.5,1.45],este:[2.3,0,1.45],sur:[2.3,-1.9,1.45],mirador:[2,-2.65,1.45]},
 e:'home-oeste home-llamas home-casas llamas-este este-sur sur-mirador mirador-refugio oeste-andenes oeste-inti oeste-templo home-templo',
 acts:{refugio:['sit','sleep'],andenes:['sit','sit','fish'],inti:['sit','sleep'],templo:['sit','swat'],llamas:['love','sit'],casas:['sleep','sit'],mirador:['sit'],home:['sit','swat','eat']},
 pets:[['llama',1.2,.1,1.45],['llama',-.9,-.3,1.45],['mariposa',.3,-.9,1.45],['pajaro',-2,.2,1.45],['condor',0,0,4.9]]},
huasca:{n:{home:[-1.6,-3.2,0],refugio:[-.8,-2.5,.08],farol:[.6,-2.9,0],casa:[2.3,-3.1,0],cerca:[-2.6,-3.4,0],pinos:[-3.6,-1.6,0],este:[3.6,-3,0]},
 e:'home-refugio home-cerca cerca-pinos home-farol farol-casa refugio-farol casa-este',
 acts:{refugio:['sit','sleep'],casa:['sleep','sit'],farol:['sit'],pinos:['swat','sit'],cerca:['sit'],este:['eat'],home:['sit','swat']},
 pets:[['conejo',-2.8,-2,0],['conejo',1,-3.3,0],['pajaro',3.4,-3.6,0]]},
titi:{n:{home:[-1.8,-.9,.33],refugio:[-2.9,-1,.36],pesca:[-1.4,-1.85,.33],muelle:[-.2,-1.35,.3],barca:[1.3,-2.2,.3],choza:[-1.4,.3,.33],puente:[.3,.35,.33],isla2:[1.9,1.35,.33],isla2b:[2.9,1.1,.33]},
 e:'home-refugio home-pesca home-choza home-muelle pesca-muelle muelle-barca choza-puente puente-isla2 isla2-isla2b',
 acts:{refugio:['sit','sleep'],pesca:['fish'],barca:['fish','sit'],isla2b:['sit','fish'],choza:['eat','sit'],home:['sit','swat']},
 pets:[['pato',3,-2.4,.08],['pato',-3.6,-2.6,.08],['koi',-.6,-3.2],['koi',-2.6,-3],['pajaro',-.6,-.2,.33]]},
apu:{n:{home:[-3.7,-3.6,zl],refugio:[-3.9,-2.2,zl+.06],mirador:[-3.4,0,zl],entrada:[-3,1.3,zl],p0:bridge(0),p1:bridge(.17),p2:bridge(.34),p3:bridge(.5),p4:bridge(.67),p5:bridge(.83),p6:bridge(1),salida:[3.3,1.3,zr],sur:[3.9,-2.6,zr],norte:[3.8,2.6,zr],bosque:[-3.9,2.8,zl]},
 e:'home-refugio home-mirador refugio-mirador mirador-entrada entrada-bosque entrada-p0 p0-p1 p1-p2 p2-p3 p3-p4 p4-p5 p5-p6 p6-salida salida-sur salida-norte',
 acts:{refugio:['sit','sleep'],mirador:['sit','fish'],p3:['sit','fish'],sur:['eat','sit'],norte:['swat','sit'],bosque:['swat','sleep'],home:['sit']},
 pets:[['condor',0,0,4.6],['mariposa',-4,-1,zl],['conejo',4,-1,zr],['koi',.3,-2.4],['koi',-.4,3]]}
};

let drag=null,dragged=false,warm=0;
let hour=12,sky='clear',key='',light='',depth=null,DW=0,DH=0;
const timeOf=h=>h<5.5||h>=19?'noche':h<8||h>=16.75?'tarde':'dia';
const imgs=[$('isA'),$('isB')];let front=0;
function show(src){const n=imgs[1-front];if(imgs[front].dataset.src===src){n.dataset.src='';n.classList.remove('on');return}n.dataset.src=src;n.onload=()=>{if(n.dataset.src!==src)return;n.classList.add('on');imgs[front].classList.remove('on');front=1-front;$('wait').hidden=true};n.src=src}
/* profundidad en un byte por punto (0 = vacío): ocupa la cuarta parte y se lee más rápido */
function readDepth(i,sx=0,sy=0,w=i.width,h=i.height){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,sx,sy,w,h,0,0,w,h);
 const p=x.getImageData(0,0,w,h).data,d=new Uint8Array(w*h);for(let k=0,m=3;k<d.length;k++,m+=4)if(p[m]>200)d[k]=p[m-3];return{d,w,h}}
let restDepth=null;
function loadDepth(k){depth=null;restDepth=null;const i=img(`img/${k}-z.webp`);i.onload=()=>{if(k!==key)return;restDepth=readDepth(i);if(!shown)useDepth(restDepth)}}
function useDepth(z){depth=z&&z.d;if(z){DW=z.w;DH=z.h}}

/* giro con el dedo: 24 vistas renderizadas por lugar.
   Las láminas se decodifican una vez, fuera del hilo principal, y la vista tiene su propio lienzo:
   al girar solo se copia una imagen, y solo cuando cambia. */
let ang=0,spin=0,shown=0,sheets={},zs=[],drawn='',still0=0;
const lightR=()=>light==='noche'?'noche':'dia',moving=()=>!!(spin||drag?.on),turning=()=>moving()||performance.now()-still0<140;
/* láminas: 2 de 12 vistas (3x4) por luz y 1 de profundidad (6x4) */
function loadSheet(id){if(sheets[id])return;const s=sheets[id]={bmp:null};
 fetch(`img/g/${id}.webp`).then(r=>r.blob()).then(b=>createImageBitmap(b)).then(b=>{if(sheets[id]!==s)return b.close();s.bmp=b;if(id===key+'-z')depths(b,key)}).catch(()=>{if(sheets[id]===s)delete sheets[id]})}
/* las 24 profundidades se preparan de una en una, sin trabar la pantalla */
function depths(b,k,n=0){if(k!==key||n>23)return;const w=b.width/6,h=b.height/4;zs[n]=readDepth(b,n%6*w,(n/6|0)*h,w,h);setTimeout(()=>depths(b,k,n+1),16)}
function preload(){const want=[`${key}-z`,`${key}-${lightR()}-0`,`${key}-${lightR()}-1`];for(const id in sheets)if(!want.includes(id)){sheets[id].bmp?.close();delete sheets[id]}want.forEach(loadSheet)}
const frameOf=n=>sheets[`${key}-${lightR()}-${n/12|0}`]?.bmp;
function drawView(n){const f=frameOf(n),w=f.width/3,h=f.height/4,i=n%12;gg.drawImage(f,i%3*w,(i/3|0)*h,w,h,0,0,gi.width,gi.height)}
/* elige la vista más cercana que ya haya cargado */
function view(){const q=((ang/15)%24+24)%24,n=Math.round(q)%24;if(n!==shown&&(!n||frameOf(n)))shown=n;
 const a=shown*15*Math.PI/180;rc=Math.cos(a);rs=Math.sin(a);useDepth(shown?zs[shown]:restDepth);
 const id=shown?`${key}|${light}|${shown}`:'';if(id===drawn)return;drawn=id;stage.classList.toggle('turned',!!shown);
 gg.clearRect(0,0,gi.width,gi.height);if(!shown)return;drawView(shown);
 if(light==='tarde'){gg.globalCompositeOperation='source-atop';gg.fillStyle='rgba(222,140,84,.3)';gg.fillRect(0,0,gi.width,gi.height);gg.globalCompositeOperation='source-over'}}

/* dibujar una lámina con color de la hora y tapada por lo que esté delante */
const TINT={dia:null,tarde:'rgba(255,140,70,.16)',noche:'rgba(20,32,90,.4)'};
/* cada lámina ya teñida y recortada se guarda: quien no se mueve no se vuelve a calcular */
const cache=new Map;
function sprite(sheet,cols,i,pos,width,flip,occl=true,anchor=.728){
 if(!sheet.complete||!sheet.naturalWidth)return null;
 const s=sheet.naturalWidth/cols,size=Math.ceil(width*N),[u,v]=P(...pos),x=Math.round(u-size/2),y=Math.round(v-size*anchor),mine=toward(...pos)+.5,fast=turning(),cut=occl&&depth&&!fast;
 /* al girar basta con saber si algo lo tapa; el recorte fino vuelve al soltar */
 if(fast&&occl&&depth){const k=DW/N,q=((v-size*.12)*k|0)*DW+(u*k|0);if(depth[q]&&depth[q]/255*20-8>mine+.6)return null}
 const id=sheet.src+i+(flip?1:0)+light+size+(cut?'|'+x+'|'+y+'|'+key+shown+'|'+mine.toFixed(2):'');
 let c=cache.get(id);
 if(!c){const px=Math.ceil(size*Q);
  if(cache.size>90){const old=cache.keys().next().value;c=cache.get(old);cache.delete(old)}else c=document.createElement('canvas');
  if(c.width!==px)c.width=c.height=px;
  const o=c.getContext('2d',{willReadFrequently:true});o.globalCompositeOperation='source-over';o.clearRect(0,0,px,px);
  o.save();if(flip){o.translate(px,0);o.scale(-1,1)}o.drawImage(sheet,i%cols*s,Math.floor(i/cols)*s,s,s,0,0,px,px);o.restore();
  if(TINT[light]){o.globalCompositeOperation='source-atop';o.fillStyle=TINT[light];o.fillRect(0,0,px,px);o.globalCompositeOperation='source-over'}
  if(cut){const d=o.getImageData(0,0,px,px),p=d.data,k=DW/N;let changed=false;
   for(let j=0;j<px;j++){const ly=y+j/Q,yy=(ly*k)|0;if(yy<0||yy>=DH)continue;const lift=Math.max(0,v-ly)/(NH*.0612)*.5;
    for(let q=0;q<px;q++){const a=(j*px+q)*4+3;if(!p[a])continue;const xx=((x+q/Q)*k)|0;if(xx<0||xx>=DW)continue;const z=depth[yy*DW+xx];
     if(z&&z/255*20-8>mine+lift){p[a]=0;changed=true}}}
   if(changed)o.putImageData(d,0,0)}}
 else cache.delete(id);
 cache.set(id,c);g.drawImage(c,x,y,size,size);return[x,y,size]}
function shadow(pos,r,a=.28){const[u,v]=P(...pos);g.save();g.translate(u,v);g.scale(1,.5);const q=g.createRadialGradient(0,0,0,0,0,r*N);q.addColorStop(0,`rgba(20,20,40,${a})`);q.addColorStop(1,'rgba(20,20,40,0)');g.fillStyle=q;g.fillRect(-r*N,-r*N,2*r*N,2*r*N);g.restore()}

/* gato */
const CATW=2.3*.95/14.9;
const cat={pos:[0,0,0],node:'home',path:[],act:'sit',until:0,flip:false,dir:'E',hop:null,t:0,rect:null,emote:null,emoteT:0,friend:null};
const E=()=>MAP[key].e.split(' ').map(s=>s.split(/[-^]/).concat(s.includes('^')));
function route(from,to){const q=[[from]],seen={[from]:1};while(q.length){const p=q.shift(),last=p[p.length-1];if(last===to)return p.slice(1);
 for(const[a,b]of E()){const n=a===last?b:b===last?a:null;if(n&&!seen[n]){seen[n]=1;q.push([...p,n])}}}return[]}
const isHop=(a,b)=>E().some(([x,y,j])=>j&&((x===a&&y===b)||(x===b&&y===a)));
const wet=()=>sky==='rain'||sky==='storm'||sky==='snow';
const sleepy=()=>hour>=22||hour<5.5;
let temp=20;const hot=()=>temp>=28&&!wet();
let finalAct=null;
function go(node,act){if(cat.ride)return;const M=MAP[key];finalAct=act||null;
 /* si va a medio camino, primero termina el tramo actual */
 const start=cat.path.length?cat.path[0]:cat.node;cat.path=cat.path.length?[start,...route(start,node)]:route(start,node);
 if(!cat.path.length){arrive();return}cat.act='walk';
 if(still){cat.pos=[...M.n[node]];cat.node=node;cat.path=[];arrive()}}
function arrive(){let a=finalAct||((wet()||sleepy())&&cat.node==='refugio'?(sleepy()?'sleep':'sit'):pick(MAP[key].acts[cat.node]||['sit']));
 if(!finalAct&&!wet()&&!sleepy()&&a!=='fish'&&Math.random()<.4)a=pick(['groom','yawn','roll','stretch']);
 finalAct=null;cat.act=a;cat.flip=false;cat.until=cat.t+(a==='yawn'?2700:a==='stretch'?2400:5000+Math.random()*5000);if(a==='love')emote('♥');if(a==='reach')emote('!')}
function emote(c){cat.emote=c;cat.emoteT=cat.t}
function decide(){
 /* con calor busca sombra, jadea y se echa */
 if(hot()&&!sleepy()){if(cat.node!=='refugio'){emote('💦');go('refugio')}else{cat.act=pick(['sleep','groom','sit','sleep']);emote(pick(['💦','🥵']));cat.until=cat.t+5000}return}
 /* después de pescar, enseña lo que sacó */
 if(cat.act==='fish'&&Math.random()<.75){cat.act='hold';cat.until=cat.t+3800;emote('🐟');return}
 const bird=pets.find(a=>a.type==='condor');if(bird&&!wet()&&!sleepy()&&Math.random()<.22){cat.ride={k:0,from:[...cat.pos]};cat.act='ride';emote('!');return}
 if(wet()||sleepy()){if(cat.node!=='refugio'){emote(wet()?'💧':'z');go('refugio')}else{cat.act=sleepy()?'sleep':pick(['sit','sit','sleep']);cat.until=cat.t+7000}return}
 const M=MAP[key];
 /* a veces va a saludar a un animal */
 const near=pets.filter(a=>a.ground);if(near.length&&Math.random()<.3){const a=pick(near);let best=null,bd=1e9;for(const[n,p]of Object.entries(M.n)){const d=Math.hypot(p[0]-a.pos[0],p[1]-a.pos[1]);if(d<bd&&Math.abs(p[2]-a.pos[2])<.5){bd=d;best=n}}if(best&&best!==cat.node){emote('!');go(best,a.type==='mariposa'?'reach':a.type==='pajaro'?'swat':'love');return}}
 go(pick(Object.keys(M.acts).filter(n=>n!==cat.node)))}
function stepCat(dt){cat.t+=dt;const M=MAP[key];
 /* paseo en cóndor: salta, da una vuelta y vuelve al mismo sitio */
 if(cat.ride){const r=cat.ride,c=pets.find(a=>a.type==='condor');r.k+=dt;const up=Math.min(1,r.k/1100),down=Math.max(0,Math.min(1,(r.k-9000)/1100)),m=up*(1-down),top=[c.pos[0],c.pos[1],c.pos[2]+.12];
  cat.pos=r.from.map((v,i)=>v+(top[i]-v)*m);cat.pos[2]+=Math.sin(Math.PI*(down||up))*.6*(m<1);cat.flip=P(...top)[0]<P(...r.from)[0]&&m<1;
  if(down>=1){cat.ride=null;cat.pos=[...r.from];cat.act='love';cat.until=cat.t+2500;emote('♥')}return}
 if(cat.path.length){const to=M.n[cat.path[0]];
  if(!cat.hop&&isHop(cat.node,cat.path[0]))cat.hop={from:[...cat.pos],to,k:0};
  const before=P(...cat.pos);
  if(cat.hop){const h=cat.hop;h.k=Math.min(1,h.k+dt/520);const k=h.k;cat.pos=[0,1,2].map(i=>h.from[i]+(h.to[i]-h.from[i])*k);cat.pos[2]+=Math.sin(k*Math.PI)*.55;
   if(k>=1){cat.hop=null;cat.pos=[...to];cat.node=cat.path.shift();if(!cat.path.length)arrive()}}
  else{const d=to.map((v,i)=>v-cat.pos[i]),len=Math.hypot(...d),s=dt*(wet()?.0019:hot()?.0007:.0011);
   if(len<=s){cat.pos=[...to];cat.node=cat.path.shift();if(!cat.path.length)arrive()}else cat.pos=cat.pos.map((v,i)=>v+d[i]/len*s)}
  const after=P(...cat.pos),dx=after[0]-before[0],dy=after[1]-before[1];
  if(Math.abs(dx)>.05||Math.abs(dy)>.05){cat.dir=dy<-.02&&!cat.hop?'N':'E';cat.flip=dx<0}}
 else if(cat.t>cat.until)decide()}
function catFrame(){const t=cat.t,i=n=>Math.floor(t/n);
 if(cat.hop)return cat.hop.k<.15?28:cat.hop.k>.85?30:cat.dir==='N'?31:29;
 if(cat.path.length)return(cat.dir==='N'?8:0)+i(wet()?70:100)%8;
 switch(cat.act){case'sleep':return 26+i(900)%2;case'fish':return 36+i(380)%4;case'eat':return 40+i(230)%4;case'swat':return 32+i(170)%4;case'love':return 25;
  case'side':return 44+i(400)%4;case'groom':return 48+i(240)%4;case'yawn':return[52,53,54,53][i(450)%4];case'roll':return[55,56,58,56][i(330)%4];case'stretch':return 59+i(650)%2;case'reach':return 61+i(220)%2;case'hold':return 63+i(280)%2;case'ride':return 61+i(400)%2;default:return t%4200<170?24:16+i(260)%8}}

/* animales */
let pets=[];
function makePets(){pets=MAP[key].pets.map(([type,x,y,z=0],i)=>({type,home:[x,y,z],pos:[x,y,z],t:i*1700,flip:false,state:0,k:0,ground:type!=='koi'&&type!=='condor'&&type!=='pato'}))}
const catDist=a=>Math.hypot(a.pos[0]-cat.pos[0],a.pos[1]-cat.pos[1],a.pos[2]-cat.pos[2]);
const PETW=2.3/14.9;
function stepPet(a,dt){a.t+=dt;const t=a.t,[hx,hy,hz]=a.home;
 if(a.type==='koi'){const k=(t%5200)/900;if(k<1){a.pos=[hx+(k-.5)*.7,hy,hz-.15+Math.sin(k*Math.PI)*.85];return{i:Math.min(3,k*4|0),w:PETW*.6,splash:k<.12||k>.88}}return null}
 if(a.type==='pato'){const an=t/3200;a.pos=[hx+Math.cos(an)*.7,hy+Math.sin(an)*.45,hz];const v=P(...a.pos),n=P(hx+Math.cos(an+.1)*.7,hy+Math.sin(an+.1)*.45,hz);return{i:n[1]<v[1]-.3?12:10+(t/400|0)%2,flip:n[0]<v[0],w:PETW*.6,ripple:true}}
 if(a.type==='condor'){const an=t/4200;a.pos=[Math.cos(an)*3.4,Math.sin(an)*2.6,hz+Math.sin(t/900)*.2];return{i:24+(t/300|0)%4,flip:P(Math.cos(an+.1)*3.4,Math.sin(an+.1)*2.6,hz)[0]<P(...a.pos)[0],w:PETW*1.1,free:true}}
 if(a.type==='mariposa'){const near=catDist(a)<1.2&&cat.act==='swat';a.pos=[hx+Math.sin(t/1300)*.8,hy+Math.cos(t/1700)*.5,hz+(near?1.3:.55)+Math.sin(t/240)*.12];return{i:22+(t/110|0)%2,w:PETW*.45}}
 if(a.type==='pajaro'){if(!a.state&&catDist(a)<1&&cat.path.length+(cat.act==='swat')){a.state=1;a.k=0;a.from=[...a.pos];const an=Math.random()*6.28;a.to=[hx+Math.cos(an)*.9,hy+Math.sin(an)*.6,hz];a.flip=P(...a.to)[0]<P(...a.from)[0]}
  if(a.state){a.k+=dt/1600;const k=Math.min(1,a.k);a.pos=a.from.map((v,i)=>v+(a.to[i]-v)*k);a.pos[2]+=Math.sin(k*Math.PI)*1.5;if(k>=1)a.state=0;return{i:6+(t/80|0)%4,flip:a.flip,w:PETW*.45}}
  return{i:t%3000<1500?4:5,flip:a.flip,w:PETW*.45,hop:t%1100<160?.06:0}}
 /* conejo y llama: pasean alrededor de su sitio */
 const rab=a.type==='conejo',period=rab?2600:6000,k=t%period,n=Math.floor(t/period);
 const spot=m=>[hx+(rnd(m*3+hx)-.5)*(rab?1.6:1.2),hy+(rnd(m*7+hy)-.5)*(rab?1:.8),hz];
 const A=spot(n),B=spot(n+1),move=Math.min(1,k/(rab?900:3200)),petting=!rab&&catDist(a)<1.3&&cat.act==='love';
 if(!petting)a.pos=A.map((v,i)=>v+(B[i]-v)*move);a.flip=P(...B)[0]<P(...A)[0];
 if(rab)return{i:move<1?13+(k/120|0)%4:13,flip:a.flip,w:PETW*.6};
 return{i:petting?21:move<1?17+(k/220|0)%4:t%9000<3000?21:17,flip:a.flip,w:PETW*1.05,love:petting}}

/* dibujo de la isla */
function paint(dt){g.clearRect(0,0,N,NH);if(!key)return;view();stepCat(dt);
 const list=[];for(const a of pets){const f=stepPet(a,dt);if(f)list.push({a,f,d:toward(...a.pos)})}
 list.push({cat:true,d:toward(...cat.pos)});list.sort((p,q)=>p.d-q.d);
 for(const it of list){
  if(it.cat){const i=catFrame();if(!cat.hop&&!cat.ride)shadow(cat.pos,.022,.34);
   const up=cat.act==='reach'&&!cat.path.length?Math.abs(Math.sin(cat.t/260))*.35:0;
   cat.rect=sprite(CAT,8,i,up?[cat.pos[0],cat.pos[1],cat.pos[2]+up]:cat.pos,CATW,cat.flip,!cat.ride);
   if(cat.act==='fish'&&!cat.path.length){const[u,v]=P(...cat.pos),k=(cat.t%2400)/2400;g.strokeStyle=`rgba(255,255,255,${.8*(1-k)})`;g.lineWidth=2;g.beginPath();g.ellipse(u+(cat.flip?-1:1)*N*CATW*.34,v+N*.004,6+k*26,3+k*11,0,0,7);g.stroke()}}
  else{const{a,f}=it,pos=f.hop?[a.pos[0],a.pos[1],a.pos[2]+f.hop]:a.pos;
   if(a.ground&&a.type!=='mariposa'&&!a.state)shadow(a.pos,a.type==='llama'?.03:.012);
   sprite(PETS,8,f.i,pos,f.w,f.flip,!f.free&&a.type!=='koi');
   if(f.ripple||f.splash){const[u,v]=P(a.pos[0],a.pos[1],a.home[2]),k=(a.t%1300)/1300;g.strokeStyle=`rgba(255,255,255,${.7*(1-k)})`;g.lineWidth=2;g.beginPath();g.ellipse(u,v,10+k*28,5+k*13,0,0,7);g.stroke()}
   if(f.love){const[u,v]=P(...a.pos);g.fillStyle='#ff6b81';g.font='28px serif';g.fillText('♥',u-8,v-N*.11-Math.sin(a.t/200)*6)}}}
 if(cat.emote&&cat.t-cat.emoteT<1500&&cat.rect){const[x,y,s]=cat.rect,u=x+s/2,v=y+s*.14-(cat.t-cat.emoteT)/60;g.fillStyle='rgba(255,255,255,.95)';g.beginPath();g.arc(u,v,21,0,7);g.fill();g.fillStyle=cat.emote==='♥'?'#e8506a':'#27324d';g.font='700 26px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(cat.emote,u,v+2);g.textAlign='left';g.textBaseline='alphabetic'}
 if(follow){const[u,v]=P(...cat.pos);stage.style.setProperty('--zx',(u/N*100)+'%');stage.style.setProperty('--zy',(v/NH*100-4)+'%')}}

/* clima */
let W=0,H=0;
new ResizeObserver(()=>{W=box.clientWidth;H=box.clientHeight;const s=Math.min(W*1.06,H/.8);
 stage.style.width=s+'px';stage.style.height=s*.94+'px';stage.style.left=(W-s)/2+'px';stage.style.top=(H-s*.94)/2-s*.03+'px';dirty=true;
 const k=Math.min(2,devicePixelRatio||1);sk.width=W*k;sk.height=H*k;sg.setTransform(k,0,0,k,0,0);const f=Math.min(1.5,k);fx.width=W*f;fx.height=H*f;w.setTransform(f,0,0,f,0,0)}).observe(box);
let dirty=true;
/* cada nube es la misma mancha suave, pintada una sola vez */
const PF={};function puff(c,a){const k=c+a;if(PF[k])return PF[k];const e=document.createElement('canvas');e.width=e.height=128;const x=e.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(1,`rgba(${c},0)`);x.fillStyle=q;x.fillRect(0,0,128,128);return PF[k]=e}
let fl='0';function weather(t){const busy=sky!=='clear'||hot()||light==='noche';const flash=o=>{if(o!==fl)$('flash').style.opacity=fl=o};if(!busy&&!dirty){flash('0');return}dirty=busy;w.clearRect(0,0,W,H);const k=still?0:t/1000;flash(sky==='storm'&&!still&&k%5<.12?'.5':'0');
 /* las estrellas van en un lienzo DETRÁS de la isla: nunca la atraviesan */
 sg.clearRect(0,0,W,H);if(light==='noche'&&sky==='clear')for(let i=0;i<60;i++){sg.globalAlpha=.25+.6*Math.abs(Math.sin(k*.7+i));sg.fillStyle='#fff';sg.fillRect(rnd(i+70)*W,rnd(i+71)*H*.75,i%9?1.5:2.5,i%9?1.5:2.5)}sg.globalAlpha=1;
 if(sky==='rain'||sky==='storm'){w.strokeStyle=light==='noche'?'rgba(170,200,255,.55)':'rgba(80,120,190,.55)';w.lineWidth=1.3;w.beginPath();
  for(let i=0;i<170;i++){const z=.6+rnd(i+5)*.6,x=((rnd(i)*(W+80)-k*60*z)%(W+80)+W+80)%(W+80)-30,y=(rnd(i+1)*H+k*620*z)%H;w.moveTo(x,y);w.lineTo(x-3,y+14*z)}w.stroke()}
 if(sky==='snow'){w.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<150;i++){const r=1+rnd(i+9)*2.2,x=(rnd(i)*W+Math.sin(k+i)*14+W)%W,y=(rnd(i+1)*H+k*(18+r*14))%H;w.beginPath();w.arc(x,y,r,0,7);w.fill()}}
 if(sky==='cloud')for(let i=0;i<7;i++){const x=((rnd(i+20)*W+k*(9+i*2))%(W+320))-160,y=H*(.26+rnd(i+22)*.16),r=Math.min(40+rnd(i+25)*40,H*.22);for(const[dx,dy,m]of[[0,0,1],[r*.8,6,.75],[-r*.8,10,.65]]){w.drawImage(puff(light==='noche'?'140,155,200':'255,255,255',light==='noche'?.55:.85),x+dx-r*m,y+dy-r*m,r*m*2,r*m*2)}}
 if(hot()&&light!=='noche'){const q=w.createRadialGradient(W*.8,H*.26,4,W*.8,H*.26,Math.min(W*.2,H*.25));q.addColorStop(0,'rgba(255,240,170,.95)');q.addColorStop(.12,'rgba(255,200,80,.55)');q.addColorStop(1,'rgba(255,160,60,0)');w.fillStyle=q;w.fillRect(0,0,W,H);w.strokeStyle='rgba(255,255,255,.35)';w.lineWidth=2;for(let i=0;i<6;i++){const x=W*(.2+rnd(i+60)*.6),y=H*.8-((k*26+rnd(i+61)*120)%120);w.beginPath();for(let j=0;j<22;j+=4){const xx=x+Math.sin(j/4+k*3+i)*3;j?w.lineTo(xx,y-j):w.moveTo(xx,y-j)}w.stroke()}}
 if(sky==='fog')for(let i=0;i<9;i++){const x=((rnd(i)*W+k*(6+i))%(W+300))-150,y=H*(.4+rnd(i+3)*.45),r=90+rnd(i+7)*90;w.drawImage(puff('232,237,243',.65),x-r,y-r,r*2,r*2)}}

let seen=true,last=0,follow=false;new IntersectionObserver(e=>seen=e[0].isIntersecting,{threshold:.25}).observe(box);
let wt=0;const covered=()=>['veil','koyomi'].some(i=>$(i)&&!$(i).hidden);
function loop(t){requestAnimationFrame(loop);if(document.hidden||!seen||!key||!box.offsetParent||covered())return;const m=moving();if(t-last<(m?15:66))return;const dt=Math.min(100,t-last);last=t;
 if(m)still0=performance.now();inertia(dt);if(t-wt>=48){wt=t;weather(t)}paint(still?0:dt)}

const api=window.ippo3d={
 set(h,s,k,tp=20){const washot=hot();const moved=k!==key,was=wet()||sleepy();hour=h;temp=tp;sky=s;light=timeOf(h);
  if(moved){key=k;cat.ride=null;ang=spin=shown=0;zs=[];drawn='?';clearTimeout(warm);warm=setTimeout(()=>{if(key===k)preload()},1800);cat.pos=[...MAP[k].n.home];cat.node='home';cat.path=[];cat.hop=null;cat.act='sit';cat.until=cat.t+1500;makePets();loadDepth(k)}
  if(((wet()||sleepy())&&!was)||(hot()&&!washot))cat.until=0;if(was&&!wet()&&!sleepy()){cat.act='sit';cat.until=cat.t+600}
  show(`img/${k}-${light}.webp`);if(shown||Object.keys(sheets).length)preload();const c=box.closest('#card');c.dataset.light=light;c.dataset.sky=s;weather(performance.now());paint(0)},
 jump(){if(cat.path.length||cat.ride)return;cat.hop=null;emote('♥');cat.act='love';cat.until=cat.t+1800;cv.animate([{translate:'0 0'},{translate:'0 -1.5%'},{translate:'0 0'}],{duration:420})},
 cheer(){if(cat.path.length||cat.ride)return;cat.act='swat';cat.until=cat.t+2500;emote('♥')},
 pet(){api.jump();if(!cat.path.length&&!cat.ride&&Math.random()<.4){cat.act=pick(['roll','groom','yawn']);cat.until=cat.t+3000}window.ippoSay(pick(['にゃー','¡Vamos, un paso!','Ronroneo…']))},
 go,get state(){return{node:cat.node,act:cat.act,walking:cat.path.length>0,key}},
 turn(d){preload();ang=Math.round(ang/15)*15+d},
 act(a){cat.path=[];cat.hop=null;cat.act=a;cat.until=cat.t+9000},ride(){cat.path=[];cat.ride={k:0,from:[...cat.pos]}},
 zoom(v){follow=v;stage.classList.toggle('zoom',v)}
};

stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ang,on:false,lx:e.clientX,lt:e.timeStamp,v:0};spin=0;dragged=false});
stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;
 if(!drag.on){if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(e.clientY-drag.y))return;drag.on=dragged=true;stage.setPointerCapture(e.pointerId);preload()}
 ang=drag.a-dx*.5;drag.v=-(e.clientX-drag.lx)*.5/Math.max(8,e.timeStamp-drag.lt);drag.lx=e.clientX;drag.lt=e.timeStamp});
const drop=e=>{if(!drag)return;if(drag.on&&!still)spin=e.timeStamp-drag.lt<80?Math.max(-.5,Math.min(.5,drag.v)):0;if(drag.on&&!spin)ang=Math.round(ang/15)*15;drag=null};
stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function inertia(dt){if(!spin)return;ang+=spin*dt;spin*=Math.pow(.996,dt);if(Math.abs(spin)<.03){spin=0;ang=Math.round(ang/15)*15}}
stage.addEventListener('click',e=>{if(dragged){dragged=false;return}const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*N,py=(e.clientY-r.top)/r.height*NH;
 if(cat.rect){const[x,y,s]=cat.rect;if(Math.hypot(px-x-s/2,py-y-s*.6)<s*.3){api.pet();return}}
 let best=null,bd=1e9;for(const[n,p]of Object.entries(MAP[key].n)){const[u,v]=P(...p),d=Math.hypot(u-px,v-py);if(d<bd){bd=d;best=n}}go(best)});
CAT.onload=()=>paint(0);
requestAnimationFrame(loop);window.ippoReady();
}
