/* Bamboo Lounge · sito. Legge il calendario serate dallo stesso server delle prenotazioni e la drink list da assets/drinks.js.
   Niente cookie e niente statistiche: in memoria del browser resta solo la lingua (la stessa chiave di drink list e prenotazioni). */
{

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = root.classList.contains('rm');

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const { CONTACT_WA, ENDPOINT, OPEN_DAYS, CLOSED, TIMES, SAME_DAY_UNTIL, LIST_SAME_DAY_UNTIL, CAPACITY, NIGHT_MAX, MAX_AHEAD_DAYS, RENAME, NO_BOOKING_EVENTS } = window.Bamboo;
/* ================= CONFIGURAZIONE: uguale alla pagina /prenota ================= */
const BOOK = '/prenota/';
const SHOW_NIGHTS = 10;
/* ============================================================================== */

const T = {
 it: {
  skip: 'Vai al contenuto', nNights: 'Eventi', nDrinks: 'Drink', nPlace: 'Il locale', nFind: 'Contatti', book: 'Prenota', menu: 'Menu',
  hSub: 'drinks, food & vinyl', hAddr: 'Via Alfredo Testoni 5/A, Bologna', hDays: 'Mer–dom, dalle 19',
  ctaBook: 'Prenota un tavolo', ctaDrinks: 'Drink list', scroll: 'Scorri', next: 'Prossima serata', tonight: 'Stasera', tomorrow: 'Domani',
  man: 'Dove lounge e clubbing si incontrano.',
  kNights: 'Calendario', tNights: 'Eventi', nightsLead: 'Le serate sono su guest list: prenota un tavolo o chiedi di entrare in lista.',
  allDates: 'Tutte le date', prev: 'Serate precedenti', nextN: 'Serate successive', drag: 'Trascina',
  cBook: 'Prenota', cList: 'Lista', cListOnly: 'Entra in lista', soldout: 'Sold out', tablesOut: 'Tavoli finiti', onlyList: 'Solo lista', onlyTables: 'Solo tavoli', noEvent: 'Bamboo Lounge',
  kDrinks: 'Cocktail bar', tDrinks: 'Drink', drinksLead: 'Classici, signature e bottiglie.', openDrinks: 'Tutta la drink list',
  from: 'da', nItems: n => n === 1 ? '1 drink' : n + ' drink', bottle: 'bottiglia', glass: 'calice',
  kPlace: 'Via Testoni 5/A', tPlace: "Inside", placeLead: "Dal primo drink al DJ set.",
  placeP: 'Le luci si abbassano, il vinile gira. Si comincia con un aperitivo in via Testoni e si resta per la musica.',
  f1: 'serate a settimana, da mercoledì a domenica', f2: 'si aprono i tavoli, ultimo arrivo a mezzanotte', f3: "il tavolo è tuo per un'ora e mezza",
  altTable: 'Un tavolino tra le piante, con la lampada accesa', altCorner: 'Un cocktail appena servito sul bancone', reelLbl: 'Una serata a Bamboo', sndOn: 'alza il volume', sndOff: 'togli l\'audio',
  kHow: 'Tavoli e lista', tHow: 'Prenota',
  s1t: 'Scegli la serata', s1p: 'Tavoli dalle 19, ultimo arrivo a mezzanotte.',
  s2t: 'Quanti siete, a che ora', s2p: "Il tavolo è tuo per un'ora e mezza.",
  s3t: 'Invia su WhatsApp', s3p: 'Premi Invia nella chat e attendi la conferma del Bamboo.',
  s4t: 'QR alla porta', s4p: 'Dopo la conferma, mostra il tuo biglietto all’ingresso.',
  lT: 'Niente tavolo? Chiedi la guest list', lP: 'Per il dopo cena. Posti limitati, fino a 5 persone per lista.', lCta: 'Entra in lista',
  kFind: 'Bologna', tFind: 'Ci trovi qui', hours: 'Orari', hoursP: 'Mercoledì–domenica, dalle 19.', hoursP2: 'Lunedì e martedì si riposa.',
  contacts: 'Scrivici', dir: 'Come arrivi', dirCta: 'Apri la mappa',
  resp: 'Bevi responsabilmente. Alcol solo dai 18 anni in su.', priv: 'Privacy', close: 'Chiudi', bookTitle: 'Tavoli e lista',
  marq: ['Via Testoni 5/A', 'Mer–dom', 'Dalle 19', 'Guest list e tavoli'],
  title: 'Bamboo Lounge · Cocktail bar, musica e serate a Bologna', locale: 'it-IT'
 },
 en: {
  skip: 'Skip to content', nNights: 'Events', nDrinks: 'Drinks', nPlace: 'The venue', nFind: 'Find us', book: 'Book', menu: 'Menu',
  hSub: 'drinks, food & vinyl', hAddr: 'Via Alfredo Testoni 5/A, Bologna', hDays: 'Wed–Sun, from 7 pm',
  ctaBook: 'Book a table', ctaDrinks: 'Drink list', scroll: 'Scroll', next: 'Up next', tonight: 'Tonight', tomorrow: 'Tomorrow',
  man: 'Where lounge meets clubbing.',
  kNights: 'Calendar', tNights: 'Events', nightsLead: 'Our nights run on a guest list: book a table or ask to get on the list.',
  allDates: 'All dates', prev: 'Earlier nights', nextN: 'Later nights', drag: 'Drag',
  cBook: 'Book', cList: 'List', cListOnly: 'Get on the list', soldout: 'Sold out', tablesOut: 'Tables gone', onlyList: 'List only', onlyTables: 'Tables only', noEvent: 'Bamboo Lounge',
  kDrinks: 'Cocktail bar', tDrinks: 'Drinks', drinksLead: 'Classics, signatures and bottles.', openDrinks: 'Full drink list',
  from: 'from', nItems: n => n === 1 ? '1 drink' : n + ' drinks', bottle: 'bottle', glass: 'glass',
  kPlace: 'Via Testoni 5/A', tPlace: 'Il locale', placeLead: "Bologna's loudest living room.",
  placeP: 'Bamboo, amber light and vinyl on the decks. Come for the aperitivo, stay for the set. Wednesday to Sunday, in the heart of Bologna.',
  f1: 'nights a week, Wednesday to Sunday', f2: 'tables open, last arrival at midnight', f3: 'your table for an hour and a half',
  altTable: 'A small table among the plants, lamp on', altCorner: 'A fresh cocktail on the bar', reelLbl: 'A night at Bamboo', sndOn: 'turn it up', sndOff: 'mute',
  kHow: 'Tables and list', tHow: 'Book',
  s1t: 'Pick your night', s1p: 'Tables from 7 pm, last arrival at midnight.',
  s2t: 'How many, what time', s2p: 'The table is yours for an hour and a half.',
  s3t: 'Send on WhatsApp', s3p: 'Tap Send in the chat and wait for Bamboo to confirm.',
  s4t: 'QR at the door', s4p: 'Once confirmed, show your ticket at the door.',
  lT: 'No table? Get on the guest list', lP: 'For after dinner. Limited spots, up to 5 people per list.', lCta: 'Get on the list',
  kFind: 'Bologna', tFind: 'Find us', hours: 'Hours', hoursP: 'Wednesday to Sunday, from 7 pm.', hoursP2: 'Monday and Tuesday we rest.',
  contacts: 'Hit us up', dir: 'Getting here', dirCta: 'Open the map',
  resp: 'Drink responsibly. Alcohol 18+ only.', priv: 'Privacy', close: 'Close', bookTitle: 'Tables and guest list',
  marq: ['Via Testoni 5/A', 'Wed–Sun', 'From 7 pm', 'Guest list & tables'],
  title: 'Bamboo Lounge · Drinks and DJ nights in Bologna', locale: 'en-GB'
 }
};
let lang = 'it';
try { lang = localStorage.getItem('bamboo-lang') || ((navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'); } catch (e) {}
if (lang !== 'en') lang = 'it';



/* Il loop è facoltativo. La pagina non richiede audio fino al primo tocco. */
const disc = $('#turntable'), audio = $('#groove'), listen = $('#listen');
let audioBusy=false;
function renderPlayer(){
 const playing=disc.classList.contains('playing');
 listen.setAttribute('aria-pressed',String(playing));
 listen.setAttribute('aria-label',(lang==='it'?'Ascolta':'Play')+' Via Testoni');
 $('span',listen).textContent=playing?(lang==='it'?'Pausa':'Pause'):T[lang].play;
}
function stopMusic(){
 if (!audio.paused && audio.pause) audio.pause();
}
listen.hidden=false;
listen.addEventListener('click',async()=>{
 if(!audio.paused || audioBusy){stopMusic(); return}
 $('#audioStatus').textContent='';
 audioBusy=true;
 try{
  audio.volume=.55;
  if(vid && !vid.muted){vid.muted=true;sndLabel()}
  await audio.play();
 }catch(e){
  if(e.name!=='AbortError'){
   $('#audioStatus').textContent=lang==='it'?'Audio non disponibile':'Audio unavailable';
   $('span',listen).textContent=lang==='it'?'Riprova':'Retry';
  }
 }finally{audioBusy=false}
});
audio.addEventListener('playing',()=>{disc.classList.add('playing');renderPlayer()});
audio.addEventListener('pause',()=>{disc.classList.remove('playing');renderPlayer()});
document.addEventListener('visibilitychange',()=>{if(document.hidden) stopMusic()});
addEventListener('pagehide',stopMusic);

/* La fascia in copertina usa solo le date prenotabili. */
let bill = [], billIndex = 0;
function renderBill(){
 const n=bill[billIndex], t=T[lang], nx=$('#next');
 $('#billNav').hidden=bill.length<2;
 const tag=$('.bill-caption span:last-child');
 tag.textContent=billIndex===0?t.next:t.kNights;
 if (!n) {
  $('#billDate').textContent='';
  $('#nextTxt').textContent=evState==='loading'?t.loading:evState==='err'?(lang==='it'?'Vedi disponibilità':'Check availability'):t.allDates;
  nx.href='#serate';nx.removeAttribute('data-book');nx.removeAttribute('aria-label');
  return;
 }
 const event=evOf(n.v);
 const date=n.d.toLocaleDateString(t.locale,{weekday:'short',day:'numeric',month:'short'}).replaceAll('.','');
 $('#billDate').textContent=(relLabel(n.d)?relLabel(n.d)+' · ':'')+date;
 $('#nextTxt').textContent=event?.name||event?.note||t.noEvent;
 nx.href=bookHref(n.v,n.table?0:1);
 nx.setAttribute('data-book','');
 nx.setAttribute('aria-label', (n.table?t.ctaBook:t.lCta)+' · '+$('#nextTxt').textContent+' · '+date);
}
function turnBill(delta){
 if(!bill.length)return;
 billIndex=(billIndex+delta+bill.length)%bill.length;
 renderBill();decorate();
}
$('#bNext').addEventListener('click',()=>turnBill(1));
$('#bPrev').addEventListener('click',()=>turnBill(-1));
function renderMarq(){
 const ast = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#ast"/></svg>';
 const run = T[lang].marq.map(x => `<span>${esc(x)}</span>${ast}`).join('');
 $('#marq').innerHTML = run + run + run + run;
 marqRun = 0;
}
/* nastro: scorre piano da solo, accelera quando scorri la pagina e cambia verso con te */
const marqEl = $('#marq');
let marqX = 0, marqRun = 0, marqDir = -1, marqBoost = 0, marqOn = false, marqLastY = window.scrollY, marqLastT = 0;
if (!reduce && 'IntersectionObserver' in window) {
 marqEl.classList.add('live');
 new IntersectionObserver(([en]) => { marqOn = en.isIntersecting; if (marqOn) scheduleFrame(); }, {rootMargin: '100px 0px'}).observe(marqEl);
}
function marqTick(t){
 const dt = Math.min(50, t - (marqLastT || t)); marqLastT = t;
 const y = window.scrollY, dy = y - marqLastY; marqLastY = y;
 if (!marqOn || !marqEl.classList.contains('live')) return;
 if (dy) marqDir = dy > 0 ? -1 : 1;
 marqBoost += (Math.min(Math.abs(dy), 60) * .22 - marqBoost) * .08;
 if (!marqRun) marqRun = marqEl.scrollWidth / 4;
 if (!marqRun) return;
 marqX += marqDir * (.05 + marqBoost * .05) * dt;
 if (marqX <= -marqRun) marqX += marqRun;
 if (marqX > 0) marqX -= marqRun;
 marqEl.style.transform = `translate3d(${marqX.toFixed(1)}px,0,0)`;
}
function applyLang(){
 const t = T[lang];
 root.lang = lang;
 document.title = t.title;
 $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
 $$('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string' && el.id !== 'man') el.textContent = v; });
 $$('[data-ta]').forEach(el => { const v = t[el.dataset.ta]; if (typeof v === 'string') el.setAttribute('aria-label', v); });
 $$('[data-tt]').forEach(el => { const v = t[el.dataset.tt]; if (typeof v === 'string') el.setAttribute(el.tagName === 'IMG' ? 'alt' : 'title', v); });
 renderPlayer(); renderMarq(); renderNights(); renderDrinks(); sndLabel();
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
 lang = b.dataset.lang;
 try { localStorage.setItem('bamboo-lang', lang); } catch (e) {}
 applyLang(); measure();
}));

