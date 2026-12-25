/* El gato compañero: camina sobre la barra, se sube a las tarjetas y a veces "sale de la pantalla". */
{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const d0=new Date(),hat=d0.getMonth()===11||(d0.getMonth()===0&&d0.getDate()<=6)?'_hat':'';
const el=document.createElement('button');el.id='pal';el.setAttribute('aria-label','Tu gato');el.innerHTML='<canvas width="200" height="200"></canvas><span></span>';
const big=document.createElement('button');big.id='peek';big.setAttribute('aria-label','Tu gato asomándose');big.innerHTML='<canvas width="384" height="384"></canvas>';
document.body.append(el,big);
const S=new Image,B=new Image;S.src=`img/a/cat${hat}.webp`;B.src=`img/a/big${hat}.webp`;
const c=el.firstChild.getContext('2d'),bc=big.firstChild.getContext('2d'),say=el.lastChild;
let x=40,y=0,goal=null,act='sit',until=0,flip=false,perch=null,visible=false,t=0,last=0,nextPeek=25000,peekT=0,hop=null;
const nav=()=>document.querySelector('nav').getBoundingClientRect();
function ground(){return nav().top+scrollY}
function talk(m){say.textContent=m;el.classList.add('talk');clearTimeout(talk.t);talk.t=setTimeout(()=>el.classList.remove('talk'),2600)}
function jumpTo(nx,ny,p){flip=nx<x;if(still){x=nx;y=ny;perch=p;return}hop={x,y,nx,ny,k:0};perch=p}
function perches(){return[...document.querySelectorAll('.view:not([hidden]) section > header, .view:not([hidden]) .perch')].filter(e=>{const r=e.getBoundingClientRect();return r.top>90&&r.bottom<innerHeight-90&&r.width>200})}
function decide(){const r=Math.random(),ps=perches();
 if(r<.3&&ps.length){const p=ps[Math.random()*ps.length|0],q=p.getBoundingClientRect();jumpTo(q.right-70-Math.random()*40,q.top+scrollY+6,p);act='sit';until=t+7000}
 else if(perch){jumpTo(20+Math.random()*(innerWidth-120),ground(),null);until=t+1500}
 else if(r<.7){goal=50+Math.random()*(innerWidth-200);flip=goal<x;act='walk';until=t+20000}
 else{act=['sit','swat','sleep','eat','groom','groom','yawn','stretch','roll'][Math.random()*9|0];until=t+6000}}
function frame(){const i=n=>Math.floor(t/n);if(hop)return hop.k<.15?28:hop.k>.85?30:29;
 switch(act){case'walk':return i(85)%8;case'sleep':return 26+i(900)%2;case'swat':return 32+i(170)%4;case'eat':return 40+i(230)%4;case'love':return 25;case'groom':return 48+i(240)%4;case'yawn':return[52,53,54,53][i(450)%4];case'roll':return[55,56,58,56][i(330)%4];case'stretch':return 59+i(650)%2;default:return t%4200<170?24:16+i(260)%8}}
function paint(){c.clearRect(0,0,200,200);if(!S.complete||!S.naturalWidth)return;const i=frame(),s=S.naturalWidth/8;c.save();if(flip){c.translate(200,0);c.scale(-1,1)}c.drawImage(S,i%8*s,(i/8|0)*s,s,s,0,0,200,200);c.restore();
 el.style.transform=`translate(${x}px,${y-scrollY-el.offsetHeight*.775}px)`}
/* asomarse en grande: sube desde una esquina, mira, da un zarpazo y se va */
function peek(mode){if(peekT||still)return;peekT=t;big.dataset.mode=mode||(Math.random()<.5?'left':'right');big.className='on '+big.dataset.mode}
function paintPeek(){const k=t-peekT,list=big.dataset.mode==='jump'?[9]:k<900?[0,1,2,3]:k<1600?[8]:k<3200?[10,11,12,13]:[9];const i=list[Math.floor(k/(k<900?220:180))%list.length];
 bc.clearRect(0,0,384,384);if(B.complete&&B.naturalWidth){const s=B.naturalWidth/8;bc.drawImage(B,i%8*s,(i/8|0)*s,s,s,0,0,384,384)}
 if(k>(big.dataset.mode==='jump'?1500:4200)){peekT=0;big.className='';nextPeek=t+40000+Math.random()*40000}}
function loop(now){requestAnimationFrame(loop);if(document.hidden||now-last<50)return;const dt=Math.min(100,now-last);last=now;t+=dt;
 /* en Hoy, mientras la isla está a la vista, el gato vive dentro de ella */
 const card=document.getElementById('card'),r=card.getBoundingClientRect(),inIsland=!!(card.offsetParent&&r.bottom>260&&!(innerWidth<900&&r.bottom<innerHeight*.45));
 if(inIsland!==!visible){visible=!inIsland;el.classList.toggle('on',visible);if(visible){x=Math.random()<.5?-30:innerWidth-80;y=ground();perch=null;hop=null;goal=innerWidth*.6;flip=goal<x;act='walk';until=t+20000}}
 if(peekT)paintPeek();else if(t>nextPeek&&!document.activeElement?.matches('input,textarea'))peek();
 if(!visible)return;
 if(hop){hop.k=Math.min(1,hop.k+dt/620);const k=hop.k;x=hop.x+(hop.nx-hop.x)*k;y=hop.y+(hop.ny-hop.y)*k-Math.sin(k*Math.PI)*90;if(k>=1)hop=null}
 else{if(perch){const q=perch.getBoundingClientRect();if(!perch.offsetParent||q.top<60||q.bottom>innerHeight-60){jumpTo(x,ground(),null)}else y=q.top+scrollY+6}
  else y=ground()+4;
  if(act==='walk'){const d=goal-x,s=dt*.09;if(Math.abs(d)<=s){x=goal;act='sit';flip=false;until=t+5000}else x+=Math.sign(d)*s}
  else if(t>until)decide()}
 paint()}
el.onclick=()=>{act='love';until=t+2000;talk(['にゃー','Aquí estoy','¡がんばって!','Un paso más'][Math.random()*4|0])};
big.onclick=()=>{peekT=0;big.className=''};
window.pal={react(m,a='love'){if(!visible){window.ippo3d?.cheer();return}act=a;until=t+2500;goal=x;if(m)talk(m)},leap(){peek('jump')},talk};
requestAnimationFrame(loop);
}
