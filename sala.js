/* Lo común de las salas: voz, repaso espaciado y sello del hábito en Notion (por el mismo puente). */
const $=id=>document.getElementById(id);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function speak(text,lang,rate){
  if(!window.speechSynthesis){$('msg').textContent='Este navegador no tiene voz.';return}
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text),v=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-')===lang)||speechSynthesis.getVoices().find(x=>x.lang.slice(0,2)===lang.slice(0,2));
  u.lang=lang;if(v)u.voice=v;u.rate=rate||.9;speechSynthesis.speak(u);
}

/* Repaso: cajas de Leitner. Bien = vuelve más tarde; mal = vuelve hoy. */
const DAYS=[0,1,3,7,16,30];
function deck(key){
  const all=read(key,{}),today=iso(new Date());
  return{
    due:cards=>cards.filter(c=>!all[c.id]||all[c.id].next<=today),
    learned:cards=>cards.filter(c=>all[c.id]&&all[c.id].box>=3).length,
    grade(c,ok){const box=ok?Math.min(5,((all[c.id]||{}).box||0)+1):0,d=new Date();d.setDate(d.getDate()+DAYS[box]);all[c.id]={box,next:iso(d)};write(key,all)}
  };
}

/* Sello del día: marca la columna del hábito en la fila de hoy. */
function stamp(column,label){
  const btn=$('stamp'),cfg=read('plan-maestro-puente',null),key='sala-sello-'+column;
  let row=null;
  const paint=on=>{btn.classList.toggle('on',on);btn.textContent=on?'済 '+label+' de hoy, hecho':'Marcar '+label+' de hoy'};
  const call=(path,body)=>fetch(cfg.url+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-key':cfg.key},body:body&&JSON.stringify(body)}).then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);return j});
  const load=()=>call('/state?today='+iso(new Date())).then(d=>{row=d.h.find(r=>(r['date:Fecha:start']||'').startsWith(iso(new Date())));paint(!!row&&row[column]==='__YES__')});
  paint(read(key,'')===iso(new Date()));
  if(cfg){load().catch(e=>$('msg').textContent='Sin conexión con Notion: '+e.message)}
  else $('cfg').innerHTML='Para que se marque en Notion, <a href="./">conecta Notion en Mi Hoy</a> una vez en este equipo.';
  btn.onclick=async()=>{
    const on=!btn.classList.contains('on');paint(on);write(key,on?iso(new Date()):'');
    if(!cfg)return;
    try{if(!row||(row['date:Fecha:start']||'').slice(0,10)!==iso(new Date())){await load();paint(on)}
      await call('/update',{page_id:row.url,props:{[column]:on?'__YES__':'__NO__'}});row[column]=on?'__YES__':'__NO__';$('msg').textContent='Guardado en Notion ✓'}
    catch(e){paint(!on);write(key,!on?iso(new Date()):'');$('msg').textContent='No se guardó en Notion: '+e.message}
  };
}

function tabs(){
  document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));
    document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==b.dataset.s);
  });
}
