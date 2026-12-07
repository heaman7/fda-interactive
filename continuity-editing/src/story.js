/* ===== story.js：20 秒短片、推門、坐低等場景狀態 ===== */
const PI = Math.PI;
const CH_A = { x: -0.66, z: 0, yaw: PI / 2 }, CH_B = { x: 0.66, z: 0, yaw: -PI / 2 };
const HEAD_A = [-0.7, 1.17, 0], HEAD_B = [0.7, 1.13, 0];
const CUPS = [[-0.2, 0, 0.13], [0.2, 0, 0.15]];
const TK0 = [-0.2, 0.758, -0.1], TK1 = [0.07, 0.758, -0.05];

function along(pts, u) {
  const seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
  let d = u * L;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1]; return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), dist: u * L }; }
    d -= seg[i];
  }
}
function walkTo(st, pts, t0, t1, T) {
  const u = clamp((T - t0) / (t1 - t0), 0, 1), p = along(pts, u);
  st.x = p.x; st.z = p.z; st.yaw = p.yaw; st.walk = Math.min(1, u * 7, (1 - u) * 7); st.phase = p.dist / 0.36 * PI; return u;
}
function pairTickets(p, r) { return [{ p, r }]; }
function doorHand(ang) { const d = doorPts(ang); return V.lerp(V.lerp(d[0], d[1], 0.79), V.lerp(d[3], d[2], 0.79), 0.5); }
function seatedPair(o) {
  o = o || {};
  const A = mkChar('A', { x: CH_A.x, z: 0, yaw: CH_A.yaw, sit: 1, chair: CH_A, lookAt: HEAD_B });
  const B = mkChar('B', { x: CH_B.x, z: 0, yaw: CH_B.yaw, sit: 1, chair: CH_B, lookAt: HEAD_A });
  return { chars: [A, B], chairs: [], cups: CUPS, tickets: pairTickets(o.tk || TK1, -0.1), door: 0 };
}
function sitB(B, u) {
  const e = easeIO(u);
  B.x = 0.66; B.z = lerp(-0.45, 0, easeIO(clamp(u * 1.3, 0, 1))); B.yaw = lerp(-PI / 2 + 0.35, -PI / 2, e);
  B.sit = easeIO(clamp((u - 0.12) / 0.88, 0, 1)); B.chair = CH_B; B.walk = 0;
}

