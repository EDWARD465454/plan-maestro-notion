/* Las fuentes de Informarme: máximo 3 por lado. w: P = Perú, M = Mundo */
export const WORLD={P:'🇵🇪 Perú',M:'🌎 Mundo'};
/* pestaña: kanji, lectura, nombre, forma en el estante, Tipo en Notion, verbo */
export const TABS=[['新聞','shinbun','Periódicos','diario','Diario','Ya lo leí'],['鉱業','kōgyō','Minería','revista','Web','Ya lo leí'],['電力','denryoku','Energía','revista','Web','Ya lo leí'],['金融','kin’yū','Mercados y quant','revista','Web','Ya lo leí'],['動画','dōga','YouTube','video','Video','Ya lo vi'],['音声','onsei','Podcasts','disco','Podcast','Ya lo escuché']];
/* pestaña, lado, nombre, enlace, sector, lámina, color de tapa, color de letra */
export const SOURCES=[
 [0,'P','Gestión','https://gestion.pe/','Economía','plaza','#f3dfce','#1d1a16'],
 [0,'P','El Comercio','https://elcomercio.pe/economia/','Economía','camino','#f5efdf','#1d1a16'],
 [0,'P','Semana Económica','https://semanaeconomica.com/','Economía','monte','#dfe9e2','#143a29'],
 [0,'M','Wall Street Journal','https://www.wsj.com/','Economía','olas','#f4f0e6','#111111'],
 [0,'M','Financial Times','https://www.ft.com/','Economía','agua2','#f6d9c4','#33150a'],
 [0,'M','The Economist','https://www.economist.com/','Economía','cine','#f7ece8','#8c1a12'],
 [1,'P','Rumbo Minero','https://www.rumbominero.com/','Minería','mina','#a8362d','#fff6e6'],
 [1,'P','Desde Adentro','https://desdeadentro.pe/','Minería','mina2','#23424a','#fff6e6'],
 [1,'P','ProActivo','https://proactivo.com.pe/','Minería','monte','#31563a','#fff6e6'],
 [1,'M','Mining.com','https://www.mining.com/','Minería','mina2','#2a2d3a','#fff6e6'],
 [1,'M','Northern Miner','https://www.northernminer.com/','Minería','monte','#6a4a1e','#fff6e6'],
 [1,'M','Mining Weekly','https://www.miningweekly.com/','Minería','mina','#1f4468','#fff6e6'],
 [2,'P','Energiminas','https://energiminas.com/','Energía','agua','#8a4b16','#fff6e6'],
 [2,'P','Osinergmin','https://www.gob.pe/institucion/osinergmin/noticias','Energía','agua2','#1d4f73','#fff6e6'],
 [2,'P','COES','https://www.coes.org.pe/portal/','Energía','olas','#3b3560','#fff6e6'],
 [2,'M','Agencia Internacional de Energía','https://www.iea.org/news','Energía','agua2','#174a4c','#fff6e6'],
 [2,'M','EIA','https://www.eia.gov/todayinenergy/','Energía','camino','#22395f','#fff6e6'],
 [2,'M','Reuters Energía','https://www.reuters.com/business/energy/','Energía','agua','#7d3a14','#fff6e6'],
 [3,'P','Gestión Mercados','https://gestion.pe/noticias/mercados/','Finanzas','plaza','#a8362d','#fff6e6'],
 [3,'P','BCRP','https://www.bcrp.gob.pe/','Finanzas','cine','#5d4a1c','#fff6e6'],
 [3,'P','Bolsa de Lima','https://www.bvl.com.pe/','Finanzas','olas','#1c3f5e','#fff6e6'],
 [3,'M','Bloomberg Línea','https://www.bloomberglinea.com/','Finanzas','camino','#26262b','#fff6e6'],
 [3,'M','Quantocracy','https://quantocracy.com/','Quant','arbol','#4a2f63','#fff6e6'],
 [3,'M','QuantStart','https://www.quantstart.com/articles/','Quant','cine','#1f5a4d','#fff6e6'],
 [4,'P','Rumbo Minero TV','https://www.youtube.com/channel/UCMD2Ee26NQX6UmKVuhGNFiw','Minería','mina','#a8362d','#fff6e6'],
 [4,'P','Diario Gestión TV','https://www.youtube.com/@diariogestionTV','Economía','plaza','#7a2f22','#fff6e6'],
 [4,'M','Bloomberg TV','https://www.youtube.com/@markets','Finanzas','cine','#22252e','#fff6e6'],
 [4,'M','Patrick Boyle','https://www.youtube.com/@PBoyle','Finanzas','arbol','#2f4a35','#fff6e6'],
 [4,'M','Kitco Mining','https://www.youtube.com/@KitcoMining','Minería','mina2','#6b4c14','#fff6e6'],
 [5,'P','En Sintonía PERUMIN','https://www.youtube.com/@IIMPOficial','Minería','mina2','#a8362d','#fff6e6'],
 [5,'P','Ingemmet','https://open.spotify.com/show/4Nwu822FFUX2G0Z1ncF7jX','Minería','monte','#3a4f2a','#fff6e6'],
 [5,'M','Money of Mine','https://podcasts.apple.com/au/podcast/money-of-mine/id1459208682','Minería','mina','#5b3b1a','#fff6e6'],
 [5,'M','Energy Gang','https://podcasts.apple.com/mx/podcast/energy-gang/id663379413','Energía','ave','#1b4c56','#fff6e6'],
 [5,'M','Flirting with Models','https://podcasts.apple.com/podcast/id1402620531','Quant','arbol','#4b2a52','#fff6e6'],
].map(([tab,w,name,url,sector,art,bg,fg])=>({tab,w,name,url,sector,art,bg,fg,tipo:TABS[tab][4]}));