/* ---------- serate dal calendario (stesse regole della pagina /prenota) ---------- */
let EV = {}, CAL = {}, AV = {}, LI = {}, NIGHT = null, evState = 'loading';
const nowRome = () => new Date(new Date().toLocaleString('en-US', {timeZone: 'Europe/Rome'}));
const tidy = s => /[a-zà-ù]/.test(s) ? s : s.toLowerCase().replace(/(^|[\s(\-\/])([a-zà-ù])/g, (m, a, b) => a + b.toUpperCase());
const rename = n => RENAME[String(n).trim().toLowerCase()] || n;
const evOf = v => { if (CAL[v] && CAL[v].ev) return {name: CAL[v].ev, note: ''}; const e = EV[v]; if (!e) return null; return {name: (e.n || []).map(n => tidy(rename(n))).join(', '), note: e.t || ''}; };
const extNight = v => { const e = EV[v]; return !!e && (e.n || []).some(n => NO_BOOKING_EVENTS.some(k => String(n).toLowerCase().includes(k))); };
function isOpen(d, m){
 const v = iso(d), k = CAL[v];
 if (k && k.s) return k.s === 'Aperta' || (k.s === 'Solo lista' && m !== 'table') || (k.s === 'Solo tavoli' && m !== 'list');
 return OPEN_DAYS.includes(d.getDay()) && !CLOSED.includes(v) && !extNight(v);
}
function firstNight(m){
 const n = nowRome(), d = new Date(n.getFullYear(), n.getMonth(), n.getDate());
 if (n.getHours() < 6) return d;
 const [h, mm] = (m === 'table' ? SAME_DAY_UNTIL : LIST_SAME_DAY_UNTIL).split(':').map(Number);
 if (n.getHours() * 60 + n.getMinutes() >= h * 60 + mm) d.setDate(d.getDate() + 1);
 return d;
}
const ord = tm => { const [h, m] = tm.split(':').map(Number); return (h < 6 ? h + 24 : h) * 60 + m; };
function slotsFor(v){
 const n = nowRome();
 if (n.getHours() < 6 || v !== iso(n)) return TIMES;
 const lim = n.getHours() * 60 + n.getMinutes() + 30;
 return TIMES.filter(tm => ord(tm) >= lim);
}
const listFree = v => LI[v] != null ? LI[v] : NIGHT_MAX;
const nightFree = v => NIGHT ? (NIGHT[v] ?? NIGHT_MAX) : listFree(v);
const freeAt = (v, tm) => { const m = AV[v]; return Math.min(m && m[tm] != null ? m[tm] : CAPACITY, nightFree(v)); };
function nightsList(count){
 const out = [], d = firstNight('any'), ft = iso(firstNight('table'));
 for (let i = 0; out.length < count && i < MAX_AHEAD_DAYS; i++, d.setDate(d.getDate() + 1)) {
  if (!isOpen(d, 'any')) continue;
  const v = iso(d);
  const table = isOpen(d, 'table') && v >= ft && !slotsFor(v).every(tm => freeAt(v, tm) < 1);
  const list = isOpen(d, 'list') && Math.min(listFree(v),nightFree(v)) > 0;
  out.push({d: new Date(d), v, table, list, s: CAL[v] && CAL[v].s});
 }
 return out;
}
const bookHref = (v, m) => BOOK + '?' + (m ? 'm=lista&' : '') + 'd=' + v;
function relLabel(d){
 const n = nowRome(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate());
 if (n.getHours() < 6) t0.setDate(t0.getDate() - 1);
 const diff = Math.round((d - t0) / 864e5);
 return diff === 0 ? T[lang].tonight : diff === 1 ? T[lang].tomorrow : '';
}
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
function renderNights(){
 if (evState === 'loading') {renderBill(); return;}
 const t = T[lang], ns = evState==='err' ? [] : nightsList(SHOW_NIGHTS);
 const info=$('#calInfo'), en=lang==='en';
 info.hidden=ns.length>0;
 $('#slider').hidden=!ns.length;
 $('.slider-ctl').hidden=!ns.length;
 if(!ns.length){
   info.innerHTML=(evState==='err' ? (en?'Calendar unavailable.':'Calendario non disponibile.') : (en?'No dates available.':'Nessuna data disponibile.'))+
     ' <button type="button">'+(en?'Retry':'Riprova')+'</button> <a href="https://wa.me/'+CONTACT_WA+'">WhatsApp</a>';
   const retry=info.querySelector('button');
   retry.onclick=()=>{retry.disabled=true;loadEvents()};
 }

 $('#slider').innerHTML = ns.map(n => {
  const e = evOf(n.v), rel = relLabel(n.d), today = rel === t.tonight;
  const name = e && (e.name || e.note), note = e && e.name && e.note ? e.note : '';
  const wd = cap(n.d.toLocaleDateString(t.locale, {weekday: 'long'}));
  const mon = cap(n.d.toLocaleDateString(t.locale, {month: 'long'}));
  const st = n.s === 'Solo lista' ? t.onlyList : n.s === 'Solo tavoli' ? t.onlyTables : !n.table && n.list && isOpen(n.d, 'table') && n.v >= iso(firstNight('table')) ? t.tablesOut : '';
  const full = !n.table && !n.list;
  const label = `${wd} ${n.d.getDate()} ${mon}, ${name || t.noEvent}`;
  let act;
  if (full) act = `<span class="c-go">${esc(t.soldout)}</span>`;
  else if (n.table) act = `<a class="c-go" href="${bookHref(n.v)}" data-book draggable="false" aria-label="${esc(t.cBook + ': ' + label)}">${esc(t.cBook)}${ARR}</a>` + (n.list ? `<a class="c-li" aria-label="${esc(t.cList+': '+label)}" href="${bookHref(n.v, 1)}" data-book draggable="false">${esc(t.cList)}</a>` : '');
  else act = `<a class="c-go" href="${bookHref(n.v, 1)}" data-book draggable="false" aria-label="${esc(t.cListOnly + ': ' + label)}">${esc(t.cListOnly)}${ARR}</a>`;
  return `<article class="card${today ? ' today' : ''}${full ? ' full' : ''}"><div class="c-top"><span>${esc(wd)}</span>${rel ? `<span class="c-rel">${esc(rel)}</span>` : ''}</div>`
   + `<p class="c-day">${n.d.getDate()}</p><p class="c-mon">${esc(mon)}</p><div class="c-cut" aria-hidden="true"></div>`
   + `<h3 class="c-ev${name ? '' : ' none'}${(e && e.name) || !name ? ' fmt' : ''}">${esc(name || t.noEvent)}</h3>${note ? `<p class="c-note">${esc(note)}</p>` : ''}`
   + `${st || full ? `<p class="c-st">${esc(full ? t.soldout : st)}</p>` : ''}<div class="c-act">${act}</div></article>`;
 }).join('');
 const selected=bill[billIndex]?.v;
 bill=ns.filter(n=>n.table||n.list);
 billIndex=Math.max(0,bill.findIndex(n=>n.v===selected));
 renderBill();
 decorate();
 renderPromo();
 const items=ns.filter(n=>evOf(n.v)?.name).map(n=>({
  '@type':'Event',name:evOf(n.v).name,startDate:n.v,
  url:'https://bamboobologna.it/?serata='+n.v,
  location:{'@type':'Place',name:'Bamboo Lounge Bistrot',address:JSON.parse($('script[type="application/ld+json"]').textContent).address}
 }));
 let schema=$('#eventData');
 if(!schema){schema=document.createElement('script');schema.id='eventData';schema.type='application/ld+json';document.head.append(schema)}
 schema.textContent=JSON.stringify({'@context':'https://schema.org','@graph':items});
 sliderState();
 if (io) io.observe($('#slider'));
}
const promoDate=new URLSearchParams(location.search).get('serata');
if(/^\d{4}-\d{2}-\d{2}$/.test(promoDate||'')){
 $('#promoNight').hidden=false;
 $('#promoNight').innerHTML='<div><p>Bamboo Lounge · Bologna</p><h2 id="promoTitle" aria-busy="true">'+(lang==='it'?'Serata…':'Event…')+'</h2></div>';
}
function renderPromo(){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(promoDate||''))return;
 const el=$('#promoNight'), en=lang==='en';
 const n=evState==='ok' && nightsList(MAX_AHEAD_DAYS).find(x=>x.v===promoDate);
 const e=n && evOf(n.v), title=e?.name||'Bamboo Lounge';
 const day=n?n.d.toLocaleDateString(T[lang].locale,{weekday:'long',day:'numeric',month:'long'}):'';
 el.hidden=false;
 document.title=title+' · '+(day?day+' · ':'')+'Bamboo Bologna';
 el.innerHTML='<div><p>Bamboo Lounge · Bologna</p><h2 class="fmt" id="promoTitle">'+esc(title)+'</h2><p>'+
  esc(n?day:(en?'Date unavailable':'Data non disponibile'))+'</p><p>Via Alfredo Testoni 5/A</p>'+
  (n&&n.table?'<a data-book href="'+bookHref(n.v)+'">'+(en?'Book a table':'Prenota un tavolo')+'</a>':'')+
  (n&&n.list?'<a data-book href="'+bookHref(n.v,1)+'">'+(en?'Guest list':'Entra in lista')+'</a>':'')+
  (n&&!n.table&&!n.list?'<p>Sold out</p>':'')+
  '<a href="#serate">'+(en?'Other dates':'Altre date')+'</a></div>';
 decorate();
}
function decorate(){
 const tags=Bamboo.campaign();
 if(!Object.keys(tags).length) return;
 $$('a[data-book]').forEach(a=>{const u=new URL(a.href);if(u.origin!==location.origin)return;
 Object.entries(tags).forEach(([k,v])=>u.searchParams.set(k,v));a.href=u.href;});
}
decorate();
async function loadEvents(){
 try {
  const c = JSON.parse(sessionStorage.getItem('bamboo-events') || 'null');
  if (c && Date.now() - c.at < 6e4) { EV = c.ev || {}; CAL = c.ca || {}; AV = c.av || {}; LI = c.ls || {}; NIGHT = c.nt || null; evState = 'ok'; renderNights(); measure(); return; }
 } catch (e) {}
 try {
  const j = await Bamboo.read(ENDPOINT + '?events=1');
  if(!j.events) throw Error('events');
  EV = j.events || {}; CAL = j.cal || {}; AV = j.avail || {}; LI = j.list || {}; NIGHT = j.night || null; evState = 'ok';
  try { sessionStorage.setItem('bamboo-events', JSON.stringify({at: Date.now(), campaigns:j.campaigns===true, ev: EV, ns: 'cal' in j, ca: CAL, vf: !!j.verify, vm: j.vmin || 10, av: AV, ls: LI, nt:NIGHT})); } catch (e) {}
 } catch (e) { evState = 'err'; }
 renderNights(); measure();
}

