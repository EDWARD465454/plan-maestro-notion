/* Apartados: Hábitos (tablero y salas), Biblioteca y Cierre */
{
const $=id=>document.getElementById(id);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('ippo-v-'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('ippo-v-'+k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=id=>`https://app.notion.com/p/${id}`;
const notion=id=>`<a class="nl" href="${N(id)}" target="_blank" rel="noopener">Notion ↗</a>`;
const react=(m,a)=>window.pal?.react(m,a);

const today=new Date().toDateString();
/* qué cuenta como hábito: seis de cada día, cada uno con su meta */
const HB=[['gym','Ejercicio','運動','#e8603f','1 rutina'],['ingles','Inglés','英語','#3f6fe8','1 práctica'],['japones','Japonés','日本語','#d23c48','1 práctica'],['gestion','Informarme','情報','#b98a1e','1 fuente al día'],['libro','Lectura','読書','#a0663a','10 páginas'],['agua','Agua','水','#1f97c4','8 vasos']];
const NH=HB.length;
/* historial de ejemplo (fijo) + lo que marques hoy en «Hoy» */
const rnd=n=>{const v=Math.sin(n*91.7+3)*43758.5;return v-Math.floor(v)};
const S=window.ippoSync;
const hist=(h,ago)=>{if(ago===0)return window.ippoHabits?.get()[HB[h][0]]?1:0;if(S.on){const r=S.histRow(S.add(S.today(),-ago));return r&&r[S.COL[HB[h][0]]]==='__YES__'?1:0}return rnd(h*41+ago)<[.62,.45,.7,.55,.6,.85][h]?1:0};
const racha=()=>{let n=dayCount(0)?1:0;for(let a=1;a<400&&dayCount(a);a++)n++;return n};
const weekCount=h=>[...Array(7)].reduce((a,_,d)=>a+hist(h,d),0);
const dayCount=ago=>HB.reduce((a,_,h)=>a+hist(h,ago),0);
const ring=(v,c,label,big)=>`<div class="ring" style="--v:${Math.round(v*100)};--c:${c}"><b>${big}</b><span>${label}</span></div>`;

/* sonidos propios */
let ac;const audio=()=>(ac=ac||new AudioContext());
const tone=(hz,d=.5,type='triangle',vol=.12,when=0)=>{try{const a=audio(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime+when;o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}catch(e){}};
const bell=()=>[659,880,1318].forEach((f,i)=>tone(f,.7,'sine',.14,i*.18));
/* roce de hoja: el mismo de tu Biblioteca (plan-maestro-notion) */
function rustle(){try{const a=audio(),r=a.sampleRate,n=r*.32|0,b=a.createBuffer(1,n,r),d=b.getChannelData(0);let soft=0,tick=0;
 for(let i=0;i<n;i++){const t=i/n,env=Math.min(1,t*9)*(1-t)**2.2;if(Math.random()<60/r)tick=1;tick*=.985;soft+=.45*(Math.random()*2-1-soft);d[i]=soft*env*(.55+1.3*tick)}
 const s=a.createBufferSource(),hp=a.createBiquadFilter(),lp=a.createBiquadFilter(),g=a.createGain();hp.type='highpass';hp.frequency.value=700;lp.type='lowpass';lp.frequency.value=5200;g.gain.value=.09;s.buffer=b;s.connect(hp).connect(lp).connect(g).connect(a.destination);s.start()}catch(e){}}
const speak=(t,lang)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=lang;u.rate=.85;speechSynthesis.speak(u)}catch(e){window.pal?.talk('Este equipo no tiene voz')}};

/* ---------- temporizador tipo pomodoro (sirve a todas las salas) ---------- */
const T={work:40,rest:20,sets:3,queue:[],i:0,phase:'idle',end:0,left:0,paused:false,iv:0};
const mmss=s=>`${Math.floor(s/60)}:${String(Math.max(0,Math.floor(s%60))).padStart(2,'0')}`;
function timerHTML(){const step=(k,n,v)=>`<div class="step"><span>${n}</span><button data-step="${k}" data-d="-1" aria-label="menos">−</button><b id="t-${k}">${v}</b><button data-step="${k}" data-d="1" aria-label="más">+</button></div>`;
 return`<section class="timer"><div class="dial" id="dial"><b id="tclock">${mmss(T.work)}</b><span id="tphase">Listo</span></div>
 <div class="presets"><button data-preset="40,20">40 s · 20 s</button><button data-preset="600,300">10 · 5 min</button><button data-preset="1500,300">25 · 5 min</button></div>
 <div class="steps">${step('work','Trabajo',mmss(T.work))}${step('rest','Descanso',mmss(T.rest))}${step('sets','Series',T.sets)}</div>
 <div class="two"><button class="go" id="tgo">▶ Empezar</button><button class="go ghost" id="tstop">■</button></div></section>`}
function paintTimer(){const d=$('dial');if(!d)return;const tot=T.phase==='rest'?T.rest:T.work,left=T.phase==='idle'?T.work:T.paused?T.left:Math.max(0,(T.end-Date.now())/1000);
 $('tclock').textContent=mmss(Math.ceil(left));d.style.setProperty('--v',T.phase==='idle'?0:100-left/tot*100);d.dataset.phase=T.phase;
 const name=T.queue[T.i%Math.max(1,T.queue.length)]||'';$('tphase').textContent=T.phase==='idle'?'Listo':(T.phase==='rest'?'Descansa':name||'¡Dale!')+` · ${T.n}/${T.sets*Math.max(1,T.queue.length)}`;
 $('tgo').textContent=T.phase==='idle'?'▶ Empezar':T.paused?'▶ Seguir':'❚❚ Pausa'}
function phase(p){T.phase=p;T.end=Date.now()+(p==='rest'?T.rest:T.work)*1000}
function tick(){if(T.phase!=='idle'&&!T.paused&&Date.now()>=T.end){bell();
  if(T.phase==='work'){if(T.n>=T.sets*Math.max(1,T.queue.length)){stopTimer();window.pal?.leap();react('¡Sesión completa! 🎉');return}phase('rest');react('Respira… 水','sit')}
  else{T.n++;T.i=Math.floor((T.n-1)/T.sets);phase('work');react('¡Vamos!','swat')}}paintTimer()}
function stopTimer(){clearInterval(T.iv);T.phase='idle';T.paused=false;paintTimer()}

/* ---------- gimnasio ---------- */
const GYM={pecho:['Pecho',[['Press de pecho en máquina','Chest press'],['Press de banca','Bench press'],['Aperturas en máquina','Pec deck fly'],['Cruce de poleas','Cable crossover']]],
espalda:['Espalda',[['Jalón al pecho','Lat pulldown'],['Remo sentado en polea','Seated cable row'],['Remo en máquina','Machine row'],['Dominadas asistidas','Assisted pull-up']]],
hombros:['Hombros',[['Press de hombro en máquina','Shoulder press machine'],['Elevaciones laterales','Lateral raise'],['Pájaros en máquina','Reverse pec deck']]],
biceps:['Bíceps',[['Curl en máquina','Preacher curl machine'],['Curl con mancuernas','Dumbbell curl'],['Curl en polea','Cable curl']]],
triceps:['Tríceps',[['Extensión en polea','Triceps pushdown'],['Fondos asistidos','Assisted dip machine'],['Extensión sobre la cabeza','Overhead triceps extension']]],
abdomen:['Abdomen',[['Crunch en máquina','Ab crunch machine'],['Plancha','Plank'],['Elevación de piernas','Hanging leg raise']]],
piernas:['Piernas',[['Prensa de piernas','Leg press'],['Extensión de cuádriceps','Leg extension'],['Curl femoral','Leg curl'],['Sentadilla en Smith','Smith machine squat']]],
gluteos:['Glúteos',[['Hip thrust','Hip thrust'],['Patada de glúteo en máquina','Glute kickback machine'],['Abductores','Hip abduction machine']]]};
let muscle='pecho',side=0;
const yt=q=>`https://www.youtube.com/results?search_query=${encodeURIComponent(q+' cómo usar la máquina técnica')}`;
function body(){const m=(id,d)=>`<path data-muscle="${id}" class="m${muscle===id?' on':''}" d="${d}"/>`;
 const base=`<circle cx="100" cy="30" r="22"/><path d="M90 50h20v14H90z"/><path d="M62 66q38-12 76 0l-8 62q-4 30-2 44H72q2-14-2-44z"/><path d="M62 68q-22 4-24 34l-10 66q-3 14 9 16t14-12l14-64zM138 68q22 4 24 34l10 66q3 14-9 16t-14-12l-14-64z"/><path d="M72 172h56l6 30-4 80-6 66q0 10-12 10t-12-10l0-118-0 0 0 118q0 10-12 10t-12-10l-6-66-4-80z"/>`;
 const front=m('hombros','M62 68q-20 3-23 30q14 6 24-4l8-24q-3-3-9-2zM138 68q20 3 23 30q-14 6-24-4l-8-24q3-3 9-2z')+m('pecho','M72 74q14-8 26 0v28q-14 10-28 0zM128 74q-14-8-26 0v28q14 10 28 0z')+m('biceps','M40 102q12 6 21-2l-8 38q-9 8-19 1zM160 102q-12 6-21-2l8 38q9 8 19 1z')+m('abdomen','M82 112h36l-3 54q-15 10-30 0z')+m('piernas','M73 190l24 4-2 70q-10 8-19 0zM127 190l-24 4 2 70q10 8 19 0z');
 const back=m('espalda','M70 72q30-10 60 0l-8 52-22 30-22-30z')+m('hombros','M62 68q-20 3-23 30q14 6 24-4l8-24zM138 68q20 3 23 30q-14 6-24-4l-8-24z')+m('triceps','M40 102q12 6 21-2l-8 38q-9 8-19 1zM160 102q-12 6-21-2l8 38q9 8 19 1z')+m('gluteos','M74 164q14-8 25 2v26q-16 8-27-4zM126 164q-14-8-25 2v26q16 8 27-4z')+m('piernas','M73 200l24 2-2 62q-10 8-19 0zM127 200l-24 2 2 62q10 8 19 0z');
 return`<svg viewBox="20 4 160 356" role="group" aria-label="Elige un músculo"><g class="skin">${base}</g>${side?back:front}</svg>`}
function gymList(){const w=store.get('kg',{}),done=store.get('ex-'+today,[]);return GYM[muscle][1].map(([es,en])=>`<li class="ex${done.includes(es)?' on':''}"><button class="ck" data-ex="${es}" aria-pressed="${done.includes(es)}" aria-label="Hecho: ${es}">✓</button><div><b>${es}</b><small>${en} · 3 × 10</small></div><label><input inputmode="decimal" data-kg="${es}" value="${esc(w[es]||'')}" placeholder="–">kg</label><a href="${yt(en+' '+es)}" target="_blank" rel="noopener" aria-label="Ver en YouTube cómo usar ${es}">▶</a></li>`).join('')}
function paintGym(){$('bodybox').innerHTML=body();$('exl').innerHTML=gymList();$('mname').textContent=GYM[muscle][0];document.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.side===side));
 T.queue=store.get('ex-'+today,[]).length?T.queue:GYM[muscle][1].slice(0,3).map(x=>x[0])}

