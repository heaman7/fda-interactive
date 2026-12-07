/* ===== scene.js : 偽 3D 邁阿密深夜霓虹餐廳 renderer（Canvas 2D） ===== */
const NEAR = 0.05;
const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  sum: (...v) => v.reduce((s, a) => [s[0] + a[0], s[1] + a[1], s[2] + a[2]], [0, 0, 0])
};
const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

function makeCam(pos, tgt, fov, W, H) {
  const d = V.sub(tgt, pos), yaw = Math.atan2(d[0], d[2]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const f = [sy * cp, sp, cy * cp], r = [cy, 0, -sy], u = V.cross(f, r);
  return { pos, f, r, u, W, H, yaw, F: (H / 2) / Math.tan(fov * Math.PI / 360) };
}
function tc(c, p) { const x = p[0] - c.pos[0], y = p[1] - c.pos[1], z = p[2] - c.pos[2]; return [x * c.r[0] + y * c.r[1] + z * c.r[2], x * c.u[0] + y * c.u[1] + z * c.u[2], x * c.f[0] + y * c.f[1] + z * c.f[2]]; }
function scr(c, q) { return [c.W / 2 + c.F * q[0] / q[2], c.H / 2 - c.F * q[1] / q[2], q[2]]; }
function prj(c, p) { const q = tc(c, p); return q[2] < NEAR ? null : scr(c, q); }
function dep(c, p) { return tc(c, p)[2]; }
function clipNear(q) {
  const o = [];
  for (let i = 0; i < q.length; i++) {
    const a = q[i], b = q[(i + 1) % q.length], ai = a[2] > NEAR, bi = b[2] > NEAR;
    if (ai) o.push(a);
    if (ai !== bi) { const t = (NEAR - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  return o;
}
function path3(ctx, c, pts) {
  const q = clipNear(pts.map(p => tc(c, p))); if (q.length < 3) return false;
  ctx.beginPath(); for (let i = 0; i < q.length; i++) { const s = scr(c, q[i]); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }
  ctx.closePath(); return true;
}
function fill3(ctx, c, pts, col) { if (path3(ctx, c, pts)) { ctx.fillStyle = col; ctx.fill(); return true; } return false; }
function line3(ctx, c, a, b, col, w) {
  let qa = tc(c, a), qb = tc(c, b); if (qa[2] < NEAR && qb[2] < NEAR) return;
  if (qa[2] < NEAR) { const t = (NEAR - qa[2]) / (qb[2] - qa[2]); qa = [qa[0] + (qb[0] - qa[0]) * t, qa[1] + (qb[1] - qa[1]) * t, NEAR]; }
  if (qb[2] < NEAR) { const t = (NEAR - qb[2]) / (qa[2] - qb[2]); qb = [qb[0] + (qa[0] - qb[0]) * t, qb[1] + (qa[1] - qb[1]) * t, NEAR]; }
  const sa = scr(c, qa), sb = scr(c, qb); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sa[0], sa[1]); ctx.lineTo(sb[0], sb[1]); ctx.stroke();
}
function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); ctx.fill(); }
function hull(pts) {
  pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  up.pop(); lo.pop(); return lo.concat(up);
}
function roundPath(ctx, h, r) {
  const n = h.length; if (n < 3) return;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const p0 = h[(i - 1 + n) % n], p1 = h[i], p2 = h[(i + 1) % n];
    if (i === 0) ctx.moveTo((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2);
    const e = Math.min(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) / 2;
    ctx.arcTo(p1[0], p1[1], (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, Math.min(r, e));
  }
  ctx.closePath();
}
function hullFill(ctx, c, pts3, col, line, r) {
  const s = []; for (const p of pts3) { const q = prj(c, p); if (q) s.push([q[0], q[1]]); }
  if (s.length < 3) return null; const h = hull(s);
  roundPath(ctx, h, r || 2);
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.fillStyle = col; ctx.fill(); return h;
}
function taper(ctx, c, a, b, ra, rb, col, line) {
  const pa = prj(c, a), pb = prj(c, b); if (!pa || !pb) return;
  const wa = ra * c.F / pa[2], wb = rb * c.F / pb[2];
  const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy) || 1e-6, nx = -dy / L, ny = dx / L;
  const shape = (ex) => {
    ctx.beginPath(); ctx.moveTo(pa[0] + nx * (wa + ex), pa[1] + ny * (wa + ex)); ctx.lineTo(pb[0] + nx * (wb + ex), pb[1] + ny * (wb + ex));
    ctx.lineTo(pb[0] - nx * (wb + ex), pb[1] - ny * (wb + ex)); ctx.lineTo(pa[0] - nx * (wa + ex), pa[1] - ny * (wa + ex)); ctx.closePath(); ctx.fill();
    ell(ctx, pa[0], pa[1], wa + ex, wa + ex); ell(ctx, pb[0], pb[1], wb + ex, wb + ex);
  };
  if (line) { ctx.fillStyle = line; shape(1.1); }
  ctx.fillStyle = col; shape(0);
}
function ball(ctx, c, p, r, col, line) { const q = prj(c, p); if (!q) return; const rr = r * c.F / q[2]; if (line) { ctx.fillStyle = line; ell(ctx, q[0], q[1], rr + 1, rr + 1); } ctx.fillStyle = col; ell(ctx, q[0], q[1], rr, rr); }
function circlePts(o, r, n, y) { const a = []; for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.push([o[0] + Math.cos(t) * r, y, o[2] + Math.sin(t) * r]); } return a; }
function glowLine(ctx, c, a, b, col, w, blur) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; line3(ctx, c, a, b, col, w); ctx.restore(); }
function glowAt(ctx, c, p, rM, col) {
  const q = prj(c, p); if (!q) return; const r = rM * c.F / q[2]; if (r < 2) return;
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
}

/* 貼圖：每條直條拆兩個三角形，邊位準確 */
function texTri(ctx, img, s0, s1, s2, d0, d1, d2) {
  const x0 = s0[0], y0 = s0[1], den = (s1[0] - x0) * (s2[1] - y0) - (s2[0] - x0) * (s1[1] - y0); if (Math.abs(den) < 1e-9) return;
  const du1 = d1[0] - d0[0], du2 = d2[0] - d0[0], dv1 = d1[1] - d0[1], dv2 = d2[1] - d0[1], dx1 = s1[0] - x0, dx2 = s2[0] - x0, dy1 = s1[1] - y0, dy2 = s2[1] - y0;
  const a = (du1 * dy2 - du2 * dy1) / den, cc = (du2 * dx1 - du1 * dx2) / den, b = (dv1 * dy2 - dv2 * dy1) / den, d = (dv2 * dx1 - dv1 * dx2) / den;
  const e = d0[0] - a * x0 - cc * y0, f = d0[1] - b * x0 - d * y0;
  const mx = (d0[0] + d1[0] + d2[0]) / 3, my = (d0[1] + d1[1] + d2[1]) / 3, X = p => { const vx = p[0] - mx, vy = p[1] - my, l = Math.hypot(vx, vy) || 1; return [p[0] + vx / l * 0.8, p[1] + vy / l * 0.8]; };
  const q0 = X(d0), q1 = X(d1), q2 = X(d2);
  ctx.save(); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, cc, d, e, f); ctx.drawImage(img, 0, 0); ctx.restore();
}
function decal(ctx, c, img, P0, P1, P3, n) {
  if (!img) return; n = n || 6;
  const iw = img.width, ih = img.height, dx = V.sub(P1, P0);
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n;
    const tl = prj(c, V.add(P0, V.mul(dx, u0))), tr = prj(c, V.add(P0, V.mul(dx, u1))), bl = prj(c, V.add(P3, V.mul(dx, u0))), br = prj(c, V.add(P3, V.mul(dx, u1)));
    if (!tl || !tr || !bl || !br) continue;
    const a = [iw * u0, 0], b = [iw * u1, 0], cB = [iw * u0, ih], dB = [iw * u1, ih];
    texTri(ctx, img, a, b, cB, tl, tr, bl); texTri(ctx, img, b, dB, cB, tr, br, bl);
  }
}

/* 有方向嘅盒 */
function obox(ctx, c, o, yaw, x0, x1, y0, y1, z0, z1, col) {
  const fw = [Math.sin(yaw), 0, Math.cos(yaw)], rt = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const L = (x, y, z) => [o[0] + rt[0] * x + fw[0] * z, y, o[2] + rt[2] * x + fw[2] * z];
  const F = [
    [[0, 1, 0], [L(x0, y1, z0), L(x1, y1, z0), L(x1, y1, z1), L(x0, y1, z1)], 0.1],
    [V.mul(fw, -1), [L(x0, y0, z0), L(x1, y0, z0), L(x1, y1, z0), L(x0, y1, z0)], -0.04],
    [fw, [L(x0, y0, z1), L(x0, y1, z1), L(x1, y1, z1), L(x1, y0, z1)], -0.14],
    [V.mul(rt, -1), [L(x0, y0, z0), L(x0, y1, z0), L(x0, y1, z1), L(x0, y0, z1)], -0.2],
    [rt, [L(x1, y0, z0), L(x1, y0, z1), L(x1, y1, z1), L(x1, y1, z0)], -0.09],
    [[0, -1, 0], [L(x0, y0, z0), L(x0, y0, z1), L(x1, y0, z1), L(x1, y0, z0)], -0.32]];
  for (const f of F) { if (V.dot(V.sub(c.pos, f[1][0]), f[0]) <= 0) continue; fill3(ctx, c, f[1], shade(col, f[2])); }
}