/* 20 秒短片 */
function story(T) {
  const A = mkChar('A', { x: CH_A.x, z: 0, yaw: CH_A.yaw, sit: 1, chair: CH_A });
  const B = mkChar('B', { chair: CH_B });
  const S = { chars: [A, B], chairs: [], cups: CUPS, tickets: [], door: 0 };
  S.door = T < 3.0 ? 0 : T < 3.7 ? 1.25 * easeIO(seg(T, 3.0, 3.7)) : T < 4.9 ? 1.25 : 1.25 * (1 - easeIO(seg(T, 4.9, 6.0)));
  if (T < 3.0) walkTo(B, [[6.5, 1.0], [5.2, -0.95], [4.45, -1.35]], 0.2, 3.0, T);
  else if (T < 3.45) { B.x = 4.45 - 0.12 * seg(T, 3.0, 3.45); B.z = -1.35; B.yaw = -PI / 2; B.handR = doorHand(S.door); B.lean = 0.08; }
  else if (T < 4.5) walkTo(B, [[4.33, -1.35], [3.3, -1.35]], 3.45, 4.5, T);
  else if (T < 7.3) { walkTo(B, [[3.3, -1.35], [1.05, -0.62], [0.66, -0.45]], 4.5, 7.3, T); B.lookAt = T > 5.0 ? HEAD_A : null; }
  else { sitB(B, seg(T, 7.3, 9.1)); B.lookAt = HEAD_A; }
  if (B.sit <= 0.3) S.chairs.push(CH_B);
  const bh = skel(B).H;
  A.lookAt = T < 4.1 ? [-0.2, 0.8, 0.13] : T < 4.5 ? [4, 1.5, -1.35] : bh;
  if (T > 9.9 && T < 11.0) A.talk = 1;
  if (T > 15.3) A.smile = Math.min(0.9, (T - 15.3) * 1.5);
  let tp = TK0, tr = 0.15;
  if (T >= 11.6 && T < 12.9) { const u = easeIO(seg(T, 11.6, 12.9)); tp = V.lerp(TK0, TK1, u); tr = lerp(0.15, -0.1, u); }
  else if (T >= 12.9) { tp = TK1; tr = -0.1; }
  const restA = [-0.3, 0.78, -0.11], HO = [-0.12, 0.03, -0.02];
  if (T >= 11.0 && T < 11.6) A.handR = V.lerp(restA, V.add(TK0, HO), easeIO(seg(T, 11.0, 11.6)));
  else if (T >= 11.6 && T < 12.9) A.handR = V.add(tp, HO);
  else if (T >= 12.9 && T < 13.6) A.handR = V.lerp(V.add(TK1, HO), restA, easeIO(seg(T, 12.9, 13.6)));
  if (T > 9.8) B.lookAt = HEAD_A;
  if (T > 12.8 && T < 14.6) { B.lookAt = [0.08, 0.76, -0.05]; B.headPitch = 0.12; B.eyeOpen = 0.55; }
  if (T > 15.0) B.smirk = Math.min(1, (T - 15.0) * 1.4);
  const restB = [0.3, 0.78, -0.11], grab = V.add(TK1, [0, 0.022, 0]), lift = [0.42, 0.93, -0.16];
  if (T >= 17.3 && T < 18.1) B.handL = V.lerp(restB, grab, easeIO(seg(T, 17.3, 18.1)));
  else if (T >= 18.1 && T < 18.35) B.handL = grab;
  else if (T >= 18.35) { const u = easeIO(seg(T, 18.35, 19.1)); B.handL = V.lerp(grab, lift, u); tp = V.add(B.handL, [0, -0.02, 0]); tr = -0.1 + u * 0.6; }
  S.tickets = pairTickets(tp, tr);
  return S;
}
const CAM_CU_A = { pos: [0.08, 1.21, -0.56], tgt: [-0.7, 1.15, 0], fov: 32 };
const CAM_CU_B = { pos: [-0.06, 1.19, -0.56], tgt: [0.7, 1.1, 0], fov: 32 };
const CAM_WIDE = { pos: [0.05, 1.42, -2.15], tgt: [0, 0.95, 0], fov: 44 };
const CAM_INSERT = { pos: [0.05, 1.35, -0.62], tgt: [0, 0.75, -0.05], fov: 40 };
const SHORT = [
  { t0: 0, t1: 3.0, kind: '外景：定場', cam: () => ({ pos: [13.2, 1.2, -5.4], tgt: [5.0, 1.35, -0.4], fov: 40 }) },
  { t0: 3.0, t1: 4.6, kind: '動作：推門', cam: () => ({ pos: [2.5, 1.45, -0.4], tgt: [4.0, 1.2, -1.35], fov: 46 }) },
  { t0: 4.6, t1: 6.0, kind: '視線：A 望過去', cam: () => CAM_CU_A },
  { t0: 6.0, t1: 8.0, kind: 'A 望住嘅嘢', cam: (S) => { const b = S.chars[1]; return { pos: [-0.95, 1.3, -0.3], tgt: [b.x, 1.05, b.z], fov: 44 }; } },
  { t0: 8.0, t1: 9.8, kind: '動作：坐低', cam: () => CAM_WIDE },
  { t0: 9.8, t1: 11.6, kind: '過肩：A 講嘢', cam: () => ({ pos: [1.45, 1.33, -0.42], tgt: [-0.7, 1.12, 0], fov: 34 }) },
  { t0: 11.6, t1: 13.0, kind: '插入：車匙', cam: () => CAM_INSERT },
  { t0: 13.0, t1: 15.2, kind: '對望：B', cam: () => CAM_CU_B },
  { t0: 15.2, t1: 17.0, kind: '對望：A', cam: () => CAM_CU_A },
  { t0: 17.0, t1: 20.0, kind: '全景：拎車匙', cam: (S, T) => ({ pos: [-0.3, 1.55, -2.4 - 0.25 * seg(T, 17, 20)], tgt: [0, 0.95, 0], fov: 50 }) }
];
const SHORT_LEN = 20;
function shortShot(T) { for (const s of SHORT) if (T < s.t1) return s; return SHORT[SHORT.length - 1]; }

