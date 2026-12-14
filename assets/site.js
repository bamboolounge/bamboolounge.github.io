/* Bamboo Lounge · sito. Legge il calendario serate dallo stesso server delle prenotazioni e la drink list da assets/drinks.js.
   Niente cookie e niente statistiche: in memoria del browser resta solo la lingua (la stessa chiave di drink list e prenotazioni). */
{
window.__bamboo = true;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = root.classList.contains('rm');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ================= CONFIGURAZIONE: uguale alla pagina /prenota ================= */
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyup0K-Ax47_W6V7t8PPlKfhcSndTQp_Dv0ziS3rJmuCmx7FhwI0ik1_knVBswGGTTM/exec';
const BOOK = '/prenota/';
const OPEN_DAYS = [0, 3, 4, 5, 6];          /* 0=dom … 6=sab: lunedì e martedì chiuso */
const CLOSED = [];                           /* date chiuse fuori dal calendario, es. ['2026-12-24'] */
const TIMES = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00', '23:30', '00:00'];
const SAME_DAY_UNTIL = '21:00', LIST_SAME_DAY_UNTIL = '23:30';
const CAPACITY = 60, NIGHT_MAX = 180, MAX_AHEAD_DAYS = 90;
const RENAME = {'sofa events': 'Sofa'};
const NO_BOOKING_EVENTS = ['fabulosa'];     /* serate di altri organizzatori: non compaiono */
const SHOW_NIGHTS = 10;
/* ============================================================================== */

const T = {
 it: {
  skip: 'Vai al contenuto', nNights: 'Eventi', nDrinks: 'Drink', nPlace: 'Inside', nFind: 'Dove', book: 'Prenota', menu: 'Menu',
  hSub: 'drinks, food & vinyl', hAddr: 'Via Alfredo Testoni 5/A, Bologna', hDays: 'Mer–dom, dalle 19',
  ctaBook: 'Prenota un tavolo', ctaDrinks: 'Drink list', scroll: 'Scorri', next: 'Prossima serata', tonight: 'Stasera', tomorrow: 'Domani',
  man: 'Dove lounge e clubbing si incontrano.',
  kNights: 'Calendario', tNights: 'Eventi', nightsLead: 'Scegli la serata, blocca il tavolo o entra in lista dopo cena.',
  allDates: 'Tutte le date', prev: 'Serate precedenti', nextN: 'Serate successive', drag: 'Trascina',
  cBook: 'Prenota', cList: 'Lista', cListOnly: 'Entra in lista', soldout: 'Sold out', tablesOut: 'Tavoli finiti', onlyList: 'Solo lista', onlyTables: 'Solo tavoli', noEvent: 'Bamboo Lounge',
  kDrinks: 'Bar', tDrinks: 'Drink', drinksLead: 'Classici, signature e bottiglie.', openDrinks: 'Tutta la drink list',
  from: 'da', nItems: n => n === 1 ? '1 drink' : n + ' drink', bottle: 'bottiglia', glass: 'calice',
  kPlace: '', tPlace: "Inside", placeLead: "Bologna's loudest living room.",
  placeP: 'Bamboo, amber light and vinyl on the decks. Come for the aperitivo, stay for the set. Wednesday to Sunday, Via Testoni 5/A.',
  f1: 'serate a settimana, da mercoledì a domenica', f2: 'si aprono i tavoli, ultimo arrivo a mezzanotte', f3: "il tavolo è vostro per un'ora e mezza",
  artAlt: 'Illustrazione: la consolle di Bamboo tra i bambù',
  kHow: 'Tavoli e lista', tHow: 'Prenota',
  s1t: 'Scegli la serata', s1p: 'Tavoli dalle 19, ultimo arrivo a mezzanotte.',
  s2t: 'Quanti siete, a che ora', s2p: "Il tavolo è tuo per un'ora e mezza.",
  s3t: 'Confermi su WhatsApp', s3p: 'Senza conferma la richiesta non vale.',
  s4t: 'QR alla porta', s4p: 'Mostri il biglietto ed entri.',
  lT: 'Niente tavolo? Entra in lista', lP: 'Per il dopo cena. Fino a 5 persone, ognuno coi suoi dati.', lCta: 'Entra in lista',
  kFind: '', tFind: 'Ci trovi qui', hours: 'Orari', hoursP: 'Mercoledì–domenica, dalle 19.', hoursP2: 'Lunedì e martedì si riposa.',
  contacts: 'Scrivici', dir: 'Come arrivi', dirCta: 'Apri la mappa',
  resp: 'Bevi responsabilmente. Alcol solo dai 18 anni in su.', priv: 'Privacy', close: 'Chiudi', bookTitle: 'Prenota un tavolo',
  marq: ['Via Testoni 5/A', 'Mer–dom', 'Dalle 19', 'Tavoli e lista'],
  title: 'Bamboo Lounge · Bologna', locale: 'it-IT'
 },
 en: {
  skip: 'Skip to content', nNights: 'Events', nDrinks: 'Drinks', nPlace: 'Inside', nFind: 'Find us', book: 'Book', menu: 'Menu',
  hSub: 'drinks, food & vinyl', hAddr: 'Via Alfredo Testoni 5/A, Bologna', hDays: 'Wed–Sun, from 7 pm',
  ctaBook: 'Book a table', ctaDrinks: 'Drink list', scroll: 'Scroll', next: 'Next night', tonight: 'Tonight', tomorrow: 'Tomorrow',
  man: 'Where lounge meets clubbing.',
  kNights: 'Calendar', tNights: 'Events', nightsLead: 'Pick your night, lock in a table or get on the after-dinner list.',
  allDates: 'All dates', prev: 'Earlier nights', nextN: 'Later nights', drag: 'Drag',
  cBook: 'Book', cList: 'List', cListOnly: 'Get on the list', soldout: 'Sold out', tablesOut: 'Tables gone', onlyList: 'List only', onlyTables: 'Tables only', noEvent: 'Bamboo Lounge',
  kDrinks: 'Bar', tDrinks: 'Drinks', drinksLead: 'Classics, signatures and bottles.', openDrinks: 'Full drink list',
  from: 'from', nItems: n => n === 1 ? '1 drink' : n + ' drinks', bottle: 'bottle', glass: 'glass',
  kPlace: '', tPlace: 'Inside', placeLead: "Bologna's loudest living room.",
  placeP: 'Bamboo, amber light and vinyl on the decks. Come for the aperitivo, stay for the set. Wednesday to Sunday, Via Testoni 5/A.',
  f1: 'nights a week, Wednesday to Sunday', f2: 'tables open, last arrival at midnight', f3: 'your table for an hour and a half',
  artAlt: 'Illustration: the Bamboo DJ booth among bamboo plants',
  kHow: 'Tables and list', tHow: 'Book',
  s1t: 'Pick your night', s1p: 'Tables from 7 pm, last arrival at midnight.',
  s2t: 'How many, what time', s2p: 'The table is yours for an hour and a half.',
  s3t: 'Confirm on WhatsApp', s3p: 'No confirmation, no booking.',
  s4t: 'QR at the door', s4p: 'Show your ticket and you are in.',
  lT: 'No table? Get on the list', lP: 'For after dinner. Up to 5 people, each with their own details.', lCta: 'Get on the list',
  kFind: '', tFind: 'Find us', hours: 'Hours', hoursP: 'Wednesday to Sunday, from 7 pm.', hoursP2: 'Monday and Tuesday we rest.',
  contacts: 'Hit us up', dir: 'Getting here', dirCta: 'Open the map',
  resp: 'Drink responsibly. Alcohol 18+ only.', priv: 'Privacy', close: 'Close', bookTitle: 'Book a table',
  marq: ['Via Testoni 5/A', 'Wed–Sun', 'From 7 pm', 'Tables and list'],
  title: 'Bamboo Lounge · Bologna', locale: 'en-GB'
 }
};
let lang = 'it';
try { lang = localStorage.getItem('bamboo-lang') || ((navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'); } catch (e) {}
if (!T[lang]) lang = 'it';


/* ---------- il bosco: file di bambù a profondità diverse, ci cammini in mezzo scorrendo ---------- */
const FOREST = [   /* dalla fila più lontana alla più vicina: profondità, opacità, canne, sentiero libero al centro. Tutte avorio con dettagli verdi */
 {z: 3.2, a: .26, n: 30, gap: 0,   sw: .66, seed: 3, far: 1},
 {z: 2.7, a: .34, n: 26, gap: 0,   sw: .72, seed: 5, far: 1},
 {z: 2.25, a: .44, n: 22, gap: .02, sw: .8, seed: 11},
 {z: 1.85, a: .56, n: 18, gap: .04, sw: .9, seed: 17},
 {z: 1.52, a: .7, n: 14, gap: .08, sw: 1,  seed: 29},
 {z: 1.26, a: .85, n: 11, gap: .13, sw: 1.12, seed: 41},
 {z: 1.0, a: 1, n: 8,  gap: .19, sw: 1.32, seed: 53}
];
/* stile dentro il disegno: ogni fila diventa un'immagine sola, che il browser sposta senza ridisegnarla (niente scatti) */
const SVG_CSS = '<style>.cn{fill:none;stroke:#EEE8D2}.br{fill:none;stroke:#EEE8D2;stroke-width:3;stroke-linecap:round}.lf{fill:#EEE8D2}.lh{display:none}.mr{fill:none;stroke:#4E6B34;stroke-width:1.5;stroke-linecap:round}'
 + '.sh{fill:none;stroke:#6B8443;opacity:.28}.sh2{fill:none;stroke:#3F6334;opacity:.5}.hl,.sp{display:none}.nd{fill:none;stroke:#6B8443;opacity:.7;stroke-linecap:round}.nd2{fill:none;stroke:#2E5233;opacity:.55;stroke-linecap:round}</style>';
const forest = $('#forest');
let forestW = 0, layers = [];
function buildForest(){
 const art = window.BambooArt;
 if (!art || !forest) return;
 const vw = innerWidth, fh = forest.clientHeight || innerHeight;
 if (Math.abs(vw - forestW) < 60 && layers.length) return;
 forestW = vw;
 layers.forEach(l => l.el.remove());
 const mob = vw < 700, dpr = Math.min(window.devicePixelRatio || 1, mob ? 2 : 1.5);
 const Wv = Math.round(1000 * vw / fh);          /* larghezza dello schermo in unità del disegno (altezza = 1000) */
 layers = FOREST.filter(L => !(mob && L.far)).map(L => {
  /* ogni fila è un riquadro z volte più grande dello schermo: rimpicciolito di 1/z lo copre tutto e le canne sembrano lontane */
  const z0 = L.z, bw = vw * z0, bh = fh * z0;
  const r = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(L.seed * 7919 + 1);
  const gapK = (mob ? Math.min(.3, L.gap * 1.3) : L.gap) / z0, nK = Math.max(4, Math.round(L.n * z0 * (mob ? .5 : .75)));
  const xs = []; let guard = 0;
  while (xs.length < nK && guard++ < 600) {
   const x = r();
   if (Math.abs(x - .5) < gapK) continue;
   if (xs.some(v => Math.abs(v - x) < .42 / nK)) continue;
   xs.push(x);
  }
  let svg = art.bamboo(L.seed, xs.length, {W: Math.round(Wv * z0), H: Math.round(1000 * z0), xs, top: -.05, sw: L.sw * (mob ? 1.3 : 1.15), seg: 1.5, lf: 1.9, par: 'none', px: 1});
  svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/<g class="st" style="[^"]*">/g, '<g>').replace(/(<svg[^>]*>)/, '$1' + SVG_CSS);
  const cv = document.createElement('canvas');
  cv.className = 'fl';
  const q = dpr * clamp(1.35 / z0, .55, 1);     /* le file lontane sono velate: bastano meno pixel */
  cv.width = Math.round(vw * q); cv.height = Math.round(fh * q);
  cv.style.cssText = `width:${bw}px;height:${bh}px;left:${(vw - bw) / 2}px;top:${fh * .4 - bh * .4}px`;
  const img = new Image();
  const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
  img.onload = () => { cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); };
  img.src = url;
  forest.insertBefore(cv, $('#dim'));
  return {el: cv, ...L, ph: L.seed * .7};
 });
 lastY = -1;
}
let swayT = 0;
function forestTick(p, mx){
 layers.forEach((L, i) => {
  const z = L.z - p * 1.15;
  const s = 1 / Math.max(z, .12);
  const fade = clamp((z - .18) / .3, 0, 1);
  const sx = (mx || 0) * (i + 1) * 6 + (reduce ? 0 : Math.sin(swayT * .45 + L.ph) * (1 + i * .5));
  L.el.style.transform = `translate3d(${sx.toFixed(1)}px,0,0) scale(${s.toFixed(4)})`;
  L.el.style.opacity = (fade * L.a).toFixed(3);
 });
}

/* ---------- testi e lingua ---------- */
let words = [];
function splitMan(){
 const el = $('#man');
 el.innerHTML = T[lang].man.split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(' ');
 words = $$('.w', el);
 manDirty = true;
}
function renderMarq(){
 const ast = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#ast"/></svg>';
 const run = T[lang].marq.map(x => `<span>${esc(x)}</span>${ast}`).join('');
 $('#marq').innerHTML = run + run + run + run;
}
function applyLang(){
 const t = T[lang];
 root.lang = lang;
 document.title = t.title;
 $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
 $$('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string' && el.id !== 'man') el.textContent = v; });
 $$('[data-ta]').forEach(el => { const v = t[el.dataset.ta]; if (typeof v === 'string') el.setAttribute('aria-label', v); });
 $$('[data-tt]').forEach(el => { const v = t[el.dataset.tt]; if (typeof v === 'string') el.setAttribute(el.tagName === 'IMG' ? 'alt' : 'title', v); });
 splitMan(); renderMarq(); renderNights(); renderDrinks();
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => {
 lang = b.dataset.lang;
 try { localStorage.setItem('bamboo-lang', lang); } catch (e) {}
 applyLang(); measure();
}));