/* ===== 貼圖素材（字型載入後會重畫） ===== */
const DEC = {};
function cnv(w, h, fn) { const k = document.createElement('canvas'); k.width = w; k.height = h; fn(k.getContext('2d'), w, h); return k; }
const FONT_HK = '"Noto Sans HK","PingFang HK","Microsoft JhengHei",sans-serif';
const FONT_SIGN = '"Oswald","Arial Narrow",sans-serif';
function neonText(g, txt, x, y, col, glow, font) { g.font = font; g.shadowColor = glow; g.shadowBlur = 26; g.fillStyle = glow; g.fillText(txt, x, y); g.fillText(txt, x, y); g.shadowBlur = 8; g.fillStyle = col; g.fillText(txt, x, y); g.shadowBlur = 0; }
function neonStroke(g, col, w, blur, fn) { g.save(); g.shadowColor = col; g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); fn(g); g.stroke(); g.shadowBlur = blur / 3; g.strokeStyle = '#FFFFFF'; g.lineWidth = w * 0.35; g.beginPath(); fn(g); g.stroke(); g.restore(); }
function palmSil(g, x, y, s, col) {
  g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14 * s, y - 80 * s, x + 6 * s, y - 150 * s); g.stroke();
  for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.5, ex = x + 6 * s + Math.cos(a) * 70 * s, ey = y - 150 * s + Math.sin(a) * 30 * s + 26 * s; g.beginPath(); g.moveTo(x + 6 * s, y - 150 * s); g.quadraticCurveTo((x + 6 * s + ex) / 2, y - 175 * s, ex, ey); g.quadraticCurveTo((x + 6 * s + ex) / 2, y - 160 * s, x + 6 * s, y - 150 * s); g.fill(); }
}
function carSil(g, x, y, s) {
  g.save(); g.shadowColor = '#3FF2E8'; g.shadowBlur = 22; g.fillStyle = 'rgba(63,242,232,.55)'; g.beginPath(); g.ellipse(x + 90 * s, y + 4 * s, 110 * s, 9 * s, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#FF4F9A'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 * s, y - 22 * s); g.lineTo(x + 70 * s, y - 30 * s); g.lineTo(x + 110 * s, y - 50 * s); g.lineTo(x + 150 * s, y - 48 * s); g.lineTo(x + 182 * s, y - 26 * s); g.lineTo(x + 182 * s, y); g.closePath(); g.fill();
  g.fillStyle = '#1A1430'; g.beginPath(); g.moveTo(x + 78 * s, y - 31 * s); g.lineTo(x + 112 * s, y - 47 * s); g.lineTo(x + 146 * s, y - 45 * s); g.lineTo(x + 166 * s, y - 29 * s); g.closePath(); g.fill();
  g.fillStyle = '#0B0B0D'; for (const wx of [38, 150]) { g.beginPath(); g.arc(x + wx * s, y, 15 * s, 0, 7); g.fill(); }
  g.fillStyle = '#E8FBFF'; g.fillRect(x + 172 * s, y - 20 * s, 10 * s, 5 * s);
}
function buildDecals() {
  DEC.neonSign = cnv(900, 320, (g, w, h) => {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    neonText(g, 'Continuity', w / 2 + 60, 128, '#FFE6F0', '#FF3E8A', 'italic 700 150px ' + FONT_SIGN);
    neonStroke(g, '#3FF2E8', 7, 22, k => { k.moveTo(110, 290); k.quadraticCurveTo(130, 160, 120, 70); });
    neonStroke(g, '#4DFF9A', 6, 20, k => { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; k.moveTo(120, 70); k.quadraticCurveTo(120 + Math.cos(a) * 50, 40, 120 + Math.cos(a) * 95, 70 + Math.sin(a) * 30 + 40); } });
    neonText(g, 'OPEN 24/7', w / 2 + 120, 262, '#FFF1D6', '#FFAA2A', '700 64px ' + FONT_SIGN);
  });
  DEC.bottles = cnv(640, 320, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3A1E10'); gr.addColorStop(0.5, '#A8561C'); gr.addColorStop(1, '#3A1E10'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1A0E08'; [104, 214, 318].forEach(y => g.fillRect(0, y - 10, w, 12));
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const cols = ['rgba(60,140,80,.9)', 'rgba(200,120,40,.9)', 'rgba(240,220,170,.85)', 'rgba(120,40,30,.9)', 'rgba(90,150,200,.85)'];
    [94, 204, 308].forEach(y => { for (let x = 14; x < w - 24; x += 26 + r() * 14) { const bh = 44 + r() * 34, bw = 15 + r() * 8; g.fillStyle = cols[(r() * cols.length) | 0]; g.fillRect(x, y - bh, bw, bh); g.fillRect(x + bw * 0.32, y - bh - 14, bw * 0.36, 16); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 3, y - bh + 6, 3, bh - 12); } });
  });
  DEC.neonBar = cnv(460, 140, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; neonText(g, 'COCKTAILS', w / 2, h / 2 + 4, '#E6FFFC', '#3FF2E8', '700 96px ' + FONT_SIGN); });
  DEC.neonMiami = cnv(520, 300, (g, w, h) => {
    for (let i = 0; i < 4; i++) neonStroke(g, ['#FF3E8A', '#FF6B3D', '#FFAA2A', '#FFD166'][i], 6, 18, k => k.arc(w / 2, 210, 150 - i * 30, Math.PI, 0));
    g.textAlign = 'center'; g.textBaseline = 'middle'; neonText(g, 'MIAMI', w / 2, 250, '#E6FFFC', '#3FF2E8', '700 92px ' + FONT_SIGN);
  });
  DEC.juke = cnv(240, 420, (g, w, h) => {
    g.fillStyle = '#2A1830'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#FF3E8A'); gr.addColorStop(0.5, '#FFD166'); gr.addColorStop(1, '#3FF2E8');
    g.save(); g.shadowColor = '#FFAA2A'; g.shadowBlur = 24; g.strokeStyle = gr; g.lineWidth = 16; g.beginPath(); g.moveTo(20, h - 10); g.lineTo(20, 120); g.arc(w / 2, 120, w / 2 - 20, Math.PI, 0); g.lineTo(w - 20, h - 10); g.stroke(); g.restore();
    g.fillStyle = '#1A0F1E'; g.fillRect(52, 140, w - 104, 120); g.fillStyle = '#FFD166'; for (let i = 0; i < 5; i++) g.fillRect(62, 152 + i * 21, w - 124, 8);
    g.fillStyle = '#C9CED3'; g.fillRect(50, 290, w - 100, 90); g.fillStyle = '#7E858D'; for (let i = 0; i < 6; i++) g.fillRect(60 + i * 22, 300, 12, 70);
  });
  const night = (g, w, h, door) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B0724'); gr.addColorStop(0.7, '#3A1D5C'); gr.addColorStop(1, '#7A2A66'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1C1438'; if (door) g.fillRect(0, h * 0.2, w, h); else { g.fillRect(30, h * 0.18, 230, h); g.fillRect(300, h * 0.28, 210, h); }
    g.save(); g.shadowBlur = 16; g.lineWidth = 4;
    g.shadowColor = '#FF3E8A'; g.strokeStyle = '#FF6FA8'; door ? g.strokeRect(14, h * 0.22, w - 28, h * 0.09) : (g.strokeRect(42, h * 0.2, 206, h * 0.1), g.strokeRect(42, h * 0.2, 206, h * 0.6));
    g.shadowColor = '#3FF2E8'; g.strokeStyle = '#7FF7F0'; if (!door) { g.strokeRect(312, h * 0.31, 186, h * 0.08); g.beginPath(); g.moveTo(312, h * 0.45); g.lineTo(498, h * 0.45); g.stroke(); }
    g.restore();
    g.fillStyle = '#F6C86B'; for (let i = 0; i < (door ? 6 : 16); i++) g.fillRect((door ? 22 : 56) + (i % (door ? 2 : 8)) * (door ? 80 : 26), h * 0.36 + Math.floor(i / (door ? 2 : 8)) * 30, 13, 16);
    palmSil(g, door ? w * 0.72 : 268, h - 26, door ? 0.9 : 1.15, '#08061A'); if (!door) palmSil(g, 22, h - 26, 0.95, '#08061A');
    g.fillStyle = '#0A0814'; g.fillRect(0, h - 30, w, 30);
    if (!door) carSil(g, 300, h - 30, 1.0);
    g.fillStyle = 'rgba(255,111,168,.3)'; g.fillRect(door ? 14 : 42, h - 30, door ? 70 : 206, 30);
  };
  DEC.nightWin = cnv(520, 300, (g, w, h) => night(g, w, h, false));
  DEC.doorOut = cnv(180, 420, (g, w, h) => night(g, w, h, true));
  DEC.open = cnv(300, 140, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.strokeStyle = '#3FF2E8'; g.lineWidth = 6; g.shadowColor = '#3FF2E8'; g.shadowBlur = 18; g.strokeRect(12, 12, w - 24, h - 24); g.restore(); neonText(g, 'OPEN', w / 2, h / 2 + 4, '#FFF1D6', '#FF6B3D', '700 92px ' + FONT_SIGN); });
  DEC.tag = cnv(160, 110, (g, w, h) => { g.fillStyle = '#FF4F9A'; g.fillRect(0, 0, w, h); palmSil(g, 46, 104, 0.55, '#1D1A2E'); g.fillStyle = '#FFF2D6'; g.font = '700 46px ' + FONT_SIGN; g.textAlign = 'right'; g.fillText('305', w - 12, 72); });
  DEC.sign = cnv(1000, 170, (g, w, h) => {
    g.fillStyle = '#17122C'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.shadowColor = '#3FF2E8'; g.shadowBlur = 20; g.strokeStyle = '#7FF7F0'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.restore();
    neonText(g, 'CONTINUITY DINER', w / 2, h / 2 + 6, '#FFE6F0', '#FF3E8A', '700 108px ' + FONT_SIGN);
  });
  DEC.deco = cnv(1200, 600, (g, w, h) => {
    g.fillStyle = '#251C3E'; g.fillRect(0, 0, w, h);
    let s = 23; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let fl = 0; fl < 4; fl++) {
      const y = 40 + fl * 136; g.fillStyle = '#33295A'; g.fillRect(0, y + 100, w, 12);
      for (let x = 30; x < w - 60; x += 104) { const lit = r() < 0.6; g.fillStyle = lit ? (r() < 0.5 ? '#F6C86B' : (r() < 0.5 ? '#FF8FC2' : '#8FE9FF')) : '#140F26'; g.fillRect(x, y, 66, 86); g.fillStyle = '#33295A'; g.fillRect(x + 31, y, 4, 86); }
    }
    g.save(); g.shadowColor = '#3FF2E8'; g.shadowBlur = 18; g.fillStyle = '#7FF7F0'; [270, 610, 950].forEach(x => g.fillRect(x + 9, 0, 6, h)); g.shadowColor = '#FF3E8A'; g.fillStyle = '#FF8FC2'; g.fillRect(0, 26, w, 6); g.restore();
    g.textAlign = 'center'; g.textBaseline = 'middle'; 'HOTEL'.split('').forEach((ch, i) => neonText(g, ch, 1120, 110 + i * 86, '#FFE6F0', '#FF3E8A', '700 70px ' + FONT_SIGN));
  });
  DEC.winOut = cnv(480, 380, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3B2563'); gr.addColorStop(1, '#2A1B4A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,170,90,.55)'; g.beginPath(); g.ellipse(120, 30, 70, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(360, 30, 70, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#12343B'; g.fillRect(0, 250, w, h); g.fillStyle = '#141218'; g.fillRect(40, 214, 400, 40);
    g.save(); g.shadowColor = '#FF3E8A'; g.shadowBlur = 14; g.fillStyle = '#FF6FA8'; g.fillRect(40, 250, 400, 5); g.restore();
    g.drawImage(DEC.open, 280, 90, 160, 75);
    g.fillStyle = 'rgba(20,10,30,.45)'; g.fillRect(w / 2 - 4, 0, 8, h);
  });
  DEC.palms = cnv(200, 520, (g, w, h) => { g.fillStyle = '#17122C'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; 'PALMS'.split('').forEach((ch, i) => neonText(g, ch, w / 2, 90 + i * 92, '#E6FFFC', '#3FF2E8', '700 84px ' + FONT_SIGN)); });
}

