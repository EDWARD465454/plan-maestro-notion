/* Ippo: pantallas, voz, calendario, cronómetro y fotos. Los datos viven en Notion (sync.js); la isla, en scene.js */
{
const $=id=>document.getElementById(id),S=window.ippoSync,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ippo3-'+k))??d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem('ippo3-'+k,JSON.stringify(v));return true}catch(e){return false}};
const NOW=new Date(),TODAY=S.today(),plus=n=>S.add(TODAY,n),D=f=>new Date(f.slice(0,10)+'T12:00');
const fmt=(f,o)=>D(f).toLocaleDateString('es-PE',o),days=f=>Math.round((D(f)-D(TODAY))/864e5);
const when=f=>{if(!f)return'';const d=days(f),h=f.length>10?' '+new Date(f).toLocaleTimeString('es-PE',{hour:'2-digit',minute:'2-digit',hour12:false}):'';return(d<0?'atrasado':d===0?'hoy':d===1?'mañana':fmt(f,{weekday:'short',day:'numeric',month:'short'}))+h};
const HAT=NOW.getMonth()===11||(NOW.getMonth()===0&&NOW.getDate()<=6)?'_hat':'';
const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const OS=/Android/.test(navigator.userAgent)?'android':'ios',store=(a,i)=>OS==='android'?'https://play.google.com/store/apps/details?id='+a:'https://apps.apple.com/app/id'+i;
const YT='https://www.youtube.com/',yts=q=>YT+'results?search_query='+encodeURIComponent(q),NP=id=>'https://www.notion.so/'+id.replace(/-/g,'');
const WEB='https://edward465454.github.io/plan-maestro-notion/';
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2300)}
window.ippoSay=m=>{const s=$('say');s.textContent=m;s.classList.add('on');clearTimeout(s.t);s.t=setTimeout(()=>s.classList.remove('on'),2600)};