/* ---------- serate dal calendario (stesse regole della pagina /prenota) ---------- */
let EV = {}, CAL = {}, AV = {}, LI = {}, evState = 'loading';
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
const freeAt = (v, tm) => { const m = AV[v]; return Math.min(m && m[tm] != null ? m[tm] : CAPACITY, listFree(v)); };
function nightsList(count){
 const out = [], d = firstNight('any'), ft = iso(firstNight('table'));
 for (let i = 0; out.length < count && i < MAX_AHEAD_DAYS; i++, d.setDate(d.getDate() + 1)) {
  if (!isOpen(d, 'any')) continue;
  const v = iso(d);
  const table = isOpen(d, 'table') && v >= ft && !slotsFor(v).every(tm => freeAt(v, tm) < 1);
  const list = isOpen(d, 'list') && listFree(v) > 0;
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
 if (evState === 'loading') return;
 const t = T[lang], ns = nightsList(SHOW_NIGHTS);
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
  else if (n.table) act = `<a class="c-go" href="${bookHref(n.v)}" data-book draggable="false" aria-label="${esc(t.cBook + ': ' + label)}">${esc(t.cBook)}${ARR}</a>` + (n.list ? `<a class="c-li" href="${bookHref(n.v, 1)}" data-book draggable="false">${esc(t.cList)}</a>` : '');
  else act = `<a class="c-go" href="${bookHref(n.v, 1)}" data-book draggable="false" aria-label="${esc(t.cListOnly + ': ' + label)}">${esc(t.cListOnly)}${ARR}</a>`;
  return `<article class="card${today ? ' today' : ''}${full ? ' full' : ''}"><div class="c-top"><span>${esc(wd)}</span>${rel ? `<span class="c-rel">${esc(rel)}</span>` : ''}</div>`
   + `<p class="c-day">${n.d.getDate()}</p><p class="c-mon">${esc(mon)}</p><div class="c-cut" aria-hidden="true"></div>`
   + `<h3 class="c-ev${name ? '' : ' none'}${(e && e.name) || !name ? ' fmt' : ''}">${esc(name || t.noEvent)}</h3>${note ? `<p class="c-note">${esc(note)}</p>` : ''}`
   + `${st || full ? `<p class="c-st">${esc(full ? t.soldout : st)}</p>` : ''}<div class="c-act">${act}</div></article>`;
 }).join('');
 const first = ns[0], nx = $('#next');
 if (first) {
  const e = evOf(first.v), rel = relLabel(first.d);
  const when = rel || cap(first.d.toLocaleDateString(t.locale, {weekday: 'long', day: 'numeric', month: 'short'}));
  $('#nextTxt').innerHTML = `${esc(when)} · ${e && e.name ? `<span class="fmt">${esc(e.name)}</span>` : e && e.note ? esc(e.note) : `<span class="fmt">${esc(t.noEvent)}</span>`}`;
  nx.href = first.table ? bookHref(first.v) : first.list ? bookHref(first.v, 1) : BOOK;
  nx.hidden = false;
 } else nx.hidden = true;
 sliderState();
 if (io) io.observe($('#slider'));
}
async function loadEvents(){
 try {
  const c = JSON.parse(sessionStorage.getItem('bamboo-events') || 'null');
  if (c && Date.now() - c.at < 6e4) { EV = c.ev || {}; CAL = c.ca || {}; AV = c.av || {}; LI = c.ls || {}; evState = 'ok'; renderNights(); measure(); return; }
 } catch (e) {}
 try {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
  const j = await (await fetch(ENDPOINT + '?events=1', {signal: ctl.signal})).json();
  clearTimeout(to);
  if (!j || !j.ok) throw new Error('events');
  EV = j.events || {}; CAL = j.cal || {}; AV = j.avail || {}; LI = j.list || {}; evState = 'ok';
  try { sessionStorage.setItem('bamboo-events', JSON.stringify({at: Date.now(), ev: EV, ns: 'cal' in j, ca: CAL, vf: !!j.verify, vm: j.vmin || 10, av: AV, ls: LI})); } catch (e) {}
 } catch (e) { evState = 'err'; }       /* senza calendario: le serate dei giorni di apertura, come fa la pagina /prenota */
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

/* ---------- scroll: copertina, palla, manifesto, testata ---------- */
const hero = $('#hero'), heroIn = $('#heroIn'), man = $('#manifesto'), manP = $('#man'), top = $('#top');
let lenis = null;
if (!reduce && window.Lenis) {
 try { lenis = new window.Lenis({lerp: .1, smoothWheel: true, syncTouch: false, wheelMultiplier: 1}); } catch (e) { lenis = null; }
}
let vh = innerHeight, heroH = 1, manTop = 0, manH = 1, textTop = 0, textH = 1, lastY = -1, manDirty = true, stageOff = false;
/* i titoli grandi stanno sempre su una riga: se la colonna è stretta (o il titolo inglese è più lungo) si rimpiccioliscono */
const meas = document.createElement('span');
meas.setAttribute('aria-hidden', 'true');
meas.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-weight:800;font-stretch:125%;letter-spacing:-.045em;font-size:100px;line-height:1';
document.body.appendChild(meas);
function fitTitles(){
 $$('.ttl').forEach(el => {
  el.style.fontSize = '';
  const max = parseFloat(getComputedStyle(el).fontSize);
  meas.textContent = el.textContent;
  const w = meas.getBoundingClientRect().width, avail = el.parentElement.clientWidth;
  if (!w || !avail) return;
  const fit = avail / w * 100 * .97;
  if (fit < max) el.style.fontSize = fit.toFixed(1) + 'px';
 });
}
function measure(){
 fitTitles();
 vh = innerHeight;
 heroH = hero.offsetHeight;
 manTop = man.offsetTop; manH = man.offsetHeight;
 textTop = manTop + manP.offsetTop; textH = manP.offsetHeight;
 lastY = -1;
}
function scrollTick(){
 const y = window.scrollY;
 if (y === lastY && !manDirty) return;
 lastY = y; manDirty = false;
 const span = Math.max(1, heroH + manH - vh);
 const p = clamp(y / span, 0, 1);
 if (!reduce) {
  lastP = p; forestTick(p, mouseX);
  $('#dim').style.opacity = clamp((p - .35) / .35, 0, 1) * .72;
  const hp = clamp(y / (heroH * .7), 0, 1);
  heroIn.style.transform = hp ? `translate3d(0,${(-hp * 110).toFixed(1)}px,0)` : '';
  heroIn.style.opacity = hp ? String(clamp(1 - hp * 1.5, 0, 1)) : '';
  hero.style.setProperty('--scrim', String(clamp(1 - hp * 2.2, 0, 1)));
  const y0 = textTop - vh * .82, y1 = textTop + textH - vh * .46;   /* da quando il testo entra a quando la sua fine passa a metà schermo */
  const m = clamp((y - y0) / Math.max(1, y1 - y0), 0, 1);
  const N = words.length;
  words.forEach((w, i) => { const o = .14 + .86 * clamp(m * (N + 4) - i, 0, 1); if (w._o !== o) { w._o = o; w.style.opacity = o; } });
 }
 top.classList.toggle('solid', y > vh * .6);
 const off = y > manTop + manH + 4;
 if (off !== stageOff) { stageOff = off; root.classList.toggle('stage-off', off); }
}
let lastP = 0, lastSway = 0;
function loop(t){
 if (lenis) lenis.raf(t);
 if (!reduce && !stageOff && t - lastSway > 33) { lastSway = t; swayT = t / 1000; forestTick(lastP, mouseX); }
 if (Math.abs(mouseT - mouseX) > .002) { mouseX += (mouseT - mouseX) * .06; lastY = -1; }
 scrollTick();
 requestAnimationFrame(loop);
}
let mouseX = 0, mouseT = 0;
addEventListener('resize', () => { buildForest(); measure(); sliderState(); }, {passive: true});
if (fine && !reduce) addEventListener('pointermove', e => { mouseT = e.clientX / innerWidth * 2 - 1; }, {passive: true});

/* ancore: scorrimento morbido con la testata davanti */
document.addEventListener('click', e => {
 const a = e.target.closest('a[href^="#"]');
 if (!a || a.getAttribute('href').length < 2) return;
 const el = document.querySelector(a.getAttribute('href'));
 if (!el) return;
 e.preventDefault();
 closeMenu();
 if (lenis) lenis.scrollTo(el, {offset: -60, duration: 1.4}); else el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'});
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
 const u = new URL(href, location.href);
 u.searchParams.set('embed', '1');
 if (frame.dataset.src !== u.href) { frame.src = u.href; frame.dataset.src = u.href; }
 clearTimeout(closeT);
 drawer.hidden = false;
 requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('on')));
 lastFocus = document.activeElement;
 if (lenis) lenis.stop();
 $('#main').inert = true; top.inert = true;
 $('.drawer-x').focus({preventScroll: true});
}
function closeDrawer(){
 if (drawer.hidden) return;
 drawer.classList.remove('on');
 closeT = setTimeout(() => { drawer.hidden = true; }, 650);
 if (lenis) lenis.start();
 $('#main').inert = false; top.inert = false;
 if (lastFocus) lastFocus.focus({preventScroll: true});
}
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeMenu(); } });
addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.bamboo === 'close') closeDrawer(); });

/* ---------- menu del telefono ---------- */
const menu = $('#menu'), burger = $('#burger');
function openMenu(){
 menu.hidden = false; burger.setAttribute('aria-expanded', 'true');
 requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on')));
 if (lenis) lenis.stop(); document.body.style.overflow = 'hidden';
 const first = $('nav a', menu); if (first) first.focus({preventScroll: true});
}
function closeMenu(){
 if (menu.hidden) return;
 menu.classList.remove('on'); menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
 if (lenis) lenis.start(); document.body.style.overflow = '';
}
burger.addEventListener('click', () => menu.hidden ? openMenu() : closeMenu());

/* ---------- avvio ---------- */
buildForest();
if (reduce) forestTick(0, 0);
applyLang();
watchReveal();
measure();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
addEventListener('load', measure);
requestAnimationFrame(loop);
setTimeout(() => { heroIn.classList.add('on'); $('#next').classList.add('on'); }, reduce ? 0 : 700);
loadEvents();
}
