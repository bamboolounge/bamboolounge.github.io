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
  loading:'Calendario eventi', hAddr: 'Via Testoni 5/A, Bologna', hDays: 'Mer–dom, dalle 19',
  ctaBook: 'Prenota un tavolo', ctaDrinks: 'Drink list', scroll: 'Scorri', next: 'Prossima serata', tonight: 'Stasera', tomorrow: 'Domani',
  kNights: 'Calendario', tNights: 'Eventi',
  allDates: 'Tutte le date', prev: 'Serate precedenti', nextN: 'Serate successive', drag: 'Trascina',
  cBook: 'Prenota', cList: 'Lista', cListOnly: 'Entra in lista', soldout: 'Sold out', tablesOut: 'Tavoli finiti', onlyList: 'Solo lista', onlyTables: 'Solo tavoli', noEvent: 'Bamboo Lounge',
  kDrinks: 'Cocktail bar', tDrinks: 'Drink', drinksLead: 'Classici, signature e bottiglie.', openDrinks: 'Tutta la drink list',
  from: 'da', bottle: 'bottiglia', glass: 'calice',
  kPlace: 'Via Testoni 5/A', tPlace: "Inside", placeLead: "Bologna’s loudest living room.",
  placeP: 'Bamboo, amber light and vinyl on the decks. Come for the aperitivo, stay for the set. Wednesday to Sunday, in the heart of Bologna.',
  f1: 'serate a settimana, da mercoledì a domenica', f2: 'si aprono i tavoli, ultimo arrivo a mezzanotte', f3: "il tavolo è tuo per un'ora e mezza",
  altTable: 'Il tavolo lungo illuminato da una lampada', altCorner: 'Bollicine servite al tavolo', reelLbl: 'Una serata a Bamboo', sndOn: 'alza il volume', sndOff: 'togli l\'audio',
  kHow: 'Tavoli e lista', tHow: 'Prenota',
  s1t: 'Scegli la serata', s1p: 'Tavoli dalle 19, ultimo arrivo a mezzanotte.',
  s2t: 'Quanti siete, a che ora', s2p: "Il tavolo è tuo per un'ora e mezza.",
  s3t: 'Invia su WhatsApp', s3p: 'Premi Invia nella chat e attendi la nostra conferma.',
  s4t: 'QR alla porta', s4p: 'Dopo la conferma, mostra il QR code all’ingresso.',
  lT: 'Niente tavolo? Chiedi la guest list', lP: 'Per il dopo cena. Posti limitati, fino a 5 persone per lista.', lCta: 'Entra in lista',
  backTop: 'Torna in alto', kFind: 'Bologna', tFind: 'Ci trovi qui', hours: 'Orari', hoursP: 'Mercoledì – domenica\ndalle 19', hoursP2: 'Lunedì e martedì chiuso',
  contacts: 'Scrivici', dir: 'Come arrivi', dirCta: 'Apri la mappa',
  resp: 'Bevi responsabilmente. Alcol solo dai 18 anni in su.', priv: 'Privacy', close: 'Chiudi', bookTitle: 'Tavoli e lista',
  title: 'Bamboo Lounge · Cocktail bar, musica e serate a Bologna', locale: 'it-IT'
 },
 en: {
  skip: 'Skip to content', nNights: 'Events', nDrinks: 'Drinks', nPlace: 'The venue', nFind: 'Find us', book: 'Book', menu: 'Menu',
  loading:'Event calendar', hAddr: 'Via Testoni 5/A, Bologna', hDays: 'Wed–Sun, from 7 pm',
  ctaBook: 'Book a table', ctaDrinks: 'Drink list', scroll: 'Scroll', next: 'Up next', tonight: 'Tonight', tomorrow: 'Tomorrow',
  kNights: 'Calendar', tNights: 'Events',
  allDates: 'All dates', prev: 'Earlier nights', nextN: 'Later nights', drag: 'Drag',
  cBook: 'Book', cList: 'List', cListOnly: 'Get on the list', soldout: 'Sold out', tablesOut: 'Tables gone', onlyList: 'List only', onlyTables: 'Tables only', noEvent: 'Bamboo Lounge',
  kDrinks: 'Cocktail bar', tDrinks: 'Drinks', drinksLead: 'Classics, signatures and bottles.', openDrinks: 'Full drink list',
  from: 'from', bottle: 'bottle', glass: 'glass',
  kPlace: 'Via Testoni 5/A', tPlace: 'Inside', placeLead: "Bologna's loudest living room.",
  placeP: 'Bamboo, amber light and vinyl on the decks. Come for the aperitivo, stay for the set. Wednesday to Sunday, in the heart of Bologna.',
  f1: 'nights a week, Wednesday to Sunday', f2: 'tables open, last arrival at midnight', f3: 'your table for an hour and a half',
  altTable: 'A long table lit by a single lamp', altCorner: 'Sparkling wine served at the table', reelLbl: 'A night at Bamboo', sndOn: 'turn it up', sndOff: 'mute',
  kHow: 'Tables and list', tHow: 'Book',
  s1t: 'Pick your night', s1p: 'Tables from 7 pm, last arrival at midnight.',
  s2t: 'How many, what time', s2p: 'The table is yours for an hour and a half.',
  s3t: 'Send on WhatsApp', s3p: 'Tap Send in the chat and wait for our confirmation.',
  s4t: 'QR at the door', s4p: 'Once confirmed, show your QR code at the door.',
  lT: 'No table? Get on the guest list', lP: 'For after dinner. Limited spots, up to 5 people per list.', lCta: 'Get on the list',
  backTop: 'Back to top', kFind: 'Bologna', tFind: 'Find us', hours: 'Hours', hoursP: 'Wednesday to Sunday\nfrom 7 pm', hoursP2: 'Closed on Mondays and Tuesdays',
  contacts: 'Get in touch', dir: 'Getting here', dirCta: 'Open the map',
  resp: 'Drink responsibly. Alcohol 18+ only.', priv: 'Privacy', close: 'Close', bookTitle: 'Tables and guest list',
  title: 'Bamboo Lounge · Drinks and DJ nights in Bologna', locale: 'en-GB'
 }
};
let lang = 'it';
try { lang = localStorage.getItem('bamboo-lang') || ((navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'); } catch (e) {}
if (lang !== 'en') lang = 'it';



/* La fascia in copertina usa solo le date prenotabili. */
let bill = [], billIndex = 0;
function renderBill(){
 const n=bill[billIndex], t=T[lang], nx=$('#next');
 $('#billNav').hidden=bill.length<2;
 const tag=$('.bill-caption span:last-child');
 tag.textContent=billIndex===0&&n?t.next:t.kNights;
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
function applyLang(){
 const t = T[lang];
 root.lang = lang;
 document.title = t.title;
 $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
 $$('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
 $$('[data-ta]').forEach(el => { const v = t[el.dataset.ta]; if (typeof v === 'string') el.setAttribute('aria-label', v); });
 $$('[data-tt]').forEach(el => { const v = t[el.dataset.tt]; if (typeof v === 'string') el.setAttribute(el.tagName === 'IMG' ? 'alt' : 'title', v); });
 renderNights(); renderDrinks(); sndLabel();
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
function evOf(v){
 const e = EV[v], override = CAL[v]?.ev;
 if (!override && !e) return null;
 let name = override || (e.n || []).map(n => tidy(rename(n))).join(', ');
 if (v === '2026-12-31' && /^(pizza paradise|capodanno paradiso)$/i.test(String(name).trim())) name = 'Capodanno Paradiso';
 return {name, note: override ? '' : e.t || ''};
}
const extNight = v => { const e = EV[v]; return !!e && (e.n || []).some(n => NO_BOOKING_EVENTS.some(k => String(n).toLowerCase().includes(k))); };
function isOpen(d, m){
 const v = iso(d), k = CAL[v];
 if (k && k.s) return k.s === 'Aperta' || (k.s === 'Solo lista' && m !== 'table') || (k.s === 'Solo tavoli' && m !== 'list');
 return OPEN_DAYS.includes(d.getDay()) && !CLOSED.includes(v) && !extNight(v);
}
// Solo per la serata del 26, fino alle 02:00 di Bologna.
const extendedNight = '2026-12-26';
function eventDay(n){
 const d = new Date(n.getFullYear(), n.getMonth(), n.getDate());
 if (iso(n) === '2026-12-27' && n.getHours() < 2) d.setDate(d.getDate()-1);
 return d;
}
function firstNight(m){
 const n = nowRome(), d = eventDay(n);
 if (iso(d) === extendedNight) return d;
 if (n.getHours() < 6) return d;
 const [h, mm] = (m === 'table' ? SAME_DAY_UNTIL : LIST_SAME_DAY_UNTIL).split(':').map(Number);
 if (n.getHours() * 60 + n.getMinutes() >= h * 60 + mm) d.setDate(d.getDate() + 1);
 return d;
}
const ord = tm => { const [h, m] = tm.split(':').map(Number); return (h < 6 ? h + 24 : h) * 60 + m; };
function slotsFor(v){
 const n = nowRome();
 if (v === extendedNight) {
  const slots = TIMES.concat(['00:30','01:00','01:30','01:45','01:59']);
  const day = iso(eventDay(n));
  if (day !== extendedNight) return day < extendedNight ? slots : [];
  const minute = (iso(n) === extendedNight ? 0 : 1440) + n.getHours()*60 + n.getMinutes();
  return slots.filter(tm => ord(tm) >= minute);
 }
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
 const n = nowRome(), t0 = eventDay(n);
 // Le etichette della home e del modulo seguono la data civile di Bologna.
 const diff = Math.round((d - t0) / 864e5);
 return diff === 0 ? T[lang].tonight : diff === 1 ? T[lang].tomorrow : '';
}
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
// Una locandina vale solo per la data e la serata indicate.
const posters = {
 '2026-12-23': {name: 'Bamboo Lounge', file: '2026-12-23-bamboo-lounge.webp'},
 '2026-12-24': {name: 'Bamboo Side', file: '2026-12-24-bamboo-side.webp'},
 '2026-12-31': {name: 'Capodanno Paradiso', file: '2026-12-31-capodanno-paradiso.webp'}
};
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
  const poster = posters[n.v];
  const hasPoster = poster && String(name || t.noEvent).trim().toLowerCase() === poster.name.toLowerCase();
  const wd = cap(n.d.toLocaleDateString(t.locale, {weekday: 'long'}));
  const mon = cap(n.d.toLocaleDateString(t.locale, {month: 'long'}));
  const st = n.s === 'Solo lista' ? t.onlyList : n.s === 'Solo tavoli' ? t.onlyTables : !n.table && n.list && isOpen(n.d, 'table') && n.v >= iso(firstNight('table')) ? t.tablesOut : '';
  const full = !n.table && !n.list;
  const label = `${wd} ${n.d.getDate()} ${mon}, ${name || t.noEvent}`;
  let act;
  if (full) act = `<span class="c-go">${esc(t.soldout)}</span>`;
  else if (n.table) act = `<a class="c-go" href="${bookHref(n.v)}" data-book draggable="false" aria-label="${esc(t.cBook + ': ' + label)}">${esc(t.cBook)}${ARR}</a>` + (n.list ? `<a class="c-li" aria-label="${esc(t.cList+': '+label)}" href="${bookHref(n.v, 1)}" data-book draggable="false">${esc(t.cList)}</a>` : '');
  else act = `<a class="c-go" href="${bookHref(n.v, 1)}" data-book draggable="false" aria-label="${esc(t.cListOnly + ': ' + label)}">${esc(t.cListOnly)}${ARR}</a>`;
  return `<article class="card${hasPoster ? ' has-poster' : ''}${today ? ' today' : ''}${full ? ' full' : ''}">`
   + (hasPoster ? `<img class="c-poster c-ambient" src="/assets/img/eventi/${poster.file}" alt="" decoding="async" draggable="false"><img class="c-poster" src="/assets/img/eventi/${poster.file}" alt="" decoding="async" draggable="false">` : '')
   + (hasPoster && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal ? `<button class="c-view" type="button" hidden aria-haspopup="dialog" aria-label="${esc((lang === 'en' ? 'View poster' : 'Apri locandina') + ' · ' + label)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/></svg></button>` : '')
   + `<div class="c-top"><span>${esc(wd)}</span>${rel ? `<span class="c-rel">${esc(rel)}</span>` : ''}</div>`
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
let calendarSeq=0;
async function loadEvents(){
 const seq=++calendarSeq;
 try {
  const c = JSON.parse(sessionStorage.getItem('bamboo-events') || 'null');
  if (c && Date.now() - c.at < 6e4) { EV = c.ev || {}; CAL = c.ca || {}; AV = c.av || {}; LI = c.ls || {}; NIGHT = c.nt || null; evState = 'ok'; renderNights(); measure(); return; }
 } catch (e) {}
 try {
  const j = await Bamboo.read(ENDPOINT + '?events=1');
  if(seq!==calendarSeq)return;
  if(!j.events) throw Error('events');
  EV = j.events || {}; CAL = j.cal || {}; AV = j.avail || {}; LI = j.list || {}; NIGHT = j.night || null; evState = 'ok';
  try { sessionStorage.setItem('bamboo-events', JSON.stringify({at: Date.now(), campaigns:j.campaigns===true, ev: EV, ns: 'cal' in j, ca: CAL, vf: !!j.verify, vm: j.vmin || 10, av: AV, ls: LI, nt:NIGHT})); } catch (e) {}
 } catch (e) { if(seq!==calendarSeq)return; evState = 'err'; }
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
   const pr = x.p == null && x.pc == null ? (lang === 'it' ? '<small>Chiedi al banco</small>' : '<small>Ask at the bar</small>') : c.lab ? [x.p != null ? `<small>${esc(t.bottle)}</small> ${eur(x.p)}` : '', x.pc != null ? `<small>${esc(t.glass)}</small> ${eur(x.pc)}` : ''].filter(Boolean).join(' · ') : eur(x.p != null ? x.p : x.pc);
   return `<li><p class="it-n"><span>${esc(n)}</span><b>${pr}</b></p><p class="it-d">${esc(d)}</p></li>`;
  }).join('');
  const open = openCats.has(c.id);
  return `<li style="--i:${i}" class="${open ? 'open' : ''}" data-id="${esc(c.id)}"><button class="st-row" type="button" aria-expanded="${open}" aria-controls="cat-${esc(c.id)}"><svg class="st-glass" viewBox="0 0 120 156" aria-hidden="true"><use href="#cup-${esc(c.glass)}"/></svg><span class="st-name">${esc(c[lang])}</span><span class="st-meta"><b>${esc(t.from)} ${eur(min)}</b><span class="st-plus" aria-hidden="true"></span></span></button><div class="st-body" aria-hidden="${!open}" id="cat-${esc(c.id)}"><div><ul class="st-items">${items}</ul></div></div></li>`;
 }).join('');
}
$('#stairs').addEventListener('click', e => {
 const b = e.target.closest('.st-row'); if (!b) return;
 const li = b.parentElement, id = li.dataset.id, open = !li.classList.contains('open');
 if(!open && li.getBoundingClientRect().top < 66) li.scrollIntoView({block:'start',behavior:'instant'});
 li.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
 b.nextElementSibling.setAttribute('aria-hidden',String(!open));
 open ? openCats.add(id) : openCats.delete(id);
 setTimeout(measure, 600);
});

/* ---------- comparse all'ingresso nello schermo ---------- */
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
 if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), {rootMargin: '0px 0px 100px 0px', threshold: 0}) : null;