/* ---------- drink: la scala delle categorie ---------- */
const openCats = new Set();
function renderDrinks(){
 const D = window.BAMBOO_DRINKS, el = $('#stairs');
 if (!D || !el) return;
 const t = T[lang];
 const eur = p => new Intl.NumberFormat(t.locale, {style: 'currency', currency: 'EUR', minimumFractionDigits: p % 1 ? 2 : 0}).format(p);
 el.innerHTML = D.menu.map((c, i) => {
  const min = Math.min(...c.items.map(x => Math.min(x.p == null ? 1e9 : x.p, x.pc == null ? 1e9 : x.pc)));
  const items = c.items.map(x => {
   const [n, d] = x[lang];
   const pr = c.lab ? [x.p != null ? `<small>${esc(t.bottle)}</small> ${eur(x.p)}` : '', x.pc != null ? `<small>${esc(t.glass)}</small> ${eur(x.pc)}` : ''].filter(Boolean).join(' · ') : eur(x.p != null ? x.p : x.pc);
   return `<li><p class="it-n"><span>${esc(n)}</span><b>${pr}</b></p><p class="it-d">${esc(d)}</p></li>`;
  }).join('');
  const open = openCats.has(c.id);
  return `<li style="--i:${i}" class="${open ? 'open' : ''}" data-id="${esc(c.id)}"><button class="st-row" type="button" aria-expanded="${open}" aria-controls="cat-${esc(c.id)}"><span class="st-n">${pad(i + 1)}</span><span class="st-name">${esc(c[lang])}</span><span class="st-meta"><b>${esc(t.from)} ${eur(min)}</b>${esc(t.nItems(c.items.length))}<span class="st-plus" aria-hidden="true"></span></span></button><div class="st-body" id="cat-${esc(c.id)}"><div><ul class="st-items">${items}</ul></div></div></li>`;
 }).join('');
}
$('#stairs').addEventListener('click', e => {
 const b = e.target.closest('.st-row'); if (!b) return;
 const li = b.parentElement, id = li.dataset.id, open = !li.classList.contains('open');
 li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
 open ? openCats.add(id) : openCats.delete(id);
 setTimeout(measure, 600);
});