/* ---------- salas de enlaces: lo mejor a un toque, sin buscar ---------- */
const yts=q=>`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const tik=q=>`https://www.tiktok.com/search?q=${encodeURIComponent(q)}`;
const YT='https://www.youtube.com/',PLAY='https://play.google.com/store/apps/details?id=',IOS='https://apps.apple.com/app/id';
const ext=(u,t,c='')=>`<a class="${c}" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const OS=/Android/.test(navigator.userAgent)?'android':/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'ios':'';
/* «lo hice»: marca el hábito de la sala (y con eso llega a Notion) */
const did=n=>{if(!['gym','ingles','japones','libro','agua'].includes(room))return'';const on=store.get('did-'+today,[]).includes(n);return`<button class="did" data-did="${esc(n)}" aria-pressed="${on}" aria-label="Lo hice: ${esc(n)}">✓</button>`};
/* app: nombre, para qué, Android, iPhone/iPad */
const app=([ico,n,d,a,i])=>`<li class="lk"><i>${ico}</i><div><b>${n}</b><small>${d}</small></div><span class="os">${a&&OS!=='ios'?ext(PLAY+a,OS?'Abrir':'Android'):''}${i&&OS!=='android'?ext(IOS+i,OS?'Abrir':'iPhone · iPad'):''}</span>${did(n)}</li>`;
/* enlace: icono, nombre, detalle, url */
const lk=([ico,n,d,u])=>`<li class="lk">${ext(u,`<i>${ico}</i><div><b>${n}</b><small>${d}</small></div><span class="arrow">↗</span>`)}${did(n)}</li>`;
const list=(title,items,f=lk)=>`<section>${title?`<h3 class="sub">${title}</h3>`:''}<ul class="lks">${items.map(f).join('')}</ul></section>`;
const doneBtn=id=>{const on=!!window.ippoHabits?.get()[id];return`<button class="done${on?' on':''}" data-tick="${id}" aria-pressed="${on}">${on?'✓ Hecho hoy':'Marcar como hecho hoy'}</button>`};
const tabs=(t,cur)=>`<div class="presets tabs">${t.map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===cur}">${n}</button>`).join('')}</div>`;
let tab='';