/* 推門：τ 0–4 秒 */
const DOOR_CUT = 1.55;
function doorScene(tau) {
  const A = mkChar('A', { x: CH_A.x, z: 0, yaw: CH_A.yaw, sit: 1, chair: CH_A, lookAt: tau > 1.6 ? [4, 1.4, -1.35] : [-0.2, 0.8, 0.13] });
  const B = mkChar('B', {});
  const S = { chars: [A, B], chairs: [CH_B], cups: CUPS, tickets: pairTickets(TK0, 0.15), door: 0 };
  S.door = tau < 1.15 ? 0 : tau < 1.95 ? 1.25 * easeIO(seg(tau, 1.15, 1.95)) : tau < 3.1 ? 1.25 : 1.25 - 0.85 * easeIO(seg(tau, 3.1, 4.0));
  if (tau < 1.15) walkTo(B, [[5.35, -2.3], [4.75, -1.42], [4.45, -1.35]], 0, 1.15, tau);
  else if (tau < 1.7) { B.x = 4.45 - 0.12 * seg(tau, 1.15, 1.7); B.z = -1.35; B.yaw = -PI / 2; B.handR = doorHand(S.door); B.lean = 0.08; }
  else if (tau < 2.9) { walkTo(B, [[4.33, -1.35], [3.3, -1.35]], 1.7, 2.9, tau); if (tau < 1.95) B.handR = doorHand(S.door); }
  else walkTo(B, [[3.3, -1.35], [2.75, -1.1]], 2.9, 4.0, tau);
  return S;
}
const DOOR_CAM_OUT = { pos: [6.75, 1.45, -3.3], tgt: [4.25, 1.2, -1.3], fov: 40 };
const DOOR_CAM_IN = { pos: [2.75, 1.42, -0.45], tgt: [4.0, 1.2, -1.35], fov: 44 };

/* 以 B 個頭為中心：φ = 由 B 正面轉去鏡頭嗰邊幾多度 */
const SIZES = { wide: { r: 2.3, fov: 46, dy: -0.32, name: '全景' }, mid: { r: 1.5, fov: 36, dy: -0.12, name: '中景' }, close: { r: 1.0, fov: 26, dy: 0, name: '特寫' } };
function camAroundB(phiDeg, size) {
  const z = SIZES[size], p = phiDeg * PI / 180, h = HEAD_B;
  return { pos: [h[0] - Math.cos(p) * z.r, 1.2, h[2] - Math.sin(p) * z.r], tgt: [h[0], h[1] + z.dy, h[2]], fov: z.fov };
}