/* ---------- comparse all'ingresso nello schermo ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
 if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), {rootMargin: '0px 0px -12% 0px', threshold: .12}) : null;
function watchReveal(){ $$('[data-r], .ttl, .stairs, .steps, .foot-logo').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

/* Layout e aggiornamenti durante lo scorrimento. */
const top=$('#top');
let vh=innerHeight, lastY=-1, queued=false;
/* i titoli grandi stanno sempre su una riga: se la colonna è stretta (o il titolo inglese è più lungo) si rimpiccioliscono */
const meas = document.createElement('span');
meas.setAttribute('aria-hidden', 'true');
meas.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-weight:900;font-stretch:89%;letter-spacing:-.068em;text-transform:uppercase;font-size:100px;line-height:1';
document.body.appendChild(meas);
function fitTitles(){
 $$('.ttl').forEach(el => {
  el.style.fontSize = '';
  const max = parseFloat(getComputedStyle(el).fontSize);
  meas.textContent = el.textContent+'.';
  const w = meas.getBoundingClientRect().width, avail = el.parentElement.clientWidth;
  if (!w || !avail) return;
  const fit = avail / w * 100 * .97;
  if (fit < max) el.style.fontSize = fit.toFixed(1) + 'px';
 });
}
function measure(){
 fitTitles();
 vh = innerHeight;
 lastY = -1; scheduleFrame();
}
function scheduleFrame(){
 if (!queued) { queued = true; requestAnimationFrame(loop); }
}
function loop(t){
 queued = false;
 if (lastY !== window.scrollY){
  lastY=window.scrollY;
  top.classList.toggle('solid',lastY>36);
  parTick();
 }
 if (marqOn){marqTick(t);scheduleFrame()}
}
addEventListener('scroll', scheduleFrame, {passive:true});
addEventListener('resize', () => {  measure(); sliderState(); marqRun = 0; }, {passive: true});