/* ===== 角色 ===== */
const DEF = {
  A: { h: 1.8, sh: 0.215, hip: 0.14, td: 0.12, headR: 0.104, skin: '#C98F68', skinD: '#A8714E', hair: '#15110E', hairStyle: 'slick', top: '#2FA7A0', topD: '#1C746F', style: 'suit', inner: '#C2338A', innerPat: '#F7A8CF', chain: '#F2C33F', legs: '#2A9690', shoes: '#EDE6DA', lip: '#7E3E36', stache: '#15110E', beard: 'rgba(28,18,14,.24)', brow: '#15110E', browTilt: 0.6, eyeOpen: 0.75, neckTat: true, knuckles: true, holster: true, watch: '#F2C33F', ring: '#F2C33F', toothpick: true, seed: 0.3 },
  B: { h: 1.66, sh: 0.18, hip: 0.14, td: 0.105, headR: 0.098, skin: '#EBC09C', skinD: '#C99370', hair: '#2A2320', hair2: '#EDE5CF', hairStyle: 'pixie', top: '#1C1C23', topD: '#4A4A58', style: 'jacket', inner: '#F2EFE8', rolled: true, legs: '#2A2A33', shoes: '#0F0F12', lip: '#A8323E', hoop: '#F2C33F', brow: '#2A2320', browTilt: 0.25, eyeOpen: 0.88, seed: 1.7 },
  C: { h: 1.68, sh: 0.195, hip: 0.13, td: 0.11, headR: 0.104, skin: '#E8B790', skinD: '#C8906A', hair: '#2B1F19', hairStyle: 'messy', top: '#E0683A', topD: '#B9522B', style: 'hood', legs: '#3D4A63', shoes: '#EDEDED', lip: '#A0503F', brow: '#2B1F19', seed: 2.9 }
};
const HAIRLINE = {
  slick: [[0, 0.64], [0.7, 0.56], [1.2, 0.34], [1.6, 0.22], [2.2, -0.2], [3.15, -0.45]],
  pixie: [[0, 0.4], [0.5, 0.36], [1.0, 0.14], [1.45, 0.04], [2.2, -0.35], [3.15, -0.6]],
  top2: [[0, 0.36], [0.6, 0.42], [1.2, 0.55], [3.15, 0.62]],
  messy: [[0, 0.48], [0.8, 0.42], [1.4, 0.2], [1.8, 0.0], [3.15, -0.5]]
};
function hairline(style, a) {
  const x = Math.abs(wrapA(a)), T = HAIRLINE[style];
  for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const t = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * t; }
  return T[T.length - 1][1];
}
function ik(A, C, l1, l2, pole) {
  let d = V.sub(C, A), dist = V.len(d); const mx = l1 + l2 - 1e-4;
  if (dist > mx) { d = V.mul(V.norm(d), mx); C = V.add(A, d); dist = mx; }
  if (dist < 1e-4) dist = 1e-4;
  const dn = V.norm(d), a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  let pp = V.sub(pole, V.mul(dn, V.dot(pole, dn))); pp = V.norm(pp);
  return [V.add(A, V.add(V.mul(dn, a), V.mul(pp, h))), C];
}
function mkChar(id, o) { return Object.assign({ id, x: 0, z: 0, yaw: 0, sit: 0, walk: 0, phase: 0, lookAt: null, headPitch: 0, talk: 0, smile: 0, smirk: 0, eyeOpen: 1, handR: null, handL: null, lean: 0, chair: null }, o); }

function skel(st) {
  const D = DEF[st.id], yaw = st.yaw, fw = [Math.sin(yaw), 0, Math.cos(yaw)], rt = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const s = st.sit, w = st.walk, ph = st.phase;
  const hipY = (D.h * 0.52) + (0.49 - D.h * 0.52) * s + w * Math.abs(Math.cos(ph)) * 0.02;
  const pel = [st.x - fw[0] * 0.06 * s, hipY, st.z - fw[2] * 0.06 * s];
  const lean = st.lean + 0.06 * s + w * 0.04, tl = D.h * 0.29;
  const S = [pel[0] + fw[0] * Math.sin(lean) * tl, pel[1] + Math.cos(lean) * tl, pel[2] + fw[2] * Math.sin(lean) * tl];
  const up = V.norm(V.sub(S, pel));
  const H = V.add(S, V.mul(up, 0.07 + D.headR * 1.12));
  let hy = yaw, hp = st.headPitch;
  if (st.lookAt) {
    const d = V.sub(st.lookAt, H); let rel = wrapA(Math.atan2(d[0], d[2]) - yaw);
    rel = Math.max(-1.35, Math.min(1.35, rel)); hy = yaw + rel;
    hp = Math.max(-0.75, Math.min(0.5, Math.atan2(d[1], Math.hypot(d[0], d[2])))) + st.headPitch;
  }
  if (st.headYawRel != null) hy = yaw + st.headYawRel;
  const legs = [-1, 1].map(sd => {
    const hip = V.add(pel, V.mul(rt, sd * D.hip * 0.6)), off = sd > 0 ? Math.PI : 0;
    const swing = Math.sin(ph + off) * 0.3 * w, lift = Math.max(0, Math.cos(ph + off)) * 0.07 * w;
    const stand = [hip[0] + fw[0] * (0.03 + swing), 0.07 + lift, hip[2] + fw[2] * (0.03 + swing)];
    const seat = [hip[0] + fw[0] * 0.46 + rt[0] * sd * 0.03, 0.07, hip[2] + fw[2] * 0.46 + rt[2] * sd * 0.03];
    const [knee, foot] = ik(hip, V.lerp(stand, seat, s), D.h * 0.255, D.h * 0.25, V.add(fw, [0, 0.4 * s, 0]));
    return { hip, knee, foot, sd };
  });
  const arms = [-1, 1].map(sd => {
    const sh = V.add(V.add(S, V.mul(rt, sd * D.sh * 0.92)), V.mul(up, -0.045));
    let tgt = sd > 0 ? st.handR : st.handL;
    if (!tgt) {
      const off = sd > 0 ? Math.PI : 0, sw = -Math.sin(ph + off) * 0.18 * w;
      const hang = [sh[0] + fw[0] * (0.07 + sw) + rt[0] * sd * 0.04, sh[1] - D.h * 0.32, sh[2] + fw[2] * (0.07 + sw) + rt[2] * sd * 0.04];
      const table = [pel[0] + fw[0] * 0.42 + rt[0] * sd * 0.11, 0.78, pel[2] + fw[2] * 0.42 + rt[2] * sd * 0.11];
      const lap = [pel[0] + fw[0] * 0.24 + rt[0] * sd * 0.12, pel[1] + 0.12, pel[2] + fw[2] * 0.24 + rt[2] * sd * 0.12];
      tgt = st.atTable === false ? V.lerp(hang, lap, s) : (s < 0.5 ? V.lerp(hang, lap, s * 2) : V.lerp(lap, table, (s - 0.5) * 2));
    }
    const pole = V.add(V.add([0, -1, 0], V.mul(rt, sd * 0.6)), V.mul(fw, -0.35));
    const [elb, hand] = ik(sh, tgt, D.h * 0.175, D.h * 0.165, pole);
    return { sh, elb, hand, sd };
  });
  return { D, st, fw, rt, up, pel, S, H, hy, hp, legs, arms };
}

/* 紅皮櫈 */
function drawChair(ctx, c, ch, part) {
  const o = [ch.x, 0, ch.z], y = ch.yaw, cr = '#8C939B', red = '#B3263A';
  if (part !== 'back') {
    for (const lx of [-0.17, 0.17]) for (const lz of [-0.17, 0.17]) obox(ctx, c, o, y, lx - 0.014, lx + 0.014, 0, 0.42, lz - 0.014, lz + 0.014, cr);
    obox(ctx, c, o, y, -0.2, 0.2, 0.42, 0.48, -0.2, 0.2, red);
  }
  if (part !== 'seat') {
    for (const lx of [-0.17, 0.17]) obox(ctx, c, o, y, lx - 0.014, lx + 0.014, 0.48, 0.66, -0.2, -0.175, cr);
    obox(ctx, c, o, y, -0.2, 0.2, 0.64, 0.95, -0.225, -0.165, red);
  }
}

function drawLegs(ctx, c, sk) {
  const { D } = sk, line = 'rgba(10,6,4,.45)';
  const legs = sk.legs.slice().sort((a, b) => dep(c, b.knee) - dep(c, a.knee));
  for (const L of legs) {
    taper(ctx, c, L.hip, L.knee, 0.076, 0.06, D.legs, line);
    taper(ctx, c, L.knee, L.foot, 0.056, 0.045, D.legs, line);
    taper(ctx, c, V.add(L.foot, V.mul(sk.fw, -0.03)), V.add(L.foot, V.add(V.mul(sk.fw, 0.12), [0, -0.03, 0])), 0.046, 0.04, D.shoes, line);
  }
}

function rose(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(40,96,64,.85)'; ell(ctx, x - r * 1.15, y + r * 0.75, r * 0.6, r * 0.26); ell(ctx, x + r * 1.1, y + r * 0.8, r * 0.55, r * 0.24);
  ctx.fillStyle = 'rgba(178,30,56,.9)'; ell(ctx, x, y, r, r * 0.86);
  ctx.strokeStyle = 'rgba(26,28,58,.9)'; ctx.lineWidth = Math.max(0.8, r * 0.22); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0.4, 5.2); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