function watchReveal(){ $$('[data-r], .ttl, .stairs, .steps, .foot-logo').forEach(el => io ? io.observe(el) : el.classList.add('in')); }

/* Layout e aggiornamenti durante lo scorrimento. */
const top=$('#top'), heroDeck=$('.deck');
let vh=innerHeight, lastY=-1, queued=false;
function measure(){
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
  if (!reduce && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
   const rootHeight = Math.max(1, document.documentElement.scrollHeight - vh);
   top.style.setProperty('--bb-progress', Math.max(0,Math.min(1,lastY/rootHeight)).toFixed(4));
   if(lastY < vh*1.2) heroDeck?.style.setProperty('--bb-scroll-y', Math.min(20,Math.max(0,lastY)*.045).toFixed(2)+'px');
  }
  parTick();
 }
}
addEventListener('scroll', scheduleFrame, {passive:true});
addEventListener('resize', () => {  measure(); sliderState(); }, {passive: true});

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
 $$('.nav a,.menu nav a').forEach(a => { if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
}), {rootMargin: '-45% 0px -50% 0px'}) : null;
if (navIo) ['serate', 'drink', 'locale', 'prenota', 'dove'].forEach(id => navIo.observe(document.getElementById(id)));

/* ---------- slider delle serate: trascinabile col mouse, frecce, tastiera ---------- */
const slider = $('#slider');
const step = () => { const c = $('.card', slider); return c ? c.offsetWidth + 18 : 300; };
function sliderState(){
 const max = slider.scrollWidth - slider.clientWidth - 2;
 const rail = $('#event-progress');
 if (rail) {
  const part = slider.clientWidth / (slider.scrollWidth || 1);
  rail.hidden = max <= 0;
  rail.firstElementChild.style.transform = 'translateX(' + Math.max(0, Math.min(1-part, slider.scrollLeft/(slider.scrollWidth || 1)))*100 + '%) scaleX(' + part + ')';
 }
 $('#sPrev').disabled = slider.scrollLeft <= 2;
 $('#sNext').disabled = slider.scrollLeft >= max;
}
slider.addEventListener('scroll', sliderState, {passive: true});
$('#sPrev').addEventListener('click', () => slider.scrollBy({left: -step(), behavior: reduce ? 'auto' : 'smooth'}));
$('#sNext').addEventListener('click', () => slider.scrollBy({left: step(), behavior: reduce ? 'auto' : 'smooth'}));
slider.addEventListener('keydown', e => {
 if (e.key === 'ArrowRight') { e.preventDefault(); slider.scrollBy({left: step(), behavior: reduce?'auto':'smooth'}); }
 if (e.key === 'ArrowLeft') { e.preventDefault(); slider.scrollBy({left: -step(), behavior: reduce?'auto':'smooth'}); }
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
  slider.scrollTo({left: target, behavior: reduce?'auto':'smooth'});
 }
};
slider.addEventListener('pointerup', endDrag);
slider.addEventListener('pointercancel', endDrag);
slider.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

