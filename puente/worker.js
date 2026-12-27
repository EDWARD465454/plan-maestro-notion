// Puente entre tu página de GitHub y tu Notion (Cloudflare Worker).
// Secretos que se configuran en Cloudflare, NUNCA aquí: NOTION_TOKEN y APP_KEY.
const ORIGIN = 'https://edward465454.github.io';
const DS = {
  h: '44036afd-8685-8167-8fcd-000bf9fd3210', // Hábitos de cada día
  t: '44036afd-8685-812e-8edc-000b67192271', // Mis pendientes
  p: '44036afd-8685-8122-b0e9-000be943b4d9', // Mis pagos
  g: '44136afd-8685-8118-baeb-000b3cbb4106', // Periódicos
  c: '44036afd-8685-81ed-8141-000bf2f77f42', // Mis clases (sesiones de cursos)
  d: '44236afd-8685-81a8-b022-000bcd4646a1', // Mi día: todo lo de cada día en una sola lista
  b: '44236afd-8685-8167-a211-000bb61ea385', // Bitácora: lo que cuentas y tus fotos de cada actividad
  s: '249df067-319c-4f52-b8ca-4e997e3880f5', // DB — Series: una fila por ejercicio
};
const CURSOS = '44036afd-8685-81f9-ac53-000bcbc468a9'; // Mis cursos: solo lectura
let env_, schemas = {};