/* sonidos y celebraciones */
function lanterns(){if(still)return;for(let i=0;i<9;i++){const e=new Image;e.src='img/decor/farol.webp';e.className='sky-lantern';e.alt='';e.style.cssText=`left:${5+i*10+Math.random()*6}vw;width:${34+Math.random()*40}px`;document.body.append(e);e.animate([{transform:'translateY(0) rotate(-6deg)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${Math.random()*60-30}px,-115vh) rotate(8deg)`,opacity:.9}],{duration:3800+Math.random()*2200,delay:i*160,fill:'backwards',easing:'ease-in'}).onfinish=()=>e.remove()}}

/* ---------- hábitos ---------- */
const odd=Math.floor(D(TODAY)/864e5)%2;
const GPT={ingles:'https://chatgpt.com/g/g-p-6a6f91ebb63c819198e653f2c614225a-profesor-de-ingles/project',japones:'https://chatgpt.com/g/g-p-6b2ecedd291c8191be21ba4b24bc2a46-profesor-de-japones/project'};
const LANG=odd?{id:'ingles',j:'英語',n:'Inglés',links:[['profesor','Tu profesor',GPT.ingles],['youglish','YouGlish','https://youglish.com/'],['youtube','Lucy',YT+'@EnglishwithLucy'],['duolingo','Duolingo',store('com.duolingo','570060128')]]}
 :{id:'japones',j:'日本語',n:'Japonés',links:[['profesor','Tu profesor',GPT.japones],['renshuu','renshuu',store('com.renshuu.renshuu_org','1542730063')],['youtube','Misa',YT+'@JapaneseAmmowithMisa'],['duolingo','Duolingo',store('com.duolingo','570060128')]]};
/* rutina que avanza sola: cada día con ejercicio marcado en Notion pasa a la sesión siguiente */
const GYM=[['Pecho y tríceps',[['Press de pecho','Chest press machine'],['Aperturas','Pec deck fly'],['Tríceps polea','Triceps pushdown']]],['Espalda y bíceps',[['Jalón al pecho','Lat pulldown'],['Remo sentado','Seated cable row'],['Curl','Preacher curl machine']]],['Piernas',[['Prensa','Leg press'],['Extensión','Leg extension'],['Curl femoral','Leg curl']]],['Hombros y abdomen',[['Press hombro','Shoulder press machine'],['Laterales','Lateral raise'],['Plancha','Plank']]]];
/* en casa, sin máquinas: silla, mochila con peso y tu propio cuerpo. Es lo de siempre; el gym se elige solo el día que va */
const CASA=[['Pecho y tríceps',[['Flexiones','flexiones de pecho'],['Flexión en silla','flexiones inclinadas'],['Fondos en silla','fondos de tríceps en silla']]],['Espalda y bíceps',[['Remo + mochila','remo con mochila'],['Superman','ejercicio superman espalda'],['Curl + mochila','curl de bíceps con mochila']]],['Piernas',[['Sentadilla','sentadilla con mochila'],['Zancadas','zancadas'],['Búlgara en silla','sentadilla búlgara con silla']]],['Hombros y abdomen',[['Press + mochila','press de hombro con mochila'],['Plancha','plancha abdominal'],['Bicicleta','abdominales bicicleta']]]];
const esGym=n=>/^Gym/.test(n||''),enGym=(d=TODAY)=>esGym(S.dias().find(i=>i.clave===d+'|gym')?.n);
const gymN=()=>{const m=new Map;for(const r of[...(S.hist||[]),...S.rows('h')])m.set((r['date:Fecha:start']||'').slice(0,10),r['🏋️ Gym']==='__YES__');let n=0;m.forEach((v,k)=>{if(v&&k&&k<TODAY)n++});return n+1};
const PAPERS=[{n:'Folio',url:'https://proclus381.github.io/folio/'}]; /* sus periódicos en PDF viven en Folio, no en páginas web */
const HABS=[
 {id:'gym',j:'運動',n:'Ejercicio',min:60,at:'05:00',room:'gym',c:'#d0562f',e:'🏋️',ask:'¿Qué hiciste? (opcional)'},
 {id:'espiritu',j:'心',n:'Espíritu',min:10,at:'06:30',room:'mente',c:'#3f8f68',e:'🙏',ask:'¿Qué te llevas? (opcional)',links:[['biblia','Biblia',store('com.sirma.mobile.bible.android','282935706'),'Con audio'],['alabanza','Alabanza',yts('alabanza y adoración')],['meditar','Meditar',yts('meditación guiada 10 minutos español')]]},
 {...LANG,min:15,at:'13:00',room:LANG.id,c:'#3f68d8',e:'🗣️',ask:'¿Qué practicaste? (opcional)'},
 {id:'gestion',j:'情報',n:'Periódicos',min:15,at:'18:00',room:'gestion',c:'#b0851f',e:'📰',ask:'¿Qué aprendiste? (opcional)',links:[]},
 {id:'libro',j:'読書',n:'Lectura',min:30,at:'21:00',room:'libro',c:'#9a6030',e:'📕',ask:'«Leí 54 páginas»',links:[['📚','Mis libros',WEB+'biblioteca.html']]},
 {id:'agua',j:'水',n:'Agua',hrs:'07:00 · 12:30 · 17:30',room:'agua',c:'#1f8fbf',e:'💧'},
 {id:'sueno',j:'眠',n:'Dormir',min:420,at:'22:00',room:'cierre',c:'#5b5fa8',e:'😴',ask:'¿Cómo descansaste? (opcional)'}];
const hab=id=>HABS.find(h=>h.id===id);
const MUS={"pecho":{"casa":[["Flexiones","flexiones de pecho tecnica","Pushups"],["Flexión inclinada","flexiones inclinadas en silla","Incline_Push-Up"],["Pies elevados","flexiones declinadas pies en silla","Push-Ups_With_Feet_Elevated"],["Fondos","fondos en paralelas pecho","Dips_-_Chest_Version"]],"gym":[["Press en máquina","press de pecho en maquina","Leverage_Chest_Press"],["Aperturas","pec deck aperturas maquina","Butterfly"],["Cruce en polea","cruce de poleas pecho","Cable_Crossover"],["Press inclinado","press inclinado mancuernas","Incline_Dumbbell_Press"]]},"espalda":{"casa":[["Remo con mochila","remo con mochila en casa","One-Arm_Dumbbell_Row"],["Remo invertido","remo invertido con mesa en casa","Inverted_Row"],["Superman","ejercicio superman espalda baja","Superman"],["Dominadas","dominadas para principiantes","Pullups"]],"gym":[["Jalón al pecho","jalon al pecho tecnica","Wide-Grip_Lat_Pulldown"],["Remo sentado","remo sentado en polea","Seated_Cable_Rows"],["Remo en máquina","remo en maquina espalda","Leverage_Iso_Row"],["Brazos rectos","pullover en polea brazos rectos","Straight-Arm_Pulldown"]]},"piernas":{"casa":[["Sentadilla","sentadilla sin peso tecnica","Bodyweight_Squat"],["Zancadas","zancadas caminando","Bodyweight_Walking_Lunge"],["Puente de glúteo","puente de gluteo","Butt_Lift_Bridge"],["Talones","elevacion de talones pantorrilla en casa","Standing_Dumbbell_Calf_Raise"]],"gym":[["Prensa","prensa de piernas tecnica","Leg_Press"],["Extensión","extension de cuadriceps maquina","Leg_Extensions"],["Curl femoral","curl femoral acostado maquina","Lying_Leg_Curls"],["Pantorrilla","pantorrilla sentado maquina","Seated_Calf_Raise"]]},"hombros":{"casa":[["Press con mochila","press de hombro con mochila","Dumbbell_Shoulder_Press"],["Laterales","elevaciones laterales en casa con botellas","Side_Lateral_Raise"],["Frontales","elevaciones frontales con botellas","Front_Two-Dumbbell_Raise"],["Pájaros","pajaros hombro posterior en casa","Reverse_Flyes"]],"gym":[["Press en máquina","press de hombro en maquina","Machine_Shoulder_Military_Press"],["Laterales","elevaciones laterales mancuernas tecnica","Side_Lateral_Raise"],["Face pull","face pull tecnica","Face_Pull"],["Posterior","reverse pec deck hombro posterior","Reverse_Machine_Flyes"]]},"brazos":{"casa":[["Curl con mochila","curl de biceps con mochila","Hammer_Curls"],["Fondos en silla","fondos de triceps en silla","Bench_Dips"],["Flexión cerrada","flexiones cerradas triceps","Push-Ups_-_Close_Triceps_Position"],["Curl concentrado","curl concentrado con peso en casa","Concentration_Curls"]],"gym":[["Curl en polea","curl de biceps en polea","Standing_Biceps_Cable_Curl"],["Curl predicador","curl predicador maquina","Machine_Preacher_Curls"],["Tríceps polea","triceps en polea tecnica","Triceps_Pushdown"],["Tríceps cuerda","triceps cuerda sobre la cabeza","Triceps_Overhead_Extension_with_Rope"]]},"abdomen":{"casa":[["Plancha","plancha abdominal tecnica","Plank"],["Crunch","crunch abdominal tecnica","Crunches"],["Bicicleta","abdominales bicicleta","Air_Bike"],["Piernas arriba","elevacion de piernas acostado","Flat_Bench_Lying_Leg_Raise"]],"gym":[["Máquina","maquina de abdominales tecnica","Ab_Crunch_Machine"],["Crunch en polea","crunch en polea","Cable_Crunch"],["Giro ruso","giro ruso abdominales","Russian_Twist"],["Rodillas arriba","elevacion de rodillas en barras paralelas","Knee_Hip_Raise_On_Parallel_Bars"]]}};
const MNOM={pecho:'Pecho',espalda:'Espalda',piernas:'Piernas',hombros:'Hombros',brazos:'Brazos',abdomen:'Abdomen'};
let musc=null;const muscHoy=()=>musc||{Pecho:'pecho',Espalda:'espalda',Piernas:'piernas',Hombros:'hombros'}[rutina()[0].split(' ')[0]];
function ejercicios(){const m=muscHoy(),U=usadas('gym'),L=MUS[m][enGym()?'gym':'casa'];return`<div class="mus" role="group" aria-label="Músculo">${Object.keys(MUS).map(k=>`<button data-a="musc" data-m="${k}" aria-pressed="${k===m}">${MNOM[k]}</button>`).join('')}</div>
 <div class="ejs">${L.map(([n,q,id])=>`<div class="ej"><a href="${esc(yts(q))}" target="_blank" rel="noopener" data-a="app" data-n="${esc(n)}"><img src="img/ej/${id}.webp" alt="" loading="lazy"><b>${esc(n)}</b></a><button data-a="usa" data-n="${esc(n)}" aria-pressed="${U.includes(n)}" aria-label="Hice ${esc(n)}">✓</button></div>`).join('')}</div>
 <a class="bit" href="${NP(GUIA)}" target="_blank" rel="noopener">Cómo se hace cada uno, en Notion ›</a>`}
const durT=m=>m>=120&&m%30===0?String(m/60).replace('.5','½')+' h':m+' min';
const rutina=()=>(enGym()?GYM:CASA)[(gymN()-1)%4];
const isOn=id=>S.habitRow()?.[S.COL[id]]==='__YES__',wasOn=(id,d)=>S.histRow(d)?.[S.COL[id]]==='__YES__';
const water=()=>isOn('agua')?8:Math.min(7,get('agua-'+TODAY,0));
const allDone=()=>HABS.every(h=>isOn(h.id));
function mark(id,on,el,o){S.habit(id,on);stamp(id,on,o);if(id==='agua'&&!o?.ya)anotaAgua(on?8:0);if(on&&id!=='agua'&&S.on&&!o?.ya)S.log({...ficha(id),min:o?.min||agenda().find(i=>i.k===id)?.min});if(on)recibo(TODAY+'|'+id);else quitaRecibo();if(on){if(allDone()){toast('¡完璧! Día completo 🎉');window.ippo3d?.cheer()}else window.ippo3d?.jump()}}

/* ---------- cursos: Mis cursos y Mis clases ---------- */
const KJ={SIAF:'財',SIGA:'管',SEACE:'契','Invierte.pe':'投','Gestión pública':'公',SAP:'企'};
const BASE=[['SIGA','44036afd868581a69a6bc4da6add41fe'],['SIAF','44036afd86858110b613cdfaf62f939d'],['SEACE','44036afd868581b7944feed0d30c98d5'],['Invierte.pe','44036afd868581c496a0f773e4b20037'],['Gestión pública','44036afd8685817bb5e2e900100495bc'],['SAP','44036afd8685810c89bdc17b4a2935ed']];
const same=(a,b)=>String(a||'').replace(/-/g,'')===String(b||'').replace(/-/g,'');
function courses(){const l=S.rows('k');return(l.length?l.sort((a,b)=>(a.Orden??99)-(b.Orden??99)).map(r=>[r.Curso,r.url]):BASE).slice(0,6).map(([n,id])=>{
  const all=S.rows('c').filter(r=>[].concat(r.Curso||[]).some(x=>same(x,id))).sort((a,b)=>(a['date:Fecha:start']||'9').localeCompare(b['date:Fecha:start']||'9')),seen=all.filter(r=>r.Vista==='__YES__').length;
  return{n,id,k:KJ[n]||n[0],all,seen,cur:all.find(r=>r.Vista!=='__YES__')||null,num:seen+1}})}
const STEPS=['Ver el video','Borrador a mano','Repasar conversando'];
const title=c=>(c.cur?.Clase||`${c.n} · sesión ${c.num}`).replace(new RegExp('^'+c.n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*·\\s*'),'');
const ckey=c=>'ses-'+c.n+'-'+title(c);
const sessionToday=()=>courses().filter(c=>c.cur&&(c.cur['date:Fecha:start']||'9').slice(0,10)<=TODAY)[0];

/* ---------- pizarra ---------- */
const LISTS=[['compras','🛒 Compras'],['quehaceres','🧹 Quehaceres'],['pagos','💳 Pagos']];
function notes(l){const t=S.rows('t').filter(r=>r.Hecho!=='__YES__'&&r['Qué']);
 const o=l==='pagos'?S.rows('p').filter(r=>r.Pagado!=='__YES__').map(r=>({r,k:'p',e:'💳',t:r.Pago,x:r.Monto!=null?'S/ '+r.Monto:'',f:r['date:Fecha límite:start']})):t.filter(r=>(r.Tipo==='🛒 Compra')===(l==='compras')).map(r=>({r,k:'t',e:l==='compras'?'🛒':'🧹',t:r['Qué'],x:'',f:r['date:Fecha:start']}));
 return o.sort((a,b)=>(a.f||'9').localeCompare(b.f||'9'))}
/* todo lo que tiene fecha, para el calendario */
const dated=()=>[...notes('compras'),...notes('quehaceres'),...notes('pagos'),...courses().flatMap(c=>c.all.filter(r=>r.Vista!=='__YES__').map(r=>({r,k:'c',e:'📚',t:r.Clase,x:'',f:r['date:Fecha:start']})))].filter(o=>o.f).map(o=>({...o,d:o.f.slice(0,10)}));
/* el mes completo: lo que tiene fecha, lo que no (va en hoy hasta que se haga), tus eventos de Google y los días de gym */
const global=()=>[...dated(),...[...notes('compras'),...notes('quehaceres')].filter(o=>!o.f).map(o=>({...o,f:TODAY,d:TODAY})),...S.dias().filter(i=>i.f&&(i.tipo===TIPO.g||i.clave.endsWith('|gym')&&esGym(i.n))).map(i=>({k:'v',e:i.tipo===TIPO.g?'📅':'🏋️',t:i.n.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,''),x:'',f:i.f,d:i.clave.slice(0,10),r:{url:i.clave}}))];
const PIN=['#fff6c9','#ffe0dc','#dff0ff','#e2f5d8'],COLK={'🛒':'#d9822b','🧹':'#3f7d55','💳':'#c4473a','📚':'#2f5478','📅':'#7a5bb5','🏋️':'#d0562f'};
const nHab=d=>d===TODAY?HABS.filter(h=>isOn(h.id)).length:d<TODAY?habsOf(d).filter(h=>wasOn(h.id,d)).length:0;

/* ---------- Mi día: hábitos, cursos, quehaceres, pagos y calendario en una sola lista ---------- */
const TIPO={h:'🎯 Hábito',c:'📚 Curso',t:'🧹 Quehacer',b:'🛒 Compra',p:'💳 Pago',g:'📅 Google Calendar',x:'⚡ Espontáneo',base:'🧭 Horario base'};
const TC={[TIPO.h]:'#d0562f',[TIPO.c]:'#2f5478',[TIPO.t]:'#3f7d55',[TIPO.b]:'#b0851f',[TIPO.p]:'#c4473a',[TIPO.g]:'#7a5bb5',[TIPO.x]:'#0e8c8c'};
const hm=f=>{if(!f||f.length<11)return null;const d=new Date(f);return d.getHours()*60+d.getMinutes()},stampOf=(day,m)=>`${day}T${hhmm(m)}:00${offs()}`;
const bkey=id=>id==='ingles'||id==='japones'?'idioma':id,baseOf=id=>S.dias().find(i=>i.clave==='base|'+bkey(id));
const minsOf=t=>{const[h,m]=t.split(':');return+h*60+ +m},hAt=h=>h.at?hm(baseOf(h.id)?.f)??minsOf(h.at):null,hMin=h=>baseOf(h.id)?.min??h.min??null;
const habsOf=day=>HABS.map(h=>h.id!==LANG.id||(Math.round((D(day)-D(TODAY))/864e5)%2===0)?h:{...h,id:h.id==='ingles'?'japones':'ingles',n:h.id==='ingles'?'Japonés':'Inglés'});
function agenda(day=TODAY){const st=new Map(S.dias().filter(i=>i.clave.startsWith(day+'|')).map(i=>[i.clave,i])),out=[],seen=new Set;
 const add=(k,o)=>{const clave=day+'|'+k,s=st.get(clave);seen.add(clave);const f=(o.src&&o.f?.length>10?o.f:s?.f)||o.f||day;out.push({hecho:false,...o,clave,k,day,f,at:hm(f),min:s?.min??o.min??null})};
 const due=o=>o.f?(day===TODAY?o.f.slice(0,10)<=TODAY:o.f.slice(0,10)===day):day===TODAY;
 for(const h of habsOf(day)){const m=hAt(h);add(h.id,{kind:'h',h,n:h.id==='gym'&&enGym(day)?'Gym':h.n,tipo:TIPO.h,f:m==null?day:stampOf(day,m),min:hMin(h),hecho:day===TODAY?isOn(h.id):wasOn(h.id,day)})}
 for(const c of courses())for(const r of c.all.filter(r=>r.Vista!=='__YES__'&&r['date:Fecha:start']&&due({f:r['date:Fecha:start']})).slice(0,1)){const f=r['date:Fecha:start'],late=f.slice(0,10)<day;add('c:'+r.url,{kind:'c',c,url:r.url,n:r.Clase,tipo:TIPO.c,src:!late,late,f:late?(f.length>10?stampOf(day,hm(f)):day):f,min:60})}
 for(const o of notes('quehaceres').filter(due)){const late=!!o.f&&o.f.slice(0,10)<day;add('t:'+o.r.url,{kind:'t',row:o.r,url:o.r.url,n:o.t,tipo:TIPO.t,src:!late,late,f:late||!o.f?day:o.f})}
 for(const o of notes('pagos').filter(o=>o.f&&due(o)))add('p:'+o.r.url,{kind:'p',row:o.r,url:o.r.url,n:o.t+(o.x?' · '+o.x:''),tipo:TIPO.p,late:o.f.slice(0,10)<day,f:day});
 for(const s of st.values())if(!seen.has(s.clave)&&s.clave!==day+'|compras'&&(s.hecho||s.tipo===TIPO.g||s.tipo===TIPO.x)){const k=s.clave.slice(11);out.push({...s,k,day,at:hm(s.f),kind:s.tipo===TIPO.g?'g':k[0],url:k.slice(2)})}
 const b=day===TODAY?notes('compras').map(o=>o.t):[],bs=st.get(day+'|compras');if(b.length||bs)out.push({kind:'b',k:'compras',clave:day+'|compras',day,f:day,n:b.length?'Comprar '+b.slice(0,3).join(', ')+(b.length>3?` y ${b.length-3} más`:''):bs.n,tipo:TIPO.b,at:null,min:null,hecho:day===TODAY?!b.length:!!bs.hecho});
 return out.sort((a,b)=>(a.at??1e4)-(b.at??1e4))}
const rowOfDia=(i,o={})=>({clave:i.clave,n:i.n,tipo:i.tipo,f:i.f,min:i.min,hecho:i.hecho,...o});
/* al marcar algo queda la hora real; si fue por error y se desmarca, vuelve a su hora */
const nowStart=min=>stampOf(TODAY,Math.max(0,NOW2()-(min||0)));
/* al marcar queda la hora de ahora: terminó ahora y empezó hace lo que duró (se puede corregir) */
const horaHecho=i=>nowStart(i.min);
function stamp(k,on,o={}){const i=agenda().find(i=>i.k===k);if(!i||k.includes('tmp-'))return;const h=i.h&&hAt(i.h);
 S.saveDia([rowOfDia(i,{hecho:on,min:o.min||i.min,f:!i.h&&!on?i.f:on?(o.f||(k==='agua'||k==='sueno'?i.f:o.min==null?horaHecho(i):nowStart(o.min))):h==null?TODAY:stampOf(TODAY,h)})])}
/* la primera vez del día, y cuando algo cambió en Notion, la lista completa queda anotada en «Mi día» */
const eq=(a,b)=>String(a||'').length>10&&String(b||'').length>10?Date.parse(a)===Date.parse(b):(a||'')===(b||'');
let sdT=0;const wait={};
function syncDia(){clearTimeout(sdT);sdT=setTimeout(()=>{if(!S.on||!S.diaOk||S.today()!==TODAY||drg)return;const st=new Map(S.dias().map(i=>[i.clave,i]));
 S.saveDia(agenda().filter(i=>i.clave&&!i.k.includes('tmp-')&&i.kind!=='g').filter(i=>{const s=st.get(i.clave);if(!s)return true;
  if(!!s.hecho!==!!i.hecho){wait[i.clave]??=Date.now();if(Date.now()-wait[i.clave]<9e4)return false}delete wait[i.clave];
  return!!s.hecho!==!!i.hecho||s.n!==i.n||!eq(s.f,i.f)||(s.min??null)!==(i.min??null)}).map(i=>rowOfDia(i)))},4000)}
/* marcar desde la lista: cambia también su origen (hábito, sesión, quehacer o pago) */
function setHecho(i,on,f){if(i.kind==='b'||i.day>TODAY)return;const at=on?(f||(i.day===TODAY?horaHecho(i):i.f)):null;
 if(i.kind==='h'&&i.day===TODAY){if(i.k==='agua')set('agua-'+TODAY,on?8:0);return mark(i.k,on,null,i.k==='sueno'?{}:{f:at,min:i.min})}
 if(on)recibo(i.clave,i);else quitaRecibo();
 if(i.kind==='h')S.habitOn(i.k,on,i.day);else if(i.kind==='c')S.setClass(i.url,{Vista:on?'__YES__':'__NO__'});else if(i.kind==='t'||i.kind==='p')S.check(i.kind,i.row||{url:i.url},on);
 S.saveDia([rowOfDia(i,{hecho:on,f:at||i.f})])}
/* cambiar hora o duración: si nació en «Mis clases» o «Mis pendientes», allá cambia también */
function setHora(i,at,min=i.min){const f=at==null?i.day:stampOf(i.day,Math.max(0,Math.min(1439,at)));if(!i.hecho&&at!=null){if(i.kind==='c')S.setClass(i.url,{'date:Fecha:start':f});if(i.kind==='t'&&!i.late)S.editTask(i.url,{'date:Fecha:start':f})}S.saveDia([rowOfDia(i,{f,min})])}
let dday=TODAY,drg=null;
const diaOpen=()=>!$('koyomi').hidden&&!!$('dlist'),rel=f=>f===TODAY?'Hoy':f===plus(1)?'Mañana':f===plus(-1)?'Ayer':cap(fmt(f,{weekday:'long'}));
function openDia(f=TODAY){dday=f;QK='';$('koyomi').innerHTML='<div class="scroll" role="dialog" aria-label="Mi día"><div class="rod"></div><div class="paper dia"><div class="dh" id="dh"></div><div class="prog"><u id="dp"></u></div><div id="dlist"></div><div class="two"><button class="big" data-a="algo">⚡ Hice algo</button><button class="ghost" data-a="cprog">＋ Plan</button><button class="ghost" data-a="mesver" aria-label="Mes">'+em('>📅').slice(1)+'</button><button class="ghost" data-a="ccal" aria-label="Cerrar">✕</button></div></div><div class="rod"></div></div>';$('koyomi').hidden=false;paintDia();entra();if(f!==TODAY)S.loadDia(f)}
const entra=()=>{const e=$('dlist');e.classList.add('entra');clearTimeout(entra.t);entra.t=setTimeout(()=>e.classList.remove('entra'),900)};
function paintDia(){if(!diaOpen()||drg)return;const L=agenda(dday),n=L.filter(i=>i.hecho).length,now=NOW2();let line=dday!==TODAY;
 $('dh').innerHTML=`<button data-a="dday" data-f="${S.add(dday,-1)}" aria-label="Día anterior">‹<small>${rel(S.add(dday,-1))}</small></button><div><b>${rel(dday)}</b><small>${fmt(dday,{weekday:'short',day:'numeric',month:'short'}).replace(/\./g,'')} · ${n} de ${L.length}</small></div><button data-a="dday" data-f="${S.add(dday,1)}" aria-label="Día siguiente">›<small>${rel(S.add(dday,1))}</small></button>`;
 $('dp').style.width=(L.length?n/L.length*100:0)+'%';
 const etq=(t,c,n)=>`<em class="tg" style="--t:${c}" title="${n}">${t}</em>`,ETQ={h:etq('H','#c4512c','Hábito'),s:etq('S','#2f7a50','Semanal'),m:etq('M','#7a4fb5','Mensual'),u:etq('1','#2f5478','Una sola vez'),c:etq('C','#8a6a12','Curso'),g:etq('G','#5b5fa8','Google Calendar'),x:etq('⚡','#0e8c8c','Espontáneo')};
 const marca_=i=>ETQ[i.kind==='t'||i.kind==='p'?(repite(i)?(i.kind==='p'?'m':'s'):'u'):i.kind==='b'?'u':i.kind]||'';
 const fila=i=>`<div class="di${i.hecho?' ok':''}" data-id="${esc(i.clave)}" style="--c:${i.h?.c||TC[i.tipo]||'#888'}">${i.kind==='b'?'<span class="gr"></span>':'<button class="gr" aria-label="Mover">⠿</button>'}<button class="ho" data-a="dedit" data-id="${esc(i.clave)}">${i.at==null?'—':hhmm(i.at)}${i.min?`<small>${durT(i.min)}</small>`:''}</button><button class="nm" ${dday===TODAY&&i.kind==='h'&&i.k!=='agua'?`data-a="focus" data-id="${i.k}"`:i.kind==='c'&&i.c?`data-go="cursos" data-cid="${i.c.id}"`:`data-a="dedit" data-id="${esc(i.clave)}"`}><b>${marca_(i)}${esc(i.n)}</b>${i.late?'<small>atrasado</small>':''}</button>${i.kind==='b'?'<button class="ck" data-go="pizarra" data-list="compras" aria-label="Ver compras">›</button>':`<button class="ck" data-a="dtick" data-id="${esc(i.clave)}" aria-pressed="${i.hecho}" aria-label="${esc(i.n)} hecho" ${dday>TODAY?'disabled':''}>${i.hecho?'済':''}</button>`}</div>${qk(i)}`;
 const grupo=(t,l,extra='')=>l.length||extra?`<div class="sec"><p class="sech">${t}</p>${l.join('')}${extra}</div>`:'';
 const hab_=L.filter(i=>i.kind==='h'),rec=L.filter(i=>i.kind!=='h'&&repite(i)),resto=L.filter(i=>i.kind!=='h'&&!repite(i)),fut=dday===TODAY?vienen():[];
 const h=grupo('Mis hábitos de '+(dday===TODAY?'hoy':'ese día'),hab_.map(i=>{let x='';if(!line&&(i.at==null||i.at>now)){line=true;x=`<div class="nowl"><i>${hhmm(now)}</i></div>`}return x+fila(i)}))
  +grupo('Cada semana y cada mes',rec.map(fila),fut.filter(o=>o.rep).map(filaFut).join(''))
  +grupo(dday===TODAY?'Para hoy':'Ese día',resto.map(fila))
  +grupo('Se acerca',[],fut.filter(o=>!o.rep).map(filaFut).join(''));
 const ley='<p class="ley2">'+[ETQ.h+'hábito',ETQ.s+'semanal',ETQ.m+'mensual',ETQ.u+'una vez'].map(t=>`<span>${t}</span>`).join('')+'</p>';
 const e=$('dlist');if(e._h!==ley+h&&!(e.contains(document.activeElement)&&document.activeElement.matches('input'))){e._h=ley+h;e.innerHTML=em(ley+h)}}
/* recién tachado: cuándo empezó y cuánto duró, sin salir de la lista */
let QK='';
const qk=i=>QK===i.clave&&i.hecho?`<div class="qk"><label>Empezó<input type="time" id="qt" value="${i.at==null?'':hhmm(i.at)}"></label><span><button data-a="qm" data-d="-5" aria-label="5 minutos menos">−</button><b>${i.min?durT(i.min):'duró?'}</b><button data-a="qm" data-d="5" aria-label="5 minutos más">＋</button></span><button class="qok" data-a="qok">Listo</button><small>${S.on?`Queda en tu Notion · <a href="${enSeccion('Mi día',i.day)}" target="_blank" rel="noopener">Ver Mi día</a>`:'Solo en este equipo'}</small></div>`:'';
/* guardar hora o duración del recién tachado */
function qGuarda(f,min){const i=ditem(QK);if(!i)return;S.saveDia([rowOfDia(i,{f,min})]);if(i.kind==='h'&&i.day===TODAY&&S.on&&i.k!=='agua'&&min)S.log({...ficha(i.k),min});render()}
/* algo que surgió y no estaba en el horario */
function algo(){sheet(`<h2>Hice algo</h2><p class="t">Algo que no estaba en tu horario.</p><input id="xn" placeholder="Ej.: Estudiar economía planetaria" autocomplete="off"><button class="mic" data-a="mic" data-for="xn">🎙 Dictar</button><div class="durs" role="group" aria-label="Cuánto duró">${[15,30,60,90,120].map(m=>`<button data-a="xm" data-m="${m}" aria-pressed="${m===XM}">${durT(m)}</button>`).join('')}</div><button class="big" data-a="xok" data-h="1">✓ Ya lo hice</button><button class="ghost" data-a="xok">Lo voy a hacer ahora</button>`)}
let XM=30;
function guardaAlgo(hecho){const n=$('xn').value.trim();if(!n)return toast('Escribe o dicta qué es');const clave=TODAY+'|x:'+Date.now().toString(36);S.saveDia([{clave,n:cap(n),tipo:TIPO.x,f:hecho?nowStart(XM):nowStart(),min:XM,hecho}]);close();if(!diaOpen())openDia();else{dday=TODAY;paintDia()}render();toast(hecho?'Anotado 済':'En tu lista de hoy')}
/* ¿es de las que vuelven cada semana o cada mes? */
const repite=i=>{const n=String(i.n).split(' · S/')[0];return i.kind==='t'?S.rows('t').some(r=>r['Qué']===n&&r['Cada semana']==='__YES__'):i.kind==='p'&&S.rows('p').some(r=>r.Pago===n&&r['Cada mes']==='__YES__')};
/* lo que aún no toca pero se acerca: se puede tachar antes */
const vienen=()=>[...notes('quehaceres'),...notes('pagos')].filter(o=>o.f&&o.f.slice(0,10)>TODAY).map(o=>{const rep=o.r[o.k==='p'?'Cada mes':'Cada semana']==='__YES__';return{...o,rep,d:o.f.slice(0,10)}}).filter(o=>o.d<=plus(o.rep?(o.k==='p'?10:7):7));
const filaFut=o=>`<div class="di fut" style="--c:${TC[o.k==='p'?TIPO.p:TIPO.t]}"><span class="ho">${fmt(o.d,{weekday:'short'}).replace('.','')}<small>${D(o.d).getDate()} ${fmt(o.d,{month:'short'}).replace('.','')}</small></span><button class="nm" data-go="pizarra" data-list="${o.k==='p'?'pagos':'quehaceres'}"><b><em class="tg" style="--t:${o.rep?(o.k==='p'?'#7a4fb5':'#2f7a50'):'#2f5478'}">${o.rep?(o.k==='p'?'M':'S'):'1'}</em>${esc(o.t)}${o.x?' · '+esc(o.x):''}</b></button><button class="ck" data-a="antes" data-k="${o.k}" data-id="${esc(o.r.url)}" aria-label="${esc(o.t)} hecho"></button></div>`;
const ditem=c=>agenda(c.slice(0,10)).find(i=>i.clave===c);
/* arrastrar ⠿: el lugar donde lo sueltas le da su hora, y solo se corre lo que haga falta */
document.addEventListener('pointerdown',e=>{const g=e.target.closest?.('button.gr');if(!g||drg)return;e.preventDefault();const el=g.closest('.di'),rows=[...el.parentNode.querySelectorAll('.di:not(.fut)')],r=rows.map(x=>x.getBoundingClientRect());drg={el,rows,r,i:rows.indexOf(el),to:rows.indexOf(el),y:e.clientY,id:e.pointerId};g.setPointerCapture(e.pointerId);el.classList.add('drag');navigator.vibrate?.(12)});
document.addEventListener('pointermove',e=>{if(!drg||e.pointerId!==drg.id)return;const{el,rows,r,i,y}=drg,dy=e.clientY-y,mid=r[i].top+r[i].height/2+dy,step=r[i].height+6;let to=0;r.forEach((b,k)=>{if(k!==i&&mid>b.top+b.height/2)to++});if(to!==drg.to){drg.to=to;navigator.vibrate?.(6)}
 el.style.transform=`translateY(${dy}px) scale(1.02)`;rows.forEach((x,k)=>{if(k!==i)x.style.transform=k>i&&k<=to?`translateY(${-step}px)`:k<i&&k>=to?`translateY(${step}px)`:''})});
const soltar=e=>{if(!drg||e.pointerId!==drg.id)return;const{rows,i,to}=drg,cancel=e.type==='pointercancel';drg=null;$('dlist')&&($('dlist')._h='');if(!cancel&&to!==i){const L=rows.map(x=>x.dataset.id?ditem(x.dataset.id):null),m=L[i];if(m){const O=L.filter(x=>x!==m);reorder(m,O[to-1],O.slice(to))}}paintDia()};
document.addEventListener('pointerup',soltar);document.addEventListener('pointercancel',soltar);
function reorder(m,prev,after){const next=after.find(x=>x?.at!=null);let at=prev?.at!=null?prev.at+(prev.min||5):next?next.at-(m.min||10):NOW2();if(prev&&prev.at==null&&!next){return setHora(m,null)}
 at=Math.ceil(at/5)*5;if(next&&at>=next.at)at=prev?.at!=null?Math.round((prev.at+next.at)/2):next.at-1;at=Math.max(0,Math.min(1435,at));setHora(m,at);
 /* si no queda hueco, los siguientes se corren unos minutos */
 let t=at;for(const x of after){if(x?.at==null)break;if(x.at>t)break;t+=5;if(t>1439)break;setHora(x,t)}toast(`${m.n} · ${hhmm(at)}`)}
/* el ejercicio de ese día: en casa o en el gym */
const lugar=g=>`<div class="seg lug"><button data-a="lugar" data-g="" aria-pressed="${!g}">🏠 En casa</button><button data-a="lugar" data-g="1" aria-pressed="${!!g}">🏋️ Voy al gym</button></div>`;
/* cada vaso queda contado en la Bitácora */
function anotaAgua(n){if(S.on)S.log({...ficha('agua'),linea:n?`💧 ${hhmm(NOW2())} · vaso ${n}`:''})}
/* después de cada vaso: aviso con su foto */
function barraAgua(n){quitaRecibo();const b=document.createElement('div');b.id='recibo';b.innerHTML=em(`<i class="ok"></i><span><b>Vaso ${n} de 8</b><small>${S.on?'Anotado en tu Bitácora. ¿Foto?':'Contado'}</small></span>${S.on?`<div class="fotos">${camBtns('bit:agua')}</div>`:''}`);document.body.append(b);document.body.classList.add('conrecibo');rcT=setTimeout(quitaRecibo,7000)}
/* lo que quedó escrito de esa actividad */
function detalle(i){const r=i.kind==='h'&&S.logs().find(r=>r.Clave===i.day+'|'+i.k);if(!r)return'';
 const L=[r.Tema&&['Tema',r.Tema],r['Usé']&&['Usaste',r['Usé']],r.Minutos&&['Minutos',r.Minutos],r.Vasos&&['Vasos',r.Vasos+' de 8'],r.Resumen&&['Resumen',r.Resumen]].filter(Boolean);
 return L.length?`<div class="ficha quedo">${L.map(([k,v])=>`<p><b>${k}:</b> ${esc(v)}</p>`).join('')}</div>`:''}
/* recibo: dónde quedó anotado lo que acabas de completar */
const MIDIA='44236afd8685817798c1d05499b23e00',HABITOS='44036afd86858129a329d50b8b51c1ed',OTRA={c:['Mis clases','update'],t:['Mi pizarra','update'],p:['Mis pagos','update']};
/* cada «Ver» abre la lista donde se agregó, en su vista, no la ficha de texto */
const SEC={'Mi día':[MIDIA,'44236afd868581ea9798000ce5a91a60','44236afd8685811b8594000c92b709f0'],'Hábitos':[HABITOS,'44036afd868581e9a812000ccf76dc1b'],'Bitácora':['44236afd8685812984d6e71b88ecb441','44236afd86858118a108000c8c8cc757'],'Mi pizarra':['44036afd868581799c38c226459cf728'],'Mis pagos':['44036afd8685818da213c8521e3d3602'],'Mis clases':['44036afd86858134b989f907d3b388fe'],'Periódicos':['44136afd8685816eb8ede34d99f014cf']};
const enSeccion=(n,d=TODAY)=>{const[db,v,cal]=SEC[n==='Hábitos de cada día'?'Hábitos':n]||[];if(!db)return'';const x=d!==TODAY&&cal?cal:v;return NP(db)+(x?'?v='+x:'')};
const proxima=()=>[280,760,1300].find(m=>m>NOW2())??280;
const semanaDe=f=>{const l=S.add(f,-wd(f)),d=S.add(l,6);return`${fmt(f,{weekday:'long'})} ${D(f).getDate()} · semana del ${D(l).getDate()} al ${D(d).getDate()} de ${fmt(d,{month:'long'}).toLowerCase()}`};
function lugares(i){const k=i.kind||'h',L=[['Mi día','La lista de hoy, con su hora','dia']];
 if(k==='h')L.push(['Hábitos de cada día','La casilla del día','update']);
 if(k==='h')L.push(['Bitácora',i.k==='agua'?'Tus vasos de hoy':'Minutos y lo que hiciste; suma al gráfico','log']);
 if(OTRA[k])L.push([OTRA[k][0],'Marcado como hecho',OTRA[k][1]]);
 return L}
const marca=t=>!S.on?'no':S.fallo(t)?'mal':S.pend(t)?(navigator.onLine?'va':'espera'):'ok';
const TXT={ok:'Guardado',va:'Guardando…',espera:'Sin internet: se enviará solo',mal:'No se guardó',no:'Solo en este equipo'};
function filas(i){return lugares(i).map(([n,d,t])=>{const e=marca(t);return`<a class="paso ${e==='ok'?'ok':e==='va'?'va':''}${e==='mal'?' mal':''}" href="${enSeccion(n,i.day)}" target="_blank" rel="noopener"><i></i><span><b>${n}</b><small>${TXT[e]} · ${d}</small></span><em>Ver</em></a>`}).join('')
 +`<a class="paso" href="https://calendar.google.com/calendar/u/0/r/day/${i.day.replace(/-/g,'/')}" target="_blank" rel="noopener"><i></i><span><b>Google Calendar</b><small>Se copia solo a las ${hhmm(proxima())}</small></span><em>Ver</em></a>`}
let RC=null,rcT=0,rcV=0;
function quitaRecibo(){clearInterval(rcV);clearTimeout(rcT);document.getElementById('recibo')?.remove();document.body.classList.remove('conrecibo');RC=null}
function recibo(clave,ya){quitaRecibo();if(diaOpen())return;RC=clave;rcT=setTimeout(()=>{const i=ditem(clave)||ya;if(!i||!i.hecho&&!ya)return;const b=document.createElement('button');b.id='recibo';b.dataset.a='donde';b.dataset.id=clave;document.body.append(b);document.body.classList.add('conrecibo');let listo=0;
 const pinta=()=>{const x=ditem(clave)||i,L=lugares(x),e=L.map(l=>marca(l[2])),n=e.filter(v=>v==='ok').length,h=`<i class="${n===L.length?'ok':e.includes('mal')?'mal':'va'}"></i><span><b>${esc(x.n)}${x.at!=null?' · '+hhmm(x.at):''}</b><small>${!S.on?TXT.no:n===L.length?'Anotado en Notion: '+L.map(l=>l[0]).join(', '):e.includes('mal')?'Algo no se guardó':e.includes('espera')?TXT.espera:'Guardando '+n+' de '+L.length+'…'}</small></span><em>Ver</em>`;if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}
  if(n===L.length&&++listo>12)quitaRecibo()};pinta();rcV=setInterval(pinta,500)},350)}
function donde(clave){const i=ditem(clave);if(!i)return;quitaRecibo();sheet(`<h2>Dónde quedó</h2><p class="t">${esc(i.n)}${i.at!=null?' · '+hhmm(i.at):''}${i.min?' · '+i.min+' min':''}<br>${semanaDe(i.day)}</p>${detalle(i)}<div class="regi">${filas(i)}</div><button class="ghost" data-a="registro" data-f="${HABS.some(h=>h.id===i.k)?i.k:'todo'}">Ver toda mi semana</button><button class="ghost" data-a="dedit" data-id="${esc(clave)}">Cambiar hora o minutos</button><button class="big" data-a="cerrarhoja">Listo</button>`)}
/* Mi registro: qué quedó, qué día y en qué lugar de tu Notion, sin salir de la app */
let RG={f:'todo',w:0};
const lun=f=>S.add(f,-wd(f));
const REGN={todo:'Todo',habitos:'Hábitos',pizarra:'Pizarra',cursos:'Cursos',reflexion:'Reflexión',programar:'Programado'};
const chip=(n,e='ok',d=TODAY)=>`<a class="${e}" href="${enSeccion(n,d)}" target="_blank" rel="noopener">${n}${e==='ok'?' ✓':e==='no'?'':' …'} ›</a>`;
function delRegistro(d,f){const hoy=d===TODAY,M=t=>hoy?marca(t):S.on?'ok':'no',dias=S.dias().filter(i=>i.clave.startsWith(d+'|')),logs=S.logs(),row=S.histRow(d),out=[],habit=HABS.some(h=>h.id===f);
 if(f==='todo'||f==='habitos'||habit)for(const h of habsOf(d)){if(habit&&h.id!==f)continue;const on=hoy?isOn(h.id):wasOn(h.id,d),l=logs.find(r=>r.Clave===d+'|'+h.id),m=dias.find(i=>i.clave===d+'|'+h.id);if(!on&&!l&&!m?.hecho)continue;
  out.push({n:h.n,c:h.c,at:hm(m?.f),min:l?.Minutos||(on?m?.min:0),x:[l?.Tema,l?.['Usé']&&'Usé: '+l['Usé'],l?.Vasos&&l.Vasos+' de 8 vasos',l?.Resumen].filter(Boolean),w:[m?.hecho&&chip('Mi día',M('dia'),d),on&&chip('Hábitos',M('update'),d),l&&chip('Bitácora',M('log'),d)].filter(Boolean)})}
 const T={[TIPO.t]:['pizarra','Mi pizarra'],[TIPO.b]:['pizarra','Mi pizarra'],[TIPO.p]:['pizarra','Mis pagos'],[TIPO.c]:['cursos','Mis clases']};
 for(const i of dias){const t=T[i.tipo];if(!t||!i.hecho||!(f==='todo'||f===t[0]))continue;out.push({n:i.n,c:TC[i.tipo],at:hm(i.f),x:[],w:[chip('Mi día',M('dia'),d),chip(t[1],M('update'),d)]})}
 if(f==='todo'||f==='reflexion'){const a=row?.['Ánimo'],b=row?.['Lo mejor de hoy'];if(a||b)out.push({n:'Reflexión',c:'#7a5bb5',x:[a,b].filter(Boolean),w:[chip('Hábitos',M('update'),d)]})}
 /* lo que aún falta: dónde está anotado */
 const falta=(n,c,l,t)=>out.push({n,c,falta:1,x:[],w:[chip(l,M(t),d)]});
 if(f==='pizarra'||f==='programar'){for(const o of [...notes('quehaceres'),...notes('compras'),...notes('pagos')])if(o.f?o.f.slice(0,10)===d:hoy&&f==='pizarra')falta(o.t,TC[o.k==='p'?TIPO.p:TIPO.t],o.k==='p'?'Mis pagos':'Mi pizarra',o.k==='p'?'create':'create')}
 if(f==='cursos'||f==='programar')for(const c of courses())for(const r of c.all)if(r.Vista!=='__YES__'&&(r['date:Fecha:start']||'').startsWith(d))falta(r.Clase,TC[TIPO.c],'Mis clases','create');
 return out.sort((a,b)=>(a.falta||0)-(b.falta||0)||(a.at??1e4)-(b.at??1e4))}
function registro(f=RG.f,w=RG.w){RG={f,w};const ini=S.add(lun(TODAY),w*7),dd=[...Array(7)].map((_,i)=>S.add(ini,i)),D7=dd.map(d=>delRegistro(d,f)),fin=dd[6],
 hechos=D7.map(L=>L.filter(x=>!x.falta).length),tot=hechos.reduce((a,b)=>a+b,0),max=Math.max(1,...hechos),tit=REGN[f]||hab(f)?.n||'Todo',ver=D7.map((L,i)=>[dd[i],L]).filter(([,L])=>L.length).reverse();
 sheet(`<h2>Mi registro · ${esc(tit)}</h2><div class="rsem"><button data-a="rsem" data-d="-1" aria-label="Semana anterior">‹</button><span><b>${w===0?'Esta semana':w===-1?'Semana pasada':w===1?'Semana que viene':'Semana'}</b><small>${D(ini).getDate()} ${fmt(ini,{month:'short'})} al ${D(fin).getDate()} ${fmt(fin,{month:'short'})} · ${tot} hecho${tot===1?'':'s'}</small></span><button data-a="rsem" data-d="1" aria-label="Semana siguiente">›</button></div>
 <div class="rbar">${dd.map((d,i)=>`<i class="${d===TODAY?'hoy':''}" style="--h:${hechos[i]/max*100}%"><b>${hechos[i]||''}</b><u></u><s>${WJ2[i]} ${D(d).getDate()}</s></i>`).join('')}</div>
 ${ver.map(([d,L])=>`<h3 class="rdia">${d===TODAY?'Hoy · ':''}${fmt(d,{weekday:'long'})} ${D(d).getDate()}</h3>${L.map(x=>`<div class="rg${x.falta?' falta':''}" style="--c:${x.c||'#888'}"><p><b>${esc(x.n)}</b><small>${[x.falta?'Pendiente':'',x.at!=null?hhmm(x.at):'',x.min?x.min+' min':''].filter(Boolean).join(' · ')}</small></p>${x.x.length?`<p class="rx">${x.x.map(esc).join(' · ')}</p>`:''}<p class="rw">${x.w.join('')}</p></div>`).join('')}`).join('')||'<p class="t">Nada anotado en esta semana.</p>'}
 <p class="t">✓ = ya está en tu Notion. Toca el nombre para abrir esa lista.${S.on?'':' Ahora solo en este equipo.'}</p>
 ${f==='todo'?'':'<button class="ghost" data-a="registro" data-f="todo">Ver todo junto</button>'}<button class="big" data-a="cerrarhoja">Listo</button>`)}
const WJ2=['L','M','M','J','V','S','D'];
function abreRegistro(f){quitaRecibo();registro(f,0);S.history?.();S.loadDia?.(S.add(lun(TODAY),3),4)}
/* cualquier otra cosa que guardes: dónde quedó y un toque para verla */
function guardado(t,id){const n={h:'Hábitos',t:'Mi pizarra',p:'Mis pagos',c:'Mis clases',g:'Periódicos',log:'Bitácora'}[t];if(!n||!id||RC||document.getElementById('recibo')||$('toast').classList.contains('on')||!$('veil').hidden||diaOpen())return;const b=document.createElement('a');b.id='recibo';b.target='_blank';b.rel='noopener';b.href=enSeccion(n);
 b.innerHTML=`<i class="ok"></i><span><b>Guardado en ${n}</b><small>${semanaDe(TODAY)}</small></span><em>Ver</em>`;document.body.append(b);document.body.classList.add('conrecibo');rcT=setTimeout(quitaRecibo,6000)}
S.onSaved?.(guardado);
/* hoja de una actividad: de dónde sale, hora y minutos */
let ed='';const DE={h:'Es un hábito diario. Su hora la pones tú.',c:'Viene de «Mis clases» en Notion.',t:'Viene de tu pizarra de quehaceres.',p:'Viene de tus pagos.',g:'Viene de tu Google Calendar.',x:'Algo que surgió hoy.'};
function editDia(){const i=ditem(ed);if(!i)return close();const b=i.h&&baseOf(i.k),siempre=i.h&&i.at!=null&&hAt(i.h)===i.at&&hMin(i.h)===i.min;
 sheet(`<h2>${esc(i.n)}</h2><p class="t">${esc(i.tipo)} · ${DE[i.kind]||''}</p>${i.k==='gym'?lugar(esGym(i.n)):''}
 <div class="stp"><button data-a="dh15" data-d="-15" aria-label="15 minutos antes">−</button><label><input type="time" id="dt" value="${i.at==null?'':hhmm(i.at)}" aria-label="Hora"><small>hora</small></label><button data-a="dh15" data-d="15" aria-label="15 minutos después">＋</button></div>
 ${i.k==='agua'?'':`<div class="stp"><button data-a="dm5" data-d="-5" aria-label="5 minutos menos">−</button><label><b>${i.min||'—'}</b><small>minutos</small></label><button data-a="dm5" data-d="5" aria-label="5 minutos más">＋</button></div>`}
 ${i.h&&i.at!=null?`<button class="ghost" data-a="dsiempre" aria-pressed="${!!siempre}">${siempre?'✓ Así todos los días':'Repetir así todos los días'}</button>`:''}
 ${i.hecho||i.day!==TODAY||i.k==='agua'?'':i.kind==='h'?`<button class="big" data-a="focus" data-id="${i.k}">Ir a ${esc(i.n)}</button>`:i.kind==='c'?`<button class="big" data-go="cursos" data-cid="${i.c?.id||''}">Abrir la sesión</button>`:''}
 ${i.hecho?`<button class="ghost" data-a="donde" data-id="${esc(i.clave)}">📋 Ver dónde quedó guardado</button>`:''}
 ${i.day>TODAY?'':`<button class="${i.hecho||i.kind==='h'||i.kind==='c'?'ghost':'big'}" data-a="dhecho">${i.hecho?'Quitar de hechos':'✓ Ya lo hice'}</button>`}`)}

/* ---------- pantallas ---------- */
let view='inicio',list=get('list','compras'),cid=null;
function next(){const m=NOW2(),L=agenda().filter(i=>!i.hecho&&i.k!=='agua'&&i.kind!=='b'),T=L.filter(i=>i.at!=null);return T.find(i=>i.at+(i.min||30)>=m&&(i.k!=='sueno'||i.at<=m+90))||L.find(i=>i.at==null)||T[0]||null}
const NOW2=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
/* cambia los emojis del texto por los iconos 3D de img/ic/iconos.webp (Fluent Emoji de Microsoft, licencia MIT) */
const EMO=[...'🌙🌸🎉🎙🎯🎵🏋🏠🐾💧💬💳📅📋📓📕📖📚📤📰📱📲📷🔗🔥🖼🗣😄😐😮😴🙂🙏🛒🥗🧩🧭🧹🪪🪷⏱⚙✅✨⭐'],EMR=new RegExp('('+EMO.join('|')+')\\uFE0F?(?:\\u200D💨)?','gu');
const em=h=>h.replace(/(<(?:textarea|option|title)\b[^>]*>[^<]*)|>([^<]+)/g,(m,no,t)=>no?m:'>'+t.replace(EMR,(_,e)=>`<e-m style="--x:${EMO.indexOf(e)}"></e-m>`));
const put=(id,html)=>{const e=$(id);if(e._h!==html){e._h=html;e.innerHTML=em(html);return true}};
const R={
inicio(){const h=new Date().getHours(),run=T?.end?agenda().find(i=>i.k===T.id):null,x=run||next(),b=notes('compras').length,q=notes('quehaceres').filter(o=>!o.f||days(o.f)<=1).length,c=sessionToday()||courses().find(c=>c.cur)||courses()[0];
 const ir=x&&(x.kind==='h'?`data-a="focus" data-id="${x.k}"`:x.kind==='c'?`data-go="cursos" data-cid="${x.c.id}"`:`data-a="dedit" data-id="${esc(x.clave)}"`),md='<span class="mds"><button class="md" data-a="dia">Mi día ›</button><button class="md" data-a="registro" data-f="todo">Registro ›</button></span>';
 put('ahora',(x?`<div class="now"><button class="nw" ${ir}>${x.h?`<img src="img/room/card-${x.h.room}${HAT}.webp" alt="">`:`<i style="background:${TC[x.tipo]||'var(--ai)'}">${x.kind==='c'?x.c.k[0]:x.tipo.split(' ')[0]}</i>`}<span><small>${run?'En curso':x.at==null?'Cuando puedas':(x.at<=NOW2()?'Ahora':'Sigue')+' · '+hhmm(x.at)}${x.min?' · '+durT(x.min):''}</small><b>${esc(x.n)}</b><small>${esc(x.tipo)}</small></span></button>${md}</div><button class="big" ${ir}${x.kind==='h'&&x.k!=='sueno'&&!run?' data-ya="1"':''}>${run?'Seguir':x.kind==='h'||x.kind==='c'?'Empezar':'Abrir'}</button>`:`<div class="now"><button class="nw" data-a="dia"><i>済</i><span><b>Todo cumplido</b><small>Descansa, te lo ganaste</small></span></button>${md}</div>`)+(h>=19?'<button class="ghost" data-go="reflexion">🌙 Cerrar el día</button>':''));
 put('chips',[['pizarra','🛒 '+b,'compras','data-list="compras"'],['pizarra','🧹 '+q,'quehaceres','data-list="quehaceres"'],['cursos','📚 '+esc(c.n),'sesión '+c.num,`data-cid="${c.id}"`]].map(([v,t,s,d])=>`<button class="card" data-go="${v}" ${d}><b>${t}</b>${s}</button>`).join(''));
 $('gear').classList.toggle('bad',!S.on||S.status==='key'||(S.on&&S.waiting>0));sceneNow()},
habitos(){const n=HABS.filter(h=>isOn(h.id)).length;$('cuenta').textContent=n+' de '+HABS.length;
 put('habs',HABS.map((x,i)=>{const on=isOn(x.id),w=water();return`<div class="card h${on?' on':''}" style="--c:${x.c};--d:${-i*.6}s"><button data-a="${x.id==='agua'?'agua':'focus'}" data-id="${x.id}"><img src="img/room/card-${x.room}${HAT}.webp" alt=""><b>${x.j} ${x.n}</b><small>${x.id==='agua'?w+' de 8 vasos':on?'Hecho hoy':x.id==='gym'?(enGym()?'Gym · s':'S')+'esión '+gymN()+' · '+(agenda().find(i=>i.k==='gym')?.min||hMin(x))+' min':hhmm(hAt(x))+' · '+durT(hMin(x))}</small><span class="wk">${[6,5,4,3,2,1,0].map(d=>`<i class="${(d?wasOn(x.id,plus(-d)):on)?'y':''}"></i>`).join('')}</span></button><button class="tick" data-a="tick" data-id="${x.id}" aria-pressed="${on}" aria-label="${x.n} hecho">${on?'済':'✓'}</button></div>`}).join(''))},
pizarra(){put('seg',LISTS.map(([k,t])=>`<button data-list="${k}" aria-pressed="${list===k}">${t}</button>`).join(''));
 const all=notes(list),show=all.slice(0,all.length>6?5:6);$('board').dataset.n=Math.min(all.length,5);
 put('board',show.map((o,i)=>`<button class="note" data-a="note" data-k="${o.k}" data-id="${esc(o.r.url)}" style="--p:${PIN[i%4]};--r:${[-2.5,2,1.5,-1.5,-1,2.5][i]}deg;--d:${i*50}ms"><img src="img/real/pin${i%4}.webp" alt="">${esc(o.t)}<small>${[o.x,when(o.f)].filter(Boolean).join(' · ')}</small></button>`).join('')+(all.length>6?`<button class="note" data-a="more" style="--p:#eee3cc;--r:1deg">+${all.length-5} más</button>`:'')||'<div class="empty">Nada pendiente 🐾</div>')},
cursos(){const L=courses();let c=L.find(x=>same(x.id,cid))||sessionToday()||L.find(x=>x.cur)||L[0];cid=c.id;const f=c.cur?.['date:Fecha:start'],k=get(ckey(c),[]),last=get('fin-'+TODAY+c.n,''),gpt=get('gpt-'+c.n,'');
 $('cseg').className='seg'+(L.length>4?' many':'');put('cseg',L.map(x=>`<button data-cid="${x.id}" aria-pressed="${same(x.id,c.id)}">${esc(x.n)}</button>`).join(''));
 const tot=Math.max(c.all.length,c.num),duda=c.cur?.Duda;
 put('course',`<header><i>${c.k}</i><div><h2>${esc(cap(title(c)))}</h2><small>${last?'済 '+esc(last):duda?esc(duda):esc(c.n)}</small></div><span class="d">${f?when(f):'libre'}<br>${c.seen} hechas</span></header><div class="prog"><u style="width:${(c.seen+k.length/STEPS.length)/tot*100}%"></u></div>
 <div class="checks">${STEPS.map((t,i)=>`<button data-a="check" data-i="${i}" aria-pressed="${k.includes(i)}">${t}</button>`).join('')}</div>
 <div class="acts">${gpt?`<a href="${esc(gpt)}" target="_blank" rel="noopener"><span>💬</span>Repasar</a>`:'<button data-a="gpt"><span>💬</span>Repasar</button>'}<button data-a="foto" data-page="${esc(c.cur?.url||'')}"><span>🖼</span>Foto</button><a href="${NP(c.cur&&/^[0-9a-f-]{32,36}$/i.test(c.cur.url)?c.cur.url:c.id)}" target="_blank" rel="noopener"><span>📓</span>Notion</a></div>
 <div class="two"><button class="big" data-a="fin">Terminé</button><button class="ghost" data-a="medias">A medias</button></div>`)},
libros(){const bk=get('book',{}),pg=S.habitRow()?.['📖 Páginas']||0,d=(n,h=46)=>`<img class="deco" style="--h:${h}%" src="img/decor/${n}.webp" alt="">`,o=(n,h)=>`<img class="obj" style="--h:${h}%" src="img/real/${n}.webp" alt="">`,
 b=(k,t,img,h,u,cl='')=>`<button class="bk ${cl}" style="--h:${h}%" data-a="libro" data-k="${k}" data-t="${esc(t)}" data-u="${esc(u)}" aria-label="${esc(t)}"><img src="${img}" alt="">${cl?'':`<small>${esc(t)}</small>`}</button>`,L=n=>`img/real/l-${n}.webp`,P=WEB+'biblioteca.html';
 $('pags').textContent=pg?pg+' págs hoy':'';
 put('shelf',`<div class="lv">${bk.cv?b('book',bk.t||'Mi libro',bk.cv,86,P,'tapa'):b('book',bk.t||'Mi libro',L('verde'),86,P)}${b('b','Japonés I',L('rojo'),78,P)}${b('b','Teoría musical',L('morado'),82,P)}${b('b','English Grammar',L('azul'),72,P)}${o('l-tres',76)}${d('bonsai',42)}</div>
 <div class="lv">${b('p','Folio · mis periódicos','img/real/folio.webp',84,PAPERS[0].url,'tapa ancho')}${b('p','Folio · mis periódicos','img/real/diario.webp',46,PAPERS[0].url,'ancho pila')}${d('daruma',34)}</div>
 <div class="lv">${b('v','Gestión TV',L('ocre'),84,YT+'@diariogestionTV')}${b('v','JapanesePod',L('rosa'),88,YT+'user/japanesepod101')}${b('v','BBC English',L('celeste'),80,YT+'user/bbclearningenglish')}${o('l-pila',30)}${d('maneki',46)}${d('jarron',52)}</div>`)},
reflexion(){const row=S.habitRow()||{};put('hanko',HABS.map((x,i)=>`<i class="${isOn(x.id)?'on':''}" style="--d:${i*80}ms" title="${x.n}">${isOn(x.id)?'済':x.j[0]}</i>`).join(''));
 put('moods',[['喜','Genial'],['良','Bien'],['並','Regular'],['難','Difícil']].map(([e,n])=>`<button data-a="animo" data-n="${n}" aria-pressed="${row['Ánimo']===S.MOOD[n]}"><span class="kj">${e}</span><small>${n}</small></button>`).join(''));
 const b=$('best');if(document.activeElement!==b&&!b._dirty)b.value=row['Lo mejor de hoy']||'';roomCat($('rcat'),'cierre')},
programar(){plan()},
seccion(){seccion()}};
for(const e of document.querySelectorAll('.tool,.mic,.mini,.round,.big,.ghost'))e.innerHTML=em('>'+e.innerHTML).slice(1);
function render(){R[view]?.();leaves();paintDia();syncDia()}
const ORDER=['inicio','habitos','pizarra','cursos','libros','reflexion','programar'];
const NAV=[['inicio','家','Inicio'],['habitos','習','Hábitos'],['pizarra','板','Pizarra'],['cursos','授','Cursos'],['libros','本','Libros'],['reflexion','省','Reflexión'],['programar','予','Programar']];
$('nav').innerHTML=NAV.filter(([v])=>v!=='programar').map(([v,j,n])=>`<button data-go="${v}"><b>${j}</b>${n}</button>`).join('');
const lugarDe=v=>v==='seccion'?1.5:ORDER.indexOf(v);
function go(v){if(v!==view)quitaRecibo();const d=lugarDe(v)-lugarDe(view);rec?.stop();view=v;document.body.classList.remove('quieto');clearTimeout(go.q);go.q=setTimeout(()=>document.body.classList.add('quieto'),650);document.body.dataset.view=v;const el=$(v);el.classList.remove('in-l','in-r');el.style.animation='';document.querySelectorAll('.s').forEach(s=>s.hidden=s.id!==v);if(d){void el.offsetWidth;el.classList.add(d>0?'in-l':'in-r')}
 document.querySelectorAll('nav button').forEach(b=>{if(b.dataset.go===(v==='seccion'?'habitos':v))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});if(v!=='reflexion'&&$('veil').hidden)stopRoom();render()}

/* gato grande de cada cuarto: turna tres actividades */
const SH={};const sheetImg=n=>SH[n]||(SH[n]=Object.assign(new Image,{src:`img/room/${n}${HAT}.webp`}));
let roomI=0,roomName='';function stopRoom(){clearInterval(roomI);roomI=0;roomName=''}
function roomCat(c,room){if(!c||(roomI&&roomName===room&&roomCat.c===c))return;stopRoom();roomName=room;roomCat.c=c;const t0=Date.now(),names=[room,room+'-b',room+'-c'];sheetImg(room);setTimeout(()=>names.forEach(sheetImg),1500);
 const draw=()=>{if(document.hidden)return;const T=Date.now()-t0;let im=sheetImg(names[(T/8000|0)%3]);if(!im.naturalWidth)im=sheetImg(room);if(!im.naturalWidth)return;const w=im.naturalWidth/4,n=room==='cierre'&&im===SH[room]?6:8,i=(T/(room==='gym'?170:260)|0)%n,g=c.getContext('2d');g.clearRect(0,0,720,720);g.drawImage(im,i%4*w,(i/4|0)*w,w,w,0,0,720,720)};draw();roomI=setInterval(draw,90)}

/* ---------- isla: hora, lugar y clima reales ---------- */
const PLACES=[['fuji','富士山 Fuji'],['machu','Machu Picchu'],['tokio','東京 Tokio'],['titi','Titicaca'],['huasca','Huascarán'],['apu','Apurímac']];
let place=get('isla',0)%PLACES.length,wx=null,ready3d=false;
const SKY={dawn:['#b9c4ee','#fbdcd2'],day:['#b5d6f4','#f6efe2'],dusk:['#8f8fc8','#ffc9a0'],night:['#141c3f','#2c4670']};
function sceneNow(){const n=new Date(),h=n.getHours()+n.getMinutes()/60,ph=h<5.5?'night':h<8?'dawn':h<16.75?'day':h<19?'dusk':'night';let[a,c]=SKY[ph],sky=wx?.sky||'clear';
 if(sky==='hot'&&ph!=='night'){a='#8ec9f0';c='#ffd9a0'}else if(sky!=='clear'&&ph!=='night'){a=sky==='storm'?'#7f8aa3':'#aab6c8';c=sky==='snow'?'#eef2f7':'#d9dee4'}
 const k=$('card');k.style.background=`linear-gradient(${a},${c})`;k.style.setProperty('--t',ph==='night'||sky==='storm'?'#f4f6fc':'#1d2a44');document.querySelector('meta[name=theme-color]')?.setAttribute('content',a);
 $('temp').classList.toggle('hola',!wx);$('temp').textContent=wx?wx.temp+'°':h<12?'おはよう':h<19?'こんにちは':'こんばんは';$('wx').textContent=wx?`${wx.city} · ${wx.text}`:'Buscando tu clima…';$('place').textContent='⛩ '+PLACES[place][1];
 if(ready3d)window.ippo3d.set(h,sky,PLACES[place][0],wx?.temp??20)}
window.ippoReady=()=>{ready3d=true;document.body.classList.add('lista');$('wait').hidden=true;sceneNow()};
const WMO=c=>c>=95?'storm':(c>=71&&c<=77)||c===85||c===86?'snow':c>=51?'rain':c===45||c===48?'fog':c>=2?'cloud':'clear';
const MET=s=>/thunder/.test(s)?'storm':/snow|sleet/.test(s)?'snow':/rain|drizzle/.test(s)?'rain':/fog/.test(s)?'fog':/^(cloudy|partlycloudy)/.test(s)?'cloud':'clear',WET=['rain','storm','snow'];
const LIMA={latitude:-12.15,longitude:-76.97};let here=null;
const locate=()=>new Promise(r=>{if(!navigator.geolocation)return r(LIMA);navigator.geolocation.getCurrentPosition(p=>r(p.coords),()=>r(LIMA),{timeout:8000,maximumAge:9e5})});
const getJSON=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.json()});
async function openMeteo(la,lo){const j=await getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code,precipitation&hourly=precipitation_probability,precipitation&forecast_hours=4&timezone=auto`),h=j.hourly||{},s=(h.precipitation||[]).findIndex((mm,i)=>i>0&&mm>=.5&&h.precipitation_probability[i]>=50),w=WMO(j.current.weather_code),mm=j.current.precipitation;
 return{temp:j.current.temperature_2m,sky:mm>=.3?(WET.includes(w)?w:'rain'):WET.includes(w)?'cloud':w,soon:s<0?null:new Date(h.time[s])}}
async function metNo(la,lo){const j=await getJSON(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${la}&lon=${lo}`),ts=j.properties.timeseries.filter(t=>new Date(t.time)>Date.now()-36e5).slice(0,4),wet=ts.slice(1).find(t=>t.data.next_1_hours?.details.precipitation_amount>=.5),ya=ts[0].data.next_1_hours?.details.precipitation_amount||0,w=MET(ts[0].data.next_1_hours?.summary.symbol_code||'');
 return{temp:ts[0].data.instant.details.air_temperature,sky:WET.includes(w)&&ya<.3?'cloud':w,soon:wet?new Date(wet.time):null}}
async function weather(){try{here=await locate();const la=here.latitude.toFixed(2),lo=here.longitude.toFixed(2),got=(await Promise.allSettled([openMeteo(la,lo),metNo(la,lo)])).filter(x=>x.status==='fulfilled').map(x=>x.value);if(!got.length)throw 0;
  const s=(got.every(g=>WET.includes(g.sky))?got[0]:got.find(g=>!WET.includes(g.sky))).sky,soon=got.every(g=>g.soon)?got.map(g=>g.soon).sort((a,b)=>a-b)[0]:null,temp=Math.round(got.reduce((a,g)=>a+g.temp,0)/got.length),near=Math.hypot(la-LIMA.latitude,lo-LIMA.longitude)<.45;
  wx={temp,sky:temp>=28&&(s==='clear'||s==='cloud')?'hot':s,city:near?'Lima':'Tu ubicación',text:WET.includes(s)?(s==='snow'?'nieva':'llueve ahora'):soon?`lluvia hacia las ${soon.getHours()}:00`:(temp>=25?'hace calor':{clear:'despejado',cloud:'nublado',fog:'neblina'}[s])}}
 catch(e){if(!wx)$('wx').textContent='Sin clima por ahora'}if(view==='inicio')sceneNow()}

/* ---------- calendario tipo almanaque ---------- */
const WJ=['日','月','火','水','木','金','土'],easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b/4|0,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c/4|0,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return S.add(`${y}-${String(n/31|0).padStart(2,'0')}-${String(n%31+1).padStart(2,'0')}`,0)};
const FIX={'01-01':'Año Nuevo','05-01':'Día del Trabajo','06-07':'Batalla de Arica','06-29':'San Pedro y San Pablo','07-23':'Fuerza Aérea del Perú','07-28':'Fiestas Patrias','07-29':'Fiestas Patrias','08-06':'Batalla de Junín','08-30':'Santa Rosa de Lima','10-08':'Combate de Angamos','11-01':'Todos los Santos','12-08':'Inmaculada Concepción','12-09':'Batalla de Ayacucho','12-25':'Navidad'};
const holi=f=>{const e=easter(+f.slice(0,4));return f===S.add(e,-3)?'Jueves Santo':f===S.add(e,-2)?'Viernes Santo':FIX[f.slice(5)]||''};
const moon=f=>['🌑','🌒','🌓','🌔','🌕','🌖','🌗','🌘'][Math.round((((D(f)-Date.UTC(2000,0,6,18,14))/864e5)%29.530588+29.530588)%29.530588/29.530588*8)%8];
const red=f=>D(f).getDay()===0||!!holi(f);
function leaves(){const n=dated().filter(o=>o.d<=TODAY).length,h=`<button class="leaf${red(TODAY)?' red':''}" data-a="dia" aria-label="Abrir mi día. ${n} pendientes"><i>${fmt(TODAY,{month:'short'}).replace('.','').toUpperCase()}</i><b>${D(TODAY).getDate()}</b><em>${WJ[D(TODAY).getDay()]} ${fmt(TODAY,{weekday:'short'}).replace('.','')}</em>${n?`<u>${n}</u>`:''}</button>`;document.querySelectorAll('.lf').forEach(e=>{if(e._h!==h){e._h=h;e.innerHTML=h}})}
let sel=TODAY,mon=TODAY.slice(0,8)+'01';
const tearHTML=f=>`<header>${fmt(f,{month:'long'})} · ${D(f).getFullYear()}</header><b>${D(f).getDate()}</b><span>${WJ[D(f).getDay()]}曜日 · ${fmt(f,{weekday:'long'})}</span><small>${D(f).getFullYear()>2018?'令和'+(D(f).getFullYear()-2018)+'年':''} ${moon(f)}</small>`;
function calendar(){sel=TODAY;mon=TODAY.slice(0,8)+'01';$('koyomi').innerHTML=`<div class="scroll" role="dialog" aria-label="Calendario"><div class="rod"></div><div class="paper"><div class="day"><div class="tear" id="tear"></div><div class="ag" id="ag"></div></div><div class="mh"><button data-a="mes" data-d="-1" aria-label="Mes anterior">‹</button><b id="mt"></b><button data-a="mes" data-d="1" aria-label="Mes siguiente">›</button></div><div class="grid" id="grid"></div><p class="ley">${[['#3f7d55','Quehacer'],['#d9822b','Compra'],['#c4473a','Pago'],['#2f5478','Curso'],['#7a5bb5','Google'],['#d0562f','Gym']].map(([c,n])=>`<span><u style="--k:${c}"></u>${n}</span>`).join('')}<span><u class="hb"></u>Hábitos</span></p><div class="two"><button class="big" data-a="cprog">＋ Programar</button><button class="ghost" data-a="ccal">Cerrar</button></div></div><div class="rod"></div></div>`;$('koyomi').hidden=false;cargado='';paintCal();
 const t=$('tear');let y=0,x=0;t.onpointerdown=e=>{y=e.clientY;x=e.clientX;t.setPointerCapture(e.pointerId)};t.onpointerup=e=>{const dy=e.clientY-y,dx=e.clientX-x;if(Math.abs(dy)<12&&Math.abs(dx)<12)pickDay(S.add(sel,1));else pickDay(S.add(sel,dy>20||dx<-20?1:-1))}}
function paintCal(){const ev=global(),t=$('tear'),L=ev.filter(o=>sel===TODAY?o.d<=TODAY:o.d===sel).sort((a,b)=>a.f.localeCompare(b.f)),f=holi(sel);t.innerHTML=tearHTML(sel);t.classList.toggle('red',red(sel));
 $('ag').innerHTML=em('<button data-a="dver"><span>📖 Ver el día completo</span></button>'+(f?`<p class="fer">🎌 ${f}</p>`:'')+(L.map(o=>`<button data-a="${o.k==='v'?'dver':'cdone'}" data-k="${o.k}" data-id="${esc(o.r.url)}"><i style="font-style:normal">${o.e}</i><span>${esc(o.t)}${o.x?' · '+esc(o.x):''}${o.f.length>10?' · '+when(o.f).split(' ').pop():o.d<TODAY?' · atrasado':''}</span></button>`).join('')||(f?'':'<p>Sin pendientes 🌸</p>')));
 $('mt').textContent=cap(fmt(mon,{month:'long',year:'numeric'}));const y=+mon.slice(0,4),m=+mon.slice(5,7)-1,first=(new Date(y,m,1).getDay()+6)%7,n=new Date(y,m+1,0).getDate();
 $('grid').innerHTML=[1,2,3,4,5,6,0].map((d,i)=>`<span class="${d?'':'red'}">${'LMMJVSD'[i]} ${WJ[d]}</span>`).join('')+'<i></i>'.repeat(first)+Array.from({length:n},(_,i)=>{const d=mon.slice(0,8)+String(i+1).padStart(2,'0'),k=[...new Set(ev.filter(o=>o.d===d).map(o=>COLK[o.e]))];return`<button data-a="cday" data-f="${d}" style="--h:${Math.round(nHab(d)/HABS.length*42)}%" class="${red(d)?'red ':''}${d===TODAY?'hoy ':''}${d===sel?'sel':''}">${i+1}${k.length?`<i>${k.map(c=>`<u style="--k:${c}"></u>`).join('')}</i>`:''}</button>`}).join('');if(cargado!==mon){cargado=mon;S.loadDia(mon.slice(0,8)+'15',18)}}
let cargado='';
function pickDay(f){if(f===sel)return;const t=$('tear');if(!still){const o=t.cloneNode(true);o.removeAttribute('id');o.classList.add('off');t.parentNode.prepend(o);o.onanimationend=()=>o.remove()}sel=f;mon=f.slice(0,8)+'01';paintCal()}
function closeCal(){const s=$('koyomi').firstElementChild;if(!s||$('koyomi').hidden)return;s.classList.add('up');setTimeout(()=>{$('koyomi').hidden=true;$('koyomi').innerHTML=''},still?0:260)}

/* ---------- voz ---------- */
let rec=null;
function dictate(btn,area){if(rec)return rec.stop();
 if(S.on&&navigator.onLine&&window.MediaRecorder&&navigator.mediaDevices?.getUserMedia)return grabar(btn,area);
 dictaNav(btn,area)}
/* un solo botón: Empezar → Terminar. Se ve (y vibra) cuándo está grabando y cuándo se apagó */
function micUI(b,e){b.dataset.o??=b.innerHTML;b.classList.toggle('rec',e==='on');b.classList.toggle('espera',e==='abre'||e==='fin');b.setAttribute('aria-pressed',e==='on');b.innerHTML={abre:'Abriendo…',on:'<s></s>Terminar',fin:'Escribiendo…'}[e]||b.dataset.o}
function apagado(p,t='Micrófono apagado ✓'){p.dataset.e='off';p.querySelector('b').textContent=t;p.querySelector('.ondas')?.remove();setTimeout(()=>p.remove(),3500)}
function panelVoz(btn,area){document.querySelectorAll('.voz').forEach(e=>e.remove());const p=document.createElement('div');p.className='voz';p.setAttribute('role','status');p.innerHTML='<b></b><span class="ondas">'+'<i></i>'.repeat(28)+'</span><em>0:00</em>';
 (btn.closest('#sheet')?area:btn.closest('.washi')||area).insertAdjacentElement('beforebegin',p);return p}
async function grabar(btn,area){let st,cancel=false,abierto;const abre=new Promise(r=>abierto=r),yo=rec={stop:()=>{cancel=true;return abre}};
 const p=panelVoz(btn,area);p.dataset.e='abre';p.querySelector('b').textContent='Abriendo el micrófono…';micUI(btn,'abre');
 const suelta=t=>{if(rec===yo)rec=null;micUI(btn,'off');apagado(p,t);abierto()};
 try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){suelta('No se pudo abrir el micrófono');toast('Permite el micrófono para Ippo');return area.focus()}
 if(cancel||!area.isConnected){st.getTracks().forEach(t=>t.stop());return suelta()}
 const AC=window.AudioContext||window.webkitAudioContext,cx=new AC(),an=cx.createAnalyser();an.fftSize=1024;cx.createMediaStreamSource(st).connect(an);cx.resume?.();
 const tipo=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t)),bars=[...p.querySelectorAll('i')],data=new Float32Array(an.fftSize),t0=Date.now();
 const niv=bars.map(()=>[.12,false]);let mr,voz=false,desde=0,ultima=0,piso=.01,cola=Promise.resolve(),pend=0,fallas=0,parado=false,fin;const hecho=new Promise(r=>fin=r);
 const estado=()=>{const habla=Date.now()-ultima<350;p.dataset.e=parado?'esc':habla?'voz':'sil';p.querySelector('b').textContent=fallas?'Sin señal, reintento':parado?'Micrófono apagado · escribiendo lo último…':habla?'GRABANDO · te oigo':'GRABANDO · habla'};
 const escribe=t=>{if(!t)return;area.value=(area.value?area.value.trimEnd()+' ':'')+t;area.scrollTop=area.scrollHeight;area.dispatchEvent(new Event('input',{bubbles:true}))};
 const manda=crudo=>{pend++;cola=cola.then(async()=>{const blob=await aWav(cx,crudo);for(let n=0;n<4;n++){try{escribe(await S.voz(blob,area.value));fallas=0;pend--;return}catch(e){fallas++;await new Promise(r=>setTimeout(r,1500*(n+1)))}}pend--;fallas=0;toast('Un trozo no se escribió: repítelo')})};
 const nuevo=()=>{const partes=[],m=mr=new MediaRecorder(st,{mimeType:tipo,audioBitsPerSecond:32000});voz=false;desde=Date.now();m.ondataavailable=e=>e.data.size&&partes.push(e.data);m.onstop=()=>{if(m.voz&&partes.length)manda(new Blob(partes,{type:tipo.split(';')[0]}));if(parado)cola.then(cierra)};m.start()};
 const corta=()=>{mr.voz=voz;mr.stop()};
 const lazo=setInterval(()=>{an.getFloatTimeDomainData(data);let q=0;for(const v of data)q+=v*v;const n=Math.sqrt(q/data.length),ahora=Date.now();piso=Math.min(piso*1.01+.0001,Math.max(.003,n));const hay=n>Math.max(.014,piso*2.4);if(hay){voz=true;ultima=ahora}
  niv.push([Math.min(1,.12+n*9),hay]);niv.shift();bars.forEach((b,i)=>{b.style.transform=`scaleY(${niv[i][0]})`;b.className=niv[i][1]?'on':''});
  const s=(ahora-t0)/1000|0;p.querySelector('em').textContent=(s/60|0)+':'+String(s%60).padStart(2,'0');estado();
  const largo=ahora-desde;if((voz&&largo>1400&&ahora-ultima>380)||largo>5000){corta();nuevo()}
  if(!area.isConnected||s>600||(ahora-Math.max(ultima,t0))>45000)yo.stop()},80);
 function cierra(){clearInterval(lazo);st.getTracks().forEach(t=>t.stop());micUI(btn,'off');apagado(p);cx.close();if(rec===yo)rec=null;area.dispatchEvent(new Event('change',{bubbles:true}));fin()}
 yo.stop=()=>{if(!parado){parado=true;clearInterval(lazo);st.getAudioTracks().forEach(t=>t.enabled=true);estado();micUI(btn,'fin');navigator.vibrate?.([20,70,20]);corta()}return hecho};
 nuevo();micUI(btn,'on');estado();navigator.vibrate?.(30);abierto()}