function tatLimb(ctx, pa, pb, w, seed) {
  const dx = pb[0] - pa[0], dy = pb[1] - pa[1], L = Math.hypot(dx, dy); if (L < 8 || w < 2) return;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  ctx.save(); ctx.strokeStyle = 'rgba(24,30,64,.82)'; ctx.fillStyle = 'rgba(24,30,64,.82)'; ctx.lineWidth = Math.max(0.8, w * 0.13); ctx.lineCap = 'round';
  ctx.beginPath(); for (let i = 0; i <= 18; i++) { const s = 0.1 + 0.75 * i / 18, a = Math.sin(s * 15 + seed) * w * 0.45; const x = pa[0] + dx * s + nx * a, y = pa[1] + dy * s + ny * a; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  for (const s of [0.26, 0.52, 0.78]) { const x = pa[0] + dx * s - nx * w * 0.3, y = pa[1] + dy * s - ny * w * 0.3, k = w * 0.3; ctx.beginPath(); ctx.moveTo(x + ux * k, y + uy * k); ctx.lineTo(x + nx * k * 0.6, y + ny * k * 0.6); ctx.lineTo(x - ux * k, y - uy * k); ctx.lineTo(x - nx * k * 0.6, y - ny * k * 0.6); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(178,30,56,.85)'; ctx.beginPath(); ctx.arc(pa[0] + dx * 0.4 + nx * w * 0.3, pa[1] + dy * 0.4 + ny * w * 0.3, w * 0.2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawTorso(ctx, c, sk) {
  const { D, fw, rt, up, pel, S } = sk, p = [];
  for (const sd of [-1, 1]) for (const dd of [-1, 1]) {
    p.push(V.sum(S, V.mul(rt, sd * D.sh), V.mul(fw, dd * D.td * 0.85), V.mul(up, -0.035)));
    p.push(V.sum(S, V.mul(rt, sd * D.sh * 0.42), V.mul(fw, dd * D.td * 0.75), V.mul(up, 0.065)));
    p.push(V.sum(pel, V.mul(rt, sd * D.hip), V.mul(fw, dd * D.td), V.mul(up, -0.04)));
  }
  const h = hullFill(ctx, c, p, D.top, D.topD, 0.02 * c.F / Math.max(0.2, dep(c, S)));
  if (!h) return;
  const toC = V.norm(V.sub(c.pos, S)), fr = V.dot(fw, toC), td = D.td, sc = c.F / dep(c, S), lw = 0.008 * sc;
  const F = (x, u, d) => V.sum(S, V.mul(rt, x), V.mul(fw, d), V.mul(up, u));
  ctx.save(); roundPath(ctx, h, 4); ctx.clip();
  if (D.style === 'hood') {
    if (fr < 0.2) hullFill(ctx, c, [F(-0.13, 0.05, -td), F(0.13, 0.05, -td), F(-0.1, -0.18, -td * 1.05), F(0.1, -0.18, -td * 1.05)], D.topD);
    if (fr > 0.1) { line3(ctx, c, F(-0.04, 0.02, td * 0.9), F(-0.045, -0.14, td), '#F3EFE6', lw * 0.8); line3(ctx, c, F(0.04, 0.02, td * 0.9), F(0.045, -0.14, td), '#F3EFE6', lw * 0.8); }
  }
  if (fr > 0.08) {
    if (D.style === 'suit') {
      fill3(ctx, c, [F(-0.095, 0.05, td * 0.84), F(0.095, 0.05, td * 0.84), F(0.025, -0.26, td * 0.99), F(-0.025, -0.26, td * 0.99)], D.inner);
      for (const q of [[-0.03, -0.06], [0.03, -0.12], [-0.012, -0.19], [0.05, 0.0], [-0.06, 0.01]]) ball(ctx, c, F(q[0], q[1], td * 0.97), 0.008, D.innerPat);
      fill3(ctx, c, [F(-0.035, 0.045, td * 0.86), F(0.035, 0.045, td * 0.86), F(0, -0.07, td * 0.95)], D.skin);
      for (const [dl, dw] of [[-0.05, 0.035], [-0.12, 0.05]]) {
        const pts = [F(-dw, 0.04, td * 0.9), F(-dw * 0.4, dl, td * 0.96), F(dw * 0.4, dl, td * 0.96), F(dw, 0.04, td * 0.9)].map(q => prj(c, q));
        if (pts.every(Boolean)) { ctx.strokeStyle = D.chain; ctx.lineWidth = Math.max(1.2, 0.0065 * sc); ctx.setLineDash([Math.max(1.5, 0.008 * sc), Math.max(1, 0.004 * sc)]); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); ctx.stroke(); ctx.setLineDash([]); }
      }
      ball(ctx, c, F(0, -0.105, td * 0.98), 0.016, D.chain, '#8A6A1A');
      line3(ctx, c, F(-0.095, 0.05, td * 0.86), F(-0.025, -0.27, td * 1.0), D.topD, lw); line3(ctx, c, F(0.095, 0.05, td * 0.86), F(0.025, -0.27, td * 1.0), D.topD, lw);
      if (D.holster) { line3(ctx, c, F(0.11, 0.05, td * 0.85), F(0.075, -0.2, td * 0.98), '#5A3520', 0.016 * sc); }
      ball(ctx, c, F(0, -0.32, td * 1.0), 0.009, '#E8E2D6');
    } else if (D.style === 'jacket') {
      fill3(ctx, c, [F(-0.075, 0.05, td * 0.86), F(0.075, 0.05, td * 0.86), F(0.06, -0.42, td * 1.0), F(-0.06, -0.42, td * 1.0)], D.inner);
      fill3(ctx, c, [F(-0.05, 0.05, td * 0.87), F(0.05, 0.05, td * 0.87), F(0, -0.02, td * 0.95)], D.skin);
      for (const sd of [-1, 1]) line3(ctx, c, F(sd * 0.076, 0.045, td * 0.88), F(sd * 0.062, -0.42, td * 1.01), '#9EA4AC', Math.max(1, lw * 0.6));
      line3(ctx, c, F(-0.15, 0.03, td * 0.8), F(-0.16, -0.25, td * 0.9), 'rgba(255,255,255,.18)', Math.max(1, lw));
    }
  }
  ctx.restore();
  if (D.holster && V.dot(rt, toC) > 0.25) {
    const g = [F(D.sh * 0.98, -0.15, 0.03), F(D.sh * 0.98, -0.15, -0.05), F(D.sh * 1.0, -0.27, -0.035), F(D.sh * 1.0, -0.27, 0.005)];
    fill3(ctx, c, g, '#141418'); line3(ctx, c, F(D.sh * 0.95, 0.03, 0), F(D.sh * 0.98, -0.15, -0.01), '#5A3520', 0.014 * sc);
  }
}

function drawArm(ctx, c, sk, a) {
  const { D } = sk, line = 'rgba(10,6,4,.4)';
  const near = dep(c, a.elb) < dep(c, sk.S), sleeve = near ? D.top : shade(D.top, -0.12);
  if (D.rolled) {
    taper(ctx, c, a.sh, a.elb, 0.055, 0.05, sleeve, D.topD);
    taper(ctx, c, a.elb, a.hand, 0.04, 0.033, D.skin, line);
    const pa = prj(c, V.lerp(a.elb, a.hand, 0.05)), pb = prj(c, V.lerp(a.elb, a.hand, 0.92)); if (pa && pb) tatLimb(ctx, pa, pb, 0.036 * c.F / ((pa[2] + pb[2]) / 2), a.sd * 2 + 1);
    ball(ctx, c, a.elb, 0.058, sleeve, D.topD);
  } else {
    taper(ctx, c, a.sh, a.elb, 0.054, 0.045, sleeve, line);
    taper(ctx, c, a.elb, a.hand, 0.045, 0.038, sleeve, line);
    if (D.style === 'suit') ball(ctx, c, V.lerp(a.elb, a.hand, 0.93), 0.036, D.inner);
  }
  const hp = V.add(a.hand, V.mul(V.norm(V.sub(a.hand, a.elb)), 0.035));
  if (D.watch && a.sd < 0) ball(ctx, c, V.lerp(a.elb, a.hand, 0.97), 0.041, D.watch, '#7A5A12');
  ball(ctx, c, hp, 0.04, D.skin, line);
  const q = prj(c, hp);
  if (q) {
    const s = c.F / q[2];
    if (D.knuckles) { ctx.fillStyle = 'rgba(24,30,64,.85)'; for (let i = -1; i <= 1; i++) ell(ctx, q[0] + i * 0.012 * s, q[1] - 0.012 * s, 0.004 * s, 0.004 * s); }
    if (D.ring) { ctx.fillStyle = D.ring; ell(ctx, q[0] + 0.014 * s * a.sd, q[1] + 0.004 * s, 0.006 * s, 0.006 * s); }
  }
}

function drawHead(ctx, c, sk, t) {
  const { D, st, H } = sk, R = D.headR, Ry = R * 1.17;
  const yaw = sk.hy, pit = sk.hp, cp = Math.cos(pit), sp = Math.sin(pit);
  const hf = [Math.sin(yaw) * cp, sp, Math.cos(yaw) * cp], hr = [Math.cos(yaw), 0, -Math.sin(yaw)], hu = V.cross(hf, hr);
  const ph = prj(c, H); if (!ph) return;
  const s = c.F / ph[2];
  const toC = V.norm(V.sub(c.pos, H)), va = Math.atan2(V.dot(toC, hr), V.dot(toC, hf));
  const surf = (a, yr, out) => { const rad = R * Math.sqrt(Math.max(0, 1 - yr * yr)) * (out || 1); return V.sum(H, V.mul(hr, Math.sin(a) * rad), V.mul(hf, Math.cos(a) * rad), V.mul(hu, yr * Ry)); };
  const feat = (a, yr, out) => { const p = surf(a, yr, out), q = prj(c, p); if (!q) return null; const n = V.norm(V.sum(V.mul(hr, Math.sin(a)), V.mul(hf, Math.cos(a)), V.mul(hu, yr * 0.7))); return { x: q[0], y: q[1], k: V.dot(n, V.norm(V.sub(c.pos, p))), s: c.F / q[2] }; };
  const headClip = (k) => { ctx.beginPath(); ctx.ellipse(ph[0], ph[1] - 0.012 * s, R * s * k, Ry * s * k, 0, 0, 7); };
  // 頸同紋身
  const nb = sk.S, nt = V.add(H, V.mul(sk.up, -Ry * 0.6));
  taper(ctx, c, nb, nt, 0.048, 0.045, D.skinD);
  if (D.neckTat) { const side = V.dot(sk.rt, toC) >= 0 ? 1 : -1, q = prj(c, V.sum(V.lerp(nb, nt, 0.55), V.mul(sk.rt, side * 0.032), V.mul(sk.fw, 0.012))); if (q) rose(ctx, q[0], q[1], 0.013 * c.F / q[2]); }
  if (D.style === 'hood') { const q = prj(c, V.sum(sk.S, V.mul(sk.fw, -0.09), V.mul(sk.up, 0.04))); if (q) { ctx.fillStyle = D.topD; ell(ctx, q[0], q[1], 0.12 * s, 0.07 * s); } }
  if (D.style === 'jacket') taper(ctx, c, nb, V.add(nb, V.mul(sk.up, 0.05)), 0.06, 0.057, D.top, D.topD);
  ctx.fillStyle = D.skin; ell(ctx, ph[0], ph[1], R * s, Ry * s);
  for (const sd of [-1, 1]) {
    const e = feat(sd * 1.57, -0.02); if (!e || e.k < -0.35) continue;
    ctx.fillStyle = D.skin; ell(ctx, e.x, e.y, 0.018 * e.s * Math.max(0.3, e.k), 0.03 * e.s);
    ctx.fillStyle = D.skinD; ell(ctx, e.x, e.y, 0.008 * e.s * Math.max(0.2, e.k), 0.016 * e.s);
  }
  // 鬚根
  if (D.beard && Math.cos(va) > -0.5) {
    const top = [], bot = [];
    for (let i = 0; i <= 14; i++) { const a = clamp(-1.45 + 2.9 * i / 14, va - 1.5, va + 1.5); const p1 = feat(a, -0.32 + 0.26 * clamp((Math.abs(a) - 0.45) / 0.9, 0, 1)), p2 = feat(a, -0.98); if (p1 && p2) { top.push(p1); bot.push(p2); } }
    if (top.length > 2) { ctx.save(); headClip(1.0); ctx.clip(); ctx.beginPath(); top.forEach((q, i) => i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y); ctx.closePath(); ctx.fillStyle = D.beard; ctx.fill(); ctx.restore(); }
  }
  // 頭髮
  const hairPoly = (style, col) => {
    const hp = []; for (let i = 0; i <= 20; i++) { const a = va - Math.PI / 2 + Math.PI * i / 20; const q = prj(c, surf(a, hairline(style, a))); if (q) hp.push(q); }
    if (hp.length < 3) return;
    ctx.save(); headClip(1.06); ctx.clip();
    ctx.beginPath(); ctx.moveTo(hp[0][0], hp[0][1]); for (const q of hp) ctx.lineTo(q[0], q[1]);
    const tp = ph[1] - Ry * s * 3; ctx.lineTo(hp[hp.length - 1][0], tp); ctx.lineTo(hp[0][0], tp); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  };
  hairPoly(D.hairStyle, D.hair);
  if (D.hair2) hairPoly('top2', D.hair2);
  ctx.save(); headClip(1.05); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = Math.max(1, 0.006 * s);
  for (const yy of [0.6, 0.78]) { ctx.beginPath(); let f = true; for (let i = 0; i <= 8; i++) { const a = va - 0.9 + i * 0.22, q = prj(c, surf(a, yy, 1.01)); if (!q || Math.cos(a - va) < 0.1) continue; f ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); f = false; } ctx.stroke(); }
  ctx.restore();
  if (D.hairStyle === 'messy') { ctx.fillStyle = D.hair; for (const a of [-0.9, -0.3, 0.3, 0.9]) { const q = prj(c, surf(va + a, 0.9, 1.05)); if (q) ell(ctx, q[0], q[1], 0.04 * s, 0.03 * s); } }
  // 五官
  if (Math.cos(va) > -0.3) {
    const blink = ((t + D.seed * 3) % 4.3) < 0.12, open = (st.eyeOpen == null ? 1 : st.eyeOpen) * (D.eyeOpen || 1) * (blink ? 0.12 : 1);
    for (const sd of [-1, 1]) {
      const e = feat(sd * 0.43, 0.04); if (e && e.k > 0.06) {
        const kk = Math.max(0.35, e.k); ctx.fillStyle = '#1A1310'; ell(ctx, e.x, e.y, 0.013 * e.s * kk, 0.016 * e.s * open);
        if (open > 0.45) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ell(ctx, e.x + 0.004 * e.s * kk, e.y - 0.004 * e.s, 0.0034 * e.s, 0.0034 * e.s); }
      }
      const bi = feat(sd * 0.22, 0.29 - (D.browTilt || 0) * 0.1), bo = feat(sd * 0.62, 0.36);
      if (bi && bo && (bi.k > 0.05 || bo.k > 0.05)) { ctx.strokeStyle = D.brow || D.hair; ctx.lineWidth = Math.max(1.2, 0.012 * s); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bi.x, bi.y); ctx.lineTo(bo.x, bo.y); ctx.stroke(); }
      const bl = feat(sd * 0.72, -0.24); if (bl && bl.k > 0.15) { ctx.fillStyle = 'rgba(226,116,104,.18)'; ell(ctx, bl.x, bl.y, 0.021 * bl.s * bl.k, 0.012 * bl.s); }
    }
    const n1 = feat(0, 0.12), n2 = feat(0, -0.13, 1.2), n3 = feat(0, -0.21);
    if (n1 && n2 && n3) { ctx.fillStyle = D.skin; ctx.strokeStyle = D.skinD; ctx.lineWidth = Math.max(1, 0.006 * s); ctx.beginPath(); ctx.moveTo(n1.x, n1.y); ctx.lineTo(n2.x, n2.y); ctx.lineTo(n3.x, n3.y); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    if (D.stache) { const m = feat(0, -0.33, 1.02); if (m && m.k > 0.05) { ctx.fillStyle = D.stache; const mw = 0.036 * m.s * Math.max(0.35, m.k); ctx.beginPath(); ctx.moveTo(m.x - mw, m.y + 0.01 * m.s); ctx.quadraticCurveTo(m.x, m.y - 0.013 * m.s, m.x + mw, m.y + 0.01 * m.s); ctx.quadraticCurveTo(m.x, m.y + 0.005 * m.s, m.x - mw, m.y + 0.01 * m.s); ctx.fill(); } }
    const m = feat(0, -0.46);
    if (m && m.k > 0.05) {
      const mw = 0.023 * m.s * Math.max(0.3, m.k);
      if (st.talk > 0.05) { const o = (0.45 + 0.55 * Math.abs(Math.sin(t * 13))) * st.talk; ctx.fillStyle = '#4A1E1C'; ell(ctx, m.x, m.y, mw * 0.75, (0.004 + 0.013 * o) * m.s); }
      else {
        const sm = st.smile * 0.012 * m.s, sk2 = (st.smirk || 0) * 0.012 * m.s; ctx.strokeStyle = D.lip; ctx.lineWidth = Math.max(1.2, 0.008 * m.s); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(m.x - mw, m.y - sm * 0.5); ctx.quadraticCurveTo(m.x, m.y + sm + sk2 * 0.3, m.x + mw, m.y - sm * 0.5 - sk2 * 1.3); ctx.stroke();
      }
      if (D.toothpick && !(st.talk > 0.05)) { const p1 = feat(0.3, -0.47), p2 = feat(0.62, -0.56, 1.35); if (p1 && p2) { ctx.strokeStyle = '#E8D3A0'; ctx.lineWidth = Math.max(1, 0.005 * s); ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); } }
    }
  }
  if (D.hoop) for (const sd of [-1, 1]) { const e = feat(sd * 1.5, -0.4); if (e && e.k > -0.3) { ctx.strokeStyle = D.hoop; ctx.lineWidth = Math.max(1.2, 0.006 * e.s); ctx.beginPath(); ctx.arc(e.x, e.y + 0.018 * e.s, 0.018 * e.s, 0, 7); ctx.stroke(); } }
}