const GYMTABS=[['apps','📱 Apps'],['maq','🏋️ Máquinas'],['casa','🤸 Sin máquinas'],['comida','🍳 Comida']];
const GYMLINKS={
apps:()=>list('',[['💪','Hevy','Anota tu rutina de gimnasio','com.hevy','1458862350'],['🤸','Calisteniapp','Rutinas con tu cuerpo, guiadas','me.inakitajes.calisteniapp','1265489771'],['📈','JEFIT','Planes y biblioteca de ejercicios','je.fit','449810000']],app),
maq:()=>list('Ver el video y repetir',[['▶️','Cómo usar las máquinas','Lista de videos, una por una',YT+'playlist?list=PL4cnRDpZsFje8lpbzSuMboGQrF_cDJ8Hl'],['▶️','Jeff Nippard en español','Técnica explicada con estudios',YT+'channel/UCgUvXzDbEa6CeX8A3_J4oTQ'],['▶️','Jeremy Ethier','Los mejores ejercicios por músculo',YT+'@JeremyEthier']])
 +`<details class="stats"><summary>💪 Por músculo y temporizador</summary><div><section class="bodysec"><div class="two seg"><button data-side="0">Frente</button><button data-side="1">Espalda</button></div><div id="bodybox"></div><b id="mname"></b></section><section><ul id="exl"></ul></section>${timerHTML()}</div></details>`,
casa:()=>list('Calistenia',[['▶️','Calistenia para empezar','Lista de videos',YT+'playlist?list=PLOIXepd1L0kArd3pICAqd6cLLa4bKpYSa'],['🎵','TikTok: calistenia','Videos cortos para imitar',tik('rutina calistenia principiantes en casa')]])
 +list('Con una silla',[['▶️','Cuerpo completo en silla','Video guiado',YT+'watch?v=gD14hSNBT7M'],['▶️','Chair Fit Camp','Canal de rutinas en silla',YT+'@chairfitcamp'],['🎵','TikTok: con silla','Videos cortos',tik('ejercicios con silla en casa')]]),
comida:()=>list('App',[['🥗','Fitia','Cuenta calorías y arma tu plan (peruana)','com.nutrition.technologies.Fitia','1448277011']],app)
 +list('Desayunos rápidos',[['🍳','Huevo con arroz','Video de la receta',YT+'watch?v=F68SWl3TXGU'],['🥣','3 desayunos saludables','Video',YT+'watch?v=4iZCn5HeAcg']])};
const gymRoom=()=>{if(!GYMLINKS[tab])tab='apps';return top('運動','Ejercicio',notion('44036afd86858129a329d50b8b51c1ed'))+`<div class="col wide">${doneBtn('gym')}${tabs(GYMTABS,tab)}</div><div class="col wide">${GYMLINKS[tab]()}</div>`};

const PROMPT={ingles:"Act as my friendly English conversation partner. Talk with me about my day, one short question at a time. After each of my answers, correct my mistakes briefly and give me a more natural way to say it.",
japones:"Sé mi compañero de conversación en japonés para principiante. Hazme una pregunta corta a la vez, con kana, romaji y traducción al español. Corrige mis errores en pocas palabras."};
const GPT={ingles:'https://chatgpt.com/g/g-p-6a6f91ebb63c819198e653f2c614225a-profesor-de-ingles/project',japones:'https://chatgpt.com/g/g-p-6b2ecedd291c8191be21ba4b24bc2a46-profesor-de-japones/project'};
const chat=id=>`<section class="chat"><div class="sensei"><i>先生</i><div><b>Tu profesor de ${id==='ingles'?'inglés':'japonés'}</b><small>Tu proyecto de ChatGPT</small></div></div>${ext(store.get('gpt-'+id,'')||GPT[id],'💬 Conversar ahora','go')}<details class="other"><summary>Cambiar enlace</summary><input class="tom gpt" data-gpt="${id}" placeholder="Enlace de otro proyecto" value="${esc(store.get('gpt-'+id,''))}"></details><button class="go ghost" data-copy="${id}">📋 Copiar cómo pedirle que converse</button><p class="mut" id="promptbox">Cópialo en las instrucciones de tu proyecto y usa el botón de voz.</p></section>`;
const ingRoom=()=>top('英語','Inglés',notion('44036afd868581429af2c462af522794'))+`<div class="col wide">${doneBtn('ingles')}</div><div class="col">${chat('ingles')}${list('Apps',[['🗣️','ELSA Speak','Corrige tu pronunciación','us.nobarriers.elsa','1083804886'],['🦉','Duolingo','Un poco cada día','com.duolingo','570060128']],app)}
 ${list('Herramientas',[['🔎','YouGlish','Cómo se pronuncia cualquier frase','https://youglish.com/'],['✍️','DailyDictation','Escucha y escribe lo que oyes','https://dailydictation.com/'],['🎵','LyricsTraining','Completa canciones','https://lyricstraining.com/']])}</div>
 <div class="col">${list('Videos',[['▶️','English with Lucy','Hablar con naturalidad',YT+'@EnglishwithLucy'],['▶️',"Rachel's English",'Pronunciación americana',YT+'@rachelsenglish'],['▶️','BBC Learning English','Escuchar inglés real',YT+'user/bbclearningenglish']])}</div>`;
const japRoom=()=>top('日本語','Japonés',notion('b51bc294f0bb4ff695d6e4104f95a31c'))+`<div class="col wide">${doneBtn('japones')}</div><div class="col">${chat('japones')}${list('Apps',[['🦉','Duolingo','Kana y primeras frases','com.duolingo','570060128'],['🌸','renshuu','Vocabulario y gramática','com.renshuu.renshuu_org','1542730063']],app)}</div>
 <div class="col">${list('Videos',[['▶️','JapanesePod101','Lecciones cortas',YT+'user/japanesepod101'],['▶️','Japanese Ammo with Misa','Gramática explicada con calma',YT+'@JapaneseAmmowithMisa']])}${list('Herramientas',[['🔎','YouGlish en japonés','Cómo suena una palabra','https://youglish.com/japanese'],['🎵','LyricsTraining','Canciones en japonés','https://lyricstraining.com/']])}</div>`;