/* cada trozo va como WAV de 16 kHz: se entiende igual venga de Android o del iPad */
async function aWav(cx,blob){try{const d=await cx.decodeAudioData(await blob.arrayBuffer()),x=d.getChannelData(0),paso=d.sampleRate/16000,n=Math.floor(x.length/paso),v=new DataView(new ArrayBuffer(44+n*2)),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 for(let i=0;i<n;i++){const a=Math.floor(i*paso),b=Math.max(a+1,Math.floor((i+1)*paso));let t=0;for(let j=a;j<b;j++)t+=x[j]||0;v.setInt16(44+i*2,Math.max(-1,Math.min(1,t/(b-a)))*32767,true)}return new Blob([v.buffer],{type:'audio/wav'})}catch(e){return blob}}
/* sin conexión con Notion: el dictado del propio navegador */
function dictaNav(btn,area){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const kb=()=>{area.focus();toast('Usa el micrófono del teclado')};if(!SR)return kb();
 let fin=false,r,listo;const p=panelVoz(btn,area),hecho=new Promise(x=>listo=x),yo=rec={stop:()=>{fin=true;r.stop();return hecho}};p.querySelector('.ondas').remove();p.querySelector('em').remove();p.querySelector('b').textContent='GRABANDO · habla';p.dataset.e='voz';
 const oye=()=>{const base=area.value?area.value.trimEnd()+' ':'';let algo=false,mal=false;r=new SR;r.lang='es-PE';r.interimResults=true;r.continuous=OS!=='android';
  r.onresult=e=>{algo=true;area.value=base+[...e.results].map(r=>r[0].transcript).join(' ');area.scrollTop=area.scrollHeight;area.dispatchEvent(new Event('input',{bubbles:true}))};
  r.onerror=e=>{if(e.error==='no-speech')return;mal=true;if(e.error!=='aborted')kb()};
  r.onend=()=>{if(algo&&!mal&&!fin&&area.isConnected&&!document.hidden){try{return oye()}catch(e){}}micUI(btn,'off');apagado(p);rec=null;area.dispatchEvent(new Event('change',{bubbles:true}));listo()};r.start()};
 try{oye();micUI(btn,'on')}catch(e){rec=null;p.remove();kb()}}
