/* Bamboo · la palla specchiata della home.
   WebGL puro, nessuna libreria: un triangolo a tutto schermo e un fragment shader.
   La palla gira e lancia le macchie di luce sulle pareti; luce e ombra passano da un retino,
   come nell'illustrazione della consolle. Scorrendo la palla cresce fino a riempire lo schermo.
   Il sito la guida con BambooStage.set({p, mx, my}) e BambooStage.run(true|false):
   p = avanzamento dello scroll nella copertina (0..1), mx/my = mouse (-1..1). */
(() => {
const cv = document.getElementById('stage');
if (!cv) return;
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let gl = null;
try { gl = cv.getContext('webgl', {antialias:false, alpha:false, depth:false, stencil:false, powerPreference:'high-performance'}); } catch (e) {}
if (!gl) { root.classList.add('nogl'); return; }

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uP;
uniform vec2 uM;
uniform float uOn;
uniform vec3 uBall;
uniform float uDim;
#define PI 3.14159265
const vec3 DEEP = vec3(.016,.078,.094);
const vec3 PET  = vec3(.055,.271,.322);
const vec3 IVO  = vec3(.957,.918,.839);
const vec3 AZZ  = vec3(.384,.694,.965);

float h(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
vec3 rY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c*v.x + s*v.z, v.y, -s*v.x + c*v.z); }
vec3 rX(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(v.x, c*v.y - s*v.z, s*v.y + c*v.z); }

/* faccetta piu vicina di una griglia latitudine/longitudine: centro, coordinate locali 0..1, id, faccette nella fascia */
void grid(vec3 m, float bands, out vec3 c, out vec3 l, out float n){
  float lat = asin(clamp(m.y, -1., 1.));
  float lon = atan(m.z, m.x);
  float fy = (lat / PI + .5) * bands;
  float bi = floor(fy);
  float latC = ((bi + .5) / bands - .5) * PI;
  n = max(4., floor(2. * bands * cos(latC) + .5));
  float fx = (lon / (2. * PI) + .5) * n;
  float li = floor(fx);
  float lonC = ((li + .5) / n - .5) * 2. * PI;
  c = vec3(cos(latC) * cos(lonC), sin(latC), cos(latC) * sin(lonC));
  l = vec3(fract(fy), fract(fx), h(vec2(bi, li) + bands));
}

/* retino a 45 gradi: v = quanto inchiostro (0..1), cell = passo in px */
float dots(vec2 q, float v, float cell){
  vec2 r = vec2(q.x + q.y, q.y - q.x) * .70710678 / cell;
  float d = length(fract(r) - .5);
  float rad = sqrt(clamp(v, 0., 1.)) * .56;
  float aa = .8 / (cell * uDpr) + .015;
  return (1. - smoothstep(rad - aa, rad + aa, d)) * step(.004, v);
}

/* stellina a quattro punte, come nell'illustrazione */
float star(vec2 p, float s){
  p = abs(p);
  float aa = 1. / uDpr;
  float a1 = (1. - smoothstep(s - aa, s + aa, p.x)) * (1. - smoothstep(0., aa * 1.5, p.y - .13 * (s - p.x) - .25));
  float a2 = (1. - smoothstep(s - aa, s + aa, p.y)) * (1. - smoothstep(0., aa * 1.5, p.x - .13 * (s - p.y) - .25));
  return max(a1, a2);
}

void main(){
  vec2 V = uRes / uDpr;
  vec2 q = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec3 C = uBall;
  float R = C.z;
  float tilt = -.38 + uM.y * .08;
  float rot = uTime * .12 + uP * 2.4 + uM.x * .3;
  float dist = length(q - C.xy);

  /* fondo: petrolio profondo, piu chiaro attorno alla palla */
  float glow = exp(-dist / (max(V.x, V.y) * .34));
  vec3 col = mix(DEEP, PET, .28 + .72 * glow * (.3 + .7 * uOn));
  col *= mix(1., .74, smoothstep(.5, 1., q.y / V.y));
  col = mix(col, IVO, dots(q, glow * glow * glow * .2 * uOn, 6.) * .22);

  /* riflessi sulle pareti */
  vec3 w = normalize(vec3(q.x - C.x, -(q.y - C.y), -V.y * .85));
  vec3 m = rY(rX(w, tilt), rot);
  vec3 cc, cl; float nn;
  grid(m, 26., cc, cl, nn);
  float a = length(m - cc);
  float rr = PI / 26. * mix(.11, .23, fract(cl.z * 7.13));
  float spot = step(.5, cl.z) * (1. - smoothstep(rr * .35, rr, a)) * mix(.4, 1., fract(cl.z * 3.71));
  float fall = 1. / (1. + pow(dist / (V.y * .95), 2.));
  float tw = .7 + .3 * sin(uTime * (1.1 + cl.z * 2.) + cl.z * 40.);
  float L = spot * fall * tw * uOn;
  vec3 tint = mix(IVO, AZZ, step(.9, fract(cl.z * 13.7)));
  col += tint * L * .12;
  col = mix(col, tint, dots(q, L * 1.2, 6.) * .92);

  /* stelline */
  vec2 sc = floor(q / 150.);
  float sh = h(sc + 3.3);
  vec2 so = (vec2(h(sc + 1.7), h(sc + 5.9)) * .7 + .15) * 150.;
  float blink = step(.74, sh) * max(0., sin(uTime * (.7 + sh * 1.6) + sh * 30.));
  col = mix(col, IVO, star(q - sc * 150. - so, mix(4.5, 10., fract(sh * 5.3))) * blink * uOn * .9);

  /* filo che regge la palla */
  float wire = (1. - smoothstep(.55, .55 + 1. / uDpr, abs(q.x - C.x))) * step(q.y, C.y - R + 2.);
  float cap = (1. - smoothstep(R * .09, R * .09 + 1. / uDpr, abs(q.x - C.x))) * step(C.y - R - R * .13, q.y) * step(q.y, C.y - R + 1.);
  col = mix(col, IVO, max(wire * .75, cap * .9) * (.4 + .6 * uOn));

  /* la palla */
  vec2 d = (q - C.xy) / R; d.y = -d.y;
  float r2 = dot(d, d), r = sqrt(r2);
  float px = 1. / (R * uDpr);
  float inside = 1. - smoothstep(1. - px, 1. + px, r);
  if (inside > 0.) {
    vec3 n = vec3(d, sqrt(max(0., 1. - r2)));
    vec3 fc, fl; float fn;
    grid(rY(rX(n, tilt), rot), 15., fc, fl, fn);
    vec3 fv = rX(rY(fc, -rot), -tilt);
    vec3 Ld = normalize(vec3(-.55, .62, .56));
    float dif = max(dot(fv, Ld), 0.);
    float spec = pow(max(dot(reflect(-Ld, fv), vec3(0., 0., 1.)), 0.), 12.);
    float flash = step(.982, h(vec2(fl.z * 91.7, floor(uTime * 2.2 + fl.z * 9.))));
    float v = (.03 + .62 * pow(dif, 1.3) + 1.05 * spec + flash) * (.35 + .65 * uOn);
    float lw = 1.15 / (PI / 15. * R) / max(n.z, .22);
    float lw2 = 1.15 / (2. * PI / fn * R * max(sqrt(1. - fc.y * fc.y), .2)) / max(n.z, .22);
    float gy = 1. - smoothstep(lw * .5, lw * 1.4, min(fl.x, 1. - fl.x));
    float gx = 1. - smoothstep(lw2 * .5, lw2 * 1.4, min(fl.y, 1. - fl.y));
    vec3 bc = mix(DEEP, PET, .5);
    bc = mix(bc, IVO, dots(q, v, 5.) * .95);
    bc = mix(bc, IVO, smoothstep(.9, 1.15, v));
    bc = mix(bc, IVO, max(gx, gy) * (.22 + .55 * dif));
    float ring = smoothstep(1. - 2.4 / R, 1. - 1.2 / R, r);
    bc = mix(bc, IVO, ring * .9);
    col = mix(col, bc, inside);
  }

  /* velo sotto i testi del manifesto, vignettatura, grana */
  col = mix(col, DEEP * .85, uDim * .6);
  vec2 vv = (q / V - .5) * vec2(V.x / V.y, 1.);
  col *= mix(.6, 1., smoothstep(1.15, .3, length(vv) * .95));
  col += (h(q * .731 + fract(uTime * 7.3) * 91.) - .5) * .035;
  gl_FragColor = vec4(col, 1.);
}`;

function compile(type, src){
  const s = gl.createShader(type);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}
let U = {};
function init(){
  const pr = gl.createProgram();
  gl.attachShader(pr, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  U = {};
  ['uRes', 'uDpr', 'uTime', 'uP', 'uM', 'uOn', 'uBall', 'uDim'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });
}
try { init(); } catch (e) { console.warn('stage', e); root.classList.add('nogl'); return; }

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const back = t => { const c = 1.45; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

const st = {p: 0, mx: 0, my: 0, tmx: 0, tmy: 0};
let area = null;   /* spazio libero tra la testata e i testi della copertina, in px CSS: la palla ci sta dentro */
let W = 0, H = 0, dpr = 1, scale = 1, running = false, frameId = 0, t0 = 0, last = 0, slow = 0, lost = false;

function size(){
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return false;
  dpr = Math.min(window.devicePixelRatio || 1, 1.75) * scale;
  const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (bw !== cv.width || bh !== cv.height) { cv.width = bw; cv.height = bh; }
  W = w; H = h;
  gl.viewport(0, 0, bw, bh);
  return true;
}

/* posizione e raggio della palla in px CSS: scende dal soffitto all'accensione, poi cresce scorrendo */
function ball(t){
  const mob = W < 700;
  const a0 = area ? area[0] : H * .08, a1 = area ? Math.max(area[1], a0 + 90) : H * .56, free = a1 - a0;
  const R0 = clamp(Math.min(W * (mob ? .21 : .1), free * .39), 40, 170);
  const cx0 = W / 2, cy0 = a0 + free * .54;
  const drop = reduce ? 0 : 1 - back(clamp((t - .15) / 1.5, 0, 1));
  const e = smooth(0, .62, st.p), c = smooth(0, .5, st.p);
  const R = R0 * (1 + 9 * Math.pow(e, 1.7));
  const cx = cx0 + st.mx * 12 * (1 - e);
  const cy = cy0 - drop * (cy0 + R0 * 1.4) + (H * .5 - cy0) * c + st.my * 7 * (1 - e);
  return [cx, cy, R];
}
/* le luci si accendono con un paio di sfarfallii */
function lights(t){
  if (reduce) return 1;
  const k = clamp((t - .9) / 1.1, 0, 1);
  const flick = t < 1.6 && (Math.sin(t * 61) + Math.sin(t * 37)) > .9 ? .25 : 1;
  return k * flick;
}

function draw(now){
  if (lost || !size()) return;
  const t = reduce ? 40 : (now - t0) / 1000;
  st.mx += (st.tmx - st.mx) * .06;
  st.my += (st.tmy - st.my) * .06;
  const b = ball(t);
  gl.uniform2f(U.uRes, cv.width, cv.height);
  gl.uniform1f(U.uDpr, dpr);
  gl.uniform1f(U.uTime, reduce ? 40 : t % 1000);
  gl.uniform1f(U.uP, st.p);
  gl.uniform2f(U.uM, st.mx, st.my);
  gl.uniform1f(U.uOn, lights(t));
  gl.uniform3f(U.uBall, b[0], b[1], b[2]);
  gl.uniform1f(U.uDim, smooth(.42, .72, st.p));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/* se il telefono fatica, si disegna a risoluzione piu bassa */
function frame(now){
  frameId = 0;
  if (last) {
    const dt = now - last;
    slow = dt > 26 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && scale > .55) { scale *= .85; slow = 0; }
  }
  last = now;
  draw(now);
  if (running && !reduce) frameId = requestAnimationFrame(frame);
}
function kick(){ if (!frameId) frameId = requestAnimationFrame(frame); }

cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; root.classList.add('nogl'); });
cv.addEventListener('webglcontextrestored', () => { try { init(); lost = false; root.classList.remove('nogl'); kick(); } catch (e) {} });
addEventListener('resize', () => { if (!running || reduce) kick(); });

window.BambooStage = {
  set(o){
    if (o.p != null) st.p = clamp(o.p, 0, 1);
    if (o.mx != null) { st.tmx = o.mx; st.tmy = o.my; }
    if (reduce) kick();
  },
  area(t, b){ area = [t, b]; kick(); },
  run(on){
    if (on === running) return;
    running = on; last = 0;
    if (on) kick();
  }
};
t0 = performance.now();
root.classList.add('gl');
running = true;
kick();
})();