/* informarme: Gestión primero; cada «Visto» queda anotado para Notion (base Periódicos) */
const INFO=[['gestion','📰 Gestión','Economía',[['📰','Diario Gestión','Web','https://gestion.pe/economia/'],['▶️','Gestión TV','Video',YT+'@diariogestionTV'],['🎧','Podcasts de Gestión','Podcast','https://gestion.pe/noticias/podcast/']]],
['mineria','⛏️ Minería','Minería',[['▶️','Rumbo Minero TV','Video',YT+'user/RUMBOMINEROTV'],['🌐','Rumbo Minero','Web','https://www.rumbominero.com/']]],
['energia','⚡ Energía','Energía',[['🇵🇪','Energiminas · Perú','Web','https://energiminas.com/'],['🌎','BNamericas · Latinoamérica','Web','https://www.bnamericas.com/es/lista/noticias/2']]],
['finanzas','💹 Finanzas','Finanzas',[['🎧','RPP · comentario económico','Podcast','https://rpp.pe/audio/podcast/el-comentario-economico-del-dia'],['🌎','Bloomberg Línea','Web','https://www.bloomberglinea.com/'],['🎧','Odd Lots · en inglés','Podcast','https://podcasts.apple.com/podcast/id1056200096']]],
['quant','∑ Quant','Finanzas',[['🎧','Flirting with Models','Podcast','https://podcasts.apple.com/podcast/id1402620531'],['📄','arXiv q-fin','Web','https://arxiv.org/list/q-fin/recent'],['🧮','QuantStart','Web','https://www.quantstart.com/articles/']]]];
const logs=()=>S.seen().map(r=>({n:r['Periódico']}));
function infoRoom(){const g=INFO.find(x=>x[0]===tab)||INFO[0];tab=g[0];const l=logs();
 return top('情報','Informarme',notion('44136afd8685816eb8ede34d99f014cf'))+`<div class="col wide">${tabs(INFO,tab)}<section><ul class="lks">${g[3].map(([ico,n,tipo,u])=>{const on=l.some(x=>x.n===n);return`<li class="lk">${ext(u,`<i>${ico}</i><div><b>${n}</b><small>${tipo}</small></div>`)}<button class="seen" data-log="${n}" aria-pressed="${on}">${on?'✓ Visto':'Visto'}</button></li>`}).join('')}</ul></section>
 ${tab==='gestion'?`<a class="go ghost" href="${PDFS}" target="_blank" rel="noopener">📚 Mis PDF de Gestión</a>`:''}
 <p class="mut">${l.length?`Hoy: ${l.length} ${l.length===1?'fuente vista':'fuentes vistas'}.`:'Toca «Visto» cuando termines.'}</p></div>`}

/* cada cuarto tiene a su gato haciendo su papel (renders de r3d/rooms.py) */
const d0=new Date(),HAT=d0.getMonth()===11||(d0.getMonth()===0&&d0.getDate()<=6)?'_hat':'';
const SAY={gym:['¡Una más! 💪','Yo cargo, tú cuentas','Fuerza, con calma'],ingles:['Hello! 👋','Repeat after me','Let\'s talk!'],japones:['こんにちは','一歩一歩','がんばって!'],gestion:['¿Qué pasó hoy?','Hmm… interesante 📈','Cinco minutos bastan'],libro:['Una página más','Shh… estoy leyendo','本が好き'],agua:['Glu, glu 💧','¡Salud!','Otro vaso'],musica:['♪ Do, re, mi','Toca conmigo','♫'],pintar:['¿Te gusta?','Un poco de azul…','Sin apuro'],mente:['Inhala… 🌸','Exhala…','Aquí y ahora'],cierre:['Zzz…','Buen trabajo hoy 🌙','Mañana seguimos']};
let cheerUntil=0,bubble='',bubbleUntil=0;const SHEETS={};
function sheet(name){let i=SHEETS[name];if(!i){i=SHEETS[name]=new Image;i.onload=()=>paintCat(true);i.onerror=()=>{i.onerror=null;i.src=`img/room/${name}_hat.webp`};i.src=`img/room/${name}${HAT}.webp`}return i}
const CLIPS={gym:['¿Entrenamos? Yo te acompaño','¡En la cinta! 🏃','¡Saltos! 1, 2, 3'],ingles:['¿Practicamos un rato?','🎤 Sing it with me','Hoy, un capítulo en inglés'],japones:['Hoy toca escribir 日','お茶の時間 · hora del té','折り紙: una grulla'],gestion:['Leamos las noticias','Miremos cómo van los números 📊','Escuchando un podcast 📻'],libro:['¿Qué estamos leyendo?','Leyendo echadito','Una página más… zzz'],agua:['','El pez también toma agua 🐟','¡Chapuzón!'],musica:['¿Tocamos algo?','Rasgueando 🎸','¡Pon pon! 🥁'],pintar:['¿Pintamos?','Con las patitas 🐾','Mi obra maestra ✨'],mente:['Respira conmigo','Estiramos la espalda','Entrenando la cabeza 🧩'],cierre:['Ya es hora de descansar 🌙','Anoto lo bueno de hoy 📔','Mira la luna 🌕']};
let clip=0,clipAt=Date.now(),clipKind='';
const nextClip=()=>{clip=(clip+1)%3;clipAt=Date.now()};
/* qué hace y qué dice según cómo va la meta */
function mood(kind){const h=window.ippoHabits?.get()||{},now=Date.now(),cheer=now<cheerUntil,C=[8,9,10,11],A=kind==='cierre'?[0,1,2,3,4,5]:[0,1,2,3,4,5,6,7];
 const water=kind==='agua'?store.get('water-'+today,0):0;
 if(cheer&&kind!=='cierre')return{s:kind,f:kind==='agua'?A:C,ms:kind==='agua'?150:140,st:'feliz',say:''};
 if(kind==='agua'&&water<2)return{s:kind,f:[12,13],ms:650,st:'sed',say:'Tengo sed… ¿un vaso?'};
 if(now-clipAt>8000)nextClip();
 const b=clip?`${kind}-${'bc'[clip-1]}`:kind,ready=clip&&sheet(b).complete&&sheet(b).naturalWidth,done=kind!=='cierre'&&kind!=='agua'&&h[kind];
 const say=kind==='agua'?(water>=8?'¡Los 8! Estoy feliz 🎉':clip&&ready?CLIPS.agua[clip]:`Van ${water} de 8, sigamos`):done?'¡Hecho hoy! Estoy orgulloso':CLIPS[kind][ready?clip:0];
 return{s:ready?b:kind,f:ready||kind==='cierre'?A:kind==='agua'&&water>=8?C:A,ms:{gym:170,mente:320,cierre:480,libro:420,agua:240}[kind]||240,st:done?'feliz':'',say}}
const catHTML=kind=>`<div class="col wide catcol"><button class="stage" data-cat="${kind}" aria-label="Tu gato. Tócalo"><p class="bubble"></p><canvas width="720" height="720"></canvas></button></div>`;
let lastKey='';
function paintCat(force){const b=document.querySelector('.view:not([hidden]) .stage');if(!b||document.hidden)return;const kind=b.dataset.cat;
 if(kind!==clipKind){clipKind=kind;clip=0;clipAt=Date.now();sheet(kind+'-b');sheet(kind+'-c')}
 const m=mood(kind),img=sheet(m.s),i=m.f[Math.floor(Date.now()/m.ms)%m.f.length],text=Date.now()<bubbleUntil?bubble:m.say;
 const p=b.firstChild;if(p.textContent!==text)p.textContent=text;b.dataset.st=m.st;
 const c=b.lastChild;if(!img.complete||!img.naturalWidth)return;const key=m.s+i;if(!force&&key===lastKey&&c.dataset.done)return;lastKey=key;c.dataset.done=1;
 const w=img.naturalWidth/4,g=c.getContext('2d');g.clearRect(0,0,720,720);g.imageSmoothingQuality='high';g.drawImage(img,i%4*w,(i/4|0)*w,w,w,0,0,720,720)}
