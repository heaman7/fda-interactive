/* ===== core.js：工具、畫布、迴圈、聲音 ===== */
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const easeIO = t => { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
const hex2rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const SHC = new Map();
function shade(h, k) {
  if (h[0] !== '#') return h; const key = h + k; let v = SHC.get(key); if (v) return v;
  const c = hex2rgb(h), t = k < 0 ? 0 : 255, a = Math.abs(k);
  v = 'rgb(' + Math.round(c[0] + (t - c[0]) * a) + ',' + Math.round(c[1] + (t - c[1]) * a) + ',' + Math.round(c[2] + (t - c[2]) * a) + ')'; SHC.set(key, v); return v;
}
const APP = { anim: true, sound: false };
try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) APP.anim = false; } catch (e) { }

/* 畫布：跟住容器闊度，睇到先畫 */
const STAGES = [];
function stage(host, draw, opt) {
  opt = opt || {};
  const cv = document.createElement('canvas'); cv.style.width = '100%'; cv.style.display = 'block'; host.appendChild(cv);
  const st = { cv, ctx: cv.getContext('2d'), W: 0, H: 0, dpr: 1, vis: false, dirty: true, live: false, draw, tick: opt.tick || null, aspect: opt.aspect || 16 / 9 };
  const fit = () => {
    if (opt.fixedH) { cv.style.height = opt.fixedH + 'px'; } else cv.style.aspectRatio = String(st.aspect);
    const w = Math.max(40, Math.round(cv.getBoundingClientRect().width || host.clientWidth)), h = opt.fixedH || Math.max(20, Math.round(w / st.aspect)), dpr = Math.min(2, window.devicePixelRatio || 1);
    if (w === st.W && h === st.H && dpr === st.dpr) return;
    st.W = w; st.H = h; st.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); st.dirty = true;
  };
  st.fit = fit; fit();
  const ro = new ResizeObserver(fit); ro.observe(host);
  const io = new IntersectionObserver(es => { for (const e of es) { st.vis = e.isIntersecting; if (st.vis) st.dirty = true; } }, { rootMargin: '120px' }); io.observe(cv);
  STAGES.push(st); return st;
}
let LAST = performance.now(), CLOCK = 0;
function loop(now) {
  const dt = Math.min(0.08, (now - LAST) / 1000); LAST = now; CLOCK += dt;
  for (const s of STAGES) {
    if (!s.vis) continue;
    if (s.tick) s.tick(dt);
    if (s.dirty || s.live) {
      s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      try { s.draw(s.ctx, s.W, s.H); } catch (e) { console.error(e); s.live = false; }
      s.dirty = false;
    }
  }
  requestAnimationFrame(loop);
}
function dirtyAll() { for (const s of STAGES) s.dirty = true; }

/* 聲音（預設關） */
const AU = { c: null, rain: null, rainG: null, want: 0 };
function actx() { if (!AU.c) { try { AU.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AU.c; }
function tone(f, d, type, v, when) {
  if (!APP.sound) return; const c = actx(); if (!c) return; const t0 = c.currentTime + (when || 0);
  const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.08, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + d + 0.05);
}
function noiseHit(d, v, f0, f1, q, when) {
  if (!APP.sound) return; const c = actx(); if (!c) return; const t0 = c.currentTime + (when || 0);
  const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1;
  f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  s.connect(f).connect(g).connect(c.destination); s.start(t0); s.stop(t0 + d + 0.03);
}
const SND = {
  clap: () => noiseHit(0.13, 0.6, 2200, 1100, 0.7),
  whoosh: () => noiseHit(0.3, 0.14, 420, 2600, 1.3),
  thud: () => { noiseHit(0.15, 0.5, 1100, 260, 0.9); tone(68, 0.24, 'sine', 0.4); },
  bell: () => { tone(1568, 0.9, 'sine', 0.05); tone(2349, 0.7, 'sine', 0.025, 0.05); },
  ok: () => { tone(660, 0.12, 'triangle', 0.07); tone(990, 0.18, 'triangle', 0.06, 0.09); },
  no: () => { tone(220, 0.25, 'square', 0.03); },
  tick: () => tone(1200, 0.04, 'square', 0.025),
  click: () => tone(80 + Math.random() * 40, 0.03, 'square', 0.04)
};
function rainSound(on) {
  AU.want = on ? 1 : 0;
  if (!APP.sound) on = false;
  const c = on ? actx() : AU.c; if (!c) return;
  if (on && !AU.rain) {
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = last * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = last; }
    const s = c.createBufferSource(); s.buffer = b; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; const g = c.createGain(); g.gain.value = 0;
    s.connect(f).connect(g).connect(c.destination); s.start(); AU.rain = s; AU.rainG = g;
  }
  if (AU.rainG) AU.rainG.gain.setTargetAtTime(on ? 0.06 : 0, c.currentTime, 0.3);
}

/* 頂部掣 */
function setupTop() {
  const bs = $('#t-sound'), ba = $('#t-anim'), bn = $('#t-notes');
  const sync = () => { bs.setAttribute('aria-pressed', APP.sound); ba.setAttribute('aria-pressed', APP.anim); bn.setAttribute('aria-pressed', document.body.classList.contains('notes')); };
  bs.onclick = () => { APP.sound = !APP.sound; if (APP.sound) { const c = actx(); if (c && c.resume) c.resume().catch(() => { }); } rainSound(AU.want); sync(); };
  ba.onclick = () => { APP.anim = !APP.anim; sync(); dirtyAll(); };
  bn.onclick = () => { document.body.classList.toggle('notes'); sync(); };
  sync();
  const links = $$('.nav a'), secs = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); } }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => io.observe(s));
}
function seg3(el, val) { $$('button', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(val))); }