/* ===== 是日堂課 A：一拳打埋去（假打，拳頭冇掂到） ===== */
const FIGHT_LEN = 4.2, HIT = 2.0;
const FPOS = { B: [1.5, 0.95], A: [2.25, 0.95] };
const easeOut = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), easeIn = u => Math.pow(clamp(u, 0, 1), 1.8);
function bodyPt(x, z, yaw, f, r, y) { return [x + Math.sin(yaw) * f + Math.cos(yaw) * r, y, z + Math.cos(yaw) * f - Math.sin(yaw) * r]; }
function fightScene(t) {
  const A = mkChar('A', { x: FPOS.A[0], z: FPOS.A[1], yaw: -PI / 2 });
  const B = mkChar('B', { x: FPOS.B[0], z: FPOS.B[1], yaw: PI / 2 });
  const S = { chars: [A, B], chairs: [CH_A, CH_B], cups: CUPS, tickets: pairTickets(TK1, -0.1), door: 0 };
  // B：預備（拳收後、身轉右）→ 出拳（身轉左、向前）→ 收返
  const wind = easeIO(seg(t, 1.0, 1.5)), sw = seg(t, 1.5, HIT), back = easeIO(seg(t, 2.1, 2.7));
  const tw = t < 1.5 ? 0.32 * wind : t < HIT ? lerp(0.32, -0.3, easeIn(sw)) : lerp(-0.3, 0, back);
  B.yaw = PI / 2 + tw;
  B.lean = t < 1.5 ? -0.05 * wind : t < HIT ? lerp(-0.05, 0.16, sw) : lerp(0.16, 0.02, back);
  B.x = FPOS.B[0] + (t < 1.5 ? -0.03 * wind : t < HIT ? lerp(-0.03, 0.07, sw) : lerp(0.07, 0.03, back));
  const G = bodyPt(FPOS.B[0], FPOS.B[1], PI / 2, 0.24, 0.12, 1.3 + 0.012 * Math.sin(t * 5)), Wd = bodyPt(FPOS.B[0], FPOS.B[1], PI / 2, 0.0, 0.21, 1.34), P = [2.0, 1.6, 0.925];
  if (t < 1.0) B.handR = G;
  else if (t < 1.5) B.handR = V.lerp(G, Wd, wind);
  else if (t < HIT) { const e = easeIn(sw), a = Math.sin(PI * sw); B.handR = V.add(V.lerp(Wd, P, e), [0, 0.03 * a, -0.025 * a]); }
  else if (t < 2.05) B.handR = P;
  else { const mid = V.add(V.lerp(P, G, 0.6), [0, -0.05, -0.06]); B.handR = t < 2.3 ? V.lerp(P, mid, easeOut(seg(t, 2.05, 2.3))) : V.lerp(mid, G, easeIO(seg(t, 2.3, 2.75))); }
  B.handL = bodyPt(B.x, B.z, B.yaw, 0.28, -0.07, 1.34 + 0.01 * Math.sin(t * 5 + 1));
  B.lookAt = [FPOS.A[0], 1.64, FPOS.A[1]]; B.eyeOpen = 0.82;
  if (t > 3.0) B.smirk = Math.min(0.8, (t - 3.0) * 1.2);
  // A：講嘢挑釁 → 中拳甩頭、退後、摸下巴 → 瞪返 B
  A.lookAt = [B.x, 1.5, FPOS.B[1]];
  if (t < 1.0) { A.talk = t > 0.15 && t < 0.85 ? 1 : 0; A.smile = 0.35; }
  if (t >= HIT) {
    const sn = easeOut(seg(t, HIT, HIT + 0.12)), e = easeIO(seg(t, 2.3, 3.3));
    if (t < 3.3) { A.lookAt = null; A.headYawRel = 0.95 * sn * (1 - e); A.headPitch = 0.32 * sn * (1 - e) - 0.16 * e; }
    A.lean = lerp(-0.24 * sn, -0.03, easeIO(seg(t, 2.2, 3.2)));
    const st = easeOut(seg(t, HIT, 2.7)); A.x = FPOS.A[0] + 0.26 * st;
    A.walk = t < 2.75 ? 0.55 * Math.min(1, (2.75 - t) * 4) : 0; A.phase = st * 3.2;
    A.eyeOpen = t < 2.6 ? 0.25 : 1;
    if (t > 3.55 && t < 4.05) A.talk = 1;
    const hang = bodyPt(A.x, A.z, A.yaw, 0.07, -0.2, 0.84), jaw = [A.x - 0.075, 1.555, FPOS.A[1] - 0.09];
    if (t >= 2.45 && t < 2.9) A.handL = V.lerp(hang, jaw, easeIO(seg(t, 2.45, 2.9)));
    else if (t >= 2.9 && t < 3.7) A.handL = jaw;
    else if (t >= 3.7) A.handL = V.lerp(jaw, hang, easeIO(seg(t, 3.7, 4.15)));
  }
  // 拳頭同塊面嘅位置（用嚟畫速度線、量距離）
  const sB = skel(B), arm = sB.arms[1], dir = V.norm(V.sub(arm.hand, arm.elb)), fistC = V.add(arm.hand, V.mul(dir, 0.035)), fistF = V.add(fistC, V.mul(dir, 0.04));
  const sA = skel(A), hf = [Math.sin(sA.hy) * Math.cos(sA.hp), Math.sin(sA.hp), Math.cos(sA.hy) * Math.cos(sA.hp)], faceF = V.add(sA.H, V.mul(hf, DEF.A.headR * 0.98));
  S.fx = { fistC, fistF, faceF, headA: sA.H, gap: V.len(V.sub(faceF, fistF)) };
  return S;
}
const FCAM = [
  { name: '鏡 1・全景', cam: () => ({ pos: [1.88, 1.22, -1.38], tgt: [1.88, 1.08, 0.95], fov: 48 }) },
  { name: '鏡 2・過肩', cam: () => ({ pos: [1.0, 1.5, 0.6], tgt: [2.2, 1.56, 0.95], fov: 34 }) },
  { name: '鏡 3・特寫', cam: S => ({ pos: [1.42, 1.62, 0.42], tgt: [lerp(FPOS.A[0], S.chars[0].x, 0.75), 1.6, 0.97], fov: 27 }) }
];
/* 剪法：[機, 由, 到]（動作時間） */
const FEDIT = { ok: [[0, 0, 1.6], [1, 1.6, 2.02], [2, 2.02, FIGHT_LEN]], one: [[0, 0, FIGHT_LEN]], jc: [[0, 0, 1.6], [1, 1.6, 2.14], [2, 1.74, FIGHT_LEN]] };
const feditLen = ed => ed.reduce((s, x) => s + x[2] - x[1], 0);
function feditAt(ed, p) {
  let acc = 0;
  for (let i = 0; i < ed.length; i++) { const [c, a, b] = ed[i], L = b - a; if (p < acc + L || i === ed.length - 1) return { i, c, t: clamp(a + (p - acc), a, b) }; acc += L; }
}