/* Le locandine si possono leggere intere senza cambiare la serata selezionata. */
const posterView = $('#posterView');
if (posterView && typeof posterView.showModal === 'function') {
 // Il comando appare solo quando il file della locandina è disponibile.
 const enablePreview = img => {
  if (!img.matches('.c-poster:not(.c-ambient)') || !img.naturalWidth) return;
  const btn = $('.c-view',img.closest('.card'));
  if (btn) btn.hidden = false;
 };
 slider.addEventListener('load',e => enablePreview(e.target),true);
 $$('.c-poster',slider).forEach(enablePreview);
 slider.addEventListener('click', e => {
  const button = e.target.closest('.c-view');
  if (!button || e.defaultPrevented) return;
  const card = button.closest('.card');
  const img = $('.c-poster:not(.c-ambient)', card);
  if (!img) return;
  const label = $('.c-ev',card).textContent;
  const art = $('img',posterView);
  art.src = img.src;
  art.alt = button.getAttribute('aria-label').split(' · ').slice(1).join(' · ');
  $('#posterName').textContent = label;
  $('button',posterView).setAttribute('aria-label', T[lang].close);
  posterView.showModal();
 });
 posterView.addEventListener('click', e => {
  if (e.target === posterView || e.target.closest('button')) posterView.close();
 });
}
/* Una luce radente sull'arcata segue il puntatore. Nessun movimento continuo. */
const portal = $('.deck .vault');
if (portal && !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
 const deck = $('.deck');
 let x = 0, y = 0, pending = 0;
 const paint = () => {
  pending = 0;
  portal.style.setProperty('--beam', (50 + x * 34) + '%');
  portal.style.setProperty('--dx', (x * 5).toFixed(2) + 'px');
  portal.style.setProperty('--dy', (y * 3).toFixed(2) + 'px');
  deck.style.setProperty('--bb-hx',(x*7).toFixed(2)+'px');
  deck.style.setProperty('--bb-hy',(y*4).toFixed(2)+'px');
  deck.style.setProperty('--bb-lx',(78+x*12).toFixed(1)+'%');
  deck.style.setProperty('--bb-ly',(25+y*14).toFixed(1)+'%');
 };
 deck.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = deck.getBoundingClientRect();
  x = ((e.clientX-r.left)/r.width - .5)*2;
  y = ((e.clientY-r.top)/r.height - .5)*2;
  if (!pending) pending = requestAnimationFrame(paint);
 },{passive:true});
 deck.addEventListener('pointerleave', () => {x = y = 0; if (!pending) pending = requestAnimationFrame(paint);});
}