async function notion(path, method = 'GET', body) {
  const r = await fetch('https://api.notion.com/v1/' + path, {
    method,
    headers: { Authorization: 'Bearer ' + env_.NOTION_TOKEN, 'Notion-Version': '2025-09-03', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.message || 'Notion ' + r.status);
  return j;
}
const schema = async k => schemas[k] || (schemas[k] = (await notion('data_sources/' + DS[k])).properties);

// Notion -> formato de la página
function flat(page) {
  const o = { url: page.id };
  for (const [name, v] of Object.entries(page.properties)) {
    if (v.type === 'title' || v.type === 'rich_text') o[name] = v[v.type].map(x => x.plain_text).join('');
    else if (v.type === 'checkbox') o[name] = v.checkbox ? '__YES__' : '__NO__';
    else if (v.type === 'select') o[name] = v.select ? v.select.name : null;
    else if (v.type === 'number') o[name] = v.number;
    else if (v.type === 'date') o['date:' + name + ':start'] = v.date ? v.date.start : null;
    else if (v.type === 'url') o[name] = v.url;
    else if (v.type === 'relation') o[name] = v.relation.map(x => x.id);
    else if (v.type === 'files') { const x = v.files[0]; o[name] = (x && (x.file || x.external)?.url) || null; }
  }
  return o;
}
// formato de la página -> Notion (solo columnas que existen)
async function props(k, p) {
  const s = await schema(k), out = {};
  for (const [key, v] of Object.entries(p)) {
    const d = key.match(/^date:(.+):(start|is_datetime)$/);
    if (d) { if (d[2] === 'start' && s[d[1]]?.type === 'date') out[d[1]] = { date: v ? { start: v } : null }; continue; }
    const t = s[key]?.type;
    const text = [{ text: { content: String(v ?? '').slice(0, 1900) } }];
    if (t === 'title') out[key] = { title: text };
    else if (t === 'rich_text') out[key] = { rich_text: text };
    else if (t === 'checkbox') out[key] = { checkbox: v === '__YES__' };
    else if (t === 'select') out[key] = { select: v ? { name: v } : null };
    else if (t === 'url') out[key] = { url: v || null };
    else if (t === 'relation') out[key] = { relation: [].concat(v || []).slice(0, 20).map(id => ({ id: String(id) })) };
    else if (t === 'number') out[key] = { number: v === '' || v == null ? null : Number(v) };
  }
  return out;
}
async function query(k, filter, ds = DS[k]) { // todas las páginas, de la más antigua a la más nueva
  const out = []; let start_cursor;
  do {
    const j = await notion(`data_sources/${ds}/query`, 'POST', { filter, page_size: 100, start_cursor, sorts: [{ timestamp: 'created_time', direction: 'ascending' }] });
    out.push(...j.results.map(flat));
    start_cursor = j.has_more ? j.next_cursor : undefined;
  } while (start_cursor);
  return out;
}
const create = (k, properties) => notion('pages', 'POST', { parent: { type: 'data_source_id', data_source_id: DS[k] }, properties });

// cursos en marcha y todas sus sesiones
async function cursos() {
  const [k, c] = await Promise.all([query('k', { property: 'En curso', checkbox: { equals: true } }, CURSOS), query('c')]);
  return { k, c };
}
// Mi día: tres días seguidos y el horario base de los hábitos
const BASE = '🧭 Horario base', mover = (dia, n) => { const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dia = (centro, n = 2) => query('d', { or: [
  { and: [{ property: 'Cuándo', date: { on_or_after: mover(centro, -n) } }, { property: 'Cuándo', date: { on_or_before: mover(centro, n) } }] },
  { property: 'De dónde sale', select: { equals: BASE } },
] });
// la hora de fin va con el mismo desfase que la de inicio: Notion usa el del inicio para las dos
const masMin = (f, min) => { const z = (f.match(/([+-]\d\d:\d\d|Z)$/) || ['Z'])[0], d = z === 'Z' ? 0 : (z[0] === '-' ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(4)); return new Date(Date.parse(f) + (min + d) * 60000).toISOString().slice(0, 19) + z; };
// crea o actualiza cada actividad por su clave: repetir el envío no la duplica
async function guardarDia(items) {
  const ok = items.filter(i => i && typeof i.clave === 'string' && i.clave && typeof i.n === 'string' && (!i.f || /^\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d)?([+-]\d\d:\d\d|Z)?)?$/.test(i.f))).slice(0, 15);
  if (!ok.length) return 0;
  const hay = await query('d', { or: ok.map(i => ({ property: 'Clave', rich_text: { equals: i.clave.slice(0, 200) } })) });
  for (const i of ok) {
    const p = await props('d', { Actividad: i.n, Clave: i.clave.slice(0, 200), 'De dónde sale': i.tipo, Hecho: i.hecho ? '__YES__' : '__NO__', Minutos: i.min ?? null });
    const fin = i.f && i.f.length > 10 && i.min ? masMin(i.f, i.min) : null;
    p['Cuándo'] = { date: i.f ? { start: i.f, ...(fin ? { end: fin } : {}) } : null };
    const r = hay.find(x => x.Clave === i.clave.slice(0, 200));
    if (r) await notion('pages/' + r.url, 'PATCH', { properties: p }); else await create('d', p);
  }
  return ok.length;
}
// ¿la página está en alguna de tus tablas? (nada más se puede tocar)
async function tabla(id) {
  if (!/^[0-9a-f-]{32,36}$/i.test(id || '')) return null;
  const page = await notion('pages/' + id);
  return Object.keys(DS).find(x => DS[x] === page.parent.data_source_id) || null;
}
const append = (id, block) => notion(`blocks/${id}/children`, 'PATCH', { children: [block] });
// foto -> archivo de Notion -> imagen al final de la página
async function foto(req, id) {
  const type = req.headers.get('content-type') || '', ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type];
  if (!ext) return { error: 'Solo fotos JPG, PNG o WebP' };
  const bytes = await req.arrayBuffer();
  if (bytes.byteLength > 5 * 1024 * 1024) return { error: 'La foto pasa de 5 MB' };
  const up = await notion('file_uploads', 'POST', { mode: 'single_part', filename: 'foto.' + ext, content_type: type });
  const form = new FormData();
  form.append('file', new Blob([bytes], { type }), 'foto.' + ext);
  const r = await fetch(`https://api.notion.com/v1/file_uploads/${up.id}/send`, { method: 'POST', headers: { Authorization: 'Bearer ' + env_.NOTION_TOKEN, 'Notion-Version': '2025-09-03' }, body: form });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || 'Notion no aceptó la foto');
  await append(id, { object: 'block', type: 'image', image: { type: 'file_upload', file_upload: { id: up.id } } });
  return { ok: true, up: up.id };
}
// Bitácora: una fila por día y actividad; tu voz se añade al final y Claude la ordena después
const ORDENAR = '🎙 Por ordenar', parrafo = t => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ text: { content: t } }] } });
// una fila por ejercicio en «DB — Series»: solo lo que marcaste o dijiste
const MUSCULOS = ['Pecho', 'Espalda', 'Piernas', 'Glúteos', 'Hombros', 'Bíceps', 'Tríceps', 'Abdomen', 'Bicicleta y cardio'];
// imagen de referencia en «Foto»; tu foto real la reemplaza
const IMG = ORIGIN + '/plan-maestro-notion/ippo/img/';
const TARJETA = { gym: 'gym', espiritu: 'mente', ingles: 'ingles', japones: 'japones', gestion: 'gestion', libro: 'libro', agua: 'agua', sueno: 'cierre' };
const POR_MUSCULO = { Pecho: 'Pushups', Espalda: 'One-Arm_Dumbbell_Row', Piernas: 'Bodyweight_Squat', 'Glúteos': 'Butt_Lift_Bridge', Hombros: 'Dumbbell_Shoulder_Press', 'Bíceps': 'Hammer_Curls', 'Tríceps': 'Bench_Dips', Abdomen: 'Crunches', 'Bicicleta y cardio': 'Air_Bike' };
const referencia = ruta => ({ files: [{ type: 'external', name: 'referencia.webp', external: { url: IMG + ruta + '.webp' } }] });
async function series(pagina, dia, lista) {
  try {
    const filas = await query('s', { property: 'Clave', rich_text: { starts_with: dia + '|gym|' } });
    let n = Math.max(0, ...filas.map(f => +String(f.Clave).split('|')[2] || 0));
    for (const e of [].concat(lista || []).slice(0, 20)) {
      const nombre = String(e?.n || '').trim().slice(0, 80);
      if (!nombre) continue;
      const num = v => (+v > 0 && +v < 10000 ? +v : null);
      const p = { ...(MUSCULOS.includes(e.m) ? { 'Músculo': e.m } : {}), ...Object.fromEntries([['Vueltas', e.vueltas], ['Repeticiones', e.reps], ['Segundos', e.seg], ['Carga kg', e.kg]].filter(([, v]) => num(v)).map(([k, v]) => [k, num(v)])) };
      const ya = filas.find(f => String(f.Registro).toLowerCase() === nombre.toLowerCase());
      if (ya) await notion('pages/' + ya.url, 'PATCH', { properties: await props('s', { ...p, ...(e.ok === false ? { Completada: '__NO__' } : { Completada: '__YES__' }) }) });
      else if (e.ok !== false) {
        const img = /^[\w-]+$/.test(e.img || '') ? e.img : POR_MUSCULO[e.m];
        await create('s', { ...await props('s', { ...p, Registro: nombre, 'date:Fecha:start': dia, 'Bitácora': [pagina], Clave: `${dia}|gym|${++n}`, Completada: '__YES__' }), ...(img ? { Foto: referencia('ej/' + img) } : {}) });
      }
    }
  } catch (err) { console.log('series', String(err?.message || err)); }
}