/* 一個角色拆成幾份，方便同張枱排前後 */
function charParts(ctx, c, st, t) {
  const sk = skel(st), camD = V.sub(c.pos, sk.pel), front = V.dot(sk.fw, camD) > 0;
  const lower = () => { if (st.chair && st.sit > 0.3) drawChair(ctx, c, st.chair, 'seat'); drawLegs(ctx, c, sk); };
  const back = () => { if (st.chair && st.sit > 0.3) drawChair(ctx, c, st.chair, 'back'); };
  const armD = i => (dep(c, sk.arms[i].elb) + dep(c, sk.arms[i].hand)) / 2;
  const body = (withArms) => {
    if (front) back();
    const items = [{ d: dep(c, sk.S), f: () => drawTorso(ctx, c, sk) }];
    if (withArms) for (const i of [0, 1]) items.push({ d: armD(i), f: () => drawArm(ctx, c, sk, sk.arms[i]) });
    items.sort((a, b) => b.d - a.d).forEach(i => i.f());
    if (!front) back();
    drawHead(ctx, c, sk, t);
  };
  return { sk, d: dep(c, sk.pel), lower, upper: () => body(true), upperNoArms: () => body(false), arms: () => { for (const i of [0, 1]) drawArm(ctx, c, sk, sk.arms[i]); }, all: () => { lower(); body(true); } };
}

/* ===== 枱同枱上嘢 ===== */
function drawTable(ctx, c) {
  const o = [0, 0, 0];
  for (const x of [-0.33, 0.33]) for (const z of [-0.33, 0.33]) obox(ctx, c, o, 0, x - 0.018, x + 0.018, 0, 0.7, z - 0.018, z + 0.018, '#8C939B');
  obox(ctx, c, o, 0, -0.39, 0.39, 0.705, 0.755, -0.39, 0.39, '#B9C0C8');
  obox(ctx, c, o, 0, -0.38, 0.38, 0.755, 0.758, -0.38, 0.38, '#1E1A26');
  if (c.pos[1] > 0.8) fill3(ctx, c, [[-0.3, 0.7585, 0.3], [0.3, 0.7585, 0.3], [0.1, 0.7585, -0.3], [-0.05, 0.7585, -0.3]], 'rgba(255,90,170,.10)');
}
function drawCup(ctx, c, p, t) {
  hullFill(ctx, c, circlePts(p, 0.072, 16, 0.76).concat(circlePts(p, 0.06, 12, 0.766)), '#EDE9E2', 'rgba(20,10,10,.3)');
  hullFill(ctx, c, circlePts(p, 0.04, 14, 0.766).concat(circlePts(p, 0.044, 14, 0.85)), '#F4F1EB', 'rgba(20,10,10,.3)');
  hullFill(ctx, c, circlePts(p, 0.044, 12, 0.815).concat(circlePts(p, 0.045, 12, 0.825)), '#E2557A');
  if (c.pos[1] > 0.86 && path3(ctx, c, circlePts(p, 0.04, 14, 0.85))) { ctx.fillStyle = '#3A2214'; ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = Math.max(1, 0.006 * c.F / Math.max(0.2, dep(c, p)));
  for (let k = 0; k < 2; k++) {
    ctx.beginPath(); let first = true;
    for (let i = 0; i < 8; i++) { const yy = 0.87 + i * 0.022, q = prj(c, [p[0] + Math.sin(t * 2 + i * 0.8 + k * 2) * 0.012 + (k - 0.5) * 0.02, yy, p[2]]); if (!q) continue; first ? ctx.moveTo(q[0], q[1]) : ctx.lineTo(q[0], q[1]); first = false; }
    ctx.stroke();
  }
}
function drawKeys(ctx, c, ks) {
  const k = ks && ks[0]; if (!k) return;
  const ca = Math.cos(k.r || 0), sa = Math.sin(k.r || 0), y = k.p[1] + 0.002, K = 1.35;
  const L = (x, z) => [k.p[0] + (x * ca - z * sa) * K, y, k.p[2] + (x * sa + z * ca) * K];
  const lw = Math.max(1.2, 0.006 * c.F / Math.max(0.15, dep(c, k.p)));
  ctx.lineWidth = lw * 1.4; ctx.strokeStyle = '#D9DEE4';
  const ring = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const q = prj(c, L(Math.cos(a) * 0.02, Math.sin(a) * 0.02)); if (q) ring.push(q); }
  if (ring.length > 3) { ctx.beginPath(); ring.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.stroke(); }
  fill3(ctx, c, [L(0.015, -0.014), L(0.07, -0.016), L(0.075, 0.0), L(0.07, 0.016), L(0.015, 0.014)], '#0F0F12');
  fill3(ctx, c, [L(0.07, -0.006), L(0.11, -0.004), L(0.11, 0.004), L(0.07, 0.006)], '#D9DCE0');
  fill3(ctx, c, [L(-0.085, -0.022), L(-0.02, -0.022), L(-0.02, 0.022), L(-0.085, 0.022)], '#FF5C8A');
  decal(ctx, c, DEC.tag, L(-0.085, 0.022), L(-0.02, 0.022), L(-0.085, -0.022), 2);
}

/* ===== 室內：深夜霓虹餐廳 ===== */
const TILES = (() => { const t = [], s = 0.5; for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2 === 0) { const x = -4 + i * s, z = -3 + j * s; t.push([[x, 0, z], [x + s, 0, z], [x + s, 0, z + s], [x, 0, z + s]]); } return t; })();
const LAMPS = [[-0.02, 2.4, 0.02], [2.45, 2.45, 1.95], [-2.5, 2.45, 1.3]];
const DOOR = { z0: -1.8, z1: -0.9, h: 2.15 };
function doorPts(ang) { const ex = 4 - 0.9 * Math.sin(ang), ez = DOOR.z0 + 0.9 * Math.cos(ang); return [[4, 0, DOOR.z0], [ex, 0, ez], [ex, DOOR.h, ez], [4, DOOR.h, DOOR.z0]]; }
const OPENING = [[4, 0, DOOR.z0], [4, 0, DOOR.z1], [4, DOOR.h, DOOR.z1], [4, DOOR.h, DOOR.z0]];
function drawDoorPanel(ctx, c, ang, inside) {
  const d = doorPts(ang); fill3(ctx, c, d, '#8C939B');
  const L = (u, v) => V.lerp(V.lerp(d[0], d[1], u), V.lerp(d[3], d[2], u), v);
  fill3(ctx, c, [L(0.1, 0.08), L(0.9, 0.08), L(0.9, 0.93), L(0.1, 0.93)], inside ? 'rgba(40,24,80,.6)' : 'rgba(255,150,200,.35)');
  fill3(ctx, c, [L(0.08, 0.47), L(0.92, 0.47), L(0.92, 0.52), L(0.08, 0.52)], '#D9DEE4');
}
function rainIn(ctx, W, H, t, n, alpha) {
  ctx.strokeStyle = 'rgba(205,222,255,' + alpha + ')'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < n; i++) { const sx = (i * 97.3 % W + t * 40) % W, sy = ((i * 53.7 + t * 900 * (0.7 + (i % 5) * 0.08)) % (H + 40)) - 20; ctx.moveTo(sx, sy); ctx.lineTo(sx - 4, sy + 16); }
  ctx.stroke();
}
function clipQuad(ctx, c, q, fn) { ctx.save(); if (path3(ctx, c, q)) { ctx.clip(); fn(); } ctx.restore(); }
const PINK = '#FF3E8A', TEAL = '#3FF2E8';

