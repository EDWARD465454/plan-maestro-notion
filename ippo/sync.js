/* Sincronización con Notion por tu puente (puente/worker.js). Notion manda; aquí solo se guarda una copia
   para abrir al instante y una cola de cambios para cuando no hay internet. La llave se queda en este equipo. */
{
const CFG='plan-maestro-puente',CACHE='ippo-estado',QUEUE='ippo-cola';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const add=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const addMonth=s=>{const d=new Date(s+'T12:00:00'),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const today=()=>iso(new Date());
const COL={gym:'🏋️ Gym',ingles:'🗣️ Inglés',japones:'🇯🇵 Japonés',gestion:'📈 Informarme',libro:'📕 Libro',agua:'💧 Agua',musica:'🎹 Piano',pintar:'🎨 Pintar'};
const MOOD={Genial:'😄 Genial',Bien:'🙂 Bien',Regular:'😐 Regular','Difícil':'😮‍💨 Difícil'};
let cfg=read(CFG,null);
/* sin conectar: datos de ejemplo con la misma forma que los de Notion */
const demo=()=>{const t=today();return{h:[],seen:[],
 t:[['d1','Enviar el informe del curso','✅ Tarea',t],['d2','Llamar para la cita','✅ Tarea',add(t,1)],['d3','Examen del curso','✅ Tarea',add(t,6)],['d4','Arena para el gato','🛒 Compra',null],['d5','Fruta y yogur','🛒 Compra',null]].map(([url,q,tipo,f])=>({url,'Qué':q,Tipo:tipo,'date:Fecha:start':f,Hecho:'__NO__'})),
 p:[['p1','Internet',89,add(t,1)],['p2','Celular',45,add(t,4)]].map(([url,n,m,f])=>({url,Pago:n,Monto:m,'date:Fecha límite:start':f,Pagado:'__NO__'}))}};
let state=cfg?read(CACHE,{h:[],t:[],p:[],seen:[]}):read('ippo-demo',null)||demo();
let queue=read(QUEUE,[]),busy=false,status=cfg?'…':'demo',subs=[];
const emit=()=>subs.forEach(f=>f());
const save=()=>{write(cfg?CACHE:'ippo-demo',state);write(QUEUE,queue)};

async function call(path,body){const r=await fetch(cfg.url+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-key':cfg.key},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'el puente respondió '+r.status);e.status=r.status;throw e}return j}

/* lo que se ve = lo de Notion + lo que aún está en la cola */
function rows(k){const list=(state[k]||[]).map(r=>({...r}));
 for(const op of queue){if(op.table!==k)continue;if(op.type==='create')list.push({url:op.tmp,...op.props});else{const r=list.find(x=>x.url===op.id||(op.id==='hoy'&&(x['date:Fecha:start']||'').startsWith(op.date)));if(r)Object.assign(r,op.props);else if(op.id==='hoy')list.push({url:'hoy','date:Fecha:start':op.date,...op.props})}}
 return list}
const habitRow=(d=today())=>rows('h').find(r=>(r['date:Fecha:start']||'').startsWith(d));

function push(op){
 if(!cfg){ /* demo: se aplica directo */
  const list=state[op.table]||(state[op.table]=[]);if(op.type==='create')list.push({url:op.tmp,...op.props});else{let r=list.find(x=>x.url===op.id||(op.id==='hoy'&&x['date:Fecha:start']===op.date));if(!r&&op.id==='hoy')list.push(r={url:'h-'+op.date,'date:Fecha:start':op.date});if(r)Object.assign(r,op.props)}
  save();emit();return}
 const same=op.type==='update'&&queue.find(o=>o.type==='update'&&o.id===op.id&&o.date===op.date&&!o.sending);
 if(same)Object.assign(same.props,op.props);else{const mine=op.type==='update'&&queue.find(o=>o.type==='create'&&o.tmp===op.id&&!o.sending);if(mine)Object.assign(mine.props,op.props);else queue.push(op)}
 save();emit();flush()}

async function flush(){if(!cfg||busy||!queue.length||!navigator.onLine)return;busy=true;
 try{while(queue.length){const op=queue[0];op.sending=true;
  if(op.type==='create'){
   /* si un intento anterior llegó a Notion, no se crea dos veces */
   let id=null;if(op.tried){const j=op.kind==='g'?await call('/gestion'):await call('/state?today='+today());const l=op.kind==='g'?j.g:j[op.kind]||[];const title={t:'Qué',p:'Pago',g:'Periódico'}[op.kind],date=op.kind==='p'?'date:Fecha límite:start':'date:Fecha:start';id=l.find(r=>r[title]===op.props[title]&&(r[date]||null)===(op.props[date]||null))?.url}
   op.tried=true;save();if(!id)id=(await call('/create',{kind:op.kind,props:op.props})).id;
   (state[op.table]||(state[op.table]=[])).push({url:id,...op.props});queue.forEach(o=>{if(o.id===op.tmp)o.id=id})}
  else{let id=op.id;if(id==='hoy'){const s=await call('/state?today='+op.date);id=(s.h.find(r=>(r['date:Fecha:start']||'').startsWith(op.date))||{}).url;if(!id)throw new Error('No encontré la fila del día')}
   try{await call('/update',{page_id:id,props:op.props})}catch(e){if(e.status===400||e.status===403){queue.shift();save();continue}throw e}
   const r=(state[op.table]||[]).find(x=>x.url===id);if(r)Object.assign(r,op.props)}
  queue.shift();save()}
  status='ok'}
 catch(e){status=e.status===401?'key':'off';if(queue[0])queue[0].sending=false;save()}
 busy=false;emit();if(status==='ok')pull()}

let pulling=false;
async function pull(){if(!cfg||pulling)return;pulling=true;
 try{const t=today(),s=await call('/state?today='+t);state={...state,h:s.h,t:s.t,p:s.p};status='ok';save();emit();
  const g=await call('/gestion').catch(()=>null);if(g){state.seen=g.g;save();emit()}}
 catch(e){status=e.status===401?'key':'off';emit()}
 pulling=false}
async function history(){if(!cfg)return;try{const j=await call('/racha?today='+today());state.hist=j.h;save();emit()}catch(e){}}

const tmp=()=>'tmp-'+Date.now()+Math.random().toString(36).slice(2,6);
const create=(kind,props)=>push({type:'create',table:kind==='g'?'seen':kind,kind,props,tmp:tmp()});
const update=(table,id,props)=>push({type:'update',table,id,props});
const todayUpdate=props=>push({type:'update',table:'h',id:'hoy',date:today(),props});

window.ippoSync={
 get on(){return!!cfg},get url(){return cfg?.url||''},get status(){return status},get pending(){return queue.length},
 today,add,rows,habitRow,COL,MOOD,onChange:f=>subs.push(f),pull,history,
 histRow:d=>{const r=rows('h').find(x=>(x['date:Fecha:start']||'').startsWith(d));return r||(state.hist||[]).find(x=>(x['date:Fecha:start']||'').startsWith(d))},
 habit(id,on){const c=COL[id];if(!c)return;const p={[c]:on?'__YES__':'__NO__'};if(id==='libro')p['📖 Leer']=p[c];todayUpdate(p)},
 day:todayUpdate,
 check(table,row,on){const k=table==='p'?'Pagado':'Hecho';update(table,row.url,{[k]:on?'__YES__':'__NO__'});
  if(!on)return;
  /* igual que tu web: lo que se repite deja creada la siguiente */
  if(table==='t'&&row['Cada semana']==='__YES__'){let d=row['date:Fecha:start']||today();do d=add(d.slice(0,10),7);while(d<=today());if(!rows('t').some(r=>r['Qué']===row['Qué']&&(r['date:Fecha:start']||'')>today()))create('t',{'Qué':row['Qué'],Tipo:row.Tipo,Hecho:'__NO__','Cada semana':'__YES__','date:Fecha:start':d})}
  if(table==='p'&&row['Cada mes']==='__YES__'&&row['date:Fecha límite:start']){const d=addMonth(row['date:Fecha límite:start'].slice(0,10));if(!rows('p').some(r=>r.Pago===row.Pago&&r['date:Fecha límite:start']===d))create('p',{Pago:row.Pago,Monto:row.Monto,Pagado:'__NO__','Cada mes':'__YES__','date:Fecha límite:start':d})}},
 addTask(name,tipo,date){create('t',{'Qué':name,Tipo:tipo,Hecho:'__NO__',...(date?{'date:Fecha:start':date}:{})})},
 /* fuentes de Informarme: cada «Visto» es una fila en la base Periódicos */
 seen:()=>rows('seen').filter(r=>(r['date:Fecha:start']||'').startsWith(today())&&r['Leído']==='__YES__'),
 logSource(s){const old=rows('seen').find(r=>(r['date:Fecha:start']||'').startsWith(today())&&r['Periódico']===s.n);
  if(old)update('seen',old.url,{'Leído':s.on?'__YES__':'__NO__'});else if(s.on)create('g',{'Periódico':s.n,'date:Fecha:start':today(),'Leído':'__YES__',Enlace:s.url,Tipo:s.tipo,Sector:s.sector});
  if(s.n.includes('Gestión')&&s.on)todayUpdate({'📰 Gestión':'__YES__'})},
 connect(url,key){write(CFG,{url:url.trim().replace(/\/+$/,''),key:key.trim()});localStorage.removeItem(CACHE);localStorage.removeItem(QUEUE);localStorage.removeItem('ippo-maqueta');location.reload()},
 disconnect(){localStorage.removeItem(CFG);localStorage.removeItem(CACHE);localStorage.removeItem(QUEUE);localStorage.removeItem('ippo-maqueta');location.reload()}
};
if(cfg){setTimeout(()=>{flush();pull()},200);setInterval(()=>{if(!document.hidden){flush();pull()}},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){flush();pull()}});addEventListener('online',()=>{flush();pull()})}
}