async function bitacora(b) {
  if (!/^\d{4}-\d\d-\d\d\|[a-z]+$/.test(b.clave || '')) return { error: 'Falta la actividad' };
  const texto = String(b.texto || '').trim().slice(0, 15000), envio = String(b.envio || '').slice(0, 60);
  let r = (await query('b', { property: 'Clave', rich_text: { equals: b.clave } }))[0];
  const lista = r && r.Estado === '✨ Ordenado', p = { Actividad: b.act || null, Usé: b.usa || '', ...(lista ? {} : { Nombre: b.n || 'Actividad', Tema: b.tema || '' }), ...(b.min ? { Minutos: b.min } : {}), ...(b.vasos != null ? { Vasos: +b.vasos } : {}) };
  // cada ficha queda dentro de su día en «Hábitos de cada día»
  if (!r?.['Día']?.length) { const d = (await query('h', { property: 'Fecha', date: { equals: b.clave.slice(0, 10) } }).catch(() => []))[0]; if (d) p['Día'] = [d.url]; }
  if (!r) {
    const page = await notion('pages', 'POST', { parent: { type: 'data_source_id', data_source_id: DS.b }, properties: { ...await props('b', { ...p, Clave: b.clave, 'date:Fecha:start': b.clave.slice(0, 10), Estado: '📝 Registrado' }), ...(TARJETA[b.clave.split('|')[1]] ? { Foto: referencia('room/card-' + TARJETA[b.clave.split('|')[1]]) } : {}) }, children: [{ object: 'block', type: 'heading_3', heading_3: { rich_text: [{ text: { content: '🎙 Mis palabras y fotos' } }] } }] });
    r = { url: page.id };
  } else await notion('pages/' + r.url, 'PATCH', { properties: await props('b', p) });
  if (texto && (!envio || r['Envío'] !== envio)) { // repetir el envío no duplica el texto
    await notion(`blocks/${r.url}/children`, 'PATCH', { children: texto.match(/[\s\S]{1,1900}/g).map(parrafo) });
    await notion('pages/' + r.url, 'PATCH', { properties: await props('b', { Envío: envio, Estado: ORDENAR }) });
  }
  const linea = String(b.linea || '').trim().slice(0, 500); // p. ej. cada vaso de agua
  if (linea && envio && r['Envío'] !== envio) {
    await notion(`blocks/${r.url}/children`, 'PATCH', { children: linea.split('\n').map(parrafo) });
    await notion('pages/' + r.url, 'PATCH', { properties: await props('b', { Envío: envio }) });
  }
  if (b.ejercicios?.length) await series(r.url, b.clave.slice(0, 10), b.ejercicios);
  return { id: r.url };
}