function drawFloor(ctx, c) {
  fill3(ctx, c, [[-4, 0, -3], [4, 0, -3], [4, 0, 3], [-4, 0, 3]], '#1A1622');
  ctx.fillStyle = '#2E2645'; for (const q of TILES) if (path3(ctx, c, q)) ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const r of [[-3.0, -0.6, 2.0, 2.98, 'rgba(255,62,138,.22)'], [1.3, 3.7, 1.7, 2.3, 'rgba(255,170,42,.2)'], [-2.9, 0.5, -2.98, -2.1, 'rgba(63,242,232,.16)'], [3.2, 3.98, -2.2, 2.2, 'rgba(63,242,232,.1)'], [-3.98, -3.2, -1.8, 0.2, 'rgba(255,62,138,.14)']]) fill3(ctx, c, [[r[0], 0.002, r[2]], [r[1], 0.002, r[2]], [r[1], 0.002, r[3]], [r[0], 0.002, r[3]]], r[4]);
  ctx.restore();
}
function drawWalls(ctx, c, S, t) {
  const band = (Q, y0, y1, col) => fill3(ctx, c, Q(y0, y1), col);
  const back = (y0, y1) => [[-4, y0, 3], [4, y0, 3], [4, y1, 3], [-4, y1, 3]];
  const front = (y0, y1) => [[4, y0, -3], [-4, y0, -3], [-4, y1, -3], [4, y1, -3]];
  const left = (y0, y1) => [[-4, y0, -3], [-4, y0, 3], [-4, y1, 3], [-4, y1, -3]];
  const right = (y0, y1) => [[4, y0, 3], [4, y0, -3], [4, y1, -3], [4, y1, 3]];
  for (const Q of [back, left, right, front]) { band(Q, 0, 1.0, '#12343B'); band(Q, 1.0, 3.2, '#2B1E47'); band(Q, 0.98, 1.05, '#7E858D'); }
  const lw = Math.max(0.6, c.F * 0.008 / 3), nl = Math.max(1.5, c.F * 0.022 / 4);
  for (let x = -3.6; x < 4; x += 0.4) { line3(ctx, c, [x, 0.05, 2.995], [x, 0.95, 2.995], 'rgba(120,255,240,.10)', lw); line3(ctx, c, [x, 0.05, -2.995], [x, 0.95, -2.995], 'rgba(120,255,240,.10)', lw); }
  for (let z = -2.6; z < 3; z += 0.4) { line3(ctx, c, [-3.995, 0.05, z], [-3.995, 0.95, z], 'rgba(120,255,240,.10)', lw); line3(ctx, c, [3.995, 0.05, z], [3.995, 0.95, z], 'rgba(120,255,240,.10)', lw); }
  glowLine(ctx, c, [-4, 1.08, 2.99], [4, 1.08, 2.99], PINK, nl, 16);
  glowLine(ctx, c, [-3.99, 1.08, -3], [-3.99, 1.08, 3], PINK, nl, 16);
  glowLine(ctx, c, [-4, 3.12, 2.99], [4, 3.12, 2.99], TEAL, nl, 16);
  glowLine(ctx, c, [-3.99, 3.12, -3], [-3.99, 3.12, 3], TEAL, nl, 16);
  glowLine(ctx, c, [4, 3.12, -3], [-4, 3.12, -2.99], TEAL, nl, 16);
  decal(ctx, c, DEC.neonSign, [-3.15, 2.85, 2.98], [-0.45, 2.85, 2.98], [-3.15, 1.4, 2.98], 6);
  decal(ctx, c, DEC.bottles, [1.35, 2.3, 2.99], [3.65, 2.3, 2.99], [1.35, 1.15, 2.99], 6);
  decal(ctx, c, DEC.neonBar, [1.7, 2.95, 2.98], [3.3, 2.95, 2.98], [1.7, 2.45, 2.98], 3);
  decal(ctx, c, DEC.neonMiami, [-3.98, 2.75, -1.75], [-3.98, 2.75, -0.25], [-3.98, 1.9, -1.75], 4);
  obox(ctx, c, [-3.62, 0, 0.95], 0, -0.3, 0.3, 0, 1.5, -0.38, 0.38, '#2A1830');
  decal(ctx, c, DEC.juke, [-3.31, 1.5, 0.6], [-3.31, 1.5, 1.3], [-3.31, 0.02, 0.6], 3);
  fill3(ctx, c, [[0.55, 0.95, -2.99], [-2.95, 0.95, -2.99], [-2.95, 2.62, -2.99], [0.55, 2.62, -2.99]], '#7E858D');
  const fwn = [[0.47, 1.02, -2.985], [-2.87, 1.02, -2.985], [-2.87, 2.55, -2.985], [0.47, 2.55, -2.985]];
  decal(ctx, c, DEC.nightWin, fwn[3], fwn[2], fwn[0], 8);
  clipQuad(ctx, c, fwn, () => rainIn(ctx, c.W, c.H, t, 50, 0.3));
  decal(ctx, c, DEC.open, [-0.25, 2.3, -2.98], [-0.95, 2.3, -2.98], [-0.25, 1.98, -2.98], 3);
  line3(ctx, c, [-1.2, 1.02, -2.98], [-1.2, 2.55, -2.98], '#7E858D', Math.max(1, c.F * 0.04 / 3));
  fill3(ctx, c, [[4, 0.9, 2.28], [4, 0.9, 0.32], [4, 2.45, 0.32], [4, 2.45, 2.28]], '#7E858D');
  const rw = [[3.995, 0.97, 2.2], [3.995, 0.97, 0.4], [3.995, 2.38, 0.4], [3.995, 2.38, 2.2]];
  decal(ctx, c, DEC.nightWin, rw[3], rw[2], rw[0], 6);
  clipQuad(ctx, c, rw, () => rainIn(ctx, c.W, c.H, t + 3, 36, 0.28));
  fill3(ctx, c, [[3.995, 0, -0.84], [3.995, 0, -1.86], [3.995, 2.22, -1.86], [3.995, 2.22, -0.84]], '#7E858D');
  glowLine(ctx, c, [3.99, 2.26, -1.9], [3.99, 2.26, -0.8], PINK, nl, 14);
  const op = OPENING.map(p => [p[0] - 0.003, p[1], p[2]]);
  decal(ctx, c, DEC.doorOut, op[3], op[2], op[0], 3);
  clipQuad(ctx, c, op, () => {
    rainIn(ctx, c.W, c.H, t + 7, 26, 0.32);
    const b = S.chars.find(ch => ch.x > 4.02); if (b) charParts(ctx, c, b, t).all();
  });
  drawDoorPanel(ctx, c, S.door || 0, true);
}
function drawBar(ctx, c) {
  obox(ctx, c, [2.5, 0, 2.66], 0, -1.2, 1.2, 0, 1.03, -0.3, 0.3, '#16131C');
  obox(ctx, c, [2.5, 0, 2.66], 0, -1.26, 1.26, 1.03, 1.08, -0.36, 0.33, '#B9C0C8');
  glowLine(ctx, c, [1.28, 0.98, 2.3], [3.72, 0.98, 2.3], PINK, Math.max(1.5, c.F * 0.02 / 4), 16);
  glowLine(ctx, c, [1.28, 0.06, 2.34], [3.72, 0.06, 2.34], TEAL, Math.max(1.2, c.F * 0.016 / 4), 14);
  for (const x of [1.6, 2.2, 2.8, 3.4]) {
    obox(ctx, c, [x, 0, 2.08], 0, -0.025, 0.025, 0, 0.7, -0.025, 0.025, '#8C939B');
    hullFill(ctx, c, circlePts([x, 0, 2.08], 0.19, 14, 0.7).concat(circlePts([x, 0, 2.08], 0.19, 14, 0.78)), '#B3263A', 'rgba(40,0,10,.4)');
  }
  for (const [x, col] of [[1.75, '#FF8FC2'], [3.1, '#8FE9FF']]) { hullFill(ctx, c, circlePts([x, 0, 2.55], 0.04, 10, 1.09).concat([[x, 1.24, 2.55]]), col); ball(ctx, c, [x, 1.25, 2.55], 0.05, 'rgba(255,255,255,.35)'); }
}
function drawPotPalm(ctx, c, t) {
  obox(ctx, c, [-3.5, 0, -2.5], 0, -0.22, 0.22, 0, 0.5, -0.22, 0.22, '#C9A34A');
  drawPalm(ctx, c, [-3.5, -2.5, 1.9, 0.5], { palm: ['#1F7A4E', '#6B4A30'] }, t);
}
function drawLamps(ctx, c, t) {
  for (const L of LAMPS) {
    line3(ctx, c, [L[0], 3.2, L[2]], [L[0], L[1] + 0.18, L[2]], '#0E0C14', Math.max(1, c.F * 0.006 / 3));
    hullFill(ctx, c, [[L[0], L[1] + 0.2, L[2]]].concat(circlePts(L, 0.21, 14, L[1])), '#141218', 'rgba(255,170,90,.35)');
    if (c.pos[1] < L[1] && path3(ctx, c, circlePts(L, 0.19, 14, L[1] - 0.003))) { ctx.fillStyle = '#FFD9A0'; ctx.fill(); }
  }
  const f = [0.95, 3.04, -0.95];
  line3(ctx, c, [f[0], 3.2, f[2]], f, '#0E0C14', Math.max(1, c.F * 0.012 / 3));
  for (let i = 0; i < 5; i++) {
    const a = t * 2.4 + i * Math.PI * 2 / 5, ca = Math.cos(a), sa = Math.sin(a);
    const B = (r, w) => [f[0] + ca * r - sa * w, f[1], f[2] + sa * r + ca * w];
    fill3(ctx, c, [B(0.06, -0.04), B(0.62, -0.07), B(0.62, 0.07), B(0.06, 0.04)], '#3A2A22');
  }
  ball(ctx, c, f, 0.06, '#8C939B');
}
function neonBloom(ctx, c) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const L of LAMPS) glowAt(ctx, c, [L[0], L[1] - 0.05, L[2]], 1.2, 'rgba(255,200,140,.3)');
  glowAt(ctx, c, [-1.8, 2.2, 2.95], 1.8, 'rgba(255,62,138,.26)');
  glowAt(ctx, c, [2.5, 1.8, 2.95], 1.5, 'rgba(255,170,42,.2)');
  glowAt(ctx, c, [-1.2, 1.8, -2.95], 1.8, 'rgba(63,242,232,.16)');
  glowAt(ctx, c, [-3.95, 2.3, -1.0], 1.3, 'rgba(255,62,138,.2)');
  glowAt(ctx, c, [-3.3, 0.9, 0.95], 1.0, 'rgba(255,170,42,.2)');
  ctx.restore();
}