/* tapa dibujada aquí: nombre en letra propia (no es el logo) y una lámina japonesa */
const SIZE={diario:[300,430],revista:[300,420],video:[270,440],disco:[360,360]};
const wrap=(g,t,max)=>{const out=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(l&&g.measureText(n).width>max){out.push(l);l=w}else l=n}out.push(l);return out};
function fit(g,t,max,size,lines,tall=999){for(;size>14;size-=2){g.font=`${size}px yuji,Georgia,serif`;const l=wrap(g,t,max);if(l.length<=lines&&l.length*size*1.05<=tall&&l.every(x=>g.measureText(x).width<=max))return[l,size]}return[[t],14]}
const load=n=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=`img/informarme/${n}.jpg`});
function put(g,img,x,y,w,h){if(!img){g.fillStyle='#8883';g.fillRect(x,y,w,h);return}const s=Math.max(w/img.width,h/img.height),a=w/s,b=h/s;g.drawImage(img,(img.width-a)/2,(img.height-b)*.6,a,b,x,y,w,h)}
const made=new Map();
export async function cover(s){const k=s.name;if(made.has(k))return made.get(k);
 const f=TABS[s.tab][3],[W,H]=SIZE[f],img=await load(s.art);await document.fonts.load('40px yuji',s.name+TABS[s.tab][0]).catch(()=>{});
 const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle=s.bg;g.fillRect(0,0,W,H);g.textBaseline='middle';
 const kanji=TABS[s.tab][0];
 if(f==='diario'){g.textAlign='center';g.fillStyle=s.fg;const[l,z]=fit(g,s.name,W-28,50,2);l.forEach((t,i)=>g.fillText(t,W/2,30+z*.5+i*z*1.02-(l.length>1?10:0)));let y=34+l.length*z*1.02;
  g.fillRect(14,y,W-28,1);g.font='11px Georgia,serif';g.fillText(new Date().toLocaleDateString('es',{weekday:'long',day:'numeric',month:'long'}),W/2,y+11);g.fillRect(14,y+20,W-28,3);y+=32;
  put(g,img,14,y,W-104,150);g.globalAlpha=.42;for(let r=0;r<21;r++)g.fillRect(W-82,y+r*7.4,r%7===6?40:68,3);g.globalAlpha=.85;y+=162;g.fillRect(14,y,W-60,8);g.fillRect(14,y+13,W-120,8);y+=32;g.globalAlpha=.38;
  for(let q=0;q<3;q++)for(let r=0;y+r*7.4<H-14;r++)g.fillRect(14+q*92,y+r*7.4,r%8===7?46:84,3);g.globalAlpha=1;
  const e=g.createLinearGradient(0,H*.47,0,H*.53);e.addColorStop(0,'#0000');e.addColorStop(.5,'#0002');e.addColorStop(.55,'#fff3');e.addColorStop(1,'#0000');g.fillStyle=e;g.fillRect(0,0,W,H)}
 else if(f==='disco'){put(g,img,0,0,W,H);const e=g.createLinearGradient(0,H*.4,0,H);e.addColorStop(0,'#0000');e.addColorStop(.6,s.bg);g.fillStyle=e;g.fillRect(0,0,W,H);g.fillStyle=s.fg;const[l,z]=fit(g,s.name,W-100,42,3);l.forEach((t,i)=>g.fillText(t,20,H-24-z*.5-(l.length-1-i)*z*1.05))}
 else{const top=f==='video'?H*.3:H*.27;put(g,img,0,top,W,H-top);g.fillStyle=s.fg;const[l,z]=fit(g,s.name,W-32,52,3,top-18);l.forEach((t,i)=>g.fillText(t,16,top/2+(i-(l.length-1)/2)*z*1.02));g.fillRect(0,top-3,W,3);
  if(f==='video'){g.fillStyle='#0009';g.beginPath();g.arc(W/2,top+(H-top)*.48,36,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(W/2-11,top+(H-top)*.48-18);g.lineTo(W/2+20,top+(H-top)*.48);g.lineTo(W/2-11,top+(H-top)*.48+18);g.fill()}}
 if(f!=='diario'){const z=30,x=W-z-22,y=H-z-20;g.fillStyle='#a8362d';g.fillRect(x-4,y-40,z+12,z*2+16);g.fillStyle='#fff6e6';g.textAlign='center';g.font=`${z}px yuji,serif`;[...kanji].forEach((t,i)=>g.fillText(t,x+2+z/2,y-20+i*(z+2)))}
 const sh=g.createLinearGradient(0,0,W*.12,0);sh.addColorStop(0,'#0006');sh.addColorStop(.35,'#fff2');sh.addColorStop(1,'#0000');g.fillStyle=sh;g.fillRect(0,0,W,H);
 const url=c.toDataURL('image/jpeg',.88);made.set(k,url);return url}