// voz -> texto con Whisper en tu propia cuenta de Cloudflare (el audio no se guarda)
async function voz(req) {
  if (!env_.AI) return { error: 'Falta la voz' };
  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length < 800) return { texto: '' };
  if (bytes.length > 2 * 1024 * 1024) return { error: 'Audio muy largo' };
  let bin = ''; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  let antes = ''; try { antes = decodeURIComponent(req.headers.get('x-antes') || '').slice(-200); } catch {}
  const j = await env_.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: btoa(bin), language: 'es', vad_filter: true, ...(antes ? { initial_prompt: antes } : {}) });
  const texto = String(j.text || '').trim();
  return { texto: /^(subt[ií]tulos|¡?gracias por ver|suscr[ií]bete)/i.test(texto) ? '' : texto }; // frases que Whisper inventa en silencio
}
// ficha corta al momento; Claude la completa después con fotos y correcciones
async function ordenar(clave) {
  if (!/^\d{4}-\d\d-\d\d\|[a-z]+$/.test(clave || '') || !env_.AI) return { error: 'No se pudo ordenar' };
  const r = (await query('b', { property: 'Clave', rich_text: { equals: clave } }))[0];
  if (!r) return { error: 'Aún no está guardado' };
  const blocks = (await notion(`blocks/${r.url}/children?page_size=100`)).results, desde = blocks.findIndex(x => x.type === 'heading_3' && x.heading_3.rich_text[0]?.plain_text.startsWith('🎙'));
  const texto = blocks.slice(desde + 1).filter(x => x.type === 'paragraph').map(x => x.paragraph.rich_text.map(y => y.plain_text).join('')).join('\n').slice(-6000);
  if (!texto) return { error: 'No hay nada que ordenar' };
  const gym = clave.endsWith('|gym');
  const a = await env_.AI.run('@cf/mistralai/mistral-small-3.1-24b-instruct', { max_tokens: gym ? 900 : 600, temperature: 0.1, messages: [
    { role: 'system', content: 'Ordena lo que una persona dictó sobre su actividad. Responde SOLO JSON en español: {"resumen":"una frase corta en segunda persona","hice":["máximo 5 puntos cortos"],"mejorar":"un consejo concreto sobre una dificultad que la persona mencionó, o vacío"}. No inventes nada que no haya dicho.' + (gym ? ` Añade también "ejercicios":[{"nombre":"","musculo":"uno de: ${MUSCULOS.join(', ')}","vueltas":null,"repeticiones":null,"segundos":null,"kg":null}] solo con los ejercicios concretos que nombró (no apps ni videos, ni "rutina"); número solo si lo dijo.` : '') },
    { role: 'user', content: `Actividad: ${r.Actividad || r.Nombre}. Dictado: ${texto}` }] });
  const raw = a.response ?? a.choices?.[0]?.message?.content ?? '';
  let j; try { j = typeof raw === 'object' ? raw : JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { return { error: 'No se pudo ordenar' }; }
  const out = { resumen: String(j.resumen || '').slice(0, 300), hice: [].concat(j.hice || []).slice(0, 5).map(x => String(x).slice(0, 150)), mejorar: String(j.mejorar || '').slice(0, 300) };
  if (r.Estado !== '✨ Ordenado') await notion('pages/' + r.url, 'PATCH', { properties: await props('b', { Resumen: out.resumen, ...(out.mejorar ? { Mejorar: out.mejorar } : {}) }) });
  if (gym) await series(r.url, clave.slice(0, 10), [].concat(j.ejercicios || []).map(e => ({ n: e?.nombre, m: e?.musculo, vueltas: e?.vueltas, reps: e?.repeticiones, seg: e?.segundos, kg: e?.kg })));
  return out;
}
const making = {}; // evita crear dos veces la fila del mismo día
function todayRow(today) {
  if (!making[today]) {
    const name = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'][new Date(today + 'T12:00:00Z').getUTCDay()] + ' ' + Number(today.slice(8));
    making[today] = props('h', { 'Día': name, 'date:Fecha:start': today }).then(p => create('h', p)).then(flat)
      .finally(() => setTimeout(() => delete making[today], 15000));
  }
  return making[today];
}

// lo que se repite: si la última ya está hecha (aquí o directo en Notion), se crea la siguiente con su foto, nota e icono
const sumaDias = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const sumaMes = d => { const [y, m, dd] = d.split('-').map(Number), fin = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(dd, fin))).toISOString().slice(0, 10); };
async function copiaArchivo(f) {
  if (f.type === 'external') return { type: 'external', name: f.name || 'foto', external: { url: f.external.url } };
  const r = await fetch(f.file.url), tipo = r.headers.get('content-type') || 'image/jpeg', bytes = await r.arrayBuffer();
  if (!r.ok || bytes.byteLength > 5 * 1024 * 1024) return null;
  const nombre = f.name || 'foto.jpg', up = await notion('file_uploads', 'POST', { mode: 'single_part', filename: nombre, content_type: tipo }), form = new FormData();
  form.append('file', new Blob([bytes], { type: tipo }), nombre);
  const s = await fetch(`https://api.notion.com/v1/file_uploads/${up.id}/send`, { method: 'POST', headers: { Authorization: 'Bearer ' + env_.NOTION_TOKEN, 'Notion-Version': '2025-09-03' }, body: form });
  return s.ok ? { type: 'file_upload', name: nombre, file_upload: { id: up.id } } : null;
}
async function siguiente(k, origen, props_) {
  const page = await notion('pages/' + origen), properties = await props(k, props_), extra = {};
  const nota = page.properties.Nota?.rich_text?.map(x => x.plain_text).join('');
  if (nota) Object.assign(properties, await props(k, { Nota: nota }));
  if (page.properties.Enlace?.url) Object.assign(properties, await props(k, { Enlace: page.properties.Enlace.url }));
  try {
    const fotos = (await Promise.all((page.properties.Foto?.files || []).slice(0, 5).map(copiaArchivo))).filter(Boolean);
    if (fotos.length) properties.Foto = { files: fotos };
    const i = page.icon;
    if (i?.type === 'emoji') extra.icon = { type: 'emoji', emoji: i.emoji };
    else if (i?.type === 'custom_emoji') extra.icon = { type: 'custom_emoji', custom_emoji: { id: i.custom_emoji.id } };
    else if (i?.type === 'external' || i?.type === 'file') { const c = await copiaArchivo({ ...i, name: 'icono.png' }); if (c) { delete c.name; extra.icon = c; } }
    else if (i) extra.icon = i;
  } catch (e) { console.log('copiar', String(e?.message || e)); }
  await notion('pages', 'POST', { parent: { type: 'data_source_id', data_source_id: DS[k] }, properties, ...extra });
}
async function repetir(today) {
  for (const [k, titulo, cada, hecho, fecha] of [['t', 'Qué', 'Cada semana', 'Hecho', 'Fecha'], ['p', 'Pago', 'Cada mes', 'Pagado', 'Fecha límite']]) {
    try {
      const filas = await query(k, { property: cada, checkbox: { equals: true } }), grupos = new Map();
      for (const r of filas) if (r[titulo]) grupos.set(r[titulo], [...(grupos.get(r[titulo]) || []), r]);
      for (const g of grupos.values()) {
        if (g.some(r => r[hecho] !== '__YES__')) continue;
        const col = 'date:' + fecha + ':start', u = g.sort((a, b) => String(a[col] || '').localeCompare(String(b[col] || ''))).pop();
        let d = String(u[col] || today).slice(0, 10);
        if (k === 't') { do d = sumaDias(d, 7); while (d <= today); }
        else { if (!u[col]) continue; d = sumaMes(d); }
        await siguiente(k, u.url, { [titulo]: u[titulo], [hecho]: '__NO__', [cada]: '__YES__', ['date:' + fecha + ':start']: d + String(u[col] || '').slice(10), ...(k === 't' ? { Tipo: u.Tipo } : u.Monto != null ? { Monto: u.Monto } : {}) });
      }
    } catch (e) { console.log('repetir', String(e?.message || e)); }
  }
}

