/* Sincronización con Notion por tu puente (puente/worker.js). Notion manda; aquí solo se guarda una copia
   para abrir al instante y una cola de cambios para cuando no hay internet. La llave se queda en este equipo. */
{
const CFG='plan-maestro-puente',CACHE='ippo-estado',QUEUE='ippo-cola';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const add=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const addMonth=s=>{const d=new Date(s+'T12:00:00'),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const today=()=>iso(new Date());
/* Notion puede devolver la hora en UTC (las 20:00 de Lima ya son «mañana»): todo se pasa a la hora de este equipo */
const p2=n=>String(n).padStart(2,'0'),local=f=>{if(!f||f.length<=10||!/(Z|[+-]\d\d:\d\d)$/.test(f))return f;const d=new Date(f),o=-d.getTimezoneOffset(),a=Math.abs(o);return`${iso(d)}T${p2(d.getHours())}:${p2(d.getMinutes())}:00${o<0?'-':'+'}${p2(a/60|0)}:${p2(a%60)}`};
const aqui=l=>(l||[]).map(r=>{const x={...r};for(const k in x)if(k.startsWith('date:')&&k.endsWith(':start'))x[k]=local(x[k]);return x});
const COL={gym:'🏋️ Gym',ingles:'🗣️ Inglés',japones:'🇯🇵 Japonés',gestion:'📈 Informarme',libro:'📕 Libro',agua:'💧 Agua',musica:'🎹 Piano',pintar:'🎨 Pintar',espiritu:'🙏 Espíritu',sueno:'😴 Dormir'};
const MOOD={Genial:'😄 Genial',Bien:'🙂 Bien',Regular:'😐 Regular','Difícil':'😮‍💨 Difícil'};
let cfg=read(CFG,null);
/* sin conectar: datos de ejemplo con la misma forma que los de Notion */
const demo=()=>{const t=today();return{h:[],seen:[],k:[],c:[],
 t:[['d1','Enviar el informe del curso','✅ Tarea',t],['d2','Llamar para la cita','✅ Tarea',add(t,1)],['d3','Examen del curso','✅ Tarea',add(t,6)],['d4','Arena para el gato','🛒 Compra',null],['d5','Fruta y yogur','🛒 Compra',null]].map(([url,q,tipo,f])=>({url,'Qué':q,Tipo:tipo,'date:Fecha:start':f,Hecho:'__NO__'})),
 p:[['p1','Internet',89,add(t,1)],['p2','Celular',45,add(t,4)]].map(([url,n,m,f])=>({url,Pago:n,Monto:m,'date:Fecha límite:start':f,Pagado:'__NO__'}))}};
let state=cfg?read(CACHE,{h:[],t:[],p:[],seen:[]}):{...demo(),...read('ippo-demo',{})};
let queue=read(QUEUE,[]),busy=false,status=cfg?'…':'demo',subs=[];
const emit=()=>subs.forEach(f=>f());
const save=()=>{write(cfg?CACHE:'ippo-demo',state);write(QUEUE,queue)};

async function call(path,body){const r=await fetch(cfg.url+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-key':cfg.key},body:body?JSON.stringify(body):undefined});
 const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'el puente respondió '+r.status);e.status=r.status;throw e}return j}

/* lo que se ve = lo de Notion + lo que aún está en la cola */
function rows(k){const list=(state[k]||[]).map(r=>({...r}));
 for(const op of queue){if(op.table!==k||op.type==='note'||op.type==='dia'||op.type==='log')continue;if(op.type==='create')list.push({url:op.tmp,...op.props});else{const r=list.find(x=>x.url===op.id||(op.id==='hoy'&&(x['date:Fecha:start']||'').startsWith(op.date)));if(r)Object.assign(r,op.props);else if(op.id==='hoy')list.push({url:'hoy','date:Fecha:start':op.date,...op.props})}}
 return list}
const habitRow=(d=today())=>rows('h').find(r=>(r['date:Fecha:start']||'').startsWith(d));

const real={}; /* id provisional -> id de Notion */
function push(op){
 if(real[op.id])op.id=real[op.id];
 if(!cfg&&op.type==='note')return;
 if(!cfg){ /* demo: se aplica directo */
  const list=state[op.table]||(state[op.table]=[]);if(op.type==='create')list.push({url:op.tmp,...op.props});else{let r=list.find(x=>x.url===op.id||(op.id==='hoy'&&x['date:Fecha:start']===op.date));if(!r&&op.id==='hoy')list.push(r={url:'h-'+op.date,'date:Fecha:start':op.date});if(r)Object.assign(r,op.props)}
  save();emit();return}
 const same=op.type==='update'&&queue.find(o=>o.type==='update'&&o.id===op.id&&o.date===op.date&&!o.sending);
 if(same)Object.assign(same.props,op.props);else{const mine=op.type==='update'&&queue.find(o=>o.type==='create'&&o.tmp===op.id&&!o.sending);if(mine)Object.assign(mine.props,op.props);else queue.push(op)}
 save();emit();flush()}

/* sesiones y notas necesitan el puente nuevo: si aún es el anterior, esperan aquí sin perderse */
const needsNew=o=>o.type==='note'||o.table==='c';
const canSend=o=>!(needsNew(o)&&!state.v2)&&!(o.type==='dia'&&!state.v3)&&!(o.type==='log'&&!state.v4)&&!String(o.id||'').startsWith('tmp-');
const rowOf=async date=>{const s=await call('/state?today='+date),id=(s.h.find(r=>(r['date:Fecha:start']||'').startsWith(date))||{}).url;if(!id)throw new Error('No encontré la fila del día');return id};
const FALLOS=new Set();let avisa=null;const hecho_=(t,id)=>{try{avisa?.(t,id)}catch(e){}};
async function flush(){if(!cfg||busy||!navigator.onLine||!queue.some(canSend))return;busy=true;let op;
 const drop=()=>{queue.splice(queue.indexOf(op),1);save()},mal=()=>FALLOS.add(op.type);
 try{while(op=queue.find(canSend)){op.sending=true;
  if(op.type==='note'){const id=op.id==='hoy'?await rowOf(op.date):op.id;try{await call('/nota',{page_id:id,text:op.text})}catch(e){if(e.status===400||e.status===403){drop();continue}throw e}hecho_('note',id)}
  else if(op.type==='dia'){const L=Object.values(op.items);for(let i=0;i<L.length;i+=12){try{await call('/dia',{items:L.slice(i,i+12)})}catch(e){if(e.status!==400)throw e;mal()}}putDia(L)}
  else if(op.type==='log'){op.tried=true;save();try{const j=await call('/bitacora',{...op.data,texto:op.texto,envio:op.envio});hecho_('log',j?.id)}catch(e){if(e.status!==400)throw e;mal()}}
  else if(op.type==='create'){
   /* si un intento anterior llegó a Notion, no se crea dos veces */
   let id=null;if(op.tried){const j=op.kind==='g'?await call('/gestion'):op.kind==='c'?await call('/cursos'):await call('/state?today='+today());const l=j[op.kind]||[];const title={t:'Qué',p:'Pago',g:'Periódico',c:'Clase'}[op.kind],date=op.kind==='p'?'date:Fecha límite:start':'date:Fecha:start';id=l.find(r=>r[title]===op.props[title]&&(r[date]||'').slice(0,10)===(op.props[date]||'').slice(0,10))?.url}
   op.tried=true;save();if(!id)id=(await call('/create',{kind:op.kind,props:op.props})).id;
   (state[op.table]||(state[op.table]=[])).push({url:id,...op.props});real[op.tmp]=id;queue.forEach(o=>{if(o.id===op.tmp)o.id=id});hecho_(op.kind,id)}
  else{const id=op.id==='hoy'?await rowOf(op.date):op.id;
   try{await call('/update',{page_id:id,props:op.props})}catch(e){if(e.status===400||e.status===403){mal();drop();continue}throw e}
   const r=(state[op.table]||[]).find(x=>x.url===id);if(r)Object.assign(r,op.props);hecho_(op.table,id)}
  drop()}
  status='ok'}
 catch(e){status=e.status===401?'key':'off';if(op)op.sending=false;save()}
 busy=false;emit();if(status==='ok')pull()}

/* Mi día: cada actividad se reconoce por su clave; lo pendiente de enviar manda sobre lo de Notion */
const fromRow=r=>({u:r.url,clave:r.Clave,n:r.Actividad,tipo:r['De dónde sale'],f:local(r['date:Cuándo:start'])||null,min:r.Minutos??null,hecho:r.Hecho==='__YES__'});
function putDia(L){const m=new Map((state.d||[]).map(i=>[i.clave,i]));for(const i of L)m.set(i.clave,{u:m.get(i.clave)?.u,...i});state.d=[...m.values()].slice(-700);save()}
const dias=()=>{const m=new Map((state.d||[]).map(i=>[i.clave,i]));for(const o of queue)if(o.type==='dia')for(const i of Object.values(o.items))m.set(i.clave,{u:m.get(i.clave)?.u,...i});return[...m.values()]};
function saveDia(L){if(!L.length)return;if(!cfg){putDia(L);emit();return}
 const o=queue.find(o=>o.type==='dia'&&!o.sending),items=Object.fromEntries(L.map(i=>[i.clave,{...i}]));if(o)Object.assign(o.items,items);else queue.push({type:'dia',items});save();emit();flush()}
async function pullDia(c,n=2){if(!cfg)return false;const j=await call('/dia?dia='+c+'&n='+n).catch(()=>null);if(!j)return false;
 /* lo que ya no está en Notion para esos días también se va de aquí */
 const lo=add(c,1-n),hi=add(c,n-1),got=j.d.map(fromRow).filter(i=>i.clave),ks=new Set(got.map(i=>i.clave));state.d=(state.d||[]).filter(i=>i.f&&i.tipo!=='🧭 Horario base'&&(i.f.slice(0,10)<lo||i.f.slice(0,10)>hi)&&!ks.has(i.clave));putDia(got);
 const was=state.v3;state.v3=true;save();if(!was)setTimeout(flush,50);return true}

/* Bitácora: una fila por actividad y día; la voz se junta y Claude la ordena después en Notion */
function log(data,texto=''){if(!cfg)return;const o=queue.find(o=>o.type==='log'&&o.data.clave===data.clave&&!o.tried);
 if(o){const linea=[o.data.linea,data.linea].filter(Boolean).join('\n');Object.assign(o.data,data);if(linea)o.data.linea=linea;if(texto)o.texto=[o.texto,texto].filter(Boolean).join('\n')}else queue.push({type:'log',data,texto,envio:tmp()});save();emit();flush()}

let pulling=false,diaOk='';
async function pull(){if(!cfg||pulling)return;pulling=true;
 try{const t=today(),s=await call('/state?today='+t);state={...state,h:aqui(s.h),t:aqui(s.t),p:aqui(s.p)};status='ok';save();emit();
  const g=await call('/gestion').catch(()=>null);if(g){state.seen=g.g;save();emit()}
  /* el puente anterior no conoce /cursos */
  const c=await call('/cursos').catch(()=>null),was=state.v2;if(c){state.k=c.k;state.c=aqui(c.c);state.v2=true;save();emit();if(!was)setTimeout(flush,50)}
  if(await pullDia(t)){diaOk=t;emit()}
  const b=await call('/bitacora').catch(()=>null),w4=state.v4;if(b){state.b=b.b;state.v4=true;save();emit();if(!w4)setTimeout(flush,50)}}
 catch(e){status=e.status===401?'key':'off';emit()}
 pulling=false}
async function history(){if(!cfg)return;try{const j=await call('/racha?today='+today());state.hist=j.h;save();emit()}catch(e){}}

const tmp=()=>'tmp-'+Date.now()+Math.random().toString(36).slice(2,6);
const create=(kind,props)=>push({type:'create',table:kind==='g'?'seen':kind,kind,props,tmp:tmp()});
const update=(table,id,props)=>push({type:'update',table,id,props});
const todayUpdate=props=>push({type:'update',table:'h',id:'hoy',date:today(),props});

window.ippoSync={
 get on(){return!!cfg},get url(){return cfg?.url||''},get status(){return status},get pending(){return queue.filter(canSend).length},get waiting(){return state.v2?0:queue.filter(needsNew).length},get v2(){return!!state.v2},get hist(){return state.hist||[]},get key(){return cfg?.key||''},
 onSaved:f=>avisa=f,pend:t=>queue.some(o=>o.type===t),fallo:t=>FALLOS.has(t),
 today,add,rows,habitRow,COL,MOOD,onChange:f=>subs.push(f),pull,history,
 histRow:d=>{const r=rows('h').find(x=>(x['date:Fecha:start']||'').startsWith(d));return r||(state.hist||[]).find(x=>(x['date:Fecha:start']||'').startsWith(d))},
 habit(id,on){const c=COL[id];if(!c)return;const p={[c]:on?'__YES__':'__NO__'};if(id==='libro')p['📖 Leer']=p[c];todayUpdate(p)},
 day:todayUpdate,
 check(table,row,on){const k=table==='p'?'Pagado':'Hecho';update(table,row.url,{[k]:on?'__YES__':'__NO__'});
  if(!on||cfg)return; /* conectado: la siguiente la crea el puente, con foto, nota e icono */
  /* en la maqueta: lo que se repite deja creada la siguiente */
  if(table==='t'&&row['Cada semana']==='__YES__'){let d=row['date:Fecha:start']||today();do d=add(d.slice(0,10),7);while(d<=today());if(!rows('t').some(r=>r['Qué']===row['Qué']&&(r['date:Fecha:start']||'')>today()))create('t',{'Qué':row['Qué'],Tipo:row.Tipo,Hecho:'__NO__','Cada semana':'__YES__','date:Fecha:start':d})}
  if(table==='p'&&row['Cada mes']==='__YES__'&&row['date:Fecha límite:start']){const d=addMonth(row['date:Fecha límite:start'].slice(0,10));if(!rows('p').some(r=>r.Pago===row.Pago&&r['date:Fecha límite:start']===d))create('p',{Pago:row.Pago,Monto:row.Monto,Pagado:'__NO__','Cada mes':'__YES__','date:Fecha límite:start':d})}},
 addTask(name,tipo,date,weekly){create('t',{'Qué':name,Tipo:tipo,Hecho:'__NO__',...(weekly?{'Cada semana':'__YES__'}:{}),...(date?{'date:Fecha:start':date}:{})})},
 editTask(id,props){update('t',id,props)},
 addPay(name,amount,date){create('p',{Pago:name,...(amount!=null?{Monto:amount}:{}),Pagado:'__NO__',...(date?{'date:Fecha límite:start':date}:{})})},
 addClass(name,course,date){create('c',{Clase:name,Curso:course,Vista:'__NO__','date:Fecha:start':date})},
 setClass(id,props){update('c',id,props)},
 dias,saveDia,get diaOk(){return!cfg||diaOk===today()},async loadDia(c,n){if(await pullDia(c,n))emit()},
 habitOn(id,on,date){const c=COL[id];if(!c)return;const p={[c]:on?'__YES__':'__NO__'};if(id==='libro')p['📖 Leer']=p[c];push({type:'update',table:'h',id:'hoy',date,props:p})},
 /* una línea en la página de hoy (o de la sesión) */
 note(text,id='hoy'){push({type:'note',id,date:today(),text})},
 async photo(blob,id='hoy'){if(!cfg)throw new Error('Conecta tu Notion');if(!state.v2)throw new Error('Falta actualizar tu puente');
  if(id==='hoy')id=await rowOf(today());if(id.startsWith('tmp-'))throw new Error('Espera a que la sesión se guarde');
  const r=await fetch(cfg.url+'/foto?page='+encodeURIComponent(id),{method:'POST',headers:{'content-type':blob.type,'x-key':cfg.key},body:blob});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'No se pudo subir')},
 log,logs:()=>state.b||[],
 /* voz: cada trozo de audio vuelve como texto */
 async voz(blob,antes){const r=await fetch(cfg.url+'/voz',{method:'POST',headers:{'content-type':blob.type||'audio/webm','x-key':cfg.key,'x-antes':encodeURIComponent((antes||'').slice(-200))},body:blob,signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('voz '+r.status);return(await r.json()).texto},
 /* guarda lo contado y lo ordena en el momento; devuelve la ficha corta */
 async ordenar(data){if(!cfg||!navigator.onLine)return null;await flush();for(let i=0;i<20&&(busy||queue.some(o=>o.type==='log'&&o.data.clave===data.clave));i++){await new Promise(r=>setTimeout(r,400));flush()}
  if(queue.some(o=>o.type==='log'&&o.data.clave===data.clave))return null;const j=await call('/ordenar',{clave:data.clave});if(j&&!j.error){const b=await call('/bitacora').catch(()=>null);if(b){state.b=b.b;save();emit()}}return j},
 async logPhoto(blob,data){if(!cfg)throw new Error('Conecta tu Notion');if(!navigator.onLine)throw new Error('Sin internet');const{id}=await call('/bitacora',data);return this.photo(blob,id)},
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