setInterval(paintCat,90);
function cheer(m){cheerUntil=Date.now()+2200;if(m){bubble=m;bubbleUntil=cheerUntil}paintCat()}
window.pal={react(m,a){const on=document.querySelector('.view:not([hidden]) .stage');if(on){if(a==='love'||a==='swat')cheer(m);else if(m){bubble=m;bubbleUntil=Date.now()+2600}}else if(a==='love')window.ippo3d?.cheer()},leap(){cheer()},talk(m){bubble=m;bubbleUntil=Date.now()+2600}};
function burst(el){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const r=el.getBoundingClientRect();for(let i=0;i<14;i++){const p=document.createElement('i');p.className='petal';p.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${['#f4a9bb','#ffd66b','#8fc3e6','#fbe0e6'][i%4]}`;document.body.append(p);const a=Math.random()*6.28,d=30+Math.random()*80;p.animate([{opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+40}px) rotate(220deg)`,opacity:0}],{duration:750}).onfinish=()=>p.remove()}}

/* fondo japonés dibujado en vectores: nítido en cualquier pantalla */
const art=c=>{const wave=[0,40,80,120,160,200,240,280,320,360,400].map(x=>[28,20,12].map(r=>`<circle cx='${x}' cy='232' r='${r}'/>`).join('')).join('')+[20,60,100,140,180,220,260,300,340,380].map(x=>[28,20,12].map(r=>`<circle cx='${x}' cy='246' r='${r}'/>`).join('')).join('');
 return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 240' preserveAspectRatio='xMidYMax slice'><rect width='400' height='240' fill='${c}' opacity='.16'/><circle cx='84' cy='70' r='40' fill='${c}' opacity='.55'/><path d='M-20 214 C60 196 96 120 128 92 L152 92 C184 120 232 196 320 214 Z' fill='${c}' opacity='.3'/><path d='M128 92 L152 92 L172 116 L158 110 L148 120 L138 108 L126 118 L110 112 Z' fill='#fff' opacity='.9'/><g fill='${c}' fill-opacity='.14' stroke='${c}' stroke-opacity='.55' stroke-width='2'>${wave}</g></svg>`)}")`};
const TONE={gym:'#d0562f',ingles:'#3f68d8',japones:'#c23b49',gestion:'#b0851f',libro:'#9a6030',agua:'#1f8fbf',musica:'#7a52bd',pintar:'#d9822b',mente:'#3f8f68',cierre:'#6c5fc4'};

/* lectura de libros y agua */
function bookRoom(){const pg=store.get('pages-'+today,0),b=store.get('book','');
 return top('読書','Lectura')+`<div class="col wide">${doneBtn('libro')}</div><div class="col"><section><input class="tom" id="booktitle" placeholder="📕 ¿Qué libro estás leyendo?" value="${esc(b)}"><div class="big-num">${pg}<small> / 10 págs</small></div><div class="pbar"><i style="width:${Math.min(100,pg*10)}%"></i></div><div class="two"><button class="go" data-pg="5">+5 páginas</button><button class="go ghost" data-pg="-5">−5</button></div></section></div>
 <div class="col">${list('App',[['⏱️','Bookly','Cronometra y anota lo que lees','com.twodoor.bookly','1085047737']],app)}${list('Mis libros',[['📚','Mi sala de lectura','Tus PDF',PDFS],['🗂️','Folio','Tu estantería',FOLIO]])}</div>`}
function waterRoom(){const n=store.get('water-'+today,0);return top('水','Agua',notion('44036afd86858129a329d50b8b51c1ed'))+`<div class="col wide"><section><div class="big-num">${n}<small> / 8 vasos</small></div><div class="glasses">${[...Array(8)].map((_,i)=>`<button class="${i<n?'on':''}" data-water="${i+1}" aria-label="Vaso ${i+1}">${i<n?'':'+'}</button>`).join('')}</div></section>
 ${list('Si quieres recordatorios',[['💧','WaterMinder','Avisos para tomar agua','','653031147'],['🦙','Waterllama','Retos con dibujos','','1454778585']],app)}</div>`}

/* ---------- gráfico 3D que se gira con el dedo ---------- */
let yaw=-.25,chartDrag=null;
function chart(){const c=$('chart');if(!c)return;const dpr=Math.min(2,devicePixelRatio),W=c.clientWidth,H=c.clientHeight;if(c.width!==W*dpr){c.width=W*dpr;c.height=H*dpr}const g=c.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const S=Math.min(W/11,H/9.6),cy=Math.cos(yaw),sy=Math.sin(yaw),P=(x,y,z)=>{const X=x*cy-y*sy,Y=x*sy+y*cy;return[W/2+X*S,H*.64+Y*S*.5-z*S]},poly=(p,f)=>{g.fillStyle=f;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
 const shade=(h,k)=>`rgb(${[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*k)).join(',')})`;
 poly([P(-4.6,-4.2,0),P(4.6,-4.2,0),P(4.6,4.2,0),P(-4.6,4.2,0)],'rgba(110,130,160,.16)');
 const bars=[];for(let h=0;h<NH;h++){const n=weekCount(h);bars.push({x:(h%3-1)*3,y:(Math.floor(h/3)-.5)*4.6,n,h})}
 bars.sort((a,b)=>(a.x*sy+a.y*cy)-(b.x*sy+b.y*cy));
 for(const b of bars){const r=.62,z=.15+b.n*.55,c0=HB[b.h][3],q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([dx,dy])=>[b.x+dx,b.y+dy]);
  const faces=[0,1,2,3].map(i=>{const a=q[i],d=q[(i+1)%4];return{a,d,depth:(a[0]+d[0])*sy+(a[1]+d[1])*cy,k:[.62,.8,.7,.54][i]}}).sort((m,n)=>m.depth-n.depth);
  for(const f of faces)poly([P(...f.a,0),P(...f.d,0),P(...f.d,z),P(...f.a,z)],shade(c0,f.k));
  poly(q.map(p=>P(...p,z)),c0);const[u,v]=P(b.x,b.y,z);g.textAlign='center';g.fillStyle=getComputedStyle(c).color;g.font='700 15px "Zen Kaku Gothic New",sans-serif';g.fillText(b.n+'/7',u,v-20);g.font='13px sans-serif';g.fillText(HB[b.h][2],u,v-5)}}

/* ---------- vistas ---------- */
function hcard([id,name,jp,c,goal],h){const done=!!window.ippoHabits?.get()[id];let streak=done?1:0;for(let a=1;a<60&&hist(h,a);a++)streak++;
 return`<div class="hab${done?' on':''}" style="--c:${TONE[id]};--art:${art(TONE[id]).replace(/"/g,'&quot;')}"><button class="open" data-room="${id}"><span class="pic"><img src="img/room/card-${id}${HAT}.webp" alt="" loading="lazy"></span><b>${jp}</b><span class="n">${name}</span><small>${goal} · 🔥 ${streak}</small></button>
 <button class="tick" data-tick="${id}" aria-pressed="${done}" aria-label="${name} hecho">✓</button><div class="week">${[...Array(7)].map((_,i)=>`<i class="${hist(h,6-i)?'on':''}"></i>`).join('')}</div></div>`}
let statsOpen=false;
function dashboard(){const t=dayCount(0)/NH,w=[...Array(7)].reduce((a,_,d)=>a+dayCount(d),0)/(7*NH);
 return`<div class="col wide"><div class="cards">${HB.map(hcard).join('')}</div></div>
 <div class="col"><h3 class="sub">Por gusto, sin meta diaria</h3><div class="extras">${[['musica','音楽','Música'],['pintar','絵','Pintar'],['mente','心体','Mente y cuerpo']].map(([k,j,n])=>`<button data-room="${k}" style="--c:${TONE[k]}"><img src="img/room/card-${k}${HAT}.webp" alt="" loading="lazy"><b>${j}</b><span>${n}</span></button>`).join('')}</div></div>
 <div class="col wide"><details class="stats"${statsOpen?' open':''}><summary>📊 Mis estadísticas</summary><div>
 <section class="kpis">${ring(t,'#e8962a','hoy',dayCount(0)+'/'+NH)}${ring(w,'#2f9e7d','semana',Math.round(w*100)+'%')}${ring(Math.min(1,racha()/21),'#e0527a','racha',racha()+'🔥')}</section>
 <section class="chartbox"><canvas id="chart" aria-label="Gráfico 3D de hábitos de la semana. Arrastra para girarlo."></canvas><p>↔ gira con el dedo</p></section>
 <section><div class="month">${[...Array(28)].map((_,i)=>`<i style="--a:${dayCount(27-i)/NH}"></i>`).join('')}</div><p class="mut">Últimas 4 semanas${S.on?' · de tu Notion':' · datos de ejemplo'}</p></section></div></details></div>`}

const top=(j,n,link)=>`<div class="col wide"><div class="roomtop" style="--c:${TONE[room]};--art:${art(TONE[room]).replace(/"/g,'&quot;')}"><button data-room="" aria-label="Volver a Hábitos">‹</button><div><h2>${j}</h2><span>${n}</span></div>${link||''}</div></div>`;
const NOTES=[['Do','ド',261.6],['Re','レ',293.7],['Mi','ミ',329.6],['Fa','ファ',349.2],['Sol','ソ',392],['La','ラ',440],['Si','シ',493.9],['Do','ド',523.3]];
const BLACK=[[0,277.2],[1,311.1],[3,370],[4,415.3],[5,466.2]];
const ROOM={gym:gymRoom,ingles:ingRoom,japones:japRoom,gestion:infoRoom,libro:bookRoom,agua:waterRoom,
pintar:()=>top('絵','Pintar')+`<div class="col wide">${timerHTML()}</div>`,
musica:()=>top('音楽','Música',notion('44036afd86858179948dfe55a07c3142'))+`<div class="col wide"><section><div class="note" id="note">ド Do</div><div class="piano">${NOTES.map(n=>`<button class="wk" data-hz="${n[2]}" data-n="${n[1]} ${n[0]}">${n[0]}</button>`).join('')}${BLACK.map(([i,hz])=>`<button class="bk" style="left:${(i+1)*12.5-4}%" data-hz="${hz}" data-n="♯" aria-label="tecla negra"></button>`).join('')}</div></section></div><div class="col">${timerHTML()}</div>`,
mente:()=>{const s=store.get('sport-'+today,[]);return top('心体','Mente y cuerpo',notion('44036afd868581119aadf83e4ee4ff01'))+`<div class="col"><section><a class="go" href="https://lichess.org" target="_blank" rel="noopener">♞ lichess.org</a><a class="go ghost" href="https://www.chess.com" target="_blank" rel="noopener">chess.com</a></section><section><button class="cube" id="cube"><b id="ct">0.00</b><span>cubo Rubik</span></button><p class="mut" id="best">${store.get('best')?'Mejor: '+store.get('best')+' s':''}</p></section></div><div class="col"><section><div class="chips">${['🏐 Vóley','⚽ Fútbol','🏀 Básquet','🏊 Natación'].map(n=>`<button aria-pressed="${s.includes(n)}" data-sport="${n}">${n}</button>`).join('')}</div></section></div>`}};

/* biblioteca */
const PDFS='https://edward465454.github.io/plan-maestro-notion/biblioteca.html',FOLIO='https://proclus381.github.io/folio/';
const BOOKS=[['hon','Libro actual','本','#2f6f5e',42],['jp','Japonés I','日','#b23b35',18],['mu','Teoría musical','音','#5b4a8a',7],['en','English Grammar','英','#2c4a7c',55]];
const PAPERS=[['Gestión','#9b2f2a'],['New York Times','#1d1f26'],['Wall Street Journal','#27395a']];
const COURSES=[['SAP','#1f6fb2',['Navegación','Módulo MM','Módulo FI','Proyecto final']],['SIGA','#2f8f76',['Catálogo','Requerimientos','Órdenes','Almacén']],['SIAF','#a5662a',['Compromiso','Devengado','Girado','Reportes']]];
const vol=(k,n,mark,c,kind,i)=>`<button class="vol" data-book="${k}" data-kind="${kind}" style="--c:${c};--h:${[1,.9,.96,.86][i%4]};--d:${i*70}ms" aria-label="${n}"><span class="v3"><span class="vs">${n}</span><span class="vf"><em>${mark}</em><strong>${n}</strong></span><span class="vt"></span></span></button>`;
const prop=(n,c='')=>`<img class="prop ${c}" src="img/decor/${n}.webp" alt="" aria-hidden="true">`;
const shelf=(jp,es,books,a,b)=>`<div class="plate"><b>${jp}</b><span>${es}</span></div><div class="stand">${a?prop(a):''}${books}${b?prop(b):''}</div><div class="board"></div>`;
function library(){const n=store.get('pages-'+today,0),title=store.get('book','');return catHTML('libro')+`<div class="col"><div class="shelfroom">
 <div class="noren"><span>本</span><span>棚</span><span>読</span><span>書</span></div>${prop('farol','hang l')}${prop('farol','hang r')}
 ${shelf('本','Mis libros',BOOKS.map(([k,n,m,c],i)=>vol(k,n,m,c,'book',i)).join(''),'',"bonsai")}
 ${shelf('新聞','Diarios',PAPERS.map(([n,c],i)=>vol('p'+i,n,'新',c,'paper',i+1)).join(''),'daruma','te')}
 ${shelf('授業','Cursos',COURSES.map(([n,c],i)=>vol(n,n,'授',c,'course',i+2)).join(''),'jarron','maneki')}</div></div>
 <div class="col"><section class="reading"><i>読</i><div><small>Leyendo ahora</small><b>${esc(title||'Elige tu libro en Lectura')}</b><div class="bar"><u style="width:${Math.min(100,n*10)}%"></u></div><small>${n} de 10 páginas hoy</small></div></section>
 <a class="go lacquer" href="${PDFS}" target="_blank" rel="noopener">📚 Mis PDF y sala de lectura</a><a class="go ghost" href="${FOLIO}" target="_blank" rel="noopener">Abrir Folio</a></div>`}
function openBook(btn){const k=btn.dataset.book,kind=btn.dataset.kind,name=btn.getAttribute('aria-label'),c=btn.style.getPropertyValue('--c');rustle();
 let right='';
 if(kind==='course'){const mods=COURSES.find(x=>x[0]===k)[2],d=store.get('mod-'+k,[]);right=`<ul class="mods">${mods.map(m=>`<li><button data-mod="${m}" data-c="${k}" aria-pressed="${d.includes(m)}">${m}</button></li>`).join('')}</ul>`}
 else{const read=store.get('read',{});right=`<textarea data-learn="${k}" rows="5" placeholder="Lo que aprendí…">${esc(store.get('learn-'+k,''))}</textarea><button class="go" data-read="${k}">${read[k]?'Leído ✓':'Ya lo leí'}</button>`}
 const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="openbook" style="--c:${c}"><div class="pg left"><em>${kind==='course'?'授業':kind==='paper'?'新聞':'読書'}</em><h3>${name}</h3></div><div class="pg right">${right}</div><div class="leaf"></div></div><button class="x" aria-label="Cerrar">✕</button>`;
 document.body.append(m);setTimeout(rustle,350);react(kind==='course'?'がんばって':'¿Qué dice?','sit');
 m.onclick=e=>{const t=e.target;if(t===m||t.classList.contains('x')){rustle();m.remove();return}
  if(t.dataset.read){const r=store.get('read',{});r[k]=!r[k];store.set('read',r);t.textContent=r[k]?'Leído ✓':'Ya lo leí';if(r[k]){bell();react('¡Bien leído!');window.ippoHabits?.set(kind==='paper'?'gestion':'libro')}}
  if(t.dataset.mod){const key='mod-'+t.dataset.c,d=store.get(key,[]),on=!d.includes(t.dataset.mod);store.set(key,on?[...d,t.dataset.mod]:d.filter(x=>x!==t.dataset.mod));t.setAttribute('aria-pressed',on);if(on){bell();react('¡Avanzas!','love')}}}}

function closing(){const c=store.get('close-'+today,{}),row=S.habitRow()||{};if(row['Ánimo'])c.mood=Object.keys(S.MOOD).find(k=>S.MOOD[k]===row['Ánimo'])||c.mood;if(c.best===undefined&&row['Lo mejor de hoy'])c.best=row['Lo mejor de hoy'];const h=window.ippoHabits?.get()||{},n=HB.filter(x=>h[x[0]]).length;return catHTML('cierre')+`<div class="col"><section class="stamps"><header><h3>今日</h3><span>${n} de ${HB.length} cumplidos</span></header><div>${HB.map(([id,name,jp],i)=>`<p class="${h[id]?'on':''}" style="--d:${i*90}ms"><i>${h[id]?'済':jp[0]}</i><small>${name}</small></p>`).join('')}</div></section>
<section><header><h3>気分</h3><span>¿Cómo te sentiste?</span></header><div class="moods">${[['😄','Genial'],['🙂','Bien'],['😐','Regular'],['😮‍💨','Difícil']].map(([e,n])=>`<button aria-pressed="${c.mood===n}" data-mood="${n}"><i>${e}</i><span>${n}</span></button>`).join('')}</div></section>
<section class="washi"><header><h3>一番</h3><span>Lo mejor de hoy</span></header><textarea id="bestday" rows="3" placeholder="Escribe aquí…">${esc(c.best||'')}</textarea></section></div>
<div class="col"><section><header><h3>明日</h3><span>Mañana, en tres tablillas</span></header><div class="emas">${[0,1,2].map(i=>`<label class="ema" style="--d:${i*120}ms"><b>${'一二三'[i]}</b><input class="tom" data-i="${i}" placeholder="Algo para mañana" value="${esc((c.tom||[])[i]||'')}"></label>`).join('')}</div><button class="go lacquer" id="closeday">🌙 Cerrar el día</button></section></div>`}
/* al cerrar el día suben faroles */
function lanterns(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<9;i++){const e=new Image;e.src='img/decor/farol.webp';e.className='sky-lantern';e.alt='';const w=34+Math.random()*40;e.style.cssText=`left:${5+i*10+Math.random()*6}vw;width:${w}px`;document.body.append(e);e.animate([{transform:'translateY(0) rotate(-6deg)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${Math.random()*60-30}px,-115vh) rotate(8deg)`,opacity:.9}],{duration:3800+Math.random()*2200,delay:i*160,fill:'backwards',easing:'ease-in'}).onfinish=()=>e.remove()}}

