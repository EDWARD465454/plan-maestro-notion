/* Lo que comparten la Biblioteca e Informarme: los PDF guardados en este equipo, Notion y la estantería 3D */
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
export const cfg=read('plan-maestro-puente');
export const FOLIO='https://proclus381.github.io/folio/';
export const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const dmy=d=>d.split('-').reverse().join('/');
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const open=new Promise((ok,no)=>{const r=indexedDB.open('biblioteca',2);r.onupgradeneeded=e=>{const d=r.result;if(e.oldVersion<1){d.createObjectStore('meta',{keyPath:'id'});d.createObjectStore('files')}d.createObjectStore('folder')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
export async function db(store,mode,fn){const d=await open;return new Promise((ok,no)=>{const t=d.transaction(store,mode),r=fn(t.objectStore(store));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}
export const all=()=>db('meta','readonly',s=>s.getAll());
const get=id=>db('meta','readonly',s=>s.get(id));
export async function save(m){if(!m.notion){const old=await get(m.id);if(old&&old.notion)m.notion=old.notion}return db('meta','readwrite',s=>s.put(m))}
export const api=(path,body)=>fetch(cfg.url+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-key':cfg.key},body:body?JSON.stringify(body):undefined}).then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);return j});

/* fecha escrita en el nombre: 2026-09-22, 22-09-2026, 22.09.26 */
export function dateIn(name){let m=name.match(/(20\d\d)[-_. ]?(\d\d)[-_. ]?(\d\d)/),d=m&&`${m[1]}-${m[2]}-${m[3]}`;
 if(!d){m=name.match(/(?<!\d)(\d\d)[-_. ](\d\d)[-_. ](20\d\d|\d\d)(?!\d)/);d=m&&`${m[3].length===2?'20'+m[3]:m[3]}-${m[2]}-${m[1]}`}
 return d&&!isNaN(new Date(d))?d:null}
/* cada diario con su sello (iniciales propias, no el logo) */
const PUBS=[[/gesti[oó]n/i,'Gestión','G','#a8362d','#fff','P'],[/el[- _]?comercio/i,'El Comercio','EC','#c9a227','#1d1a16','P'],[/rumbo ?minero/i,'Rumbo Minero','RM','#7a4a1c','#fff','P'],[/wall ?street|wsj/i,'Wall Street Journal','WSJ','#1f2f4f','#fff'],[/new ?york ?times|nytimes|nyt/i,'New York Times','NYT','#151515','#fff'],[/guardian/i,'The Guardian','TG','#14357a','#ffe500'],
 [/financial ?times|(?<![a-z])ft(?![a-z])/i,'Financial Times','FT','#f6d9c4','#33150a'],[/economist/i,'The Economist','E','#d3200f','#fff'],[/peruano/i,'El Peruano','EP','#7a5c2e','#fff','P'],[/semana ?econ/i,'Semana Económica','SE','#1f5a41','#fff','P'],[/nikkei|日経/i,'Nikkei','日','#efe6cf','#1d1a16']];
export function pub(m){const s=m.title+' '+(m.folder||''),p=PUBS.find(p=>p[0].test(s));if(p)return{name:p[1],mark:p[2],bg:p[3],fg:p[4],w:p[5]||'M'};
 return m.kind==='libro'?{name:'Libros',mark:'本',bg:'#5c3a22',fg:'#f3e3bd'}:{name:'Otros diarios',mark:'新',bg:'#4a4038',fg:'#fff',w:/per[uú]|lima/i.test(s)?'P':'M'}}
const stamped=new Map();
/* la portada con su sello, para el carrusel */
export async function stamp(m){const k=m.id+m.cover.length+pub(m).mark;if(stamped.has(k))return stamped.get(k);
 const img=new Image();img.src=m.cover;try{await img.decode()}catch(e){return m.cover}const c=el('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d'),p=pub(m),r=img.width*.11;g.drawImage(img,0,0);
 g.shadowColor='#0008';g.shadowBlur=r*.4;g.fillStyle=p.bg;g.beginPath();g.arc(img.width-r*1.35,r*1.35,r,0,7);g.fill();g.shadowBlur=0;g.fillStyle=p.fg;g.textAlign='center';g.textBaseline='middle';g.font=`bold ${r*(p.mark.length>2?.72:1)}px Georgia,serif`;g.fillText(p.mark,img.width-r*1.35,r*1.4);
 const url=c.toDataURL('image/jpeg',.85);stamped.set(k,url);return url}
/* un libro de pie, en 3D: portada, lomo y hojas */
export function volume(m,onclick){const p=pub(m),b=el('button','vol'),box=el('span','v3'),front=el('span','vf'),side=el('span','vs',(p.mark==='本'?'':p.mark+' · ')+(m.kind==='diario'?dmy(m.date).slice(0,5):m.title));
 front.style.backgroundImage=`url(${m.cover})`;side.style.background=p.bg;side.style.color=p.fg;const seal=el('i','seal',p.mark);seal.style.background=p.bg;seal.style.color=p.fg;front.append(seal);if(m.done)front.append(el('i','read','済'));
 box.append(side,front,el('span','vt'));b.append(box,el('span','vl',m.kind==='diario'?dmy(m.date):m.title));b.title=m.title;b.setAttribute('aria-label',m.title);b.onclick=()=>onclick(m,front);return b}

/* Notion: un periódico, una fila. En cola, para no duplicar */
let rows=null;
export function toNotion(m){if(!cfg||m.kind!=='diario')return Promise.resolve();
 const job=async()=>{const old=await get(m.id);if(old&&old.notion)m.notion=old.notion;const real=dateIn(m.title);
  if(real&&real!==m.date){m.date=real;await save(m);if(m.notion)await api('/update',{page_id:m.notion,props:{'date:Fecha:start':real}})}
  if(m.notion)return;rows=rows||(await api('/gestion')).g;
  const same=rows.find(r=>r['Periódico']===m.title&&String(r['date:Fecha:start']).slice(0,10)===m.date);
  m.notion=same?same.url:(await api('/create',{kind:'g',props:{'Periódico':m.title,'date:Fecha:start':m.date,'Leído':m.done?'__YES__':'__NO__',Tipo:'Diario',Sector:pub(m).mark==='RM'?'Minería':'Economía','Ámbito':pub(m).w==='P'?'🇵🇪 Perú':'🌎 Mundo'}})).id;
  if(!same)rows.push({'Periódico':m.title,'date:Fecha:start':m.date,url:m.notion});await save(m)};
 return navigator.locks?navigator.locks.request('biblioteca-notion',job):job()}
/* anota en Notion los periódicos que faltan (los 60 más recientes, que son los que se pueden comparar sin duplicar) */
let listing=false;
export async function listAll(progress){if(!cfg||listing)return 0;listing=true;let n=0;
 try{const list=(await all()).filter(m=>m.kind==='diario').sort((a,b)=>(dateIn(b.title)||b.date).localeCompare(dateIn(a.title)||a.date)).slice(0,60);
  const todo=list.filter(m=>!m.notion||(dateIn(m.title)&&dateIn(m.title)!==m.date));rows=null;
  for(const m of todo){progress&&progress(++n,todo.length);await toNotion(m)}return n}finally{listing=false}}
async function habit(want){const today=iso(new Date());
 if(!cfg){const v=read('plan-maestro-v1');if(v){v.h.forEach(r=>{if(r['date:Fecha:start']===today)Object.assign(r,want)});localStorage.setItem('plan-maestro-v1',JSON.stringify(v))}return}
 const {h}=await api('/state?today='+today),a=h.filter(r=>String(r['date:Fecha:start']).slice(0,10)===today),row=a.find(r=>r['Día'])||a[0];
 if(row)await api('/update',{page_id:row.url,props:want});return row&&row.url}
/* "ya lo leí": aquí, en Fuentes y en el hábito de hoy (libro = Leer, periódico = Informarme) */
export async function markRead(m){m.readOn=iso(new Date());m.done=true;await save(m);
 await toNotion(m);if(m.kind!=='diario'){await habit({'📕 Libro':'__YES__','📖 Leer':'__YES__'});return}
 if(cfg&&m.notion)await api('/update',{page_id:m.notion,props:{'Leído':'__YES__'}});const day=await habit({'📈 Informarme':'__YES__'});
 if(cfg&&m.notion&&day)await api('/update',{page_id:m.notion,props:{'Día':[day]}})}