/* ancore: scorrimento morbido con la testata davanti */
document.addEventListener('click', e => {
 const a = e.target.closest('a[href^="#"]');
 if (!a || a.getAttribute('href').length < 2) return;
 const el = document.querySelector(a.getAttribute('href'));
 if (!el) return;
 e.preventDefault();
 closeMenu();
 el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
});

/* sezione attiva nel menu */
const navIo = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
 if (!e.isIntersecting) return;
 $$('.nav a').forEach(a => { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}), {rootMargin: '-45% 0px -50% 0px'}) : null;
if (navIo) ['serate', 'drink', 'locale', 'prenota', 'dove'].forEach(id => navIo.observe(document.getElementById(id)));

/* ---------- slider delle serate: trascinabile col mouse, frecce, tastiera ---------- */
const slider = $('#slider');
const step = () => { const c = $('.card', slider); return c ? c.getBoundingClientRect().width + 18 : 300; };
function sliderState(){
 const max = slider.scrollWidth - slider.clientWidth - 2;
 $('#sPrev').disabled = slider.scrollLeft <= 2;
 $('#sNext').disabled = slider.scrollLeft >= max;
}
slider.addEventListener('scroll', sliderState, {passive: true});
$('#sPrev').addEventListener('click', () => slider.scrollBy({left: -step(), behavior: reduce ? 'auto' : 'smooth'}));
$('#sNext').addEventListener('click', () => slider.scrollBy({left: step(), behavior: reduce ? 'auto' : 'smooth'}));
slider.addEventListener('keydown', e => {
 if (e.key === 'ArrowRight') { e.preventDefault(); slider.scrollBy({left: step(), behavior: 'smooth'}); }
 if (e.key === 'ArrowLeft') { e.preventDefault(); slider.scrollBy({left: -step(), behavior: 'smooth'}); }
});
let drag = null, dragged = false;
slider.addEventListener('pointerdown', e => {
 if (e.pointerType !== 'mouse' || e.button !== 0) return;
 drag = {x: e.clientX, s: slider.scrollLeft, id: e.pointerId, on: false}; dragged = false;
});
slider.addEventListener('pointermove', e => {
 if (!drag) return;
 const dx = e.clientX - drag.x;
 if (!drag.on && Math.abs(dx) > 6) { drag.on = true; dragged = true; slider.setPointerCapture(drag.id); slider.classList.add('drag'); }
 if (drag.on) slider.scrollLeft = drag.s - dx;
});
const endDrag = () => {
 if (!drag) return;
 const was = drag.on; drag = null;
 if (was) {
  const target = Math.round(slider.scrollLeft / step()) * step();
  slider.classList.remove('drag');
  slider.scrollTo({left: target, behavior: 'smooth'});
 }
};
slider.addEventListener('pointerup', endDrag);
slider.addEventListener('pointercancel', endDrag);
slider.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