/* 角色、枱、櫈排先後 */
function drawEntities(ctx, c, S, t) {
  const tD = dep(c, [0, 0.74, 0]), pre = [], post = [];
  for (const ch of S.chars.filter(ch => ch.x <= 4.02 && !ch.hidden)) {
    const p = charParts(ctx, c, ch, t);
    if (ch.sit > 0.5 && ch.atTable !== false) {
      pre.push({ d: p.d + 0.02, f: p.lower });
      if (p.d > tD + 0.25) { pre.push({ d: p.d, f: p.upperNoArms }); post.push({ d: p.d, f: p.arms }); }
      else post.push({ d: p.d, f: p.upper });
    } else (p.d > tD ? pre : post).push({ d: p.d, f: p.all });
  }
  for (const ch of (S.chairs || [])) { const d = dep(c, [ch.x, 0.45, ch.z]); (d > tD ? pre : post).push({ d, f: () => drawChair(ctx, c, ch, 'all') }); }
  pre.sort((a, b) => b.d - a.d).forEach(i => i.f());
  drawTable(ctx, c);
  for (const cup of (S.cups || [])) drawCup(ctx, c, cup, t);
  drawKeys(ctx, c, S.tickets);
  post.sort((a, b) => b.d - a.d).forEach(i => i.f());
}
function nightGrade(ctx, W, H, k) {
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(170,140,235,' + (k == null ? 0.42 : k) + ')'; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function renderInterior(ctx, c, S, t) {
  ctx.fillStyle = '#120E21'; ctx.fillRect(0, 0, c.W, c.H);
  fill3(ctx, c, [[-4, 3.2, -3], [-4, 3.2, 3], [4, 3.2, 3], [4, 3.2, -3]], '#141026');
  drawFloor(ctx, c);
  drawWalls(ctx, c, S, t); drawBar(ctx, c); drawPotPalm(ctx, c, t); drawLamps(ctx, c, t);
  drawEntities(ctx, c, S, t);
  nightGrade(ctx, c.W, c.H);
  neonBloom(ctx, c);
}

/* ===== 室外：邁阿密夜街 ===== */
const PALMS = [[6.35, -6.4, 4.6], [6.35, 3.6, 4.3], [6.35, 9.4, 4.8], [11.6, -7.5, 5.0], [11.6, 6.2, 4.5]];
function drawPalm(ctx, c, P, K, t) {
  const [x, z, h] = P, k0 = P[3] || 1, N = 7; let prev = [x, 0, z];
  for (let i = 1; i <= N; i++) { const u = i / N, p = [x - 0.35 * k0 * u * u, (P[3] ? 0.5 : 0) + (h - (P[3] ? 0.5 : 0)) * u, z + 0.15 * k0 * u * u]; taper(ctx, c, prev, p, (0.16 - 0.07 * (i - 1) / N) * k0, (0.15 - 0.07 * u) * k0, i % 2 ? K.palm[1] : shade(K.palm[1], -0.15)); prev = p; }
  const q = prj(c, prev); if (!q) return; const s = c.F / q[2], Lf = 1.7 * s * k0;
  ctx.fillStyle = K.palm[0];
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2 + 0.3 + Math.sin(t * 0.9 + k) * 0.05, ex = q[0] + Math.cos(a) * Lf, ey = q[1] + Math.sin(a) * Lf * 0.35 + Lf * 0.42;
    const mx = (q[0] + ex) / 2, my = Math.min(q[1], ey) - Lf * 0.22, w = Lf * 0.12;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(mx, my - w, ex, ey); ctx.quadraticCurveTo(mx, my + w, q[0], q[1]); ctx.fill();
  }
  ctx.fillStyle = shade(K.palm[1], -0.25); ell(ctx, q[0], q[1], 0.12 * s * k0, 0.1 * s * k0);
}
const CAR = [7.75, 0, 3.4];
function drawCar(ctx, c, t) {
  const o = CAR, L = (x, y, z) => [o[0] + x, y, o[2] + z], col = '#FF4F9A', dark = '#A81F62';
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const q = prj(c, L(0, 0.01, 0));
  if (q) { const r = 2.8 * c.F / q[2], g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, 'rgba(63,242,232,.6)'); g.addColorStop(1, 'rgba(63,242,232,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(q[0], q[1], r, r * 0.45, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  obox(ctx, c, o, 0, -0.95, 0.95, 0.26, 0.58, -2.2, 2.25, col);
  obox(ctx, c, o, 0, -0.96, 0.96, 0.24, 0.34, -2.15, 2.2, '#2A1028');
  hullFill(ctx, c, [L(-0.93, 0.58, 2.25), L(0.93, 0.58, 2.25), L(-0.9, 0.68, 0.9), L(0.9, 0.68, 0.9), L(-0.74, 1.1, 0.1), L(0.74, 1.1, 0.1), L(-0.74, 1.1, -0.85), L(0.74, 1.1, -0.85), L(-0.92, 0.82, -2.2), L(0.92, 0.82, -2.2), L(-0.95, 0.58, -2.2), L(0.95, 0.58, -2.2)], col, dark, 3);
  hullFill(ctx, c, [L(-0.82, 0.72, 0.85), L(0.82, 0.72, 0.85), L(-0.68, 1.07, 0.12), L(0.68, 1.07, 0.12), L(-0.68, 1.07, -0.8), L(0.68, 1.07, -0.8), L(-0.85, 0.84, -1.3), L(0.85, 0.84, -1.3)], 'rgba(18,12,36,.94)');
  const sg = c.pos[0] > o[0] ? 1 : -1;
  for (const zz of [-1.45, 1.5]) {
    const disc = r => { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; pts.push(L(sg * 0.97, 0.34 + Math.cos(a) * r, zz + Math.sin(a) * r)); } return pts; };
    fill3(ctx, c, disc(0.36), '#0B0B0D'); fill3(ctx, c, disc(0.22), '#B9C0C8'); fill3(ctx, c, disc(0.08), '#3FF2E8');
  }
  obox(ctx, c, o, 0, -0.85, 0.85, 0.98, 1.03, -2.25, -1.95, '#1A1430');
  for (const xx of [-0.6, 0.6]) obox(ctx, c, o, 0, xx - 0.03, xx + 0.03, 0.8, 0.98, -2.1, -2.04, '#1A1430');
  const w = Math.max(1, 0.1 * c.F / Math.max(0.5, dep(c, o)));
  line3(ctx, c, L(sg * 0.955, 0.5, 1.0), L(sg * 0.955, 0.5, -1.2), '#A81F62', Math.max(1, w * 0.5));
  line3(ctx, c, L(-0.18, 0.69, 2.22), L(-0.18, 0.72, 0.95), '#F4F1EC', w); line3(ctx, c, L(0.18, 0.69, 2.22), L(0.18, 0.72, 0.95), '#F4F1EC', w);
  glowLine(ctx, c, L(-0.85, 0.52, 2.27), L(-0.45, 0.52, 2.27), '#E8FBFF', w * 0.9, 12); glowLine(ctx, c, L(0.45, 0.52, 2.27), L(0.85, 0.52, 2.27), '#E8FBFF', w * 0.9, 12);
  glowLine(ctx, c, L(-0.85, 0.66, -2.23), L(0.85, 0.66, -2.23), '#FF2A3D', w * 0.8, 12);
}
const NIGHT = { palm: ['#0B0918', '#120E22'] };
function renderExterior(ctx, c, S, t, env) {
  env = env || {};
  const g = ctx.createLinearGradient(0, 0, 0, c.H); g.addColorStop(0, '#0B0724'); g.addColorStop(0.65, '#3A1D5C'); g.addColorStop(1, '#8A2D6B'); ctx.fillStyle = g; ctx.fillRect(0, 0, c.W, c.H);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 26; i++) { ctx.fillRect((i * 137.5) % c.W, (i * 59.3) % (c.H * 0.4), 1.5, 1.5); }
  fill3(ctx, c, [[4, 3.3, -14], [4, 3.3, 14], [4, 16, 14], [4, 16, -14]], '#251C3E');
  decal(ctx, c, DEC.deco, [4, 9.4, -7], [4, 9.4, 7], [4, 3.3, -7], 10);
  fill3(ctx, c, [[4, 1.0, -14], [4, 1.0, 14], [4, 3.3, 14], [4, 3.3, -14]], '#33264F');
  fill3(ctx, c, [[4, 0, -14], [4, 0, 14], [4, 1.0, 14], [4, 1.0, -14]], '#14424A');
  obox(ctx, c, [4.1, 0, 0], 0, -0.1, 0.1, 2.36, 2.42, -14, 14, '#B9C0C8');
  const nl = Math.max(1.5, c.F * 0.02 / 5);
  glowLine(ctx, c, [4.21, 2.34, -14], [4.21, 2.34, 14], PINK, nl, 16);
  glowLine(ctx, c, [4.02, 1.02, -14], [4.02, 1.02, 14], TEAL, nl, 14);
  decal(ctx, c, DEC.sign, [4.01, 3.2, -2.85], [4.01, 3.2, 2.05], [4.01, 2.45, -2.85], 10);
  fill3(ctx, c, [[4, 0.9, 0.32], [4, 0.9, 2.28], [4, 2.3, 2.28], [4, 2.3, 0.32]], '#7E858D');
  decal(ctx, c, DEC.winOut, [4.005, 2.24, 0.4], [4.005, 2.24, 2.2], [4.005, 0.97, 0.4], 6);
  for (const [a, b] of [[[4.02, 0.9, 0.3], [4.02, 2.3, 0.3]], [[4.02, 2.3, 0.3], [4.02, 2.3, 2.3]], [[4.02, 2.3, 2.3], [4.02, 0.9, 2.3]], [[4.02, 2.24, -1.88], [4.02, 2.24, -0.82]], [[4.02, 0, -1.88], [4.02, 2.24, -1.88]], [[4.02, 0, -0.82], [4.02, 2.24, -0.82]]]) glowLine(ctx, c, a, b, PINK, nl * 0.8, 12);
  fill3(ctx, c, [[4, 0, -1.86], [4, 0, -0.84], [4, 2.22, -0.84], [4, 2.22, -1.86]], '#7E858D');
  const op = OPENING.map(p => [p[0] + 0.003, p[1], p[2]]);
  decal(ctx, c, DEC.winOut, op[3], op[2], op[0], 3);
  clipQuad(ctx, c, op, () => {
    const b = S.chars.find(ch => ch.x <= 4.02 && !ch.hidden && ch.x > 2.0); if (b) charParts(ctx, c, b, t).all();
    drawDoorPanel(ctx, c, S.door || 0, false);
  });
  decal(ctx, c, DEC.palms, [4.95, 3.9, -3.7], [4.05, 3.9, -3.7], [4.95, 1.6, -3.7], 2);
  fill3(ctx, c, [[4, 0, -14], [4, 0, 14], [6.9, 0, 14], [6.9, 0, -14]], '#2B2440');
  fill3(ctx, c, [[6.9, 0, -14], [6.9, 0, 14], [6.9, 0.12, 14], [6.9, 0.12, -14]], '#5A5468');
  fill3(ctx, c, [[6.95, 0.0, -14], [6.95, 0.0, 14], [18, 0.0, 14], [18, 0.0, -14]], '#141126');
  const lw = Math.max(0.6, c.F * 0.008 / 4);
  for (let z = -13; z < 14; z += 1.2) line3(ctx, c, [4, 0.001, z], [6.9, 0.001, z], 'rgba(0,0,0,.25)', lw);
  for (let z = -13; z < 14; z += 2.4) fill3(ctx, c, [[10.45, 0.002, z], [10.6, 0.002, z], [10.6, 0.002, z + 1.2], [10.45, 0.002, z + 1.2]], '#C9A436');
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (const r of [[-0.4, 'rgba(255,62,138,.4)', 1.8], [-3.7, 'rgba(63,242,232,.35)', 0.8], [1.3, 'rgba(255,170,42,.25)', 1.5], [-1.35, 'rgba(255,62,138,.3)', 1.0]]) fill3(ctx, c, [[4.05, 0.004, r[0] - r[2] / 2], [4.05, 0.004, r[0] + r[2] / 2], [6.8, 0.004, r[0] + r[2] * 0.8], [6.8, 0.004, r[0] - r[2] * 0.8]], r[1]);
  for (const P of PALMS) glowAt(ctx, c, [P[0], 0.3, P[1]], 1.3, 'rgba(255,190,120,.35)');
  ctx.restore();
  const ents = [];
  for (const P of PALMS) ents.push({ d: dep(c, [P[0], 2, P[1]]), f: () => drawPalm(ctx, c, P, NIGHT, t) });
  ents.push({ d: dep(c, [CAR[0], 0.6, CAR[2]]), f: () => drawCar(ctx, c, t) });
  for (const ch of S.chars.filter(ch => ch.x > 4.02 && !ch.hidden)) ents.push({ d: dep(c, [ch.x, 1, ch.z]), f: () => charParts(ctx, c, ch, t).all() });
  ents.filter(e => e.d > -2).sort((a, b) => b.d - a.d).forEach(e => e.f());
  if (env.rain !== false) rainIn(ctx, c.W, c.H, t, 110, 0.26);
  nightGrade(ctx, c.W, c.H, 0.25);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glowAt(ctx, c, [4.2, 2.8, -0.4], 3.2, 'rgba(255,62,138,.22)'); glowAt(ctx, c, [4.3, 2.8, -3.7], 1.6, 'rgba(63,242,232,.2)'); ctx.restore();
}