/* fechas habladas: hoy, mañana, el lunes, el 5 de enero */
const DN=['lunes','martes','mi[eé]rcoles','jueves','viernes','s[aá]bado','domingo'],RR=['MO','TU','WE','TH','FR','SA','SU'],MN=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','sep?tiembre','octubre','noviembre','diciembre'],DD=`(${DN.join('|')})s?`;
const dnum=w=>DN.findIndex(x=>new RegExp('^'+x+'s?$','i').test(w)),wd=f=>(D(f).getDay()+6)%7;
function fecha(t){let m;const cut=x=>t.replace(x,' ');
 if(m=t.match(new RegExp(`(para |desde |a partir de |del? )*(el )?(d[ií]a )?\\b(\\d{1,2}) de (${MN.join('|')})( del? (\\d{4}))?`,'i'))){const mo=MN.findIndex(x=>new RegExp('^'+x+'$','i').test(m[5])),mk=y=>`${y}-${String(mo+1).padStart(2,'0')}-${String(m[4]).padStart(2,'0')}`;let f=mk(m[7]||NOW.getFullYear());if(!m[7]&&f<TODAY)f=mk(NOW.getFullYear()+1);if(+m[4]>=1&&+m[4]<=31&&S.add(f,0)===f)return{f,t:cut(m[0])}}
 if(m=t.match(/(para )?\bpasado mañana\b/i))return{f:plus(2),t:cut(m[0])};
 if(m=t.match(/(de |por |en )?(la |para |desde )?(el día de )?\bmañana\b/i)){if(!/\bla\s/i.test(m[0]))return{f:plus(1),t:cut(m[0])};t=/^(de|por|en)/i.test(m[0])?cut(m[0]):t}
 if(m=t.match(/(para )?\bhoy\b/i))return{f:TODAY,t:cut(m[0])};
 if(m=t.match(new RegExp(`(para |desde )?(el |este |pr[oó]ximo )+${DD}(?![a-zñ])`,'i'))){const i=dnum(m[3]);return{f:plus((i-wd(TODAY)+7)%7||7),t:cut(m[0])}}
 return{f:null,t}}