/* ---------- prenotazione: su computer si apre di lato senza lasciare il sito, sul telefono la pagina intera ---------- */
const drawer = $('#drawer'), frame = $('#bookFrame');
const useDrawer = () => matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches;
let lastFocus = null, closeT = 0;
document.addEventListener('click', e => {
 const a = e.target.closest('a[data-book]');
 if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !useDrawer()) return;
 e.preventDefault();
 openDrawer(a.getAttribute('href'));
});
function openDrawer(href){
 stopMusic();
 const u = new URL(href, location.href);
 u.searchParams.set('embed', '1');
 u.searchParams.set('v','6');
 if (frame.dataset.src !== u.href || frame.dataset.done || frame.dataset.lang !== lang) { frame.dataset.lang=lang; delete frame.dataset.done; frame.src = u.href; frame.dataset.src = u.href; }
 clearTimeout(closeT);
 drawer.hidden = false;
 requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('on')));
 lastFocus = document.activeElement;
 document.body.style.overflow = 'hidden';
 $('.foot').inert=true; $('#main').inert = true; top.inert = true;
 $('.drawer-x').focus({preventScroll: true});
}
addEventListener('message',e=>{
 if(e.origin!==location.origin || e.source!==frame.contentWindow || e.data?.bamboo!=='requested') return;
 frame.dataset.done='1';
 loadEvents();
});
// Nel riquadro desktop solo URL precompilati indirizzati al numero del locale.
addEventListener('message',e=>{
 if(e.origin!==location.origin || e.source!==frame.contentWindow || drawer.hidden ||
    e.data?.bamboo!=='openWhatsApp' || typeof e.data.url!=='string') return;
 try{
  const u=new URL(e.data.url);
  if(u.origin!=='https://wa.me' || u.pathname!=='/'+CONTACT_WA || u.username || u.password) return;
  const message=u.searchParams.get('text');
  if(!message || message.length>1800) return;
  location.assign('https://wa.me/'+CONTACT_WA+'?text='+encodeURIComponent(message));
 }catch(e){ /* Il pulsante WhatsApp resta utilizzabile. */ }
});
function closeDrawer(){
 if (drawer.hidden) return;
 drawer.classList.remove('on');
 closeT = setTimeout(() => { drawer.hidden = true; }, 400);
 document.body.style.overflow = '';
 $('.foot').inert=false; $('#main').inert = false; top.inert = false;
 if (lastFocus) (lastFocus.isConnected ? lastFocus : $('#slider')).focus({preventScroll: true});
}
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeMenu(); } });
addEventListener('message', e => { if (e.origin === location.origin && e.source === frame.contentWindow && e.data && e.data.bamboo === 'close') closeDrawer(); });