/* Lightweight pointer depth on the existing event carousel; no click or drag interception. */
if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches && slider) {
 let activeCard=null, pointerFrame=0, px=0, py=0;
 const clearCard=()=>{if(activeCard){activeCard.style.removeProperty('--bb-rx');activeCard.style.removeProperty('--bb-ry');activeCard=null;}};
 slider.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||e.buttons||slider.classList.contains('drag')||matchMedia('(prefers-reduced-motion: reduce)').matches){clearCard();return;}
  const card=e.target.closest('.card:not(.skel)');
  if(card!==activeCard){clearCard();activeCard=card;}
  if(!activeCard)return;
  px=e.clientX;py=e.clientY;
  if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{
   pointerFrame=0;
   if(!activeCard||!activeCard.isConnected)return;
   const r=activeCard.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const x=Math.max(-1,Math.min(1,(px-r.left)/r.width*2-1));
   const y=Math.max(-1,Math.min(1,(py-r.top)/r.height*2-1));
   activeCard.style.setProperty('--bb-rx',(-y*3).toFixed(2)+'deg');
   activeCard.style.setProperty('--bb-ry',(x*3).toFixed(2)+'deg');
  });
 },{passive:true});
 slider.addEventListener('pointerleave',clearCard,{passive:true});
 slider.addEventListener('pointerdown',clearCard,{passive:true});
}
 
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
 if (!menu.hidden) closeMenu();
 const u = new URL(href, location.href);
 if(u.origin!==location.origin || !u.pathname.startsWith('/prenota/')) return;
 u.searchParams.set('embed', '1');
 u.searchParams.set('v','7');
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
 Bamboo.invalidate?.();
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
 $('#main').inert = true; $('.foot').inert = true;
 menu.hidden = false; burger.setAttribute('aria-expanded', 'true');
 requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on')));
 document.body.style.overflow = 'hidden';
 const first = $('nav a', menu); if (first) first.focus({preventScroll: true});
}
function closeMenu(){
 if (menu.hidden) return;
 $('#main').inert = false; $('.foot').inert = false;
 menu.classList.remove('on'); menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
 burger.focus({preventScroll:true});
 document.body.style.overflow = '';
}
burger.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());