/* «comprar arroz y huevos; mañana lavar ropa» -> notas sueltas */
function parse(text){const out=[];let l=null,f=null;
 for(const part of text.split(/[,;\n]+|\.(?!\d)|\s+(?:y|e)\s+|\s+luego\s+|\s+también\s+/i)){let p=part.trim();if(!p)continue;const d=fecha(' '+p+' ');if(d.f){f=d.f;p=d.t.trim()}
  const V='(tengo que |hay que |voy a |quiero |necesito |debo )?';let m;
  if(/\bcompr(ar|a|o)\b/i.test(p)){l='compras';p=p.replace(new RegExp(V+'compr(ar|a|o)\\b','i'),'')}else if(/\bpag(ar|o)\b/i.test(p)){l='pagos';p=p.replace(new RegExp(V+'pag(ar|o)\\b','i'),'')}else if(/^\s*(tengo que|hay que|voy a|debo|lavar|barrer|trapear|cocinar|limpiar|ordenar|recoger|llamar|enviar|sacar|llevar|arreglar|hacer|ir )/i.test(p)){l='quehaceres';p=p.replace(/^\s*(tengo que|hay que|voy a|debo)\s+/i,'')}
  const L=l||list;let x=null;if(L==='pagos'&&(m=p.match(/(?:s\/\s*)?(\d+(?:[.,]\d+)?)\s*(?:soles)?/i))){x=parseFloat(m[1].replace(',','.'));p=p.replace(m[0],'').replace(/\s(de|por)\s*$/i,'')}
  p=p.replace(/\s+/g,' ').replace(/^(el|la|los|las) (?=\S)/i,'').trim();if(p.length>1)out.push({l:L,t:cap(p),f,x})}
 return out}
const addNote=o=>o.l==='pagos'?S.addPay(o.t,o.x,o.f||TODAY):S.addTask(o.t,o.l==='compras'?'🛒 Compra':'✅ Tarea',o.f||(o.l==='compras'?null:TODAY));

/* ---------- programar ---------- */
const hhmm=v=>String(v/60|0).padStart(2,'0')+':'+String(v%60).padStart(2,'0');
function evento(text){let t=' '+text.trim()+' ',days=[],a=null,b=null,n=null,m,dur=null;const cut=x=>t=t.replace(x,' ');
 if(m=t.match(/(\d{1,2})\s+(sesiones|clases)/i)){n=Math.min(40,+m[1]);cut(m[0])}
 if(m=t.match(/todos los d[ií]as|cada d[ií]a|diario|a diario/i)){days=[0,1,2,3,4,5,6];cut(m[0])}
 else if(m=t.match(new RegExp(`(de |del )?${DD} (?:a|al|hasta el) ${DD}(?![a-zñ])`,'i'))){for(let i=dnum(m[2]);;i=(i+1)%7){days.push(i);if(i===dnum(m[3]))break}cut(m[0])}
 else if(m=t.match(new RegExp(`(?:\\b(?:los|cada|todos los)\\s+)${DD}(?:\\s*(?:,|y)\\s*(?:los )?${DD}(?![a-zñ]))*|${DD}(?:\\s*(?:,|y)\\s*${DD}(?![a-zñ]))+`,'i'))||n&&(m=t.match(new RegExp(DD+'(?![a-zñ])','i')))){days=[...new Set(m[0].match(new RegExp(DD+'(?![a-zñ])','gi')).map(dnum))].sort();cut(m[0])}
 if(m=t.match(/(?:\b(?:por|durante|unas?|unos)\s+)?\b(\d{1,3}|una|media)\s*(horas?|hrs?|h|minutos?|min)(\s+y\s+media)?(?![a-zñ])/i)){const q=m[1]==='media'?.5:+m[1]||1,x=/^h/i.test(m[2])?q*60+(m[3]?30:0):q;if(!/\blas?\s*$/i.test(t.slice(0,m.index))&&x>=1&&x<=720){dur=x;cut(m[0])}}
 const H='(\\d{1,2})(?::(\\d\\d)| y (media))?',P='(?:\\s*(de la mañana|de la tarde|de la noche|a\\.?\\s?m\\.?|p\\.?\\s?m\\.?)(?![a-zñ]))?';
 const hm=(h,mm,half,p)=>{h=+h;if(p&&/tarde|noche|^p/i.test(p)&&h<12)h+=12;if(p&&/mañana|^a/i.test(p)&&h===12)h=0;return h>23?null:h*60+(half?30:+mm||0)};
 if(m=t.match(new RegExp(`\\b(?:de|desde)\\s+(?:las?\\s+)?${H}${P}\\s+(?:a|hasta)\\s+(?:las?\\s+)?${H}${P}(?! de (?:${MN.join('|')}))`,'i'))){a=hm(m[1],m[2],m[3],m[4]||m[8]);b=hm(m[5],m[6],m[7],m[8]||m[4]);if(a!=null&&b!=null&&b<=a&&!m[4]&&b+720<1440)b+=720;cut(m[0])}
 else if(m=t.match(new RegExp(`\\ba\\s+las?\\s+${H}${P}`,'i'))){a=hm(m[1],m[2],m[3],m[4]);cut(m[0])}
 const d=fecha(t);t=d.t;let date=d.f;if(a!=null&&(b==null||b<=a))b=Math.min(a+(dur||60),1439);if(a!=null)dur=dur||b-a;
 if(!date){date=TODAY;if(!days.length&&a!=null&&a<NOW2())date=plus(1)}if(days.length)while(!days.includes(wd(date)))date=S.add(date,1);
 t=t.replace(/\b(programa(r|me)?|agenda(r|me)?|recu[eé]rdame|quiero|crea(r)?( un h[aá]bito)?( de)?)\b/gi,' ');
 let kind='t',x=null;const c=courses().find(c=>new RegExp('(^|[^a-záéíóú])'+c.n.replace(/\./g,'\\.')+'($|[^a-záéíóú])','i').test(t));
 if(/\bcompr(ar|a)\b/i.test(t)){kind='b';t=t.replace(/\bcompr(ar|a)\b/i,'')}else if(/\bpag(ar|o)\b/i.test(t)){kind='p';t=t.replace(/\bpag(ar|o)\b/i,'');if(m=t.match(/s\/\s*(\d+(?:[.,]\d+)?)/i)||t.match(/(\d+(?:[.,]\d+)?)\s*soles/i)||t.match(/(\d+(?:[.,]\d+)?)/)){x=parseFloat(m[1].replace(',','.'));t=t.replace(m[0],'')}}else if(c)kind='c';
 let name=t.replace(/[,;]/g,' ').replace(/\s+/g,' ').replace(/^[\s.]+|[\s.]+$/g,'');while(/\s(de|el|los|a|y|desde|para|por)$/i.test(name))name=name.replace(/\s\S+$/,'');
 name=name.trim();let h=null,gym=false;
 if(kind==='t'){const no=/\bno (voy|ir[eé]|puedo)( a)?( ir)? al (gym|gimnasio)/i.test(name);gym=!no&&/(^|\b(al|voy|toca|hacer) )(gym|gimnasio)(?![a-zñ])/i.test(name);
  const id=gym||no?'gym':Object.keys(HRE).find(k=>HRE[k].test(name));h=id&&habsOf(date).find(x=>x.id===id)||null;if(h){kind='h';name=gym?'Gym':h.n;if(!gym&&a==null&&dur==null&&!days.length&&id!=='gym'){h=null;kind='t'}}}
 return{n:cap(name),days,date,a,b,kind,x,c,count:n,h,gym,dur}}
/* si lo que dices es uno de tus hábitos, cambia el hábito de ese día en vez de crear otra cosa */
const HRE={sueno:/^(dormir|sue[ñn]o|acostarme)$/i,gestion:/^(leer |revisar )?(el |los |mis? )?(peri[oó]dicos?|diarios?|noticias)$/i,libro:/^(leer|lectura)( (un |el |mi )?libro)?$/i,espiritu:/^(orar|oraci[oó]n|esp[ií]ritu|meditar)$/i,gym:/^(hacer )?(ejercicios?|rutina)( en (la |mi )?casa)?$/i,ingles:/^(practicar |estudiar )?ingl[eé]s$/i,japones:/^(practicar |estudiar )?japon[eé]s$/i};
const siempreH=e=>e.kind==='h'&&e.days.length===7&&!e.gym;
/* dónde queda cada cosa */
const inNotion=e=>e.kind==='h'?true:e.kind==='c'?(e.days.length?!!e.count:true):e.days.length<=1;
const inCal=e=>e.a!=null||e.days.length>0||e.kind==='c'||e.kind==='h';
function plan(){const v=$('ptxt').value;if(!v.trim())return put('plan','<b>¿Qué programamos?</b><div class="ex">'+[['🏋️ Gym','Mañana voy al gym a las 9 de la mañana'],['📚 SIGA','SIGA lunes y miércoles a las 8 de la noche, 12 sesiones'],['🪪 DNI','Recoger DNI mañana a las 10'],['💳 Pago','Pagar internet 89 soles el 5 de enero']].map(([l,x])=>`<button data-a="ej" data-t="${x}">${l}</button>`).join('')+'</div>');
 const e=evento(v);put('plan',`<b>${esc(e.n||'Sin nombre')}${e.x!=null?' · S/\u00a0'+e.x:''}</b><div class="hr">${e.a==null?(e.days.length?'—':e.dur?e.dur+' min':fmt(e.date,{day:'numeric',month:'short'})):hhmm(e.a)+'–'+hhmm(e.b)}</div>`+(e.days.length?`<div class="week">${'LMMJVSD'.split('').map((d,i)=>`<i class="${e.days.includes(i)?'on':''}">${d}</i>`).join('')}</div><small>desde ${fmt(e.date,{weekday:'short',day:'numeric',month:'short'})}${e.count?' · '+e.count+' sesiones':''}</small>`:`<small>${fmt(e.date,{weekday:'long',day:'numeric',month:'long'})}</small>`)+(e.kind==='h'?`<small>${siempreH(e)?'Tu hábito queda así todos los días':e.gym?'En lugar de tu ejercicio en casa':'Cambia tu hábito solo ese día'}</small>`:'')+`<div class="dest">${inNotion(e)?`<i>📓 ${{h:'Mi día',t:'Quehaceres',b:'Compras',p:'Pagos',c:'Sesiones'}[e.kind]}</i>`:''}${inCal(e)?'<i>📅 Google Calendar</i>':''}</div>`)}
function gcal(e){const ymd=f=>f.replace(/-/g,''),d=e.a==null?ymd(e.date)+'/'+ymd(S.add(e.date,1)):`${ymd(e.date)}T${hhmm(e.a).replace(':','')}00/${ymd(e.date)}T${hhmm(e.b).replace(':','')}00`,q=new URLSearchParams({action:'TEMPLATE',text:e.n||'Pendiente',dates:d,ctz:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Lima'});if(e.days.length)q.set('recur','RRULE:FREQ=WEEKLY;BYDAY='+e.days.map(i=>RR[i]).join(',')+(e.count?';COUNT='+e.count:''));return'https://calendar.google.com/calendar/render?'+q}
const offs=()=>{const o=-new Date().getTimezoneOffset(),a=Math.abs(o);return(o<0?'-':'+')+hhmm(a)};
function saveEvent(e){const f=e.date+(e.a!=null?`T${hhmm(e.a)}:00${offs()}`:'');
 if(e.kind==='h'){const h=e.h,at=e.a??hAt(h),min=e.dur||(e.gym?60:hMin(h));if(siempreH(e))return S.saveDia([{clave:'base|'+bkey(h.id),n:h.n,tipo:TIPO.base,f:stampOf('2000-01-01',at),min,hecho:false}]);
  const L=[];for(let i=0,d=e.date;i<(e.days.length?28:1);i++,d=S.add(d,1))if((!e.days.length||e.days.includes(wd(d)))&&habsOf(d).some(x=>x.id===h.id))L.push({clave:d+'|'+h.id,n:e.n,tipo:TIPO.h,f:stampOf(d,at),min,hecho:d===TODAY&&isOn(h.id)});return S.saveDia(L)}
 if(e.kind==='c'){if(!inNotion(e))return;let d=e.date;const base=e.c.all.length;for(let i=0;i<(e.count||1);i++){S.addClass(`${e.c.n} · sesión ${base+i+1}`,e.c.id,d+f.slice(10));do d=S.add(d,1);while(e.days.length&&!e.days.includes(wd(d)))}}
 else if(inNotion(e)){if(e.kind==='p')S.addPay(e.n||'Pago',e.x,e.date);else S.addTask(e.n||'Pendiente',e.kind==='b'?'🛒 Compra':'✅ Tarea',f,e.days.length===1)}}
const pedido=t=>`Ayúdame a programar esto: «${t}». Hoy es ${TODAY}. Usa mi Google Calendar para los horarios (con aviso) y mi Notion para lo demás: tareas y compras en «Mis pendientes» (Qué, Tipo, Fecha), pagos en «Mis pagos» y sesiones de cursos en «Mis clases» (Clase, Curso, Fecha). Si algo no está claro, pregúntame. Muéstrame el plan en una lista corta y espera mi OK antes de crear nada.`;

/* ---------- hojas ---------- */
const b64=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))),unb64=x=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
const listas=m=>{if(!Array.isArray(m))return;const have=musica(),ids=have.map(x=>x[1]);set('musica',[...have,...m.filter(x=>Array.isArray(x)&&LISTA.test(x[1])&&!ids.includes(x[1])).map(x=>[String(x[0]).slice(0,24),x[1]])].slice(0,12))};
/* conectar sin escribir claves: el equipo que ya tiene la llave muestra un QR y el otro lo escanea (#mio=…, no viaja por la red) */
const SOLA=()=>matchMedia('(display-mode:standalone)').matches||!!navigator.standalone,url64=o=>b64(o).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
let par=null;
function mio(){const h=location.hash;if(!h.startsWith('#mio='))return false;window.history.replaceState(null,'',location.pathname);let o;try{o=unb64(h.slice(5))}catch(e){return false}listas(o.m);
 if(S.on&&!o.c){if(o.q)qrSheet();else if(!SOLA()&&o.k)instalar();return!SOLA()&&!!(o.q||o.k)}
 if(/^https:\/\/[\w.-]+\.workers\.dev$/.test(o.u))set('puente',o.u);
 if(o.q){sheet('<h2>Aquí no está tu conexión</h2><p class="t">Abre este enlace en el Chrome de tu laptop, donde ya usabas tu página de hábitos.</p><button class="ghost" data-a="con">Escribir la llave a mano</button>');return true}
 if(o.u&&o.k){par=[o.u,o.k];if(SOLA())return S.connect(...par),true;sheet('<h2>Conectar este equipo</h2><p class="t">Todo lo que marques aquí se guardará en tu Notion.</p><button class="big" data-a="unir">🔗 Conectar</button>');return true}
 if(o.u&&o.c){parear(o);return true}
 connForm();return true}