async function state(today) {
  const from = new Date(today + 'T12:00:00Z'); from.setUTCDate(from.getUTCDate() - 8);
  const range = { and: [{ property: 'Fecha', date: { on_or_after: from.toISOString().slice(0, 10) } }, { property: 'Fecha', date: { on_or_before: today } }] };
  const h = await query('h', range);
  if (!h.some(r => (r['date:Fecha:start'] || '').startsWith(today))) h.push(await todayRow(today)); // crea la fila de hoy si falta
  await repetir(today);
  const [t, p] = await Promise.all([query('t', { property: 'Hecho', checkbox: { equals: false } }), query('p', { property: 'Pagado', checkbox: { equals: false } })]);
  return { h, t, p };
}

// titulares de fuentes públicas (RSS); no usan Notion
const FEEDS = [
  ['Gestión', 'https://gestion.pe/arc/outboundfeeds/rss/category/economia/?outputType=xml'],
  ['Rumbo Minero', 'https://www.rumbominero.com/feed/'],
  ['Energiminas', 'https://energiminas.com/feed/'],
  ['BBC Mundo', 'https://feeds.bbci.co.uk/mundo/rss.xml'],
  ['The Guardian', 'https://www.theguardian.com/business/economics/rss'],
  ['New York Times', 'https://rss.nytimes.com/services/xml/rss/nyt/Economy.xml'],
  ['Nikkei Asia', 'https://asia.nikkei.com/rss/feed/nar'],
];
const plain = s => (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
async function headlines() {
  return Promise.all(FEEDS.map(async ([fuente, url]) => {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (lector RSS)' }, cf: { cacheTtl: 900, cacheEverything: true } });
      const xml = r.ok ? await r.text() : '';
      const items = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].slice(0, 4).map(([x]) => ({
        t: plain((x.match(/<title>([\s\S]*?)<\/title>/) || [])[1]), u: plain((x.match(/<link>([\s\S]*?)<\/link>/) || [])[1]),
      })).filter(i => i.t && /^https:\/\//.test(i.u));
      return { fuente, items };
    } catch { return { fuente, items: [] }; }
  }));
}

