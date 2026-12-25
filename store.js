/* Guarda todo en este equipo (localStorage). Imita el conector que usa la página. */
(function(){
var KEY='plan-maestro-v1',db;
try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
db=db||{h:[],t:[],p:[]};
var subs=[],VIEWS={'813d':'h','816a':'t','811b':'c','8161':'p'},DS={'812e':'t','8122':'p'};
function pad(n){return String(n).padStart(2,'0')}
function iso(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function days(){for(var i=8;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var s=iso(d);
 if(!db.h.some(function(r){return r['date:Fecha:start']===s}))db.h.push({url:'h-'+s,'Día':['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'][d.getDay()]+' '+d.getDate(),'date:Fecha:start':s})}}
function save(){localStorage.setItem(KEY,JSON.stringify(db))}
function rows(k){if(k==='h'){days();return db.h}if(k==='p')return db.p;return db.t.filter(function(r){return (r.Tipo==='🛒 Compra')===(k==='c')})}
function emit(s){s.cb({type:'data',result:{payload:{results:rows(s.k).map(function(r){return Object.assign({},r)})}}})}
function all(){subs.forEach(emit)}
var api={watchTool:function(sv,tool,args,cb){var v=args.data.view_url,k=Object.keys(VIEWS).filter(function(x){return v.indexOf('-'+x+'-')>0})[0];var s={k:VIEWS[k],cb:cb};subs.push(s);setTimeout(function(){emit(s)})},
 callTool:function(sv,tool,a){return new Promise(function(ok){
  if(a.command){[db.h,db.t,db.p].forEach(function(l){l.forEach(function(r){if(r.url===a.page_id)Object.assign(r,a.properties)})});save();setTimeout(all);return ok({payload:{}})}
  var k=Object.keys(DS).filter(function(x){return a.parent.data_source_id.indexOf('-'+x+'-')>0})[0];
  var id='n'+Date.now()+Math.random().toString(36).slice(2,6),row=Object.assign({url:id},a.pages[0].properties);db[DS[k]].push(row);save();setTimeout(all);ok({payload:{pages:[{url:id}]}})})}};
/* Con Notion conectado, todo va por el puente (puente/worker.js) */
var CFG='plan-maestro-puente',cfg=null;try{cfg=JSON.parse(localStorage.getItem(CFG))}catch(e){}
function say(m){var el=document.getElementById('msg');if(el)el.textContent=m}
function call(path,body){return fetch(cfg.url+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-key':cfg.key},body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().catch(function(){throw new Error('el puente respondió '+r.status)}).then(function(j){if(!r.ok)throw new Error(j.error);return j})})}
var last=null,busy=null,again=false;
function pull(){if(busy){again=true;return busy}
 return busy=call('/state?today='+iso(new Date())).then(function(d){busy=null;last=d;say('');subs.forEach(remoteEmit);if(again){again=false;pull()}},function(e){busy=null;again=false;say('Sin conexión con Notion: '+e.message)})}
function remoteEmit(s){if(!last)return;var list=s.k==='h'?last.h:s.k==='p'?last.p:last.t.filter(function(r){return (r.Tipo==='🛒 Compra')===(s.k==='c')});s.cb({type:'data',result:{payload:{results:list.map(function(r){return Object.assign({},r)})}}})}
var remote={watchTool:function(sv,tool,args,cb){var v=args.data.view_url,k=Object.keys(VIEWS).filter(function(x){return v.indexOf('-'+x+'-')>0})[0];subs.push({k:VIEWS[k],cb:cb});setTimeout(pull)},
 callTool:function(sv,tool,a){if(a.command)return call('/update',{page_id:a.page_id,props:a.properties}).then(function(){setTimeout(pull,800);return{payload:{}}});
  var k=Object.keys(DS).filter(function(x){return a.parent.data_source_id.indexOf('-'+x+'-')>0})[0];
  return call('/create',{kind:DS[k],props:a.pages[0].properties}).then(function(j){setTimeout(pull,800);return{payload:{pages:[{url:j.id}]}}})}};
if(cfg){setInterval(function(){if(!document.hidden)pull()},60000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)pull()});addEventListener('online',pull)}
window.claude={use:function(){return Promise.resolve(cfg?remote:api)}};
if(!cfg){days();save()}
addEventListener('storage',function(e){if(!cfg&&e.key===KEY){db=JSON.parse(e.newValue);all()}});
addEventListener('DOMContentLoaded',function(){
 var nb=document.getElementById('nbtn'),nf=document.getElementById('nf');
 nb.textContent=cfg?'✓ Notion conectado':'🔗 Conectar Notion';
 nb.onclick=function(){nf.hidden=!nf.hidden;if(cfg){document.getElementById('nu').value=cfg.url}};
 document.getElementById('noff').onclick=function(){localStorage.removeItem(CFG);location.reload()};
 nf.onsubmit=function(e){e.preventDefault();var u=document.getElementById('nu').value.trim().replace(/\/+$/,''),k=document.getElementById('nk').value.trim();if(!/^https:\/\//.test(u)||!k)return;
  localStorage.setItem(CFG,JSON.stringify({url:u,key:k}));location.reload()};
 document.getElementById('exp').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='plan-maestro-'+iso(new Date())+'.json';a.click()};
 document.getElementById('imp').onchange=function(e){var f=e.target.files[0];if(!f)return;f.text().then(function(t){var d=JSON.parse(t);if(!d.h||!d.t||!d.p)throw 0;db=d;save();location.reload()}).catch(function(){document.getElementById('msg').textContent='Ese archivo no es una copia válida.'})};
});
})();