/* enlace temporal: el puente cambia el pase (vence solo) por la conexión de este equipo */
async function parear(o){sheet('<h2>Conectando…</h2><p class="t">Un momento.</p>');
 try{const r=await fetch(o.u+'/parear',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({c:o.c})}),j=await r.json().catch(()=>({}));
  if(!r.ok||!j.key){sheet(`<h2>${r.status===410?'El enlace ya venció':'No se pudo conectar'}</h2><p class="t">Pídeme uno nuevo en el chat.</p>`);return}
  set('instalar',true);S.connect(o.u,j.key)}catch(e){par=o;sheet('<h2>Sin internet</h2><p class="t">Revisa tu conexión y toca otra vez.</p><button class="big" data-a="reparear">Reintentar</button>')}}
async function qrSheet(){if(!window.qrcode)await new Promise((ok,no)=>{const e=document.createElement('script');e.src='qr.js';e.onload=ok;e.onerror=no;document.head.append(e)}).catch(()=>{});if(!window.qrcode)return toast('No pude crear el QR');
 const q=qrcode(0,'L');q.addData(new URL('conectar.html',location.href.split('#')[0]).href+'#mio='+url64({u:S.url,k:S.key,m:musica()}));q.make();
 sheet(`<h2>Escanéame</h2><div style="background:#fff;border-radius:20px;padding:6px;width:min(100%,46dvh);margin:0 auto">${q.createSvgTag({cellSize:4,margin:16,scalable:true})}</div><p class="t">Abre la <b>cámara</b> de tu celular o iPad y apúntala aquí.<br>Es tu llave: no compartas esta imagen.</p>`)}
/* iPad: el icono de inicio no hereda lo guardado en Safari, así que lleva la conexión en su propio enlace */
function instalar(){if(install){install.prompt();install=null;return}
 if(/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&S.on){document.querySelector('link[rel=manifest]')?.remove();window.history.replaceState(null,'',location.pathname+'#mio='+url64({u:S.url,k:S.key,m:musica()}))}
 const pasos=OS==='android'?[['1','Toca ⋮, arriba a la derecha.'],['2','Toca «Añadir a pantalla de inicio» o «Instalar».'],['?','Si no aparece, toca «Abrir en Chrome» y repite.']]:/Windows/.test(navigator.userAgent)?[['1','Toca el icono de instalar, a la derecha de la dirección.']]:[['1','Toca Compartir (el cuadrado con flecha ↑).'],['2','Toca «Añadir a pantalla de inicio».'],['3','Abre Ippo desde el icono nuevo.']];
 sheet(`<h2>${S.on?'Conectado ✓ Ahora instálala':'Instalar'}</h2>${OS==='android'?'<div id="inst"></div>':''}<div class="gd">${pasos.map(([k,x])=>`<p><i>${k}</i>${x}</p>`).join('')}</div>`);instBtn()}
const instBtn=()=>{const e=$('inst');if(e&&install)e.innerHTML='<button class="big" style="width:100%" data-a="instalar">📲 Instalar</button>'}
let T=null,timer=0,pic=null,page='hoy',lock=null;
function sheet(html){if($('veil').hidden)$('sheet').style.cssText='';$('sheet').innerHTML=em('<div class="grip"></div>'+html);$('veil').hidden=false}
/* la hoja baja con suavidad (copia que se va) en vez de desaparecer */
function baja(from=0){const s=$('sheet');if(still||$('veil').hidden||!s.firstChild)return;const r=s.getBoundingClientRect(),g=s.cloneNode(true),cs=s.querySelectorAll('canvas');g.querySelectorAll('canvas').forEach((c,i)=>{try{c.getContext('2d').drawImage(cs[i],0,0)}catch(e){}});g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
 g.setAttribute('aria-hidden','true');g.style.cssText=`position:fixed;left:${r.left}px;top:${r.top-from}px;width:${r.width}px;height:${r.height}px;max-width:none;z-index:14;animation:none;pointer-events:none`;document.body.append(g);
 g.animate([{transform:`translateY(${from}px)`},{transform:`translateY(${innerHeight-r.top+from+20}px)`}],{duration:240,easing:'cubic-bezier(.4,0,.8,.4)'}).onfinish=()=>g.remove()}
let sd=null;
$('sheet').addEventListener('touchstart',e=>{sd=e.touches.length===1&&$('sheet').scrollTop<=0&&!e.target.closest('input,textarea,#dial')?{y:e.touches[0].clientY,d:0}:null},{passive:true});
$('sheet').addEventListener('touchmove',e=>{if(!sd)return;sd.d=Math.max(0,e.touches[0].clientY-sd.y);if(sd.d>8)$('sheet').style.cssText=`transform:translateY(${sd.d}px);transition:none;animation:none`},{passive:true});
for(const n of['touchend','touchcancel'])$('sheet').addEventListener(n,()=>{if(!sd)return;const d=sd.d,s=$('sheet');sd=null;if(d<=8)return;if(d>110&&n==='touchend'){close(d);s.style.cssText=''}else{s.style.cssText='transition:transform .22s cubic-bezier(.2,.9,.25,1);animation:none';setTimeout(()=>s.style.cssText='animation:none',230)}});
function close(from){baja(+from||0);$('sheet').style.cssText='';$('veil').hidden=true;$('sheet').innerHTML='';pic=null;clearInterval(timer);timer=0;if(T&&!T.end&&view!=='seccion')T=null;stopRoom();rec?.stop();if(!T?.end)suelta();render()}
const suelta=()=>{lock?.release?.().catch(()=>{});lock=null};
const stage='<canvas class="stage" width="720" height="720"></canvas>',scat=r=>roomCat($('sheet').querySelector('canvas'),r);
const nuevoT=id=>{const m=agenda().find(i=>i.k===id)?.min||hMin(hab(id))||20;return{id,left:m*60,total:m*60,end:0,extra:0}};
function timerSheet(){const x=hab(T.id),run=!!T.end,ov=run&&T.over;sheet(`${dial}<div class="stp tm"><button data-a="tm" data-d="-5" aria-label="5 minutos menos">−</button><div class="clock" id="clk"></div><button data-a="tm" data-d="5" aria-label="5 minutos más">＋</button></div>${ov?'<p class="t">¿Sigues? Sin apuro: se anota tu tiempo real.</p><button class="big" data-a="listo">✓ Terminé</button>':`<button class="big" data-a="play">${run?'❚❚ Pausa':'▶ Empezar'}</button><button class="ghost" data-a="listo">✓ Terminé</button>`}`);scat(x.room);clk();if(run)timer=setInterval(clk,250)}
/* anillo: una vuelta es una hora. Se arrastra para poner el tiempo y se vacía mientras corre */
const dial=`<div class="dial" id="dial"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="90"/>${Array.from({length:12},(_,i)=>`<path d="M100 15v${i%3?4:8}" transform="rotate(${i*30} 100 100)"/>`).join('')}<circle class="fg" id="arc" cx="100" cy="100" r="90" pathLength="60" transform="rotate(-90 100 100)"/><circle class="kn" id="kn" cx="100" cy="10" r="10"/></svg>${stage}</div>`;
function ring(){const a=$('arc');if(!a||!T)return;const m=Math.min(60,T.left/60);a.setAttribute('stroke-dasharray',m+' 60');$('kn').setAttribute('transform',`rotate(${m%60*6} 100 100)`)}
function setMin(m){m=Math.max(5,Math.min(180,m));if(T.end)return;if(m*60!==T.left){T.left=T.total=m*60;navigator.vibrate?.(5);$('sheet').querySelector('[data-a=play]').textContent='▶ Empezar';clk()}}
let dl=false;const dialAt=e=>{const r=$('dial').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;return{m:((Math.atan2(x,-y)*30/Math.PI)+60)%60,d:Math.hypot(x,y)/(r.width/2)}};
document.addEventListener('pointerdown',e=>{if(!T||T.end||!e.target.closest?.('#dial'))return;const p=dialAt(e);if(p.d<.72||p.d>1.15)return;dl=true;e.preventDefault();setMin(Math.round(p.m/5)*5||60)});
document.addEventListener('pointermove',e=>{if(!dl||!$('dial'))return;const m=Math.round(dialAt(e).m/5)*5||60,o=Math.min(60,T.total/60);if(Math.abs(m-o)<=30)setMin(m)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>dl=false);
/* el tiempo se guarda: si cierras la app o cambias a otra, sigue contando */
const keepT=()=>set('timer',T?.end?{id:T.id,end:T.end,total:T.total,d:TODAY}:null);
const paso=()=>{if(!T?.end)return;const r=Math.round((T.end-Date.now())/1000);T.left=Math.max(0,r);T.extra=Math.max(0,-r)};
const reloj=t=>{const v=t.left||t.extra||0;return(t.extra?'+':'')+String(v/60|0).padStart(2,'0')+':'+String(v%60).padStart(2,'0')};
const llega=()=>{if(!T?.end||T.left||T.over)return false;T.over=true;navigator.vibrate?.([200,100,200]);return true};
function clk(){if(!$('clk')||!T)return;$('sheet').classList.toggle('run',!!T.end);$('sheet').classList.toggle('over',!!(T.end&&T.over));paso();$('clk').textContent=reloj(T);ring();if(llega()){clearInterval(timer);timerSheet()}}
function corre(){T.end=Date.now()+T.left*1000;keepT();navigator.wakeLock?.request('screen').then(l=>{lock=l}).catch(()=>{})}
function pausa(){paso();T.end=0;keepT();suelta()}
const pinta=()=>{const e=$('sclk');if(e){const s=reloj(T?.id===sec?T:nuevoT(sec));if(e.textContent!==s)e.textContent=s}};
setInterval(()=>{if(!T?.end||$('clk'))return;paso();if(llega())render();if(view==='seccion')pinta()},500);
/* minutos de verdad: lo que corrió el reloj; si no lo usaste (o se quedó olvidado), lo planeado */
const real=()=>{const s=T.total-T.left+(T.extra||0);return Math.round((s<60||(T.extra||0)>10800?T.total:s)/60)};
function report(){clearInterval(timer);const x=hab(T.id);T.real=real();T.end=0;keepT();const bk=x.id==='libro';sheet(`<h2>¿Qué hiciste?</h2><button class="round" data-a="mic" data-for="txt" aria-label="Hablar">🎙</button><textarea id="txt" class="cuenta" placeholder="${esc(CUENTA[x.id]||x.ask)}">${esc(borrador(x.id))}</textarea>${bk?`<div class="two" style="grid-template-columns:1fr 1.6fr"><input id="pp" type="number" inputmode="numeric" min="0" max="999" placeholder="Páginas" aria-label="Páginas leídas"><input id="bt" placeholder="¿Qué libro?" value="${esc(get('book',{}).t||'')}" aria-label="Libro"></div>`:''}<div id="pic"></div><div class="pick">${camBtns('bit:'+x.id)}</div><div class="stp"><button data-a="rm" data-d="-5" aria-label="5 minutos menos">−</button><label><b id="rmv">${T.real}</b><small>minutos de verdad</small></label><button data-a="rm" data-d="5" aria-label="5 minutos más">＋</button></div><button class="big" data-a="guardar">Guardar 済</button>`)}
function saveReport(el){const x=hab(T.id),txt=$('txt').value.trim(),min=T.real||0,bk=x.id==='libro';let pg=0,t=bk&&$('bt').value.trim();
 if(bk){pg=+$('pp').value||+(txt.match(/(\d+)\s*(p[aá]g|hojas)/i)||[])[1]||0;const b=get('book',{}),row=S.habitRow()||{};if(t!==(b.t||'')){b.t=t;set('book',b)}
  if(pg||min)S.day({...(pg?{'📖 Páginas':(row['📖 Páginas']||0)+pg}:{}),...(min?{'⏱ Minutos lectura':(row['⏱ Minutos lectura']||0)+min}:{})})}
 S.log({...ficha(x.id),min},[pg?pg+' páginas.':'',txt].filter(Boolean).join(' '));if(txt)sube(x.id,'v');set('borrador',null);mark(x.id,true,el,min?{min,ya:1}:{ya:1});T=null;close();
 if(!S.on)toast('Guardado en este equipo');else if(!allDone())toast(txt?'Guardado en tu Notion 済':bk&&(min||pg)?`Lectura guardada · ${[min&&min+' min',pg&&pg+' págs'].filter(Boolean).join(' · ')}`:'¡いいね! Hecho')}

/* ---------- sección de cada actividad: apps, tiempo, voz y foto. Lo demás vive en Notion ---------- */
const GUIA='44236afd868581858d0fffba348c749f',BITA='44236afd8685812984d6e71b88ecb441';
const CUENTA={gym:'«Hice pecho, 3 vueltas. Vi un video de tal canal. Me costó…»',gestion:'«Leí Gestión de hoy en Folio. Lo más importante fue…»',libro:'«Leí 20 páginas. Entendí que…»',espiritu:'«Leí… Me quedo con…»',ingles:'«Practiqué… Me costó decir…»',japones:'«Practiqué… Me costó decir…»',sueno:'«Me costó dormir porque…»'};
const ACT={espiritu:'🙏 Espíritu',ingles:'🗣️ Inglés',japones:'🇯🇵 Japonés',gestion:'📰 Periódicos',libro:'📕 Lectura',sueno:'😴 Dormir',agua:'💧 Agua'};
let sec=get('sec','gym');
/* [icono, nombre, enlace, detalle] */
function appsOf(id){const x=hab(id),t=rutina()[0].toLowerCase(),mus=id==='gym'?[]:musicaDe(id).map(([,n,u])=>['spotify',n,u,'Spotify']);
 const L=id==='gym'?enGym()?[['hevy','Hevy',store('com.hevy','1458862350'),'Anota pesos y series'],['fitify','Fitify',store('com.fitifyworkouts.bodyweight.workoutapp','1463386686'),'Planes por músculo'],['fitia','Fitia',store('com.nutrition.technologies.Fitia','1448277011'),'Comida y calorías'],['youtube','Videos',yts(t+' rutina en máquinas gym'),cap(t)+' con máquinas']]
   :[['fitify','Fitify',store('com.fitifyworkouts.bodyweight.workoutapp','1463386686'),'Planes por músculo'],['nike','Nike Training',store('com.nike.ntc','301521403'),'Rutinas guiadas gratis'],['casa','Ejercicios en casa',store('homeworkout.homeworkouts.noequipment','1313192037'),'Sin equipo'],['abs','Abdominales',store('sixpack.sixpackabs.absworkout','1338655056'),'Planes de 30 días'],['fitia','Fitia',store('com.nutrition.technologies.Fitia','1448277011'),'Comida y calorías'],['youtube','Videos',yts('Sergio Peinado rutina '+t+' en casa'),cap(t)+' en casa']]
  :id==='sueno'?[['youtube','Lluvia para dormir',yts('lluvia para dormir pantalla negra'),'Con la pantalla negra'],['spotify','Música tranquila','https://open.spotify.com/search/dormir','Spotify']]
  :id==='libro'?[['libros','Mis libros',WEB+'biblioteca.html','Tus PDF'],['claude','Pregúntale a Claude','https://claude.ai/new','Lo que no entiendas']]
  :id==='gestion'?[['folio','Folio',PAPERS[0].url,'Tus periódicos en PDF']]
  :(x.links||[]).map(([i,n,u,d])=>[{'▶️':'youtube','🎵':'youtube','🪷':'youtube','🦉':'duolingo','🌸':'renshuu','💬':'chatgpt'}[i]||i,n,u,d||(/youtu/.test(u)?'YouTube':'')]);
 return[...L,...mus,...(get('apps',{})[id]||[])]}
const delDia=k=>{const o=get(k,{});return o.d===TODAY?o:{d:TODAY}};
const usadas=id=>delDia('usa')[id]||[];
const borrador=id=>{const b=get('borrador',null);return b&&b.id===id&&b.d===TODAY?b.t:''};
const sube=(id,k)=>{const o=delDia('cont');o[id]={...o[id],[k]:(o[id]?.[k]||0)+1};set('cont',o)};
/* lo que identifica la fila de hoy en la Bitácora de Notion */
/* ejercicios marcados con ✓ (las apps no cuentan) y su músculo */
const musculoDe=(k,n)=>k==='brazos'?(/curl|b[ií]ceps/i.test(n)?'Bíceps':'Tríceps'):MNOM[k];
const delMusculo=n=>{const k=Object.keys(MUS).find(k=>[...MUS[k].casa,...MUS[k].gym].some(x=>x[0]===n));return k?{n,m:musculoDe(k,n),img:[...MUS[k].casa,...MUS[k].gym].find(x=>x[0]===n)[2]}:null};
const ficha=id=>{if(id==='agua')return{clave:TODAY+'|agua',n:`Agua: ${water()} de 8 vasos`,act:ACT.agua,f:TODAY,vasos:water()};const x=hab(id),g=id==='gym',te=g?MNOM[muscHoy()]||rutina()[0]:id==='libro'?get('book',{}).t||'':'';return{clave:TODAY+'|'+id,n:te||x.n,act:g?(enGym()?'🏋️ Gym':'🏠 Ejercicio en casa'):ACT[id],f:TODAY,tema:te,usa:usadas(id).join(', '),...(g?{ejercicios:usadas(id).map(delMusculo).filter(Boolean)}:{})}};
function usar(n,on){const L=usadas(sec),had=L.includes(n);if(had===on)return;const o=delDia('usa');o[sec]=on?[...L,n]:L.filter(v=>v!==n);set('usa',o);const f=ficha(sec),q=!on&&sec==='gym'&&delMusculo(n);S.log(q?{...f,ejercicios:[...f.ejercicios,{...q,ok:false}]}:f)}
const dormiria=()=>{const w=agenda(plus(1)).find(i=>i.k==='gym')?.at??300;return(w-NOW2()+1440)%1440};
const LOGO=['youtube','spotify','duolingo','claude','chatgpt','notion','calendar','hevy','nike','casa','abs','biblia','renshuu','fitia','folio','fitify','alabanza','meditar','profesor','youglish','libros'];
const icono=k=>LOGO.includes(k)?`<img class="lg" src="img/ic/app-${k}.webp" alt="">`:`<i>${em('>'+esc(k)).slice(1)}</i>`;
function seccion(){const x=hab(sec);if(!x)return go('habitos');const id=sec,g=id==='gym',on=isOn(id),mine=T?.id===id,run=mine&&T.end,it=agenda().find(i=>i.k===id),U=usadas(id),c=delDia('cont')[id]||{},s=id==='sueno';
 $('secj').textContent=x.j;$('secn').textContent=g&&enGym()?'Gym':x.n;put('sech',it?.at==null?'':`${hhmm(it.at)} · ${durT(it.min||0)}`);$('sech').dataset.id=it?.clave||'';
 const r=S.logs().filter(r=>(r.Clave||'').endsWith('|'+id)&&(r.Mejorar||r['Recomendación'])).sort((a,b)=>b.Clave.localeCompare(a.Clave))[0],k=/^https:\/\//.test(r?.Enlace||'')?r.Enlace:r?NP(r.url):'',m=dormiria();
 put('secb',`${g?lugar(enGym()):''}<div class="card tmr${run?' run':''}${on?' on':''}" style="--c:${x.c}"><img src="img/room/card-${x.room}${HAT}.webp" alt="">${s?`<div class="rl"><small>${on?'¡Buenas noches!':m>600?'Esta noche, desde las':'Si te duermes ahora'}</small><b>${m>600?hhmm(it?.at??1320):`${m/60|0} h ${m%60} min`}</b></div><button class="pl" data-a="listo" aria-label="Me voy a dormir">${on?'済':'🌙'}</button>`:`<button class="rl" data-a="reloj"><small>${run?(T.over?'Tiempo cumplido':'En curso'):g?'Sesión '+gymN()+' · '+rutina()[0]:on?'Hecho hoy':'Tu tiempo'}</small><b id="sclk"></b></button><button class="pl" data-a="splay" aria-label="${run?'Pausa':'Empezar'}">${run?'❚❚':'▶'}</button>`}</div>
 ${g?ejercicios():''}
 ${r?`<a class="tip" href="${esc(k)}" target="_blank" rel="noopener"><b>✨ Para mejorar</b>${esc([r.Mejorar,r['Recomendación']].filter(Boolean).join(' '))}</a>`:''}
 <div class="apps">${appsOf(id).map(([i,n,u,d])=>`<div class="ap"><a href="${esc(u)}" target="_blank" rel="noopener" data-a="app" data-n="${esc(n)}">${icono(i)}<span><b>${esc(n)}</b>${d?`<small>${esc(d)}</small>`:''}</span></a><button data-a="usa" data-n="${esc(n)}" aria-pressed="${U.includes(n)}" aria-label="Hoy usé ${esc(n)}">✓</button></div>`).join('')}<button class="mas" data-a="masapp">＋ Añadir una app o canal</button></div>${progreso(id)}`);
 put('secr',`<div class="grab"><button data-a="foto" data-src="galeria" data-page="bit:${id}" aria-label="Galería">🖼</button><button class="hab" data-a="contar">🎙 Cuéntame</button><button class="ok" data-a="listo" aria-pressed="${on}" aria-label="Terminé">${on?'済':'✓'}</button></div><button class="bit" data-a="registro" data-f="${id}">${c.v||c.f?`Hoy: ${[c.v&&c.v+(c.v>1?' notas':' nota'),c.f&&c.f+(c.f>1?' fotos':' foto')].filter(Boolean).join(' y ')} · `:''}Ver mi registro ›</button>`);pinta()}
function openSec(id,ya){if(!$('koyomi').hidden)closeCal();if(!$('veil').hidden)close();sec=id;set('sec',id);if(ya&&!(T?.id===id&&T.end)){if(T?.id!==id)T=nuevoT(id);corre()}go('seccion')}
/* lo registrado de una actividad: 14 días */
function progreso(id){const L=S.logs().filter(r=>(r.Clave||'').endsWith('|'+id));const dias=[...Array(14)].map((_,i)=>plus(i-13)),m=dias.map(d=>L.find(r=>r.Clave===d+'|'+id)),max=Math.max(1,...m.map(r=>r?.Minutos||0)),tot=m.reduce((a,r)=>a+(r?.Minutos||0),0),u=[...L].sort((a,b)=>b.Clave.localeCompare(a.Clave)).find(r=>r.Resumen);
 return`<div class="card prg"><header><b>Mi progreso</b><small>${m.filter(Boolean).length} de 14 días${tot?' · '+tot+' min':''}</small></header><div class="barras">${m.map((r,i)=>`<i class="${r?'si':''}" style="--h:${r?Math.max(18,(r.Minutos||0)/max*100):8}%"><u></u><s>${D(dias[i]).getDate()}</s></i>`).join('')}</div>${u?`<button class="ult" data-a="registro" data-f="${id}"><small>${esc(u.Clave.slice(8,10))}/${esc(u.Clave.slice(5,7))} · ${esc(u.Estado||'')}</small>${esc(u.Resumen)}</button>`:''}</div>`}
async function fichaLista(x,texto){const paso=(n,t,d)=>`<p class="paso ${n}"><i></i><span><b>${t}</b>${d?`<small>${d}</small>`:''}</span></p>`;
 const pinta=(o,j)=>{const e=$('regi');if(!e)return;e.innerHTML=paso('ok','Tus palabras están en Notion','Bitácora, ficha de hoy')+(o==='va'?paso('va','Ordenando lo que contaste…'):j?paso('ok','Ordenado')+`<div class="ficha"><h3>${esc(j.resumen)}</h3><ul>${j.hice.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>${j.mejorar?`<p><b>Para mejorar</b>${esc(j.mejorar)}</p>`:''}</div>`:paso('','Se ordenará solo más tarde'))+paso('','Claude completa la ficha','Fotos y correcciones: 4:40, 12:40 y 21:40')};
 sheet(`<h2>Guardado</h2><div id="regi"></div><button class="big" data-a="registro" data-f="${sec}">Ver dónde quedó</button><button class="ghost" data-a="cerrarhoja">Listo</button>`);pinta('va');
 let j=null;try{S.log(x,texto);j=await S.ordenar(x)}catch(e){}pinta('fin',j&&j.resumen?j:null);render()}
function contar(){sheet(`<h2>Cuéntame</h2><button class="round" data-a="mic" data-for="txt" aria-label="Hablar">🎙</button><textarea id="txt" class="cuenta" placeholder="${esc(CUENTA[sec])}">${esc(borrador(sec))}</textarea><p class="t">El mismo botón empieza y termina.</p><button class="big" data-a="contado">Guardar en mi Notion</button>`);}

/* foto: se achica (Notion gratis acepta 5 MB) y se guarda en la página de hoy o de la sesión */
async function shrink(f,max=2000,q=.86,type='image/jpeg'){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c}
const blobOf=(c,q=.86)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
/* Android: la web no puede abrir tu app Cámara; se elige la foto de tu galería o se comparte desde ella (share_target) */
const camBtns=p=>`<button data-a="foto"${OS==='android'?' data-src="galeria"':''} data-page="${p}">🖼 Foto</button>`;
const subirBtns=()=>{const c=sessionToday(),h=hab(T?.id||get('sec',''));return(page==='hoy'&&h?`<div class="pick" style="margin-top:8px"><button data-a="subir" data-page="bit:${h.id}">${h.e} A mi bitácora de ${h.n}</button></div>`:'')+`<div class="pick" style="margin-top:8px"><button data-a="subir" data-page="${esc(page)}">📓 A Notion</button><button data-a="enviar">📤 Enviar</button></div>`+(page==='hoy'&&c?`<div class="pick" style="margin-top:8px"><button data-a="subir" data-page="${esc(c.cur.url)}">📚 A mi sesión de ${esc(c.n)}</button></div>`:'')};
async function shared(){try{const c=await caches.open('compartida'),r=await c.match('foto');if(!r)return;await c.delete('foto');pic=await blobOf(await shrink(await r.blob()));page='hoy';sheet(`<h2>Tu foto</h2><div id="pic" style="text-align:center"><img class="shot" src="${URL.createObjectURL(pic)}" alt="Tu foto">${subirBtns()}</div>`)}catch(e){toast('No pude abrir esa foto')}}
/* la foto de una actividad sube sola a su página de la Bitácora */
async function aBitacora(){const id=page.slice(4),b=pic,p=$('pic'),h=x=>`<img class="shot" src="${URL.createObjectURL(b)}" alt="Tu foto"><p class="t">${x}</p>`,di=x=>{if(p?.isConnected)p.innerHTML=h(x);else toast(x)};di('Subiendo tu foto…');
 try{await S.logPhoto(b,ficha(id));sube(id,'f');pic=null;di('済 Foto en tu Notion');if(view==='seccion'&&$('veil').hidden)render()}catch(e){if(p?.isConnected)p.innerHTML=h(esc(e.message||'No se pudo subir'))+`<div class="pick"><button data-a="subir" data-page="${page}">Reintentar</button></div>`;else sheet(`<h2>Tu foto</h2><div id="pic" style="text-align:center">${h(esc(e.message||'No se pudo subir'))}<div class="pick"><button data-a="subir" data-page="${page}">Reintentar</button><button data-a="enviar">📤 Enviar</button></div></div>`)}}
const elegir=p=>sheet(`<h2>Foto</h2><div class="pick">${camBtns(p)}</div><p class="t">Con tu app Cámara: toma la foto, toca Compartir y elige <b>Ippo</b>.</p>`);
function photo(where,then,src){const i=document.createElement('input');i.type='file';i.accept='image/*';if(src==='camara')i.capture='environment';i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const c=await shrink(f);if(then)return then(c);pic=await blobOf(c);page=where||'hoy';if(page.startsWith('bit:'))return aBitacora();const h=`<img class="shot" src="${URL.createObjectURL(pic)}" alt="Tu foto">${subirBtns()}`,p=$('pic');if(p&&!$('veil').hidden)p.innerHTML=h;else sheet('<h2>Tu foto</h2><div id="pic" style="text-align:center">'+h+'</div>')}catch(e){toast('No pude abrir esa foto')}};i.click()}
async function upload(b){if(!pic)return;if((b.dataset.page||page).startsWith('bit:')){page=b.dataset.page||page;return aBitacora()}const lbl=b.textContent;page=b.dataset.page||page;b.disabled=true;b.textContent='Subiendo…';try{await S.photo(pic,page);b.textContent='済 En Notion'}catch(e){b.disabled=false;b.textContent=lbl;toast(e.message||'No se pudo subir')}}
async function send(){if(!pic)return;const f=new File([pic],`ippo-${TODAY}.jpg`,{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})){try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();toast('Foto descargada')}