/* ===== TED-Ed 式質感：靜態顆粒、紙紋、顆粒暗角（唔會逐格閃） ===== */
const TEX = (() => {
  let s = 20261120; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // 圓點畫喺邊位要包返去對面，tile 先唔見接口
  const dotW = (g, N, x, y, r, col) => { g.fillStyle = col; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const X = x + dx, Y = y + dy; if (X < -r || X > N + r || Y < -r || Y > N + r) continue; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); } };
  const N = 256;
  const grain = cnv(N, N, g => {
    const im = g.createImageData(N, N), d = im.data;
    for (let i = 0; i < N * N; i++) {
      const r = rnd(), j = i * 4;
      if (r < 0.085) { d[j] = 26; d[j + 1] = 12; d[j + 2] = 38; d[j + 3] = 30 + rnd() * 60; }
      else if (r < 0.11) { d[j] = 255; d[j + 1] = 236; d[j + 2] = 214; d[j + 3] = 12 + rnd() * 24; }
    }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < 520; k++) { const dark = rnd() < 0.78; dotW(g, N, rnd() * N, rnd() * N, 0.55 + rnd() * 0.95, dark ? 'rgba(26,12,38,' + (0.08 + rnd() * 0.16).toFixed(3) + ')' : 'rgba(255,244,226,' + (0.06 + rnd() * 0.12).toFixed(3) + ')'); }
  });
  // 紙紋：幾層 value noise，tile 可以無縫重複
  const M = 384, paper = cnv(M, M, g => {
    const im = g.createImageData(M, M), d = im.data, oct = [[6, 0.55], [14, 0.3], [40, 0.15]];
    const grids = oct.map(([n]) => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rnd(); return a; });
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
      let v = 0;
      for (let k = 0; k < oct.length; k++) {
        const n = oct[k][0], G = grids[k], gx = x / M * n, gy = y / M * n, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        const at = (i, j) => G[(j % n) * n + (i % n)];
        v += oct[k][1] * ((at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy);
      }
      const c = 128 + (v - 0.5) * 120, j = (y * M + x) * 4; d[j] = d[j + 1] = d[j + 2] = c; d[j + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  });
  // 頁面用：透明底嘅紙纖維同顆粒，淺色、深色底都用得
  const css = () => {
    const P = 220, k = cnv(P, P, g => {
      const im = g.createImageData(P, P), d = im.data;
      for (let i = 0; i < P * P; i++) { const r = rnd(), j = i * 4; if (r < 0.11) { d[j] = 70; d[j + 1] = 52; d[j + 2] = 36; d[j + 3] = 12 + rnd() * 30; } else if (r < 0.15) { d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = 26 + rnd() * 44; } }
      g.putImageData(im, 0, 0);
      g.lineCap = 'round';
      for (let f = 0; f < 46; f++) {
        const x = rnd() * P, y = rnd() * P, a = rnd() * 6.3, L = 6 + rnd() * 16, bend = (rnd() - 0.5) * 8;
        g.strokeStyle = 'rgba(96,74,52,' + (0.05 + rnd() * 0.06).toFixed(3) + ')'; g.lineWidth = 0.5 + rnd() * 0.5;
        for (const dx of [-P, 0, P]) for (const dy of [-P, 0, P]) { const X = x + dx, Y = y + dy; if (X < -30 || X > P + 30 || Y < -30 || Y > P + 30) continue; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(a) * L / 2 - Math.sin(a) * bend, Y + Math.sin(a) * L / 2 + Math.cos(a) * bend, X + Math.cos(a) * L, Y + Math.sin(a) * L); g.stroke(); }
      }
      for (let b = 0; b < 160; b++) dotW(g, P, rnd() * P, rnd() * P, 0.5 + rnd() * 0.8, rnd() < 0.7 ? 'rgba(70,52,36,.12)' : 'rgba(255,255,255,.18)');
    });
    try { return k.toDataURL('image/png'); } catch (e) { return ''; }
  };
  return { grain, paper, css, rnd };
})();
const VIGC = new Map();
function grainVig(W, H, k) {
  W = Math.max(8, Math.round(W)); H = Math.max(8, Math.round(H));
  const key = W + 'x' + H + ':' + k.toFixed(2); let c = VIGC.get(key); if (c) return c;
  if (VIGC.size > 28) VIGC.clear();
  const rnd = TEX.rnd;
  c = cnv(W, H, g => {
    const im = g.createImageData(W, H), d = im.data, cx = W / 2, cy = H / 2, r0 = Math.min(W, H) * 0.34, r1 = Math.hypot(W, H) * 0.56;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = clamp((Math.hypot(x - cx, (y - cy) * 1.12) - r0) / (r1 - r0), 0, 1), a = t * t * k, j = (y * W + x) * 4;
      d[j] = 10; d[j + 1] = 3; d[j + 2] = 28; d[j + 3] = rnd() < a * 0.9 ? 120 + a * 100 : a * 90;
    }
    g.putImageData(im, 0, 0);
  });
  VIGC.set(key, c); return c;
}
function filmLook(ctx, W, H, o) {
  o = o || {};
  const k = o.grain == null ? 1 : clamp(o.grain / 0.09, 0.4, 1);
  ctx.save();
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.26 * k; ctx.fillStyle = ctx.createPattern(TEX.paper, 'repeat'); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.55 + 0.45 * k; ctx.fillStyle = ctx.createPattern(TEX.grain, 'repeat'); ctx.fillRect(0, 0, W, H);
  ctx.restore();
  const vig = o.vig == null ? 0.5 : o.vig;
  if (vig > 0.01) ctx.drawImage(grainVig(W, H, vig), 0, 0, W, H);
}
/* 頁面紙紋 */
try { const u = TEX.css(); if (u) document.documentElement.style.setProperty('--tex', 'url(' + u + ')'); } catch (e) { }

/* 一個鏡頭 */
function renderShot(ctx, W, H, cd, S, t, o) {
  o = o || {};
  const c = makeCam(cd.pos, cd.tgt, cd.fov, W, H);
  if (cd.pos[0] > 4.02) renderExterior(ctx, c, S, t, o.env); else renderInterior(ctx, c, S, t);
  if (o.labels) labelHeads(ctx, c, S, o.gaze);
  if (o.look !== false) filmLook(ctx, W, H, o.look);
  return c;
}
const TAGCOL = { A: '#E0901E', B: '#3F7BEA', C: '#2E6B57' };
function labelHeads(ctx, c, S, gaze) {
  for (const ch of S.chars) {
    if (ch.hidden || ch.x > 4.02) continue;
    const sk = skel(ch), q0 = prj(c, V.add(sk.H, [0, DEF[ch.id].headR * 1.9, 0])); if (!q0 || q0[0] < -20 || q0[0] > c.W + 20) continue;
    const r = Math.max(11, Math.min(18, c.W * 0.024)), q = [clamp(q0[0], r + 4, c.W - r - 4), Math.max(q0[1], 2 * r + 6)];
    if (gaze) {
      const h0 = prj(c, sk.H), h1 = prj(c, V.add(sk.H, [Math.sin(sk.hy) * 0.35, 0, Math.cos(sk.hy) * 0.35]));
      if (h0 && h1) {
        const dx = h1[0] - h0[0], dy = h1[1] - h0[1], L = Math.hypot(dx, dy);
        if (L > 4) {
          const ux = dx / L, uy = dy / L, len = r * 2.6, sx = q[0], sy = q[1] - r, ex = sx + ux * len, ey = sy + uy * len * 0.4;
          ctx.strokeStyle = '#FFF'; ctx.fillStyle = '#FFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
          const a = Math.atan2(ey - sy, ex - sx); ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 8, ey + Math.sin(a) * 8); ctx.lineTo(ex + Math.cos(a + 2.4) * 9, ey + Math.sin(a + 2.4) * 9); ctx.lineTo(ex + Math.cos(a - 2.4) * 9, ey + Math.sin(a - 2.4) * 9); ctx.closePath(); ctx.fill();
        }
      }
    }
    ctx.fillStyle = TAGCOL[ch.id]; ctx.beginPath(); ctx.arc(q[0], q[1] - r, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 1.25) + 'px ' + FONT_SIGN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch.id, q[0], q[1] - r + 1);
  }
}