let lastWhere='',view='hoy',gymOpen=false,histAsked=false;
function render(){const v=$('v-'+view);if(view==='hoy')return;
 const where=view+(room||''),fresh=where!==lastWhere;lastWhere=where;v.classList.remove('enter');
 v.innerHTML=view==='habitos'?(room?ROOM[room]():dashboard()):view==='biblio'?library():closing();
 if(fresh){void v.offsetWidth;v.classList.add('enter');clearTimeout(render.t);render.t=setTimeout(()=>v.classList.remove('enter'),1400)}
 document.body.dataset.room=view==='habitos'&&room||'';
 if(view==='habitos'&&room)v.firstElementChild.insertAdjacentHTML('afterend',catHTML(room));lastKey='';paintCat(true);
 if(view==='habitos'&&!room){S.on&&!histAsked&&(histAsked=true,S.history());const d=v.querySelector('details');d.ontoggle=()=>{statsOpen=d.open;d.open&&chart()};statsOpen&&chart()}if($('bodybox')){T.queue=GYM[muscle][1].slice(0,3).map(x=>x[0]);paintGym();const d=v.querySelector('details');d.ontoggle=()=>gymOpen=d.open;d.open=gymOpen}paintTimer()}
S.onChange(()=>{const a=document.activeElement;if(view!=='hoy'&&!a?.matches('input,textarea')&&T.phase==='idle'&&!document.querySelector('.modal'))render()});
window.showView=k=>{view=k;room=null;document.body.dataset.view=k;document.body.dataset.room='';document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='v-'+k);render();scrollTo(0,0);stopTimer();};