/* ---------- avvio ---------- */


function sndLabel(){ const snd = document.getElementById('reelSnd'), vid = document.getElementById('reelVid'); if (snd && vid) { const on = !vid.muted; snd.setAttribute('aria-pressed', String(on)); snd.classList.toggle('is-on', on); $('span', snd).textContent = T[lang][on ? 'sndOff' : 'sndOn']; } }
/* Stories: keep the original video and defer photos until the reel is visible. */
(function stories(){
 const frame=$('.reel-frame'), bg=$('.reel-bg'), video=$('#reelVid'), sound=$('#reelSnd');
 const deck=[
  [null,'Una notte al Bamboo','A night at Bamboo'],
  ['IMG_7533','Un drink tra amiche','Drinks with friends'],
  ['stories/palma','La palma tra i tavoli del Bamboo','Palm by the tables at Bamboo'],
  ['stories/8171','Amici intorno al tavolo','Friends around the table'],
  ['stories/bancone-ig','Due amiche al bancone del Bamboo','Two friends at the Bamboo bar'],
  ['stories/8225','DJ set al Bamboo','DJ set at Bamboo'],
  ['IMG_7527','La pista sotto le luci blu','Blue lights on the dance floor'],
  ['stories/8128','Quattro amiche al tavolo','Four friends at a table'],
 ];
 const pause=$('.story-toggle'), prev=$('.story-prev'), next=$('.story-next'), track=$('.story-track');
 const bars=deck.map(()=>track.appendChild(document.createElement('i')).appendChild(document.createElement('b')));
 const cache=[],save=navigator.connection?.saveData;
 let i=0, paused=!!(reduce||save), visible=false, held=false, elapsed=0, raf, last, photo, fallback=false, attempt=0;
 const running=()=>visible&&!document.hidden&&!paused&&!held;
 const label=(it,en)=>lang==='en'?en:it;
 function labels(){
  prev.setAttribute('aria-label',label('Storia precedente','Previous story'));
  next.setAttribute('aria-label',label('Storia successiva','Next story'));
  pause.setAttribute('aria-label',paused?label('Riproduci','Play'):label('Pausa','Pause'));
  pause.classList.toggle('stopped',paused);
  frame.setAttribute('aria-label',(i+1)+' / '+deck.length+' · '+deck[i][lang==='en'?2:1]);
  if(photo)photo.alt=deck[i][lang==='en'?2:1];
 }
 new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
 function load(n){
  if(!cache[n]){
   const img=new Image();img.className='story-photo';img.decoding='async';img.draggable=false;
   img.onload=()=>{if(photo===img)sync()};
   img.onerror=()=>{if(photo===img)show(0)};
   cache[n]=img;img.src='/assets/img/'+deck[n][0]+'.webp'+(deck[n][0]==='stories/palma'?'?v=3370b3ab50':'');
  }
  return cache[n];
 }
 function tick(t){
  if(!running())return;
  elapsed+=Math.max(0,Math.min(t-last,150));last=t;
  let progress=elapsed/5000;
  if(!i&&!fallback){
   progress=video.duration?video.currentTime/video.duration:0;
   if(elapsed>12000){show(1);return}
  }
  bars[i].style.transform='scaleX('+Math.min(1,progress)+')';
  if(progress>=1)show(i+1);else raf=requestAnimationFrame(tick);
 }
 function sync(){
  const token=++attempt;
  cancelAnimationFrame(raf);labels();
  if(!running()||i||fallback)video.pause();
  if(!running())return;
  if(!i&&!fallback)video.play().catch(e=>{
   if(token!==attempt)return;
   if(e.name==='NotAllowedError'){paused=true;sync()}
   else if(e.name!=='AbortError'){fallback=true;sound.hidden=true;sync()}
  });
  if(photo&&!photo.complete)return;
  if(!save&&i+1<deck.length)load(i+1);
  last=performance.now();raf=requestAnimationFrame(tick);
 }
 function show(n){
  i=(n+deck.length)%deck.length;elapsed=0;
  photo?.remove();photo=null;
  frame.classList.remove('story-group');
  video.hidden=!!i;sound.hidden=!!i||fallback;
  if(i){
   photo=load(i);photo.classList.toggle('duet',i===1);
   if(deck[i][0]==='stories/bancone-ig')photo.style.objectPosition='88% center';
   if(deck[i][0]==='stories/8128')frame.classList.add('story-group');
   if(photo.complete&&!photo.naturalWidth){show(0);return}
   frame.insertBefore(photo,video);
   bg.style.backgroundImage='url("'+photo.src+'")';
  }else{
   if(video.readyState)video.currentTime=0;
   bg.style.backgroundImage='';
  }
  bars.forEach((b,j)=>b.style.transform='scaleX('+(j<i?1:0)+')');
  sync();
 }
 video.loop=false;
 video.addEventListener('ended',()=>{if(!i&&running())show(1)});
 video.addEventListener('error',()=>{fallback=true;sound.hidden=true;if(!i)sync()});
 sound.onclick=()=>{video.muted=!video.muted;sndLabel();if(!video.muted)paused=false;sync()};
 pause.onclick=()=>{paused=!paused;sync()};
 let start;
 function release(e){
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y,ms=performance.now()-start.t;
  start=null;held=false;
  if(e.type==='pointerup'&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(i+(dx<0?1:-1));
  else if(e.type==='pointerup'&&ms<320&&Math.hypot(dx,dy)<20)show(i+(e.currentTarget===prev?-1:1));
  else sync();
 }
 for(const button of [prev,next]){
  button.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   start={x:e.clientX,y:e.clientY,id:e.pointerId,t:performance.now()};
   button.setPointerCapture(e.pointerId);held=true;sync();
  };
  button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
  button.onclick=e=>{if(!e.detail)show(i+(button===prev?-1:1))};
 }
 frame.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(i+(e.key==='ArrowRight'?1:-1))}
 };
 document.addEventListener('visibilitychange',sync);
 labels();
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.35;sync()
 },{threshold:[0,.35]}).observe(frame);
 else{visible=true;sync()}
})();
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

