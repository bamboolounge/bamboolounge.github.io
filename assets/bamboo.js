/* Regole pubbliche condivise. Il server convalida ogni richiesta. */
(() => {
const pendingReads = new Map();
window.Bamboo = Object.freeze({
  ENDPOINT: 'https://script.google.com/macros/s/AKfycbyup0K-Ax47_W6V7t8PPlKfhcSndTQp_Dv0ziS3rJmuCmx7FhwI0ik1_knVBswGGTTM/exec',
  OPEN_DAYS: [0,3,4,5,6],
  TIMES: ['19:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30','00:00'],
  SAME_DAY_UNTIL: '21:00',
  LIST_SAME_DAY_UNTIL: '23:30',
  MAX_AHEAD_DAYS: 90,
  CAPACITY: 60,
  HOLD_MIN: 90,
  MAX_PEOPLE: 60,
  LIST_GROUP: 5,
  NIGHT_MAX: 180,
  CLOSED: [],
  CONTACT_WA: '393716609596',
  RENAME: {'sofa events':'Sofa'},
  NO_BOOKING_EVENTS: ['fabulosa'],

  read(url) {
    const shared = url === this.ENDPOINT + '?events=1' || url === this.ENDPOINT + '?avail=1';
    if (!shared) return readJSON(url);
    // Solo richieste pubbliche in corso. Nessuna risposta privata in cache.
    try {
      if (window.parent && window.parent !== window && window.parent.location.origin === location.origin &&
          window.parent.Bamboo?.ENDPOINT === this.ENDPOINT) return window.parent.Bamboo.read(url);
    } catch {}
    if (!pendingReads.has(url)) {
      const job = readJSON(url).finally(() => { if (pendingReads.get(url) === job) pendingReads.delete(url); });
      pendingReads.set(url,job);
    }
    return pendingReads.get(url);
  },
  invalidate(){
    pendingReads.clear();
    try { sessionStorage.removeItem('bamboo-events'); } catch {}
  },
  campaign() {
    const q = new URLSearchParams(location.search), tags = {};
    for (const k of ['utm_source','utm_campaign','utm_medium','pr']) {
      const v=q.get(k)||'';
      if (/^[a-z][a-z0-9_-]{0,31}$/i.test(v)) tags[k]=v.toLowerCase();
    }
    return tags;
  }
});

async function readJSON(url){
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(url, {signal:ctl.signal, cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer'});
      if (!r.ok) throw Error('HTTP '+r.status);
      const data = await r.json();
      if (!data || !data.ok) throw Error('Calendario non disponibile');
      return data;
    } finally { clearTimeout(timer); }
}
})();