let cubeT=0,cubeI=0;
document.addEventListener('pointerdown',e=>{const k=e.target.closest('[data-hz]');if(k){tone(+k.dataset.hz,.7);$('note').textContent=k.dataset.n;react('♪',Math.random()<.5?'love':'swat')}
 if(e.target.id==='chart'){chartDrag=[e.clientX,yaw];e.target.setPointerCapture(e.pointerId)}});
document.addEventListener('pointermove',e=>{if(chartDrag){yaw=chartDrag[1]+(e.clientX-chartDrag[0])*.012;chart()}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>chartDrag=null));
addEventListener('resize',()=>view==='habitos'&&!room&&chart());
document.addEventListener('click',e=>{const t=e.target.closest('button,[data-muscle]');if(!t||!t.closest('.view'))return;const d=t.dataset;
 if(d.cat){const l=SAY[d.cat];nextClip();clipAt+=2200;cheer(l[Math.random()*l.length|0]);burst(t.lastChild);tone(520+Math.random()*300,.14);return}
 if(d.hz&&e.detail===0){tone(+d.hz);$('note').textContent=d.n}
 if(d.room!==undefined){room=d.room||null;tab='';stopTimer();if(room==='gym'){T.work=40;T.rest=20}if(['musica','pintar','libro'].includes(room)){T.work=room==='libro'?900:600;T.rest=120;T.sets=1;T.queue=[]}render();scrollTo(0,0);if(room){cheerUntil=0;bubbleUntil=0;paintCat(true)};return}
 if(d.tick){const h=window.ippoHabits,on=!h.get()[d.tick];h.set(d.tick,on);if(on){tone(880,.25);react('¡いいね!','love')}render();return}
 if(d.tab){tab=d.tab;render()}
 if(d.log){const on=!logs().some(x=>x.n===d.log),g=INFO.find(x=>x[0]===tab),it=g[3].find(x=>x[1]===d.log);
  S.logSource({n:d.log,on,tipo:it[2],sector:g[2],url:it[3]});window.ippoHabits?.set('gestion',logs().length>0);if(on){bell();burst(t);react('¡Bien informado! 📈','love')}render()}
 if(d.did!==undefined){const k='did-'+today,l=store.get(k,[]),on=!l.includes(d.did);store.set(k,on?[...l,d.did]:l.filter(x=>x!==d.did));if(on){window.ippoHabits?.set(room,true);bell();burst(t);react('¡Cumplido! ✓','love')}render()}
 if(d.copy){const t2=PROMPT[d.copy];navigator.clipboard?.writeText(t2).then(()=>t.textContent='Copiado ✓').catch(()=>$('promptbox').textContent=t2);if(!navigator.clipboard)$('promptbox').textContent=t2}
 if(d.pg){const k='pages-'+today,n=Math.max(0,store.get(k,0)+ +d.pg);store.set(k,n);rustle();if(n>=10){window.ippoHabits?.set('libro');react('¡Meta leída!','love')}render()}
 if(d.water){const k='water-'+today,n=store.get(k,0)===+d.water?+d.water-1:+d.water;store.set(k,n);tone(300+n*60,.2,'sine');burst(t);if(n===8){window.ippoHabits?.set('agua');bell();react('¡8 vasos!','love')}render()}
 if(d.muscle){muscle=d.muscle;paintGym();tone(520,.12)}
 if(d.side!==undefined){side=+d.side;muscle=side?'espalda':'pecho';paintGym()}
 if(d.ex){const k='ex-'+today,s=store.get(k,[]),on=!s.includes(d.ex);store.set(k,on?[...s,d.ex]:s.filter(x=>x!==d.ex));t.setAttribute('aria-pressed',on);t.closest('li').classList.toggle('on',on);if(on){tone(880,.2);react('💪','love');if(s.length+1>=3)window.ippoHabits?.set('gym')}}
 if(d.preset){[T.work,T.rest]=d.preset.split(',').map(Number);stopTimer();$('t-work').textContent=mmss(T.work);$('t-rest').textContent=mmss(T.rest);paintTimer()}
 if(d.step){const k=d.step,inc=k==='sets'?1:T[k]>=120?60:5;T[k]=Math.max(k==='sets'?1:5,T[k]+inc*d.d);stopTimer();$('t-'+k).textContent=k==='sets'?T[k]:mmss(T[k]);paintTimer()}
 if(t.id==='tgo'){audio();if(T.phase==='idle'){T.n=1;T.i=0;phase('work');clearInterval(T.iv);T.iv=setInterval(tick,200);react('¡Dale!','swat')}else if(T.paused){T.paused=false;T.end=Date.now()+T.left*1000}else{T.paused=true;T.left=Math.max(0,(T.end-Date.now())/1000)}paintTimer()}
 if(t.id==='tstop')stopTimer();
 if(d.book)openBook(t);
 if(t.id==='cube'){if(cubeI){clearInterval(cubeI);cubeI=0;const s=((performance.now()-cubeT)/1000).toFixed(2);$('ct').textContent=s;if(!store.get('best')||+s<+store.get('best')){store.set('best',s);$('best').textContent='Mejor: '+s+' s';window.pal?.leap()}}else{cubeT=performance.now();cubeI=setInterval(()=>{const c=$('ct');if(c)c.textContent=((performance.now()-cubeT)/1000).toFixed(2)},70);react('¡Ya!','swat')}}
 if(d.sport){const k='sport-'+today,s=store.get(k,[]),on=!s.includes(d.sport);store.set(k,on?[...s,d.sport]:s.filter(x=>x!==d.sport));t.setAttribute('aria-pressed',on);if(on)react('¡A jugar!','swat')}
 if(d.mood){const k='close-'+today,c=store.get(k,{});c.mood=d.mood;store.set(k,c);S.day({'Ánimo':S.MOOD[d.mood]});t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));react('Anotado')}
 if(t.id==='closeday'){lanterns();bell();const k='close-'+today,c=store.get(k,{}),sent=c.sent||[];for(const x of(c.tom||[]).map(x=>(x||'').trim()).filter(Boolean))if(!sent.includes(x)){S.addTask(x,'✅ Tarea',S.add(S.today(),1));sent.push(x)}c.sent=sent;store.set(k,c);if(c.best)S.day({'Lo mejor de hoy':c.best});t.textContent='Día cerrado ✓';bell();react('おやすみ… zzz','sleep')}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='bestday')S.day({'Lo mejor de hoy':t.value});if(t.dataset.gpt){const u=t.value.trim();store.set('gpt-'+t.dataset.gpt,/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(u)?u:'');render()}});
document.addEventListener('input',e=>{const t=e.target,k='close-'+today;if(t.dataset.kg){const w=store.get('kg',{});w[t.dataset.kg]=t.value;store.set('kg',w)}if(t.dataset.learn)store.set('learn-'+t.dataset.learn,t.value);if(t.id==='booktitle')store.set('book',t.value);if(t.id==='bestday'){const c=store.get(k,{});c.best=t.value;store.set(k,c)}if(t.classList.contains('tom')&&t.dataset.i){const c=store.get(k,{});c.tom=c.tom||[];c.tom[t.dataset.i]=t.value;store.set(k,c)}});
}