/* ===== 是日堂課 B：3 部機一齊拍（多機） ===== */
const MT0 = 9.4;
const MCAM = [
  { name: '全景', col: '#1D1B19', cam: CAM_WIDE },
  { name: 'A 特寫', col: '#B5701A', cam: { pos: [0.55, 1.24, -0.95], tgt: [-0.7, 1.15, 0], fov: 28 } },
  { name: 'B 特寫', col: '#2F5DB3', cam: { pos: [-0.55, 1.22, -0.95], tgt: [0.7, 1.1, 0], fov: 28 } }
];
const MCAM3X = { pos: [-0.55, 1.22, 0.95], tgt: [0.7, 1.1, 0], fov: 28 };
/* 每部機幾時開機、熄機（以拍手嗰下做 0 秒） */
const MREC = [{ s: -1.6, e: 10.2 }, { s: -0.6, e: 10.5 }, { s: -2.2, e: 10.0 }];
function mScene(r) { return story(MT0 + Math.max(0, r)); }
function mAmp(r) {
  let a = 0.05 + 0.035 * Math.abs(Math.sin(r * 37.1) * Math.sin(r * 11.3 + 0.7));
  a += Math.exp(-Math.pow(r / 0.035, 2));
  const T = MT0 + r;
  if (T > 9.9 && T < 11.0) a += 0.3 + 0.32 * Math.abs(Math.sin(T * 13)) * Math.abs(Math.sin(T * 3.1 + 1));
  if (T > 11.6 && T < 12.9) a += 0.1 * Math.abs(Math.sin(T * 41));
  if (T > 17.9 && T < 18.6) a += 0.24 * Math.abs(Math.sin(T * 57));
  return Math.min(1, a);
}