/* ---------- menu del telefono ---------- */
const menu = $('#menu'), burger = $('#burger');
function openMenu(){
 menu.hidden = false; burger.setAttribute('aria-expanded', 'true');
 requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on')));
 document.body.style.overflow = 'hidden';
 const first = $('nav a', menu); if (first) first.focus({preventScroll: true});
}
function closeMenu(){
 if (menu.hidden) return;
 menu.classList.remove('on'); menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
 document.body.style.overflow = '';
}
burger.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());

/* ---------- avvio ---------- */


/* video: parte solo quando è a schermo e si ferma quando esce; con "riduci movimento" resta la copertina */
const vid = $('#reelVid'), snd = $('#reelSnd');
if (vid && 'IntersectionObserver' in window) {
 new IntersectionObserver(([en]) => {
  if (en.isIntersecting && en.intersectionRatio >= .35) { if ((!reduce && !navigator.connection?.saveData) || !vid.muted) vid.play().catch(() => {}); }
  else vid.pause();
 }, {threshold: .35}).observe(vid);
}
function sndLabel(){ const snd = document.getElementById('reelSnd'), vid = document.getElementById('reelVid'); if (snd && vid) { const on = !vid.muted; snd.setAttribute('aria-pressed', String(on)); snd.classList.toggle('is-on', on); $('span', snd).textContent = T[lang][on ? 'sndOff' : 'sndOn']; } }
if (snd && vid) snd.addEventListener('click', () => { vid.muted = !vid.muted; if (!vid.muted) { stopMusic(); vid.play().catch(() => {}); } sndLabel(); });
/* foto del locale: la piccola scorre un filo più veloce della grande */
var PARS = null;
function parTick(){
 if (reduce) return;
 (PARS = PARS || $$('[data-par]')).forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
  const k = +el.dataset.par, c = clamp(r.top + r.height / 2 - vh / 2, -vh * .7, vh * .7); el.style.transform = `translate3d(0,${(-c * k).toFixed(1)}px,0) scale(1.14)`; });
}
applyLang();
window.__bamboo=true;
watchReveal();
measure();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
addEventListener('load', measure);
scheduleFrame();
addEventListener('pageshow',e=>{ if(e.persisted){measure(); if(drawer.hidden) loadEvents();} });
loadEvents();
}