/* tus listas de Spotify viven en este equipo, no en el código */
const LISTA=/^[A-Za-z0-9]{22}$/,SP=id=>'https://open.spotify.com/'+(id?'playlist/'+id:''),musica=()=>get('musica',[]).filter(m=>LISTA.test(m[1]));
const PARA={gym:/gym|ejercicio|edm/i,libro:/relax|lectura|estudio|chill/i,gestion:/relax|chill/i,espiritu:/interior|alaban|adora/i};
const JAZZ=['Jazz para estudiar','37i9dQZF1DX3SiCzCxMDOH'],musicaDe=id=>{const m=PARA[id]&&musica().find(m=>PARA[id].test(m[0]))||(['libro','gestion'].includes(id)?JAZZ:null);return m?[['🎵','Música',SP(m[1])]]:[]};
const musicSheet=()=>sheet(`<h2>Mi Spotify</h2><div class="set">${[...musica(),JAZZ].map(([n,id])=>`<a href="${SP(id)}" target="_blank" rel="noopener">🎵 ${esc(n)}</a>`).join('')}<a href="${SP()}" target="_blank" rel="noopener">Abrir Spotify ↗</a><button data-a="nuevalista">＋ Añadir una lista</button></div>`);
const ACCESOS=()=>[['chatgpt','ChatGPT','https://chatgpt.com/'],['claude','Claude','https://claude.ai/'],['calendar','Calendar','https://calendar.google.com/'],['notion','Notion',NP('44036afd86858108bb5dd0692dac82c7')],['youtube','YouTube',YT],['fitia','Fitia',store('com.nutrition.technologies.Fitia','1448277011')],...get('links',[])];
const links=()=>sheet(`<h2>Accesos</h2><div class="lk wide">${ACCESOS().map(([i,n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener"><span>${LOGO.includes(i)?icono(i):esc(i)}</span>${esc(n)}</a>`).join('')}<button data-a="musica"><span>${icono('spotify')}</span>Spotify</button><button data-a="foto" data-page="hoy"><span>🖼</span>Foto</button><button data-a="nuevo"><span>＋</span>Añadir</button></div>`);
const guide=()=>sheet(`<h2>Cómo se usa</h2><div class="gd">${[['家','Toca <b>Empezar</b>: es lo que toca ahora.'],['習','Marca ✓, o toca la tarjeta: apps, tiempo, voz y foto.'],['板','Dicta tus compras y quehaceres. Toca una nota cuando esté lista.'],['授','Tu sesión de hoy: Terminé o A medias.'],['本','Tus libros y diarios, a un toque.'],['省','De noche: ánimo, lo mejor del día y mañana.'],['予','Di qué y cuándo. Lo programa por ti.'],['暦','La hojita de la fecha abre tu día: ordénalo, cambia horas y tacha.']].map(([k,t])=>`<p><i>${k}</i><span>${t}</span></p>`).join('')}</div>${S.on?'<button class="big" data-a="cierra">¡Vamos! 一歩</button>':'<button class="big" data-a="con">🔗 Conectar mi Notion</button><button class="ghost" data-a="cierra">Explorar primero</button>'}`);
let install=null;addEventListener('appinstalled',()=>set('instalar',false));addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;instBtn()});
function settings(){const st=S.status,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;sheet(`<h2>Ajustes</h2><p class="t">${!S.on?'Ves datos de ejemplo. Conecta tu Notion.':st==='key'?'La llave no coincide.':st==='off'?`Sin conexión · ${S.pending} cambios esperando`:S.pending?`Guardando ${S.pending}…`:'✓ Conectado con Notion'}${S.on&&!S.v2&&st==='ok'?`<br>Falta actualizar tu puente para sesiones y fotos${S.waiting?` (${S.waiting} esperando)`:''}`:''}</p>
 <div class="set">${app?'':'<button data-a="instalar">📲 Instalar en este equipo</button>'}<button data-a="con">🔗 ${S.on?'Cambiar conexión':'Conectar mi Notion'}</button>${S.on&&!S.v2?`<button data-a="puente">🧩 Actualizar mi puente</button>`:''}${S.on?'<button data-a="qr">📱 Conectar mi celular o iPad (QR)</button><button data-a="codigo">📋 Copiar código para mi otro equipo</button>':''}<button data-a="guia">❔ Cómo se usa</button><a href="clasica.html">🏠 Versión anterior</a></div>`)}
const connForm=()=>sheet(`<h2>Conectar Notion</h2><form class="set" id="cf">${!S.on&&get('puente','')?'<p class="t">La dirección ya está puesta. Solo falta tu clave.</p>':''}<input id="curl" ${!S.on&&get('puente','')?'type="hidden"':''} placeholder="https://….workers.dev, o tu código" autocomplete="off" autocapitalize="off" value="${esc(S.url||get('puente',''))}" aria-label="Dirección del puente o código"><input id="ckey" type="password" placeholder="Tu clave" autocomplete="off" aria-label="Llave"><button class="big" style="display:block;text-align:center">Conectar</button></form>`);

/* ---------- toques ---------- */
const find=(k,id)=>S.rows(k).find(r=>r.url===id);
const cur=()=>courses().find(c=>same(c.id,cid));
function finish(props,label,half){const c=cur();let id=c.cur?.url;if(!id){S.addClass(`${c.n} · sesión ${c.num}`,c.id,TODAY);id=cur().cur?.url}
 if(!id)return;const key=ckey(c);if(!id.startsWith('tmp-')){const i=agenda().find(i=>i.k==='c:'+id)||{clave:TODAY+'|c:'+id,n:c.cur?.Clase||c.n,tipo:TIPO.c,min:60};S.saveDia([rowOfDia(i,{n:i.n+(half?' (a medias)':''),hecho:true,f:nowStart(i.min)})])}S.setClass(id,props);set(key,[]);set('fin-'+TODAY+c.n,label)}
document.addEventListener('click',e=>{if(e.target.id==='veil')return close();if(e.target.id==='koyomi')return closeCal();const t=e.target.closest('button,a,canvas[data-a]');if(!t)return;const d=t.dataset;
 if(rec&&d.a&&d.a!=='mic'&&(t.closest('#sheet')||d.a==='cerrar'||d.a==='programa')){rec.stop().then(()=>t.click());return}
 if(d.go){if(!$('koyomi').hidden)closeCal();if(!$('veil').hidden)close();if(d.cid)cid=d.cid;if(d.list)list=d.list;return go(d.go)}
 if(d.list){list=d.list;set('list',list);return render()}
 if(d.cid){cid=d.cid;return render()}
 const A={
 focus(){openSec(d.id,d.ya)},reloj(){if(T?.id!==sec)T=nuevoT(sec);timerSheet()},contar(){contar()},
 splay(){if(T?.id!==sec)T=nuevoT(sec);T.end?pausa():corre();navigator.vibrate?.(8);render()},
 app(){usar(d.n,true);if(sec!=='sueno'&&!isOn(sec)&&!T){T=nuevoT(sec);corre()}render()},
 usa(){usar(d.n,t.getAttribute('aria-pressed')!=='true');render()},
 masapp(){sheet('<h2>Añadir a esta sección</h2><p class="t">Una app, un canal o un video que te sirva.</p><form class="set" id="af"><input id="an" placeholder="Nombre" maxlength="24"><input id="au" type="url" placeholder="Pega el enlace"><button class="big" style="display:block;text-align:center">Añadir</button></form>')},
 contado(){const x=$('txt').value.trim();if(!x)return toast('Primero cuéntame algo');sube(sec,'v');set('borrador',null);fichaLista(ficha(sec),x)},cerrarhoja(){close();render()},registro(){abreRegistro(d.f)},rsem(){registro(RG.f,RG.w+ +d.d);S.loadDia?.(S.add(lun(TODAY),RG.w*7+3),4)},musc(){musc=d.m;render()},
 play(){const b=$('sheet').querySelector('[data-a=play]');clearInterval(timer);if(T.end){pausa();b.textContent='▶ Seguir'}else{corre();timer=setInterval(clk,250);b.textContent='❚❚ Pausa'}clk()},
 listo(){if(view==='seccion'&&!$('clk')){if(sec==='sueno'){const on=!isOn(sec);mark(sec,on,t,{ya:1});if(on){S.log({...ficha(sec),min:Math.min(dormiria(),420)});toast('Descansa. おやすみ 🌙')}return render()}if(T?.id!==sec)T=nuevoT(sec)}paso();report()},guardar(){saveReport(t)},
 tick(){const id=d.id,on=!isOn(id);if(id==='agua')set('agua-'+TODAY,on?8:0);const c=t.closest('.h');mark(id,on,t);render();if(on)$('habs').children[HABS.findIndex(h=>h.id===id)]?.classList.add('pop')},
 agua(){const n=water();if(n>=8)return toast('¡Los 8 vasos! 💧');set('agua-'+TODAY,n+1);anotaAgua(n+1);if(n+1===8)mark('agua',true,t,{ya:1});render();barraAgua(n+1)},
 voz(){sheet('<button class="round" data-a="mic" data-for="txt" aria-label="Dictar">🎙</button><textarea id="txt" data-prev="1" placeholder="«Comprar arroz y huevos; mañana lavar ropa»"></textarea><div class="tags" id="tags"></div><button class="big" data-a="pegar">Pegar en la pizarra</button>')},
 mic(){dictate(t,$(d.for))},
 pegar(){const L=parse($('txt').value);if(!L.length)return toast('Dicta o escribe algo');L.forEach(addNote);list=L[0].l;set('list',list);close()},
 note(){const r=find(d.k,d.id);if(!r)return;t.classList.add('fall');setTimeout(()=>{if(d.k!=='c')stamp(d.k+':'+r.url,true);S.check(d.k,r,true);undo(d.k,r);render()},still?0:500)},
 more(){sheet(`<h2>${LISTS.find(l=>l[0]===list)[1]}</h2><div class="ag" style="max-height:62dvh;color:#1f2740">${notes(list).map(o=>`<button data-a="cdone" data-k="${o.k}" data-id="${esc(o.r.url)}"><span>${esc(o.t)}${o.f?' · '+when(o.f):''}</span></button>`).join('')}</div>`)},
 cdone(){const r=find(d.k,d.id);if(!r)return;t.style.textDecoration='line-through';t.style.opacity=.45;t.disabled=true;stamp(d.k+':'+r.url,true);if(d.k==='c')S.setClass(r.url,{Vista:'__YES__'});else S.check(d.k,r,true);undo(d.k,r)},
 undo(){undo.f?.()},
 dia(){openDia()},dver(){openDia(sel)},mesver(){const s=dday;calendar();if(s!==TODAY){sel=s;mon=s.slice(0,8)+'01';paintCal()}},dday(){dday=d.f;const e=$('dlist');e._h='';paintDia();if(!still)e.animate([{transform:'perspective(900px) rotateX(-14deg)',opacity:.3},{transform:'none',opacity:1}],{duration:260,easing:'ease-out'});S.loadDia(dday)},
 dedit(){if(ditem(d.id)?.kind==='b'){list='compras';closeCal();go('pizarra')}else{ed=d.id;editDia()}},antes(){const o=vienen().find(o=>o.k===d.k&&o.r.url===d.id);if(!o)return;const k=o.k+':'+o.r.url,n=o.t+(o.x?' · '+o.x:'');QK=TODAY+'|'+k;setHecho({kind:o.k,k,clave:TODAY+'|'+k,day:TODAY,url:o.r.url,row:o.r,n,tipo:o.k==='p'?TIPO.p:TIPO.t,at:null,f:TODAY,min:null},true);render();navigator.vibrate?.(12)},qm(){const i=ditem(QK);if(!i)return;const min=Math.max(5,(i.min||0)+ +d.d),fin=i.at!=null&&i.min?i.at+i.min:NOW2();qGuarda(stampOf(TODAY,Math.max(0,fin-min)),min)},qok(){QK='';paintDia()},algo(){algo()},xm(){XM=+d.m;document.querySelectorAll('.durs button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===XM))},xok(){guardaAlgo(!!d.h)},dtick(){const i=ditem(d.id);if(i)QK=!i.hecho&&i.day===TODAY&&i.k!=='agua'&&i.k!=='sueno'&&i.kind!=='b'?i.clave:'';if(i)setHecho(i,!i.hecho);render();if(i&&!i.hecho){const e=[...document.querySelectorAll('.di.ok')].find(e=>e.dataset.id===d.id);e?.classList.add('pop');navigator.vibrate?.(15)}},
 dh15(){const i=ditem(ed);setHora(i,(i.at??NOW2())+ +d.d);editDia()},dm5(){const i=ditem(ed);setHora(i,i.at,Math.max(5,Math.min(600,(i.min||0)+ +d.d)));editDia()},dsiempre(){const i=ditem(ed);S.saveDia([{clave:'base|'+bkey(i.k),n:i.n,tipo:TIPO.base,f:stampOf('2000-01-01',i.at),min:i.min,hecho:false}]);toast(`Todos los días a las ${hhmm(i.at)}`);editDia()},
 donde(){donde(d.id)},
 dhecho(){const i=ditem(ed),fut=i.day===TODAY&&(i.at==null||i.at>NOW2());setHecho(i,!i.hecho,!i.hecho&&!fut?i.f:null);close();toast(i.hecho?'De vuelta a la lista':'¡Hecho! 済')},
 rm(){const s=+d.d;T.real=Math.max(1,Math.min(480,s>0?(Math.floor(T.real/5)+1)*5:(Math.ceil(T.real/5)-1)*5));$('rmv').textContent=T.real;navigator.vibrate?.(5)},
 lugar(){const en=view==='seccion'&&$('koyomi').hidden,i=en?agenda().find(i=>i.k==='gym'):ditem(ed),g=!!d.g;if(!i||esGym(i.n)===g)return;const b=hMin(i.h),min=g?(i.min===b?60:i.min):(i.min===60?b:i.min);S.saveDia([rowOfDia(i,{n:g?'Gym':'Ejercicio',min})]);navigator.vibrate?.(5);if(en)render();else editDia()},
 tm(){if(!T.end)setMin(Math.round(T.total/300)*5+ +d.d)},cal(){calendar()},ccal(){closeCal()},cday(){pickDay(d.f)},mes(){const x=D(mon);x.setMonth(x.getMonth()+ +d.d);mon=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-01`;paintCal()},
 cprog(){const f=diaOpen()?dday:sel;closeCal();go('programar');$('ptxt').value=` el ${D(f).getDate()} de ${fmt(f,{month:'long'})}`;$('ptxt').focus();$('ptxt').setSelectionRange(0,0);plan()},
 check(){const c=cur(),k=get(ckey(c),[]),i=+d.i;set(ckey(c),k.includes(i)?k.filter(v=>v!==i):[...k,i]);if(!k.includes(i)){ void 0}render()},
 fin(){sheet(`<h2>¡Sesión terminada!</h2><textarea id="txt" placeholder="Una idea clave (opcional)"></textarea><div class="pick"><button data-a="mic" data-for="txt">🎙 Dictar</button></div><button class="big" data-a="finok">Guardar 済</button>`)},
 finok(){const c=cur(),x=$('txt').value.trim(),f=(c.cur?.['date:Fecha:start']||'');finish({Vista:'__YES__',Duda:'',...(x?{'Idea clave':x}:{}),'date:Fecha:start':TODAY+(f.slice(0,10)===TODAY?f.slice(10):'')},'Hecha hoy');
  const n=cur();if(!n.cur)S.addClass(`${n.n} · sesión ${n.num}`,n.id,plus(1));close();toast(`¡Cumplida! Sigue la sesión ${n.num}`)},
 medias(){sheet('<h2>¿Qué te falta?</h2><textarea id="txt" placeholder="Dicta lo que falta"></textarea><div class="pick"><button data-a="mic" data-for="txt">🎙 Dictar</button></div><button class="big" data-a="manana">Pasarla a mañana</button>')},
 manana(){const x=$('txt').value.trim();finish({Duda:'Falta: '+(x||'terminar la sesión'),'date:Fecha:start':plus(1)},'A medias · sigue mañana',true);close();toast('Pasa a mañana')},
 gpt(){const c=cur();sheet(`<h2>Repasar ${esc(c.n)}</h2><p class="t">Pega una vez el enlace de tu proyecto de Claude o ChatGPT.</p><input id="glink" type="url" placeholder="https://claude.ai/project/…" autocomplete="off"><button class="big" data-a="gptok">Guardar</button><a class="ghost" style="display:grid;place-content:center;color:inherit;text-decoration:none" href="https://claude.ai/projects" target="_blank" rel="noopener">Ver mis proyectos ↗</a>`)},
 gptok(){const u=$('glink').value.trim();if(!/^https:\/\/([\w-]+\.)*(claude\.ai|chatgpt\.com|google\.com)\//.test(u))return toast('Pega un enlace de Claude o ChatGPT');set('gpt-'+cur().n,u);close();toast('Guardado: «Repasar» ya abre tu proyecto')},
 foto(){if(OS!=='android'&&d.src==='galeria')return photo(d.page||'hoy');if(OS==='android'&&!d.src)return elegir(d.page||'hoy');photo(d.page||'hoy',null,d.src)},subir(){upload(t)},enviar(){send()},
 libro(){if(d.k==='book'){const b=get('book',{});return sheet(`<h2>Mi libro</h2><input id="bt" placeholder="¿Qué estás leyendo?" value="${esc(b.t||'')}">${b.cv?`<img class="shot" src="${b.cv}" alt="Portada">`:''}<div class="pick">${OS==='android'?'<button data-a="portada">🖼 Portada</button>':'<button data-a="portada">🖼 Portada</button>'}<a class="ghost" style="display:grid;place-content:center;min-height:42px;color:inherit;text-decoration:none" href="${esc(d.u)}" target="_blank" rel="noopener">Mis PDF ↗</a></div><button class="big" data-a="focus" data-id="libro">⏱ Leer ahora</button>`)}
  sheet(`<h2>${esc(d.t)}</h2><a class="big" style="display:grid;place-content:center;text-decoration:none" href="${esc(d.u)}" target="_blank" rel="noopener" ${d.k==='p'?`data-a="diario" data-n="${esc(d.t)}"`:''}>Abrir ↗</a>${d.k==='b'?'<button class="ghost" data-a="focus" data-id="libro">⏱ Leer con cronómetro</button>':d.k==='p'?'<button class="ghost" data-a="focus" data-id="gestion">⏱ Leer con cronómetro</button>':''}`)},
 diario(){if(!isOn('gestion'))mark('gestion',true,t)},
 portada(){photo('',async c=>{const k=360/Math.max(c.width,c.height),s=document.createElement('canvas');s.width=c.width*k;s.height=c.height*k;s.getContext('2d').drawImage(c,0,0,s.width,s.height);const b=get('book',{});b.t=$('bt')?.value.trim()||b.t;b.cv=s.toDataURL('image/jpeg',.8);if(!set('book',b))return toast('No hay espacio en este equipo');close();toast('Portada en tu estante');if(S.v2)S.photo(await blobOf(c)).then(()=>toast('Portada también en Notion')).catch(()=>toast('La portada no llegó a Notion'))},d.src)},
 animo(){S.day({'Ánimo':S.MOOD[d.n]});render()},mimo(){ void 0},
 cerrar(){const b=$('best').value.trim(),m=$('tom').value.trim();if(b&&b!==(S.habitRow()||{})['Lo mejor de hoy'])S.day({'Lo mejor de hoy':b});$('best')._dirty=false;if(m){S.addTask(cap(m),'✅ Tarea',plus(1));$('tom').value=''}lanterns();t.textContent='おやすみ · Día cerrado ✓';setTimeout(()=>t.textContent='🌙 Cerrar el día',6000);render()},
 ej(){$('ptxt').value=d.t;plan()},
 programa(){const v=$('ptxt').value.trim();if(!v)return toast('Primero dicta o escribe');const e=evento(v);if(!e.n)return toast('¿Cómo se llama?');saveEvent(e);if(!inNotion(e)){window.open(gcal(e),'_blank','noopener');toast('Toca «Guardar» en Google Calendar')}else toast(e.date===TODAY||e.days.length?'¡Programado!':'¡Programado! '+cap(when(e.date))+(e.a!=null?' · '+hhmm(e.a):''));$('ptxt').value='';plan();leaves()},
 ia(){const v=$('ptxt').value.trim();if(!v)return toast('Primero dicta o escribe');const q=pedido(v);navigator.clipboard?.writeText(q).catch(()=>{});toast('Pedido copiado: si llega vacío, pégalo');window.open((d.ia==='claude'?'https://claude.ai/new?q=':'https://chatgpt.com/?q=')+encodeURIComponent(q),'_blank','noopener')},
 links(){links()},musica(){musicSheet()},nuevalista(){sheet('<h2>Nueva lista</h2><p class="t">En Spotify: ⋮ → Compartir → Copiar enlace.</p><form class="set" id="mf"><input id="mn" placeholder="Nombre" maxlength="24"><input id="mu" type="url" placeholder="https://open.spotify.com/playlist/…"><button class="big" style="display:block;text-align:center">Añadir</button></form>')},nuevo(){sheet('<h2>Nuevo acceso</h2><form class="set" id="lf"><input id="ln" placeholder="Nombre" maxlength="14"><input id="lu" type="url" placeholder="https://…"><button class="big" style="display:block;text-align:center">Añadir</button></form>')},
 isla(){place=(place+1)%PLACES.length;set('isla',place);sceneNow()},
 ajustes(){settings()},guia(){guide()},cierra(){close()},con(){connForm()},
 instalar(){instalar()},qr(){qrSheet()},reparear(){parear(par)},unir(){if(par){set('instalar',true);S.connect(...par)}},
 puente(){sheet(`<h2>Actualizar tu puente</h2><div class="gd"><p><i>1</i>Copia el código nuevo.</p><p><i>2</i>En Cloudflare abre tu Worker → Edit code.</p><p><i>3</i>Borra todo, pega y toca Deploy.</p></div><button class="big" data-a="copiapuente">📋 Copiar código nuevo</button><a class="ghost" style="display:grid;place-content:center;color:inherit;text-decoration:none" href="https://dash.cloudflare.com" target="_blank" rel="noopener">Abrir Cloudflare ↗</a>`)},
 copiapuente(){const g=fetch('worker.txt').then(r=>{if(!r.ok)throw 0;return r.text()});(window.ClipboardItem&&navigator.clipboard?.write?navigator.clipboard.write([new ClipboardItem({'text/plain':g.then(x=>new Blob([x],{type:'text/plain'}))})]):g.then(x=>navigator.clipboard.writeText(x))).then(()=>{t.textContent='Copiado ✓'}).catch(()=>window.open('worker.txt','_blank'))},
 codigo(){navigator.clipboard?.writeText('ippo:'+b64({u:S.url,k:S.key,m:musica(),b:get('book',{}).t||''})).then(()=>toast('Copiado. Es tu llave: no lo compartas')).catch(()=>toast('No pude copiar'))}};
 A[d.a]?.()});
