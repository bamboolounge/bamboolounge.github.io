/* Bamboo · disegni condivisi da sito e drink list: canne di bambù generate dal codice e bicchieri a tratto.
   Stile dell'illustrazione della consolle: avorio pieno, nervature scure, niente sfumature. */
(() => {
/* ---------- bambù disegnati a mano dal codice: canne a nodi, rami e foglie come nell'illustrazione ---------- */
function rnd(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = x => x.toFixed(1);
const LEAF = (L, w) => `M0 0C${f1(w)} ${f1(-L * .16)} ${f1(w * .82)} ${f1(-L * .6)} 0 ${f1(-L)}C${f1(-w * .82)} ${f1(-L * .6)} ${f1(-w)} ${f1(-L * .16)} 0 0Z`;
/* o: W larghezza del disegno, xs posizioni delle canne (0..1), top quanto salgono (negativo = oltre il bordo alto), sw spessore, lf foglie */
function bamboo(seed, n, o = {}){
 const r = rnd(seed), W = o.W || 420, H = o.H || 1000, SW = o.sw || 1, LF = o.lf || 1;
 let out = '';
 const leaf = (x, y, ang, L, w) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"><path class="lf" d="${LEAF(L, w)}"/><path class="lh" d="M0 0C${f1(w)} ${f1(-L * .16)} ${f1(w * .82)} ${f1(-L * .6)} 0 ${f1(-L)}Z"/><path class="mr" d="M0 -4L0 ${f1(-L * .78)}"/></g>`;
 for (let k = 0; k < n; k++) {
  const x0 = o.xs ? W * o.xs[k] : W * (.2 + .6 * (n === 1 ? .5 : k / (n - 1)) + (r() - .5) * .12);
  const top = o.top != null ? H * (o.top + r() * .2) : H * (.03 + r() * .22), lean = (r() - .5) * 110, x1 = x0 + lean, cx = x0 + lean * .25, cy = (H + top) / 2;
  const sw = (8 + r() * 5) * SW, seg = (74 + r() * 44) * (o.seg || 1), gap = 3;
  const P = []; let len = 0, prev = null;
  for (let i = 0; i <= 90; i++) {
   const t = i / 90, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t, p = [a * x0 + b * cx + c * x1, a * H + b * cy + c * top];
   if (prev) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
   P.push([p[0], p[1], len]); prev = p;
  }
  const at = s => { for (let i = 1; i < P.length; i++) if (P[i][2] >= s) { const q = P[i - 1], z = P[i], f = (s - q[2]) / ((z[2] - q[2]) || 1); return [q[0] + (z[0] - q[0]) * f, q[1] + (z[1] - q[1]) * f]; } return P[P.length - 1]; };
  let lv = '', side = r() < .5 ? -1 : 1;
  for (let s = seg * 3; s < len - 30; s += seg + gap) {
   if (r() > (.12 + .5 * (s / len)) * LF) continue;
   const [nx, ny] = at(s - gap / 2);
   side = -side;
   const bl = 20 + r() * 34, ba = side * (38 + r() * 26) * Math.PI / 180;
   const bx = nx + Math.sin(ba) * bl, by = ny - Math.cos(ba) * bl;
   lv += `<path class="br" d="M${f1(nx)} ${f1(ny)}L${f1(bx)} ${f1(by)}"/>`;
   const cnt = 3 + (r() * 4 | 0);
   for (let j = 0; j < cnt; j++) {
    const t = .5 + r() * .5;
    lv += leaf(nx + (bx - nx) * t, ny + (by - ny) * t, side * (88 + j * (70 / cnt) + r() * 18), 38 + r() * 46, 6.5 + r() * 5);
   }
  }
  const [tx, ty] = at(len - 2);
  for (let j = 0; j < 3; j++) lv += leaf(tx, ty, (j === 1 ? 1 : -1) * (16 + j * 22 + r() * 12), 40 + r() * 28, 6.5 + r() * 3.5);
  const Q = (dx, cls, w, extra = '') => `<path class="${cls}" d="M${f1(x0 + dx)} ${H}Q${f1(cx + dx)} ${f1(cy)} ${f1(x1 + dx * .7)} ${f1(top)}" stroke-width="${f1(w)}"${extra}/>`;
  let rings = '', rd = '';
  for (let s2 = seg; s2 < len - 4; s2 += seg + gap) { const [rx, ry] = at(s2 + gap / 2); rings += `M${f1(rx - sw * .6)} ${f1(ry)}h${f1(sw * 1.2)}`; rd += `M${f1(rx - sw * .5)} ${f1(ry + sw * .32)}h${f1(sw)}`; }
  out += `<g class="st" style="transform-origin:${f1(x0)}px ${H}px;animation-delay:${(-r() * 8).toFixed(2)}s;animation-duration:${(6 + r() * 3).toFixed(2)}s">`
   + [Q(0, 'cn', sw, ` stroke-dasharray="${f1(seg)} ${gap}"`),Q(sw * .22, 'sh', sw * .52, ` stroke-dasharray="${f1(seg)} ${gap}"`),Q(sw * .4, 'sh2', sw * .2, ` stroke-dasharray="${f1(seg)} ${gap}"`),Q(-sw * .2, 'hl', sw * .26, ` stroke-dasharray="${f1(seg)} ${gap}"`),Q(-sw * .27, 'sp', sw * .08, ` stroke-dasharray="${f1(seg)} ${gap}"`)].join('')
   + `<path class="nd" d="${rings}" stroke-width="${f1(Math.max(2, sw * .26))}"/><path class="nd2" d="${rd}" stroke-width="${f1(Math.max(1.2, sw * .14))}"/>${lv}</g>`;
 }
 return `<svg viewBox="0 0 ${W} ${H}"${o.px ? ` width="${W}" height="${H}"` : ''} preserveAspectRatio="${o.par || 'xMidYMax meet'}" aria-hidden="true" focusable="false">${out}</svg>`;
}

/* ---------- bicchieri della drink list ---------- */
const G = (d, extra = '') => `<svg class="gi" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/>${extra}</svg>`;
const GLASS = {
 long: G('M15 9h18l-2.2 31H17.2zM15.8 17h16.4M28 4l-3.6 29M19 23h6v6h-6zM24.6 30.5h5.6v5.5h-5.6z'),
 rocks: G('M12 17h24l-2.3 21H14.3zM12.9 23c3.5-2 6.6 1.6 11.1 0s7.6-2 11.1 0M19 28.5h5.2v5.2H19z'),
 wine: G('M15 7h18c0 11-4.3 16-9 16s-9-5-9-16zM24 23v15M17 40h14M15.5 13h17', '<circle cx="31.5" cy="8.5" r="4.2"/>'),
 coupe: G('M9 11h30L24 25.5zM24 25.5V38M17 40h14M13 15h22', '<circle cx="27.5" cy="16.5" r="2"/>'),
 flute: G('M19 5h10l-1.2 18c-.3 3.4-2.1 5-3.8 5s-3.5-1.6-3.8-5zM24 28v10M18 40h12M19.6 12h8.8', '<circle cx="23" cy="20" r=".9"/><circle cx="25.4" cy="16" r=".9"/>'),
 white: G('M16 7h16c0 10-3.6 15-8 15s-8-5-8-15zM24 22v16M17 40h14M16.4 13h15.2'),
 red: G('M16 7h16c0 10-3.6 15-8 15s-8-5-8-15zM24 22v16M17 40h14', '<path class="fill" d="M16.5 13h15c-.7 5.6-3.5 9-7.5 9s-6.8-3.4-7.5-9z"/>'),
 beer: G('M15 13h18l-1.8 27H16.8zM15 13c1.4-4 4.1-4.3 5.8-1.6 1.6-3 5.1-3 6.6-.4 1.6-2.4 4.4-1.8 5.6 2M33 18h3.2c1.5 0 2.8 1.3 2.8 2.8v7.4c0 1.5-1.3 2.8-2.8 2.8H32'),
 bottle: G('M21 4h6v9l4 6v21H17V19l4-6zM21 8h6M17 24h14v9H17z')
};

window.BambooArt = {bamboo, GLASS};
})();