export default {
  async fetch(req, env) {
    env_ = env;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'content-type,x-key,x-antes', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', Vary: 'Origin' };
    const send = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (!env.APP_KEY || req.headers.get('x-key') !== env.APP_KEY) return send({ error: 'Clave incorrecta' }, 401);
    try {
      const url = new URL(req.url);
      if (req.method === 'GET' && url.pathname === '/state') {
        const today = url.searchParams.get('today') || '';
        if (!/^\d{4}-\d\d-\d\d$/.test(today)) return send({ error: 'Falta la fecha' }, 400);
        return send(await state(today));
      }
      if (req.method === 'GET' && url.pathname === '/racha') { // historial de hábitos, solo lectura
        const today = url.searchParams.get('today') || '';
        if (!/^\d{4}-\d\d-\d\d$/.test(today)) return send({ error: 'Falta la fecha' }, 400);
        const from = new Date(today + 'T12:00:00Z'); from.setUTCDate(from.getUTCDate() - 400);
        return send({ h: await query('h', { and: [{ property: 'Fecha', date: { on_or_after: from.toISOString().slice(0, 10) } }, { property: 'Fecha', date: { on_or_before: today } }] }) });
      }
      if (req.method === 'GET' && url.pathname === '/gestion') { // lo último leído, visto o escuchado (sin el catálogo de fuentes)
        const j = await notion(`data_sources/${DS.g}/query`, 'POST', { page_size: 60, filter: { property: '⭐ Fuente', checkbox: { equals: false } }, sorts: [{ property: 'Fecha', direction: 'descending' }] });
        return send({ g: j.results.map(flat) });
      }
      if (req.method === 'GET' && url.pathname === '/titulares') return send({ n: await headlines() });
      if (req.method === 'GET' && url.pathname === '/cursos') return send(await cursos());
      if (req.method === 'GET' && url.pathname === '/dia') {
        const centro = url.searchParams.get('dia') || '';
        if (!/^\d{4}-\d\d-\d\d$/.test(centro)) return send({ error: 'Falta la fecha' }, 400);
        return send({ d: await dia(centro, Math.min(21, Math.max(2, +url.searchParams.get('n') || 2))) });
      }
      if (req.method === 'POST' && url.pathname === '/foto') {
        const id = url.searchParams.get('page');
        const k = await tabla(id);
        if (!k) return send({ error: 'Página no permitida' }, 403);
        const { up, ...j } = await foto(req, id);
        if (k === 'b' && up) { // en la Bitácora la última foto es también la portada de la tarjeta
          await notion('pages/' + id, 'PATCH', { properties: { Foto: { files: [{ type: 'file_upload', name: 'foto', file_upload: { id: up } }] }, Estado: { select: { name: ORDENAR } } } }).catch(() => {});
        }
        return send(j, j.error ? 400 : 200);
      }
      if (req.method === 'GET' && url.pathname === '/bitacora') {
        const j = await notion(`data_sources/${DS.b}/query`, 'POST', { page_size: 40, sorts: [{ property: 'Fecha', direction: 'descending' }] });
        return send({ b: j.results.map(flat).map(({ Foto, Envío, ...r }) => r) });
      }
      if (req.method === 'POST' && url.pathname === '/voz') {
        const j = await voz(req);
        return send(j, j.error ? 400 : 200);
      }
      const body = await req.json();
      if (req.method === 'POST' && url.pathname === '/ordenar') {
        const j = await ordenar(body.clave);
        return send(j, j.error ? 400 : 200);
      }
      if (req.method === 'POST' && url.pathname === '/nota') { // una línea al final de la página
        const text = String(body.text || '').trim().slice(0, 1900);
        if (!text) return send({ error: 'Nota vacía' }, 400);
        if (!await tabla(body.page_id)) return send({ error: 'Página no permitida' }, 403);
        await append(body.page_id, { object: 'block', type: 'bulleted_list_item', bulleted_list_item: { rich_text: [{ text: { content: text } }] } });
        return send({ ok: true });
      }
      if (req.method === 'POST' && url.pathname === '/bitacora') {
        const j = await bitacora(body);
        return send(j, j.error ? 400 : 200);
      }
      if (req.method === 'POST' && url.pathname === '/dia') {
        if (!Array.isArray(body.items)) return send({ error: 'Falta la lista' }, 400);
        return send({ ok: true, n: await guardarDia(body.items) });
      }
      if (req.method === 'POST' && url.pathname === '/update') {
        if (!/^[0-9a-f-]{32,36}$/i.test(body.page_id)) return send({ error: 'Página no válida' }, 400);
        const page = await notion('pages/' + body.page_id);
        const k = Object.keys(DS).find(x => DS[x] === page.parent.data_source_id); // solo las tablas de arriba
        if (!k) return send({ error: 'Página no permitida' }, 403);
        await notion('pages/' + body.page_id, 'PATCH', { properties: await props(k, body.props) });
        return send({ ok: true });
      }
      if (req.method === 'POST' && url.pathname === '/create' && ['t', 'p', 'g', 'c'].includes(body.kind)) {
        return send({ id: (await create(body.kind, await props(body.kind, body.props))).id });
      }
      return send({ error: 'No existe' }, 404);
    } catch (e) {
      return send({ error: e.message }, 502);
    }
  },
};