/* deshacer un toque por error */
function undo(k,r){undo.f=()=>{const s=S.dias().find(i=>i.clave===TODAY+'|'+k+':'+r.url);if(s)S.saveDia([{...s,hecho:false,f:r['date:Fecha:start']||TODAY}]);if(k==='c')S.setClass(r.url,{Vista:'__NO__'});else S.check(k,r,false);$('toast').style.pointerEvents='';toast('De vuelta');if(!$('koyomi').hidden)paintCal()};const t=$('toast');toast('');t.innerHTML='¡Listo! 🐾 <button data-a="undo" style="text-decoration:underline;padding:4px 8px;font-weight:900">Deshacer</button>';t.style.pointerEvents='auto';clearTimeout(toast.t);toast.t=setTimeout(()=>{t.classList.remove('on');t.style.pointerEvents=''},4200)}
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='cf'){let u=$('curl').value.trim(),k=$('ckey').value.trim();if(u.startsWith('ippo:'))try{const o=unb64(u.slice(5));if(Array.isArray(o))[u,k]=o;else{u=o.u;k=o.k;listas(o.m);if(o.b&&!get('book',{}).t)set('book',{...get('book',{}),t:o.b})}}catch(x){return toast('Ese código no es válido')}if(!/^https:\/\//.test(u)||!k)return toast('Falta la dirección o la clave');if(!SOLA())set('instalar',true);S.connect(u,k)}
 if(e.target.id==='mf'){const n=$('mn').value.trim(),id=($('mu').value.match(/playlist[/:]([A-Za-z0-9]{22})/)||[])[1];if(!n||!id)return toast('Falta el nombre o el enlace de la lista');set('musica',[...musica(),[n,id]].slice(-12));musicSheet()}
 if(e.target.id==='af'){const n=$('an').value.trim(),u=$('au').value.trim();if(!n||!/^https?:\/\//.test(u))return toast('Falta el nombre o el enlace');const o=get('apps',{});o[sec]=[...(o[sec]||[]),[/youtu/.test(u)?'youtube':'⭐',n,u,'']].slice(-6);set('apps',o);close()}
 if(e.target.id==='lf'){const n=$('ln').value.trim(),u=$('lu').value.trim();if(!n||!/^https?:\/\//.test(u))return toast('Falta el nombre o el enlace');set('links',[...get('links',[]),['⭐',n,u]].slice(-9));links()}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ptxt')plan();if(t.classList.contains('cuenta'))set('borrador',{id:T&&$('rmv')?T.id:sec,d:TODAY,t:t.value});if(t.id==='best')t._dirty=true;if(t.dataset.prev)$('tags').innerHTML=parse(t.value).map(o=>`<b>${{compras:'🛒',pagos:'💳',quehaceres:'🧹'}[o.l]} ${esc(o.t)}${o.x!=null?' · S/ '+o.x:''}${o.f&&o.f!==TODAY?' · '+when(o.f):''}</b>`).join('')});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='qt'&&t.value){t.blur();const i=ditem(QK);if(i)qGuarda(stampOf(i.day,minsOf(t.value)),i.min);return}if(t.id==='dt'&&t.value){const i=ditem(ed);if(i){setHora(i,minsOf(t.value));editDia()}}if(t.id==='best'&&t._dirty){t._dirty=false;S.day({'Lo mejor de hoy':t.value.trim()})}if(t.id==='bt'){const b=get('book',{});b.t=t.value.trim();set('book',b)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('veil').hidden)close();else closeCal()}});

/* deslizar entre pantallas: la hoja sigue al dedo (sobre la isla, el dedo la gira) */
let sw=null;const M=document.querySelector('main');
M.addEventListener('touchstart',e=>{sw=e.touches.length===1&&!e.target.closest('textarea,input,#stage')?{x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false}:null},{passive:true});
M.addEventListener('touchmove',e=>{if(!sw)return;const dx=e.touches[0].clientX-sw.x,dy=e.touches[0].clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx))return sw=null;if(Math.abs(dx)<12)return;sw.on=true}sw.dx=dx;const i=lugarDe(view),el=$(view);el.classList.remove('in-l','in-r');el.style.animation='none';el.style.transition='none';el.style.transform=`translateX(${(i===0&&dx>0)||((i===ORDER.length-1||i===1.5)&&dx<0)?dx/4:dx}px)`},{passive:true});
const drop=()=>{if(!sw)return;const{dx,on}=sw,el=$(view);sw=null;if(!on)return;const n=view==='seccion'?(dx>0?'habitos':null):ORDER[ORDER.indexOf(view)+(dx<0?1:-1)];if(Math.abs(dx)>60&&n){el.style.transform=el.style.transition='';go(n)}else{el.style.transition='transform .25s';el.style.transform=''}};
M.addEventListener('touchend',drop);M.addEventListener('touchcancel',drop);

/* ---------- arranque ---------- */
/* varios cambios seguidos = un solo repintado */
let ocT=0;S.onChange(()=>{clearTimeout(ocT);ocT=setTimeout(()=>{const a=document.activeElement;if(!$('koyomi').hidden){leaves();paintDia();if($('grid'))paintCal();return syncDia()}if(!a?.matches('#ptxt,#tom,#best'))render()},120)});
go('inicio');weather();S.history();
/* las tarjetas se preparan antes de abrir Hábitos, para que entre sin tirones */
const HD=[];setTimeout(()=>HABS.forEach(h=>{const i=new Image;i.src=`img/room/card-${h.room}${HAT}.webp`;i.decode?.().catch(()=>{});HD.push(i)}),700);
setInterval(()=>{if(document.hidden)return;if(S.today()!==TODAY&&!T&&$('veil').hidden)return location.reload();if(view==='inicio'||view==='seccion'&&sec==='sueno')render()},60000);
setInterval(()=>{if(!document.hidden)weather()},9e5);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S.today()!==TODAY&&!T)location.reload();else{clk();if(view==='inicio'||view==='seccion')render()}}});
const saved=get('timer',null);if(mio());
else if(saved&&saved.d===TODAY&&hab(saved.id)){const ex=Math.round((Date.now()-saved.end)/1000);T={id:saved.id,end:saved.end,total:saved.total,left:0,extra:Math.max(0,ex),over:ex>=0};openSec(saved.id);if(ex>=10800)report()}
else if(location.search.includes('compartida')){window.history.replaceState(null,'',location.pathname);shared()}
else if(get('instalar',false)&&!SOLA()){set('instalar',(+get('instalar',1)||1)-1);set('guia',true);instalar()}
else if(!get('guia',false)){set('guia',true);guide()}
/* el botón «atrás» del celular cierra lo que esté abierto o vuelve al inicio, en vez de salir de la app */
if(OS==='android'){const guard=()=>{if(!window.history.state?.ippo)window.history.pushState({ippo:1},'')},open=()=>!$('veil').hidden||!$('koyomi').hidden;
 new MutationObserver(()=>{if(open())guard()}).observe($('veil'),{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{if(open())guard()}).observe($('koyomi'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('click',e=>{if((e.target.closest('[data-go]')||view==='seccion')&&view!=='inicio')guard()});
 addEventListener('popstate',()=>{if(!$('veil').hidden)close();else if(!$('koyomi').hidden)closeCal();else if(view==='seccion')go('habitos');else if(view!=='inicio')go('inicio');else return;if(open()||view!=='inicio')guard()})}
/* versión nueva: entra sola cuando no estás a mitad de algo */
if('serviceWorker'in navigator&&navigator.serviceWorker.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{const go=()=>!T&&$('veil').hidden&&$('koyomi').hidden&&!document.activeElement?.matches('input,textarea')?location.reload():setTimeout(go,5000);go()});
}
