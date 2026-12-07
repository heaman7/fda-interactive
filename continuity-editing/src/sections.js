/* ===== sections.js：各段互動 ===== */
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function tag(ctx, txt, x, y, o) {
  o = o || {}; const sz = o.size || Math.max(13, Math.min(18, Math.round(ctx.canvas.width / (window.devicePixelRatio || 1) / 40)));
  ctx.font = '700 ' + sz + 'px ' + FONT_HK; const w = ctx.measureText(txt).width;
  ctx.fillStyle = o.bg || 'rgba(15,13,11,.74)'; rr(ctx, x, y, w + 16, sz + 12, 6); ctx.fill();
  ctx.fillStyle = o.fg || '#F6F3EC'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(txt, x + 8, y + (sz + 12) / 2 + 1);
}
function veil(ctx, W, H, txt) {
  ctx.fillStyle = 'rgba(12,10,9,.48)'; ctx.fillRect(0, 0, W, H);
  const r = Math.min(W, H) * 0.12; ctx.fillStyle = 'rgba(246,243,236,.92)'; ctx.beginPath(); ctx.arc(W / 2, H / 2 - 8, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#1C1915'; ctx.beginPath(); ctx.moveTo(W / 2 - r * 0.32, H / 2 - 8 - r * 0.45); ctx.lineTo(W / 2 + r * 0.5, H / 2 - 8); ctx.lineTo(W / 2 - r * 0.32, H / 2 - 8 + r * 0.45); ctx.fill();
  if (txt) { ctx.font = '700 ' + Math.max(14, Math.round(W / 36)) + 'px ' + FONT_HK; ctx.fillStyle = '#F6F3EC'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(txt, W / 2, H / 2 + r + 2); }
}
function grease(ctx, txt, x, y, size, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || -0.06); ctx.font = '700 ' + size + 'px "LXGW WenKai TC",' + FONT_HK;
  ctx.lineWidth = Math.max(3, size / 7); ctx.strokeStyle = 'rgba(255,250,240,.85)'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = '#D0362A'; ctx.fillText(txt, 0, 0); ctx.restore();
}
function banner(ctx, W, H, txt, col) {
  const sz = Math.max(16, Math.round(W / 24)); ctx.font = '900 ' + sz + 'px ' + FONT_HK; const w = ctx.measureText(txt).width;
  ctx.fillStyle = col; rr(ctx, W / 2 - w / 2 - 16, H - sz - 34, w + 32, sz + 18, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, H - sz / 2 - 25);
}

/* 1905 追逐片（示意） */
function dogShape(ctx, x, y, s, dir, ph, run, C) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
  const b = run ? Math.sin(ph) * 4 : 0, sw = run ? 0.65 : 0.04;
  ctx.fillStyle = C(0.86);
  const leg = (lx, a) => { ctx.save(); ctx.translate(lx, -40 + b); ctx.rotate(a); ctx.fillRect(-4, 0, 8, 40); ctx.restore(); };
  leg(-30, Math.sin(ph) * sw); leg(-20, Math.sin(ph + 0.9) * sw); leg(26, Math.sin(ph + PI) * sw); leg(36, Math.sin(ph + PI + 0.9) * sw);
  ctx.beginPath(); ctx.ellipse(0, -52 + b, 46, 17, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(50, -74 + b, 16, 13, -0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(66, -68 + b, 12, 7, 0.15, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(41, -84 + b); ctx.lineTo(47, -101 + b); ctx.lineTo(54, -84 + b); ctx.fill();
  ctx.save(); ctx.translate(-44, -58 + b); ctx.rotate(-0.55 + Math.sin(ph * 0.5) * 0.3); ctx.beginPath(); ctx.ellipse(-18, 0, 22, 6, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = C(0.32); ctx.beginPath(); ctx.ellipse(33, -48 + b, 13, 13, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C(0.05); ctx.beginPath(); ctx.arc(55, -77 + b, 2.6, 0, 7); ctx.fill();
  ctx.restore();
}
function drawChase(ctx, W, H, t, mode) {
  const shot = Math.min(2, Math.floor(t / 2.4)), u = (t - shot * 2.4) / 2.4, fl = 0.93 + Math.random() * 0.09;
  const C = k => { const a = [222, 205, 170], b = [52, 41, 28], m = x => Math.round((a[x] * (1 - k) + b[x] * k) * fl); return 'rgb(' + m(0) + ',' + m(1) + ',' + m(2) + ')'; };
  ctx.save(); ctx.translate((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
  ctx.fillStyle = C(0.07); ctx.fillRect(-4, -4, W + 8, H + 8);
  const gy = H * 0.74;
  if (shot === 0) {
    for (let i = 0; i < 6; i++) { const x = i * W / 5 - W * 0.06, w = W * 0.17, h = H * (0.3 + 0.08 * (i % 3)); ctx.fillStyle = C(0.42 + 0.1 * (i % 2)); ctx.fillRect(x, gy - h, w, h); ctx.beginPath(); ctx.moveTo(x - 6, gy - h); ctx.lineTo(x + w / 2, gy - h - H * 0.1); ctx.lineTo(x + w + 6, gy - h); ctx.fill(); ctx.fillStyle = C(0.78); ctx.fillRect(x + w * 0.4, gy - H * 0.15, w * 0.2, H * 0.15); ctx.fillRect(x + w * 0.14, gy - h + H * 0.05, w * 0.2, H * 0.07); ctx.fillRect(x + w * 0.66, gy - h + H * 0.05, w * 0.2, H * 0.07); }
    ctx.fillStyle = C(0.28); ctx.fillRect(0, gy, W, H - gy);
    ctx.strokeStyle = C(0.4); ctx.lineWidth = 1; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 53) % W, gy + 10 + (i % 4) * (H - gy) / 4, 10, 3, 0, 0, 7); ctx.stroke(); }
  } else if (shot === 1) {
    ctx.fillStyle = C(0.2); ctx.fillRect(0, gy - H * 0.06, W, H);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = C(0.48 + 0.06 * (i % 2)); ctx.beginPath(); ctx.arc(W * (0.1 + i * 0.22), gy - H * 0.33, H * 0.16, 0, 7); ctx.fill(); ctx.fillRect(W * (0.1 + i * 0.22) - 5, gy - H * 0.2, 10, H * 0.16); }
    ctx.fillStyle = C(0.62); for (let x = 0; x < W + 40; x += W / 9) ctx.fillRect(x, gy - H * 0.16, 7, H * 0.17); ctx.fillRect(0, gy - H * 0.14, W, 5); ctx.fillRect(0, gy - H * 0.07, W, 5);
    ctx.fillStyle = C(0.32); ctx.fillRect(0, gy, W, H - gy);
  } else {
    ctx.fillStyle = C(0.4); ctx.fillRect(W * 0.55, gy - H * 0.55, W * 0.5, H * 0.55); ctx.beginPath(); ctx.moveTo(W * 0.52, gy - H * 0.55); ctx.lineTo(W * 0.8, gy - H * 0.78); ctx.lineTo(W * 1.08, gy - H * 0.55); ctx.fill();
    ctx.fillStyle = C(0.82); ctx.fillRect(W * 0.76, gy - H * 0.3, W * 0.1, H * 0.3); ctx.fillStyle = C(0.6); ctx.fillRect(W * 0.62, gy - H * 0.42, W * 0.08, H * 0.1);
    ctx.fillStyle = C(0.3); ctx.fillRect(0, gy, W, H - gy);
  }
  let dir = 1, x;
  if (shot === 0) x = lerp(-0.14, 1.14, u) * W;
  else if (shot === 1) { if (mode === 'ok') x = lerp(-0.14, 1.14, u) * W; else { dir = -1; x = lerp(1.14, -0.14, u) * W; } }
  else x = lerp(-0.14, 0.64, 1 - Math.pow(1 - Math.min(1, u / 0.65), 2)) * W;
  const run = !(shot === 2 && u > 0.65);
  dogShape(ctx, x, gy + H * 0.04, W * 0.0017, dir, t * 15, run, C);
  if (!run && Math.sin(t * 12) > 0.3) { ctx.fillStyle = C(0.85); ctx.font = '700 ' + Math.round(H / 14) + 'px ' + FONT_HK; ctx.fillText('汪！', x + W * 0.1, gy - H * 0.2); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(40,30,20,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) if (Math.random() < 0.5) { const sx = Math.random() * W; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx + (Math.random() - 0.5) * 6, H); ctx.stroke(); }
  ctx.fillStyle = 'rgba(30,22,14,.5)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(Math.random() * W, Math.random() * H, Math.random() * 2, 0, 7); ctx.fill(); }
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,20,10,.65)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  tag(ctx, '1905 追逐片（示意重繪）・鏡頭 ' + (shot + 1) + '／3', 10, 10, { bg: 'rgba(30,22,14,.7)', fg: '#EFE4CC' });
  if (mode === 'bad' && shot === 1) grease(ctx, '佢跑返轉頭？', W * 0.3, H * 0.42, Math.max(22, Math.round(W / 16)), -0.08);
}
function initChase() {
  let mode = 'ok', t = 0, play = APP.anim;
  const st = stage($('#chase-mon'), (ctx, W, H) => drawChase(ctx, W, H, t, mode));
  st.tick = dt => { if (play) { t += dt; if (t >= 7.2) { t = 0; if (!APP.anim) play = false; } if (Math.random() < 0.2) SND.click(); } st.live = play; };
  $$('#chase-mode button').forEach(b => b.onclick = () => { mode = b.dataset.v; seg3($('#chase-mode'), mode); t = 0; play = true; st.dirty = true; });
}

/* 1 數 cut */
function initS1() {
  const side = $('#s1-side'); let T = 0.6, playing = false, run = 0, taps = [], flash = 0;
  const vis = arr => $$('[data-step]', side).forEach(d => d.hidden = !arr.includes(Number(d.dataset.step)));
  const st = stage($('#s1-mon'), (ctx, W, H) => {
    const TT = !playing && T >= SHORT_LEN ? 19.2 : T, S = story(TT), sh = shortShot(TT);
    renderShot(ctx, W, H, sh.cam(S, TT), S, playing ? TT : CLOCK);
    if (TT > 19.3) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, (TT - 19.3) / 0.7) + ')'; ctx.fillRect(0, 0, W, H); }
    if (!playing && run === 0) veil(ctx, W, H, '撳「睇片」開始');
    if (run === 2 && playing) tag(ctx, '撳咗 ' + taps.length + ' 下', 10, 10);
    if (flash > 0) { ctx.globalAlpha = Math.min(1, flash * 3); grease(ctx, 'CUT!', W * 0.66, H * 0.2, Math.round(W / 9), -0.12); ctx.globalAlpha = 1; }
  });
  st.tick = dt => {
    if (playing) { T += dt; if (T >= SHORT_LEN) { T = SHORT_LEN; playing = false; rainSound(false); done(); } }
    if (flash > 0) flash = Math.max(0, flash - dt);
    st.live = playing || flash > 0 || (run === 0 && APP.anim);
  };
  const start = m => { run = m; T = 0; taps = []; playing = true; st.dirty = true; rainSound(true); $('#s1-tl').classList.remove('show'); };
  const done = () => { st.dirty = true; if (run === 1) vis([1]); else if (run === 2) { result(); vis([5]); } };
  const timeline = withTaps => {
    $('#s1-bar').innerHTML = SHORT.map(s => '<div class="seg1" style="width:' + ((s.t1 - s.t0) / SHORT_LEN * 100) + '%" title="' + s.kind + '">' + s.kind + '</div>').join('');
    let m = '';
    if (withTaps) {
      for (const s of SHORT.slice(1)) { const hit = taps.some(x => x >= s.t0 - 0.15 && x <= s.t0 + 1.0); m += '<b class="' + (hit ? '' : 'miss') + '" style="left:' + (s.t0 / SHORT_LEN * 100) + '%">' + (hit ? '✓' : '✗') + '</b>'; }
      for (const x of taps) m += '<i style="left:' + (x / SHORT_LEN * 100) + '%"></i>';
    }
    $('#s1-marks').innerHTML = m; $('#s1-tl').classList.add('show');
  };
  const result = () => { $('#s1-hit').textContent = SHORT.slice(1).filter(s => taps.some(x => x >= s.t0 - 0.15 && x <= s.t0 + 1.0)).length; timeline(true); };
  $('#s1-go').onclick = () => { vis([]); start(1); };
  $('#s1-mon').addEventListener('click', () => { if (run === 0 && !playing) { vis([]); start(1); } });
  $$('#s1-q button').forEach(b => b.onclick = () => {
    const ok = b.dataset.v === '1'; $$('#s1-q button').forEach(x => { x.disabled = true; if (x.dataset.v === '1') x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    const fb = $('#s1-qfb'); fb.className = 'fb ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? '啱：一條車匙。' : '唔係呀，係一條車匙。';
    (ok ? SND.ok : SND.no)(); vis([1, 2]);
  });
  $('#s1-g').oninput = e => { $('#s1-gv').textContent = e.target.value; };
  $('#s1-gok').onclick = () => { $('#s1-yours').textContent = $('#s1-g').value; vis([3]); timeline(false); SND.tick(); };
  $('#s1-go2').onclick = () => { vis([4]); start(2); $('#s1-cut').focus(); };
  const tap = () => { if (run === 2 && playing) { taps.push(T); flash = 0.5; SND.tick(); } };
  $('#s1-cut').addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
  $('#s1-cut').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tap(); } });
  document.addEventListener('keydown', e => { if ((e.code === 'Space' || e.key === ' ') && run === 2 && playing) { e.preventDefault(); tap(); } });
  $('#s1-again').onclick = () => {
    run = 0; T = 0.6; playing = false; vis([0]); $('#s1-tl').classList.remove('show'); st.dirty = true;
    $$('#s1-q button').forEach(x => { x.disabled = false; x.classList.remove('right', 'wrong'); }); $('#s1-qfb').textContent = '';
  };
  vis([0]);
}

/* 2 拆一場戲：接動作、接動機 */
const CARDS = {
  W: { name: '全景', hint: '兩個人坐喺度', T0: 9.9, T1: 11.0, cam: CAM_WIDE },
  A: { name: 'A 伸手推', hint: '動作開始', T0: 11.0, T1: 11.95, cam: { pos: [0.12, 1.3, -0.9], tgt: [-0.45, 0.98, -0.05], fov: 42 } },
  T: { name: '車匙滑過去', hint: '動作做完', T0: 11.95, T1: 12.95, cam: CAM_INSERT },
  B: { name: 'B 望落車匙', hint: '反應', T0: 12.95, T1: 14.7, cam: CAM_CU_B }
};
function initS2() {
  const tray = $('#s2-tray'), slots = $('#s2-slots'), order = [null, null, null, null], TRAY = ['B', 'T', 'W', 'A'], cv = {};
  let pt = 0, playing = false, seq = [];
  for (const id of TRAY) {
    const k = CARDS[id], b = document.createElement('button'); b.className = 'cardshot'; b.dataset.id = id;
    const m = document.createElement('div'); m.className = 'mon'; b.appendChild(m);
    const s = document.createElement('span'); s.innerHTML = k.name + '<small>' + k.hint + '</small>'; b.appendChild(s); tray.appendChild(b);
    const tm = (k.T0 + k.T1) / 2, stg = stage(m, (ctx, W, H) => renderShot(ctx, W, H, k.cam, story(tm), tm, { look: { grain: 0.05, vig: 0.35 } }));
    cv[id] = stg.cv;
    b.onclick = () => { const i = order.indexOf(null); if (i < 0 || order.includes(id)) return; order[i] = id; SND.tick(); paint(); };
  }
  const paint = () => {
    slots.innerHTML = order.map((id, i) => id ? '<div class="slot"><button class="cardshot" data-i="' + i + '"><img alt="" src="' + cv[id].toDataURL('image/jpeg', 0.75) + '"><span>' + (i + 1) + '. ' + CARDS[id].name + '</span></button></div>' : '<div class="slot">' + (i + 1) + '</div>').join('');
    $$('.cardshot', slots).forEach(b => b.onclick = () => { order[Number(b.dataset.i)] = null; paint(); });
    $$('.cardshot', tray).forEach(b => b.disabled = order.includes(b.dataset.id));
    $('#s2-checks').innerHTML = ''; mon.dirty = true;
  };
  const DUR = id => CARDS[id].T1 - CARDS[id].T0;
  const mon = stage($('#s2-mon'), (ctx, W, H) => {
    if (playing) {
      let acc = 0, i = 0; while (i < seq.length - 1 && pt >= acc + DUR(seq[i])) { acc += DUR(seq[i]); i++; }
      const k = CARDS[seq[i]], tt = Math.min(k.T1, k.T0 + (pt - acc));
      renderShot(ctx, W, H, k.cam, story(tt), tt);
      tag(ctx, (i + 1) + '／' + seq.length + '　' + k.name, 10, 10);
    } else {
      const first = order.find(Boolean);
      if (first) { const k = CARDS[first], tm = (k.T0 + k.T1) / 2; renderShot(ctx, W, H, k.cam, story(tm), tm); }
      else { ctx.fillStyle = '#16121F'; ctx.fillRect(0, 0, W, H); }
      veil(ctx, W, H, order.every(Boolean) ? '撳「播放」' : '先將 4 張卡排好');
    }
  });
  mon.tick = dt => { if (playing) { pt += dt; if (pt >= seq.reduce((s, id) => s + DUR(id), 0)) { playing = false; rainSound(false); checks(); } } mon.live = playing; };
  const checks = () => {
    const r = [], ia = seq.indexOf('A'), it = seq.indexOf('T'), ib = seq.indexOf('B');
    r.push(seq[0] === 'W' ? [1, '✓ 全景行先：觀眾知道喺邊、兩個人點坐。'] : [0, '✗ 第一個唔係全景：觀眾未知喺邊、兩個人坐得幾近。']);
    r.push(it === ia + 1 ? [1, '✓ 接動作：A 推出去，下一格車匙就滑過去。'] : it < ia ? [0, '✗ 動作倒轉咗：車匙先滑，A 之後先伸手推。'] : [0, '✗ 動作斷咗：A 推咗出去，下一格冇接返個動作。']);
    r.push(ib === it + 1 ? [1, '✓ 接動機：車匙到咗，B 先望落去。'] : ib < it ? [0, '✗ 未有動機：B 望落去，但觀眾仲未見到佢望乜。'] : [0, '✗ 車匙到咗，下一格冇人反應。']);
    $('#s2-checks').innerHTML = r.map(x => '<li class="' + (x[0] ? 'ok' : 'no') + '">' + x[1] + '</li>').join('');
    (r.every(x => x[0]) ? SND.ok : SND.no)();
  };
  $('#s2-play').onclick = () => { seq = order.filter(Boolean); if (seq.length < 4) { $('#s2-checks').innerHTML = '<li class="no">先將 4 張卡全部放落時間線。</li>'; return; } pt = 0; playing = true; rainSound(true); $('#s2-checks').innerHTML = ''; };
  $('#s2-reset').onclick = () => { order.fill(null); playing = false; paint(); };
  paint();
}

/* 3 接動作 */
function initS3() {
  let off = -0.5, pt = 0, play = APP.anim, tau = 0.25, inB = false;
  const A0 = 0.25, B1 = 3.7, durA = DOOR_CUT - A0;
  const deg = tt => Math.round(doorScene(tt).door * 180 / PI);
  const st = stage($('#s3-mon'), (ctx, W, H) => {
    inB = pt >= durA; tau = inB ? Math.min(B1, DOOR_CUT + off + (pt - durA)) : A0 + pt;
    renderShot(ctx, W, H, inB ? DOOR_CAM_IN : DOOR_CAM_OUT, doorScene(tau), tau);
    tag(ctx, inB ? '鏡頭 2：舖入面' : '鏡頭 1：街外', 10, 10);
    tag(ctx, '門開咗 ' + deg(tau) + '°', W - 130, 10, { bg: 'rgba(208,54,42,.85)' });
    if (inB && off < -0.05 && tau < DOOR_CUT) banner(ctx, W, H, '↺ 重複！double action', 'rgba(208,54,42,.92)');
    if (inB && off > 0.05 && pt - durA < 0.6) banner(ctx, W, H, '⤼ 跳咗！動作唔見咗一截', 'rgba(208,54,42,.92)');
    bar.dirty = true;
  });
  const total = () => durA + (B1 - (DOOR_CUT + off)) + 0.7;
  st.tick = dt => {
    if (play) { const was = pt < durA; pt += dt; if (was && pt >= durA) SND.tick(); if (pt > total()) { pt = 0; if (!APP.anim) play = false; } if (APP.sound && tau > 1.15 && tau < 1.2) SND.bell(); }
    st.live = play;
  };
  const bar = stage($('#s3-bar'), (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const L = 74, R = W - 14, X = s => L + (R - L) * s / 4, f = Math.max(12, Math.min(15, W / 46));
    ctx.font = '700 ' + f + 'px ' + FONT_HK; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(244,203,78,.45)'; ctx.fillRect(X(1.15), 4, X(1.95) - X(1.15), H - 8);
    ctx.fillStyle = '#6F675D'; ctx.textAlign = 'center'; ctx.fillText('推門', (X(1.15) + X(1.95)) / 2, H - 12);
    const row = (y, a, b, lab, col) => { ctx.fillStyle = '#4A443C'; ctx.textAlign = 'left'; ctx.fillText(lab, 4, y + 12); ctx.fillStyle = col; rr(ctx, X(a), y, X(b) - X(a), 24, 5); ctx.fill(); };
    row(10, A0, DOOR_CUT, '鏡頭 1', '#1D1B19'); row(44, DOOR_CUT + off, B1, '鏡頭 2', '#2E6B57');
    if (Math.abs(off) >= 0.05) {
      const a = Math.min(DOOR_CUT, DOOR_CUT + off), b = Math.max(DOOR_CUT, DOOR_CUT + off);
      ctx.save(); rr(ctx, X(a), 40, X(b) - X(a), 32, 4); ctx.clip(); ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 3;
      for (let x = X(a) - 40; x < X(b) + 40; x += 9) { ctx.beginPath(); ctx.moveTo(x, 72); ctx.lineTo(x + 30, 40); ctx.stroke(); } ctx.restore();
      ctx.fillStyle = '#D0362A'; ctx.textAlign = 'center'; ctx.fillText(off < 0 ? '重複' : '跳咗', (X(a) + X(b)) / 2, 86);
    }
    ctx.strokeStyle = '#D0362A'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(DOOR_CUT), 2); ctx.lineTo(X(DOOR_CUT), 76); ctx.stroke(); ctx.setLineDash([]);
    const py = inB ? 44 : 10; ctx.fillStyle = '#D0362A'; ctx.beginPath(); ctx.moveTo(X(tau), py - 2); ctx.lineTo(X(tau) - 6, py - 10); ctx.lineTo(X(tau) + 6, py - 10); ctx.fill();
  }, { fixedH: 100 });
  const ok = () => Math.abs(off) < 0.08;
  const c1 = stage($('#s3-c1'), (ctx, W, H) => { renderShot(ctx, W, H, DOOR_CAM_OUT, doorScene(DOOR_CUT), DOOR_CUT, { look: { grain: 0.04, vig: 0.3 } }); tag(ctx, '門開咗 ' + deg(DOOR_CUT) + '°', 8, 8); });
  const c2 = stage($('#s3-c2'), (ctx, W, H) => { const tt = DOOR_CUT + off; renderShot(ctx, W, H, DOOR_CAM_IN, doorScene(tt), tt, { look: { grain: 0.04, vig: 0.3 } }); tag(ctx, '門開咗 ' + deg(tt) + '°', 8, 8, { bg: ok() ? 'rgba(46,125,79,.9)' : 'rgba(208,54,42,.9)' }); });
  const verdict = () => {
    const v = $('#s3-v');
    if (ok()) { v.className = 'verdict ok'; v.textContent = '✓ 接得啱：兩格都係「門推到一半」，動作連住，個 cut 收埋咗。'; }
    else if (off < 0) { v.className = 'verdict no'; v.textContent = '✗ 太早：double action，同一下推門做咗兩次（重複 ' + (-off).toFixed(1) + ' 秒）。'; }
    else { v.className = 'verdict no'; v.textContent = '✗ 太遲：道門突然開咗一截（跳咗 ' + off.toFixed(1) + ' 秒）。'; }
    seg3($('#s3-pre'), ok() ? 0 : Math.round(off * 100));
    $('#s3-cmp').classList.toggle('bad', !ok());
  };
  const set = v => { off = v / 100; $('#s3-off').value = v; pt = 0; play = true; verdict(); st.dirty = bar.dirty = c2.dirty = true; };
  $('#s3-off').oninput = e => set(Number(e.target.value));
  $$('#s3-pre button').forEach(b => b.onclick = () => { set(Number(b.dataset.v)); SND.tick(); });
  verdict();
}

/* 平面圖共用 */
function paperBg(ctx, W, H, col) {
  ctx.fillStyle = col || '#FFFDF8'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = ctx.createPattern(TEX.grain, 'repeat'); ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.07; ctx.fillStyle = ctx.createPattern(TEX.paper, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
}
function planBase(ctx, W, H, X, Y, sc, opt) {
  paperBg(ctx, W, H);
  if (opt.halves) {
    ctx.fillStyle = 'rgba(46,125,79,.10)'; ctx.fillRect(0, Y(0), W, H - Y(0));
    ctx.fillStyle = 'rgba(208,54,42,.08)'; ctx.fillRect(0, 0, W, Y(0));
    ctx.font = '700 14px ' + FONT_HK; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    ctx.fillStyle = '#2E7D4F'; ctx.fillText('鏡頭企呢邊', 10, H - 24); ctx.fillStyle = '#D0362A'; ctx.fillText('過咗線', 10, 8);
    ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#D0362A'; ctx.textAlign = 'right'; ctx.fillText('180 度線', W - 8, Y(0) + 6);
  }
  ctx.fillStyle = '#E2D8C6'; ctx.fillRect(X(-0.39), Y(0.39), 0.78 * sc, 0.78 * sc); ctx.strokeStyle = '#8B7E6A'; ctx.lineWidth = 1.5; ctx.strokeRect(X(-0.39), Y(0.39), 0.78 * sc, 0.78 * sc);
  for (const [id, x, dir] of [['A', -0.72, 1], ['B', 0.72, -1]]) {
    const r = 0.2 * sc; ctx.fillStyle = TAGCOL[id]; ctx.beginPath(); ctx.arc(X(x), Y(0), r, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(x) + dir * r * 1.45, Y(0)); ctx.lineTo(X(x) + dir * r * 0.7, Y(0) - r * 0.5); ctx.lineTo(X(x) + dir * r * 0.7, Y(0) + r * 0.5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 1.1) + 'px ' + FONT_SIGN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(id, X(x), Y(0) + 1);
  }
}
function camIcon(ctx, x, y, tx, ty, lab, col, fov, big, len) {
  const a = Math.atan2(ty - y, tx - x), L = len || Math.hypot(tx - x, ty - y) * 0.85;
  ctx.fillStyle = col === '#1C1915' ? 'rgba(28,25,21,.12)' : 'rgba(110,100,90,.10)';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a - fov) * L, y + Math.sin(a - fov) * L); ctx.lineTo(x + Math.cos(a + fov) * L, y + Math.sin(a + fov) * L); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const s = big ? 1.15 : 1;
  ctx.fillStyle = col; rr(ctx, -16 * s, -11 * s, 24 * s, 22 * s, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(8 * s, -5 * s); ctx.lineTo(18 * s, -10 * s); ctx.lineTo(18 * s, 10 * s); ctx.lineTo(8 * s, 5 * s); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = '700 15px ' + FONT_SIGN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x - Math.cos(a) * 4, y - Math.sin(a) * 4 + 1);
}

/* 4 180 度法則 */
const fovOf = f => 2 * Math.atan(12 / f) * 180 / PI;
function initS4() {
  const S = seatedPair(); let c2 = { x: -0.35, z: -1.1 }, f = 50, drag = false, pt = 0;
  const camDef = () => ({ pos: [c2.x, 1.24, c2.z], tgt: HEAD_B, fov: fovOf(f) });
  const opt = { labels: true, gaze: true };
  const mc = stage($('#s4-cut'), (ctx, W, H) => { const two = Math.floor(pt / 1.3) % 2 === 1; renderShot(ctx, W, H, two ? camDef() : CAM_CU_A, S, CLOCK, opt); tag(ctx, two ? '鏡頭 2' : '鏡頭 1', 10, 10, { bg: two ? 'rgba(208,54,42,.85)' : 'rgba(15,13,11,.74)' }); });
  mc.tick = dt => { if (APP.anim) pt += dt; mc.live = APP.anim; };
  const m1 = stage($('#s4-m1'), (ctx, W, H) => renderShot(ctx, W, H, CAM_CU_A, S, 1.0, Object.assign({ look: { grain: 0.04 } }, opt)));
  const m2 = stage($('#s4-m2'), (ctx, W, H) => renderShot(ctx, W, H, camDef(), S, 1.0, Object.assign({ look: { grain: 0.04 } }, opt)));
  let map = null;
  const plan = stage($('#s4-plan'), (ctx, W, H) => {
    const sc = Math.min(W / 5.0, H / 4.6), X = x => W / 2 + x * sc, Y = z => H / 2 - z * sc; map = { sc, W, H };
    planBase(ctx, W, H, X, Y, sc, { halves: true });
    camIcon(ctx, X(CAM_CU_A.pos[0]), Y(CAM_CU_A.pos[2]), X(-0.7), Y(0), '1', '#8B8378', 0.3, false, 0.9 * sc);
    const hf = Math.atan(Math.tan(fovOf(f) * PI / 360) * 16 / 9);
    camIcon(ctx, X(c2.x), Y(c2.z), X(0.7), Y(0), '2', '#1C1915', hf, true, Math.hypot(0.7 - c2.x, c2.z) * sc * 1.15);
    ctx.strokeStyle = 'rgba(28,25,21,.35)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(c2.x), Y(c2.z), 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
  }, { aspect: 1.1 });
  const put = (x, z) => {
    x = clamp(x, -2.4, 2.4); z = clamp(z, -2.2, 2.2);
    if (Math.abs(x) < 0.55 && Math.abs(z) < 0.55) z = z < 0 ? -0.55 : 0.55;
    const dB = Math.hypot(x - 0.7, z); if (dB < 0.7) { x = 0.7 + (x - 0.7) / dB * 0.7; z = z / dB * 0.7; }
    c2 = { x, z }; plan.dirty = m2.dirty = mc.dirty = true; verdict();
  };
  const toW = e => { const b = plan.cv.getBoundingClientRect(); return [(e.clientX - b.left - map.W / 2) / map.sc, -(e.clientY - b.top - map.H / 2) / map.sc]; };
  plan.cv.tabIndex = 0; plan.cv.setAttribute('role', 'slider'); plan.cv.setAttribute('aria-label', '2 號機位置，用左右鍵轉');
  plan.cv.addEventListener('pointerdown', e => { drag = true; plan.cv.setPointerCapture(e.pointerId); put(...toW(e)); });
  plan.cv.addEventListener('pointermove', e => { if (drag) put(...toW(e)); });
  plan.cv.addEventListener('pointerup', () => { drag = false; });
  plan.cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); const a = Math.atan2(c2.z, c2.x - 0.7) + (e.key === 'ArrowLeft' ? 0.14 : -0.14), r = Math.hypot(c2.x - 0.7, c2.z); put(0.7 + Math.cos(a) * r, Math.sin(a) * r); } });
  const verdict = () => {
    const v = $('#s4-v');
    if (c2.z < -0.12) { v.className = 'verdict ok'; v.textContent = '✓ 同一邊：A 望右、B 望左，似對望，接得到。'; }
    else if (c2.z <= 0.12) { v.className = 'verdict mid'; v.textContent = '△ 正對條線：B 望住鏡頭，中性鏡頭，可以用嚟過線。'; }
    else { v.className = 'verdict no'; v.textContent = '✗ 越咗線：兩個人都望右，唔似對望，接唔到。'; }
  };
  $('#s4-f').oninput = e => { f = Number(e.target.value); $('#s4-fv').textContent = f + 'mm'; plan.dirty = m2.dirty = mc.dirty = true; };
  $('#s4-safe').onclick = () => put(-0.35, -1.1);
  $('#s4-cross').onclick = () => put(-0.35, 1.1);
  verdict();
}

/* 5 30 度法則 */
function initS5() {
  const PHI1 = 15, S = seatedPair(); let d = 10, size = 'mid', play = APP.anim, pt = 0;
  const c1 = () => camAroundB(PHI1, 'mid'), c2 = () => camAroundB(PHI1 + d, size);
  const mon = stage($('#s5-mon'), (ctx, W, H) => {
    const two = Math.floor(pt / 1.1) % 2 === 1;
    renderShot(ctx, W, H, two ? c2() : c1(), S, CLOCK);
    tag(ctx, two ? '鏡頭 2' : '鏡頭 1', 10, 10, { bg: two ? 'rgba(208,54,42,.85)' : 'rgba(15,13,11,.74)' });
  });
  mon.tick = dt => { if (play) pt += dt; mon.live = play; };
  const t1 = stage($('#s5-t1'), (ctx, W, H) => renderShot(ctx, W, H, c1(), S, 1.0, { look: { grain: 0.04, vig: 0.25 } }));
  const t2 = stage($('#s5-t2'), (ctx, W, H) => renderShot(ctx, W, H, c2(), S, 1.0, { look: { grain: 0.04, vig: 0.25 } }));
  let map = null, drag = false;
  const plan = stage($('#s5-plan'), (ctx, W, H) => {
    const cx = 0.05, cz = -1.0, sc = Math.min(W / 3.6, H / 3.0), X = x => W / 2 + (x - cx) * sc, Y = z => H / 2 - (z - cz) * sc; map = { sc, W, H, cx, cz };
    planBase(ctx, W, H, X, Y, sc, {});
    const hx = X(HEAD_B[0]), hy = Y(0), bad = d < 30 && size === 'mid';
    ctx.strokeStyle = '#B8AE9E'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy, SIZES[size].r * sc, PI, PI + PI * 0.62); ctx.stroke(); ctx.setLineDash([]);
    const a1 = PI + PHI1 * PI / 180, a2 = PI + (PHI1 + d) * PI / 180;
    ctx.fillStyle = bad ? 'rgba(208,54,42,.28)' : 'rgba(46,125,79,.22)'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.arc(hx, hy, 1.15 * sc, a1, a2); ctx.closePath(); ctx.fill();
    const pc = (phi, sz) => { const k = camAroundB(phi, sz); return [X(k.pos[0]), Y(k.pos[2])]; };
    const p1 = pc(PHI1, 'mid'), p2 = pc(PHI1 + d, size);
    camIcon(ctx, p1[0], p1[1], hx, hy, '1', '#8B8378', 0.3);
    camIcon(ctx, p2[0], p2[1], hx, hy, '2', '#1C1915', 0.3, true);
    ctx.font = '700 22px ' + FONT_SIGN; ctx.fillStyle = bad ? '#D0362A' : '#2E7D4F'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const am = PI + (PHI1 + d / 2) * PI / 180; ctx.fillText(d + '°', hx + Math.cos(am) * 0.75 * sc, hy + Math.sin(am) * 0.75 * sc);
  }, { aspect: 1.2 });
  const update = () => {
    $('#s5-ang').value = d; $('#s5-deg').textContent = d + '°'; const same = size === 'mid'; $('#s5-sz').textContent = same ? '一樣' : '唔同';
    seg3($('#s5-size'), size);
    const v = $('#s5-v');
    if (d < 30 && same) { v.className = 'verdict no'; v.textContent = '✗ 跳！兩格太似，好似菲林斷咗。'; }
    else if (d < 30) { v.className = 'verdict ok'; v.textContent = '✓ 角度冇乜變，但景別變咗，都算有新嘢。'; }
    else { v.className = 'verdict ok'; v.textContent = '✓ 夠 30 度：有新角度，順。'; }
    t2.dirty = plan.dirty = mon.dirty = true;
  };
  $('#s5-ang').oninput = e => { d = Number(e.target.value); update(); };
  $$('#s5-size button').forEach(b => b.onclick = () => { size = b.dataset.v; update(); SND.tick(); });
  $('#s5-play').onclick = () => { play = !play; $('#s5-play').textContent = play ? '暫停' : '▶ 播個 cut'; $('#s5-play').setAttribute('aria-pressed', play); };
  if (!play) { $('#s5-play').textContent = '▶ 播個 cut'; $('#s5-play').setAttribute('aria-pressed', 'false'); }
  const fromPtr = e => { const b = plan.cv.getBoundingClientRect(), x = (e.clientX - b.left - map.W / 2) / map.sc + map.cx, z = -(e.clientY - b.top - map.H / 2) / map.sc + map.cz; const phi = Math.atan2(-z, HEAD_B[0] - x) * 180 / PI; d = Math.round(clamp(phi - PHI1, 0, 90)); update(); };
  plan.cv.addEventListener('pointerdown', e => { drag = true; plan.cv.setPointerCapture(e.pointerId); fromPtr(e); });
  plan.cv.addEventListener('pointermove', e => { if (drag) fromPtr(e); });
  plan.cv.addEventListener('pointerup', () => { drag = false; });
  update();
  initVlog();
}

/* vlog 跳接 */
const VL = [{ t0: 0, t1: 1.4, s: '大家好！', talk: 1 }, { t0: 1.4, t1: 2.9, s: '今日想同大家講……', talk: 1 }, { t0: 2.9, t1: 4.5, s: '呃……', p: 1 }, { t0: 4.5, t1: 5.9, s: '點樣剪片', talk: 1 }, { t0: 5.9, t1: 7.7, s: '嗯……', p: 1 }, { t0: 7.7, t1: 9.1, s: '其實好簡單', talk: 1 }, { t0: 9.1, t1: 10.3, s: '……', p: 1 }, { t0: 10.3, t1: 12.0, s: '記得 like 同 subscribe！', talk: 1 }];
const VL_KEEP = VL.filter(v => !v.p), VL_CUT = VL_KEEP.reduce((s, v) => s + v.t1 - v.t0, 0);
function vlogMap(mode, pt) {
  if (mode === 'raw') return { raw: pt % 12, k: -1 };
  let t = pt % VL_CUT;
  for (let i = 0; i < VL_KEEP.length; i++) { const v = VL_KEEP[i], L = v.t1 - v.t0; if (t < L) return { raw: v.t0 + t, k: i }; t -= L; }
  return { raw: 11.9, k: VL_KEEP.length - 1 };
}
function renderVlog(ctx, W, H, raw, k) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E7D8C4'); g.addColorStop(1, '#CDBBA2'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.shadowColor = '#C77DFF'; ctx.shadowBlur = 16; ctx.fillStyle = '#E7B6FF'; ctx.fillRect(0, H * 0.08, W, 4); ctx.restore();
  ctx.fillStyle = '#8A6A4A'; ctx.fillRect(0, H * 0.3, W * 0.26, 6); ['#D0362A', '#2F5DB3', '#F4CB4E', '#2E6B57'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(4 + i * W * 0.05, H * 0.3 - H * (0.05 + (i % 2) * 0.015), W * 0.04, H * (0.05 + (i % 2) * 0.015)); });
  ctx.fillStyle = '#3E7C55'; ctx.beginPath(); ctx.ellipse(W * 0.9, H * 0.42, W * 0.12, H * 0.08, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7A5638'; ctx.fillRect(W * 0.84, H * 0.47, W * 0.12, H * 0.08);
  const seg = VL.find(v => raw >= v.t0 && raw < v.t1) || VL[VL.length - 1];
  const C = mkChar('C', { x: 0.035 * Math.sin(raw * 0.8), z: 0, yaw: PI, atTable: false, talk: seg.talk ? 1 : 0, smile: seg.talk ? 0.5 : 0.1 });
  C.lookAt = seg.p ? [-0.6, 1.95, -1.0] : [0, 1.55, -1.2];
  const g2 = Math.sin(raw * 3.1), g3 = Math.sin(raw * 2.3 + 1);
  C.handR = seg.p && seg.s === '嗯……' ? [-0.12, 1.62, -0.06] : [-0.19 + 0.04 * g2, 1.02 + 0.06 * g3, -0.3];
  C.handL = seg.talk ? [0.21 + 0.03 * g3, 1.05 + 0.05 * g2, -0.3] : null;
  const zoom = k >= 0 && k % 2 ? 0.8 : 1.0;
  const c = makeCam([0, 1.5, -1.25 * zoom], [0, 1.43, 0], 36, W, H);
  charParts(ctx, c, C, raw).all();
  filmLook(ctx, W, H, { grain: 0.05, vig: 0.2 });
  ctx.fillStyle = '#D0362A'; ctx.beginPath(); ctx.arc(18, 20, 6, 0, 7); ctx.fill();
  ctx.font = '700 13px ' + FONT_HK; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('REC', 30, 21);
  const fs = Math.max(16, Math.round(W / 13)); ctx.font = '900 ' + fs + 'px ' + FONT_HK; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.lineJoin = 'round';
  const words = seg.s.length > 9 ? [seg.s.slice(0, 7), seg.s.slice(7)] : [seg.s];
  words.forEach((w, i) => { const y = H * 0.82 + i * fs * 1.2; ctx.strokeText(w, W / 2, y); ctx.fillStyle = seg.p ? '#F4CB4E' : '#fff'; ctx.fillText(w, W / 2, y); });
  if (k >= 0) { ctx.font = '700 13px ' + FONT_HK; ctx.fillStyle = 'rgba(0,0,0,.6)'; rr(ctx, W - 74, 10, 64, 22, 6); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('片段 ' + (k + 1), W - 42, 21); }
}
function initVlog() {
  let mode = 'cut', pt = 0, play = APP.anim;
  const st = stage($('#s5-vlog'), (ctx, W, H) => { const m = vlogMap(mode, pt); renderVlog(ctx, W, H, m.raw, m.k); }, { aspect: 9 / 16 });
  st.tick = dt => { if (play) pt += dt; st.live = play; };
  const sync = () => { seg3($('#s5-vmode'), mode); $('#s5-dur-raw').style.fontWeight = mode === 'raw' ? '800' : '400'; $('#s5-dur-cut').style.color = mode === 'cut' ? 'var(--red)' : 'var(--muted)'; };
  $$('#s5-vmode button').forEach(b => b.onclick = () => { mode = b.dataset.v; pt = 0; play = true; st.dirty = true; sync(); SND.tick(); });
  $('#s5-dur-cut').textContent = '剪完 ' + VL_CUT.toFixed(1) + ' 秒';
  sync();
}

/* 6 搵錯 */
const QZ = [
  { a: { cam: CAM_CU_A }, b: { cam: CAM_CU_B }, ans: 'ok', why: '冇問題：對望剪接，A 望右、B 望左。' },
  { a: { cam: CAM_CU_A }, b: { cam: camAroundB(-30, 'close') }, ans: '180', why: '越咗線：第二部機過咗去，兩個人都望右，唔似對望。' },
  { a: { cam: camAroundB(15, 'mid') }, b: { cam: camAroundB(27, 'mid') }, ans: '30', why: '未夠 30 度：得 12 度，景別又一樣，好似跳咗一下。' },
  { a: { cam: { pos: [0.1, 1.45, -2.1], tgt: [0.62, 0.85, -0.2], fov: 42 }, act: [0.0, 0.55] }, b: { cam: camAroundB(60, 'mid'), act: [0.12, 1.0] }, ans: 'act', why: '動作接錯：第二個鏡頭由企返起身再坐多次（double action）。' },
  { a: { cam: camAroundB(20, 'wide') }, b: { cam: camAroundB(20, 'close') }, ans: 'ok', why: '冇問題：角度冇變，但由全景推到特寫，景別差好遠，有新嘢。' }
];
function quizScene(part, u) {
  const S = seatedPair();
  if (part.act) { const B = S.chars[1]; sitB(B, lerp(part.act[0], part.act[1], u)); B.lookAt = HEAD_A; if (B.sit <= 0.3) S.chairs.push(CH_B); }
  return S;
}
function initS6() {
  let qi = 0, pt = 0; const got = QZ.map(() => null), L = 1.5;
  $('#s6-nav').innerHTML = QZ.map((q, i) => '<button data-i="' + i + '" aria-label="第 ' + (i + 1) + ' 題">' + (i + 1) + '</button>').join('');
  const mon = stage($('#s6-mon'), (ctx, W, H) => {
    const q = QZ[qi];
    if (!APP.anim) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2 - 2, H); ctx.clip(); ctx.translate(-W / 4, 0); renderShot(ctx, W, H, q.a.cam, quizScene(q.a, 1), 1, { look: { grain: 0.05 } }); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2 + 2, 0, W / 2, H); ctx.clip(); ctx.translate(W / 4, 0); renderShot(ctx, W, H, q.b.cam, quizScene(q.b, 0), 1, { look: { grain: 0.05 } }); ctx.restore();
      ctx.fillStyle = '#D0362A'; ctx.fillRect(W / 2 - 2, 0, 4, H); tag(ctx, '鏡頭 1', 10, 10); tag(ctx, '鏡頭 2', W / 2 + 12, 10); return;
    }
    const ph = pt % (2 * L + 0.7), two = ph >= L, part = two ? q.b : q.a, u = clamp((two ? ph - L : ph) / L, 0, 1);
    renderShot(ctx, W, H, part.cam, quizScene(part, u), CLOCK);
    tag(ctx, two ? '鏡頭 2' : '鏡頭 1', 10, 10, { bg: two ? 'rgba(208,54,42,.85)' : 'rgba(15,13,11,.74)' });
    if (ph > 2 * L) { ctx.fillStyle = 'rgba(12,10,9,.55)'; ctx.fillRect(0, 0, W, H); }
  });
  mon.tick = dt => { pt += dt; mon.live = APP.anim; };
  const show = () => {
    $('#s6-q').textContent = '第 ' + (qi + 1) + ' 題：呢個 cut 有冇問題？';
    $$('#s6-nav button').forEach((b, i) => { b.setAttribute('aria-current', i === qi); b.classList.toggle('done-ok', got[i] === true); b.classList.toggle('done-no', got[i] === false); });
    const a = got[qi]; $$('#s6-opts button').forEach(b => { b.classList.remove('right', 'wrong'); b.disabled = a != null; if (a != null && b.dataset.v === QZ[qi].ans) b.classList.add('right'); });
    const fb = $('#s6-fb'); if (a == null) { fb.textContent = ''; fb.className = 'fb'; } else { fb.className = 'fb ' + (a ? 'ok' : 'no'); fb.textContent = (a ? '✓ ' : '✗ ') + QZ[qi].why; }
    const n = got.filter(x => x != null).length; $('#s6-score').textContent = n === QZ.length ? '總分 ' + got.filter(Boolean).length + '／' + QZ.length : '';
    pt = 0; mon.dirty = true;
  };
  $$('#s6-opts button').forEach(b => b.onclick = () => {
    const ok = b.dataset.v === QZ[qi].ans; got[qi] = ok; show(); if (!ok) b.classList.add('wrong'); (ok ? SND.ok : SND.no)();
  });
  $$('#s6-nav button').forEach(b => b.onclick = () => { qi = Number(b.dataset.i); show(); });
  $('#s6-next').onclick = () => { qi = (qi + 1) % QZ.length; show(); };
  show();
}

/* ===== 是日堂課 ===== */
function tagR(ctx, W, txt, y, o) {
  o = o || {}; const sz = o.size || Math.max(13, Math.min(18, Math.round(W / 40)));
  ctx.font = '700 ' + sz + 'px ' + FONT_HK; tag(ctx, txt, W - ctx.measureText(txt).width - 26, y, Object.assign({ size: sz }, o));
}
const FCOL = ['#1D1B19', '#2E6B57', '#7A3FA0'];
function fightFx(ctx, c, S, f, W, H) {
  const t = f.t, fx = S.fx;
  if (t > 1.53 && t < HIT + 0.04) {
    const a = prj(c, fx.fistC), b = prj(c, fightScene(Math.max(1.5, t - 0.12)).fx.fistC);
    if (a && b) {
      const dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy);
      if (L > 6) {
        const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, s = Math.max(4, c.F / Math.max(0.3, a[2]) * 0.045);
        ctx.save(); ctx.lineCap = 'round';
        for (const [o, w, al, k] of [[-1, 2, 0.5, 0.75], [0, 3, 0.85, 1.1], [1, 2, 0.5, 0.75]]) {
          ctx.strokeStyle = 'rgba(255,248,232,' + al + ')'; ctx.lineWidth = w;
          const ox = nx * o * s, oy = ny * o * s, st = s * 1.3;
          ctx.beginPath(); ctx.moveTo(a[0] - ux * st + ox, a[1] - uy * st + oy); ctx.lineTo(a[0] - ux * (st + L * k) + ox, a[1] - uy * (st + L * k) + oy); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
  const qF = prj(c, fx.fistF), qA = prj(c, fx.faceF);
  if (f.c > 0 && t >= HIT && t < HIT + 0.16 && qA) {
    const u = (t - HIT) / 0.16, s = c.F / qA[2] * 0.1, cx = qF ? qF[0] : qA[0], cy = qF ? qF[1] : qA[1];
    ctx.save(); ctx.strokeStyle = 'rgba(255,236,150,' + (1 - u).toFixed(2) + ')'; ctx.lineWidth = Math.max(2, s * 0.09); ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + 0.3, r0 = s * (0.55 + u * 0.6), r1 = s * (0.95 + u * 1.1); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
  }
  if (f.c === 0 && t > HIT - 0.06 && t < HIT + 0.75 && qF && qA) {
    const y = Math.min(qF[1], qA[1]) - 22;
    ctx.save(); ctx.strokeStyle = '#FF4B3E'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(qF[0], y + 12); ctx.lineTo(qF[0], y); ctx.lineTo(qA[0], y); ctx.lineTo(qA[0], y + 12); ctx.stroke(); ctx.restore();
    grease(ctx, '差 ' + Math.round(fx.gap * 100) + 'cm', Math.min(qF[0], qA[0]) - 10, y - 12, Math.max(18, Math.round(W / 26)), -0.05);
    banner(ctx, W, H, '穿崩！側面睇到拳頭冇掂到', 'rgba(208,54,42,.92)');
  }
}
function initLabA() {
  let mode = 'ok', p = 0, play = APP.anim, slow = false, flash = 0;
  const ed = () => FEDIT[mode], len = () => feditLen(ed()), now = () => feditAt(ed(), Math.min(p, len()));
  const mon = stage($('#la-mon'), (ctx, W, H) => {
    const f = now(), S = fightScene(f.t), c = renderShot(ctx, W, H, FCAM[f.c].cam(S), S, f.t);
    fightFx(ctx, c, S, f, W, H);
    tag(ctx, FCAM[f.c].name, 10, 10, { bg: f.c ? FCOL[f.c] : 'rgba(15,13,11,.74)' });
    let ty = 10;
    if (flash > 0) { tagR(ctx, W, '✂ CUT', ty, { bg: 'rgba(208,54,42,.92)' }); ty += 34; }
    if (mode === 'jc' && f.i === 2 && f.t < HIT + 0.25) tagR(ctx, W, '↺ 同一拳再打多次', ty, { bg: 'rgba(244,203,78,.96)', fg: '#1C1915' });
    if (!play && p === 0) veil(ctx, W, H, '撳「▶ 播放」');
  });
  mon.tick = dt => {
    if (play) {
      const prev = p, L = len(); p += dt * (slow ? 0.3 : 1);
      if (prev < L) {
        const a = feditAt(ed(), prev), b = feditAt(ed(), Math.min(p, L));
        if (b.i !== a.i) { flash = 0.5; SND.tick(); }
        if (b.i === a.i && a.t < 1.52 && b.t >= 1.52) SND.whoosh();
        if ((b.i === a.i && a.t < HIT && b.t >= HIT) || (b.i !== a.i && ed()[b.i][1] <= HIT && b.t >= HIT)) SND.thud();
      }
      if (p > L + 1.0) { p = 0; if (!APP.anim) { play = false; ui(); } }
      tl.dirty = plan.dirty = true;
    }
    if (flash > 0) flash -= dt * (slow ? 0.3 : 1);
    mon.live = play || flash > 0;
  };
  const tl = stage($('#la-tl'), (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const Lx = 52, R = W - 8, X = t => Lx + (R - Lx) * t / FIGHT_LEN, fs = Math.max(12, Math.min(14, Math.round(W / 50))), E = ed(), f = now();
    ctx.font = '700 ' + fs + 'px ' + FONT_HK; ctx.textBaseline = 'middle';
    const PH = [[0, 1.0, '企定', 'rgba(28,25,21,.07)'], [1.0, 1.5, '預備', 'rgba(244,203,78,.4)'], [1.5, HIT, '出拳', 'rgba(244,203,78,.9)'], [HIT, FIGHT_LEN, '反應', 'rgba(28,25,21,.07)']];
    for (const [a, b, lab, col] of PH) { ctx.fillStyle = col; rr(ctx, X(a) + 1, 2, X(b) - X(a) - 2, 22, 4); ctx.fill(); ctx.fillStyle = '#4A443C'; ctx.textAlign = 'center'; ctx.fillText(lab, (X(a) + X(b)) / 2, 13.5); }
    const RY = [32, 62, 92], RH = 22;
    for (let i = 0; i < 3; i++) {
      const y = RY[i]; ctx.fillStyle = '#4A443C'; ctx.textAlign = 'left'; ctx.fillText('鏡 ' + (i + 1), 2, y + RH / 2 + 1);
      ctx.fillStyle = 'rgba(28,25,21,.13)'; rr(ctx, X(0), y, X(FIGHT_LEN) - X(0), RH, 5); ctx.fill();
      for (const s of E) if (s[0] === i) { ctx.fillStyle = FCOL[i]; rr(ctx, X(s[1]), y, X(s[2]) - X(s[1]), RH, 5); ctx.fill(); }
    }
    if (mode === 'jc') {
      const a = 1.74, b = 2.14; ctx.save(); rr(ctx, X(a), RY[1] - 2, X(b) - X(a), RY[2] + RH - RY[1] + 4, 4); ctx.clip();
      ctx.strokeStyle = 'rgba(244,203,78,.95)'; ctx.lineWidth = 2.5; for (let x = X(a) - 60; x < X(b) + 10; x += 8) { ctx.beginPath(); ctx.moveTo(x, RY[2] + RH + 2); ctx.lineTo(x + 50, RY[1] - 2); ctx.stroke(); } ctx.restore();
    }
    ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(X(HIT), 2); ctx.lineTo(X(HIT), RY[2] + RH + 2); ctx.stroke(); ctx.setLineDash([]);
    for (let k = 1; k < E.length; k++) {
      const a = E[k - 1], b = E[k], x0 = X(a[2]), y0 = RY[a[0]] + RH / 2, x1 = X(b[1]), y1 = RY[b[0]] + RH / 2;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.fillStyle = '#D0362A'; for (const [x, y] of [[x0, y0], [x1, y1]]) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    }
    const px = X(f.t), py = RY[f.c]; ctx.fillStyle = '#D0362A'; ctx.beginPath(); ctx.moveTo(px, py - 1); ctx.lineTo(px - 6, py - 9); ctx.lineTo(px + 6, py - 9); ctx.fill();
    ctx.fillStyle = '#6F675D'; ctx.textAlign = 'left'; ctx.font = '500 ' + (fs - 1) + 'px ' + FONT_HK; ctx.fillText('淺色＝拍咗嘅片　深色＝剪接用咗　虛線＝中拳', Lx, RY[2] + RH + 14);
  }, { fixedH: 136 });
  const plan = stage($('#la-plan'), (ctx, W, H) => {
    const f = now(), S = fightScene(f.t), fx = S.fx;
    const cx = 1.82, cz = -0.08, sc = Math.min(W / 2.75, H / 3.25), X = x => W / 2 + (x - cx) * sc, Y = z => H / 2 - (z - cz) * sc;
    paperBg(ctx, W, H);
    const ly = Y(FPOS.A[1]);
    ctx.fillStyle = 'rgba(46,125,79,.10)'; ctx.fillRect(0, ly, W, H - ly); ctx.fillStyle = 'rgba(208,54,42,.07)'; ctx.fillRect(0, 0, W, ly);
    ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(W, ly); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = '700 13px ' + FONT_HK; ctx.textBaseline = 'top'; ctx.fillStyle = '#D0362A'; ctx.textAlign = 'right'; ctx.fillText('180 度線', W - 8, ly + 5);
    ctx.fillStyle = '#2E7D4F'; ctx.textAlign = 'left'; ctx.fillText('3 部機都企呢邊', 8, H - 22);
    FCAM.forEach((fc, i) => { const C = fc.cam(S), hf = Math.atan(Math.tan(C.fov * PI / 360) * 16 / 9), on = i === f.c; camIcon(ctx, X(C.pos[0]), Y(C.pos[2]), X(C.tgt[0]), Y(C.tgt[2]), String(i + 1), on ? '#1C1915' : '#A39A8C', hf, on, Math.min(1.3, Math.hypot(C.tgt[0] - C.pos[0], C.tgt[2] - C.pos[2])) * sc); });
    for (const ch of S.chars) {
      const x = X(ch.x), y = Y(ch.z), r = 0.15 * sc, dx = Math.sin(ch.yaw), dy = -Math.cos(ch.yaw);
      ctx.fillStyle = TAGCOL[ch.id]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + dx * r * 1.5, y + dy * r * 1.5); ctx.lineTo(x + dx * r * 0.7 - dy * r * 0.5, y + dy * r * 0.7 + dx * r * 0.5); ctx.lineTo(x + dx * r * 0.7 + dy * r * 0.5, y + dy * r * 0.7 - dx * r * 0.5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(r * 1.1) + 'px ' + FONT_SIGN; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch.id, x, y + 1);
    }
    ctx.fillStyle = '#EBC09C'; ctx.strokeStyle = '#1C1915'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X(fx.fistC[0]), Y(fx.fistC[2]), Math.max(4, 0.045 * sc), 0, 7); ctx.fill(); ctx.stroke();
    if (f.t > 1.9 && f.t < 2.6) {
      const a = X(fx.fistF[0]), b = X(fx.faceF[0]), y = Y(FPOS.A[1]) - 0.3 * sc;
      ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(a, y + 8); ctx.lineTo(a, y); ctx.lineTo(b, y); ctx.lineTo(b, y + 8); ctx.stroke();
      ctx.fillStyle = '#D0362A'; ctx.font = '700 14px ' + FONT_HK; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('其實差 ' + Math.round(fx.gap * 100) + 'cm', (a + b) / 2, y - 3);
    }
  }, { aspect: 1.2 });
  const VERD = {
    ok: ['ok', '✓ 第 1 刀喺出拳中間，第 2 刀喺中拳嗰下。觀眾跟住個拳頭，冇覺得換咗鏡。'],
    one: ['no', '✗ 一鏡到底：側面睇得出拳頭冇掂到塊面。所以打戲要剪。'],
    jc: ['mid', '↺ 專登重複：同一拳喺兩個角度各打一次，即係成龍式強調。用得太多就似剪錯。']
  };
  const ui = () => {
    seg3($('#la-mode'), mode); const v = $('#la-v'); v.className = 'verdict ' + VERD[mode][0]; v.textContent = VERD[mode][1];
    $('#la-play').textContent = play ? '暫停' : '▶ 播放'; $('#la-play').setAttribute('aria-pressed', play);
    $('#la-slow').setAttribute('aria-pressed', slow);
  };
  $$('#la-mode button').forEach(b => b.onclick = () => { mode = b.dataset.v; p = 0; play = true; flash = 0; SND.tick(); ui(); mon.dirty = tl.dirty = plan.dirty = true; });
  $('#la-play').onclick = () => { play = !play; if (play && p >= len()) p = 0; ui(); mon.dirty = true; };
  $('#la-slow').onclick = () => { slow = !slow; ui(); };
  $('#la-mon').addEventListener('click', () => { if (!play) { play = true; ui(); } });
  window.LAB_A = (m, q) => { mode = m; p = q; play = false; flash = 0; ui(); mon.dirty = tl.dirty = plan.dirty = true; };
  ui();
}

function drawSlate(ctx, W, H, r, n) {
  if (r < -0.95 || r > 0.55) return;
  const up = r < -0.55 ? easeIO(seg(r, -0.95, -0.55)) : r < 0.2 ? 1 : 1 - easeIO(seg(r, 0.2, 0.55));
  const w = Math.min(W * 0.42, H * 0.6), h = w * 0.6, sh = h * 0.2, x = W * 0.5, y = H + h * 0.8 - up * (h * 1.3 + H * 0.08);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06);
  ctx.fillStyle = '#26232B'; rr(ctx, -w / 2, -h / 2, w, h, w * 0.03); ctx.fill();
  ctx.strokeStyle = 'rgba(246,243,236,.5)'; ctx.lineWidth = Math.max(1, w * 0.006);
  ctx.beginPath(); ctx.moveTo(-w * 0.46, -h * 0.02); ctx.lineTo(w * 0.46, -h * 0.02); ctx.moveTo(-w * 0.46, h * 0.2); ctx.lineTo(w * 0.46, h * 0.2); ctx.moveTo(0, -h * 0.02); ctx.lineTo(0, h * 0.2); ctx.stroke();
  ctx.fillStyle = '#F6F3EC'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = '700 ' + Math.max(7, Math.round(h * 0.14)) + 'px ' + FONT_SIGN; ctx.fillText('CONTINUITY DINER', -w * 0.45, -h * 0.25);
  ctx.font = '700 ' + Math.max(6, Math.round(h * 0.12)) + 'px ' + FONT_SIGN; ctx.fillText('SCENE 1', -w * 0.45, h * 0.09); ctx.fillText('TAKE 3', w * 0.04, h * 0.09);
  ctx.font = '700 ' + Math.max(8, Math.round(h * 0.18)) + 'px ' + FONT_SIGN; ctx.fillStyle = '#F4CB4E'; ctx.fillText('CAM ' + n, -w * 0.45, h * 0.34);
  const stripes = () => { for (let k = -1; k < 8; k++) { ctx.fillStyle = k % 2 ? '#F6F3EC' : '#141217'; const x0 = k * w / 7; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + w / 7, 0); ctx.lineTo(x0 + w / 7 - sh * 0.7, sh); ctx.lineTo(x0 - sh * 0.7, sh); ctx.closePath(); ctx.fill(); } };
  ctx.save(); ctx.translate(-w / 2, -h / 2 - sh); ctx.beginPath(); ctx.rect(0, 0, w, sh); ctx.clip(); stripes(); ctx.restore();
  const a = r < -0.14 ? -0.55 : r < 0 ? -0.55 * (1 - Math.pow(seg(r, -0.14, 0), 2)) : 0;
  ctx.save(); ctx.translate(-w / 2, -h / 2 - sh); ctx.rotate(a); ctx.translate(0, -sh * 1.04); ctx.beginPath(); ctx.rect(0, 0, w, sh); ctx.clip(); stripes(); ctx.restore();
  ctx.restore();
  if (r >= 0 && r < 0.16) grease(ctx, '啪！', x + w * 0.22, y - h * 0.95, Math.max(18, Math.round(h * 0.42)), -0.12);
}
function initLabB() {
  const LEN = MREC.map(m => m.e - m.s), PC = Math.max(...MREC.map(m => -m.s)), SYNC = MREC.map(m => PC + m.s), PM = 13.4;
  let pos = [0, 0, 0], anim = null, crossed = false, cur = 0, p = 1.65, playing = false, rec = false, edit = [{ p: 0, c: 0 }], recEnd = 0, warn = null, shown = 0;
  const camOf = i => i === 2 && crossed ? MCAM3X : MCAM[i].cam;
  const rAt = (i, q) => MREC[i].s + (q - pos[i]);
  const inClip = (i, q) => q >= pos[i] - 1e-6 && q <= pos[i] + LEN[i] + 1e-6;
  const range = () => [Math.max(...pos), Math.min(...pos.map((q, i) => q + LEN[i]))];
  const clapP = i => pos[i] - MREC[i].s;
  const synced = () => { const c = [0, 1, 2].map(clapP); return Math.max(...c) - Math.min(...c) < 0.04; };
  const progCam = q => { let c = edit[0].c; for (const e of edit) if (e.p <= q + 1e-6) c = e.c; return c; };
  const showCam = () => playing && !rec ? progCam(p) : cur;
  const tcode = s => { s = Math.max(0, s); const m = Math.floor(s / 60), x = s - m * 60; return m + ':' + (x < 10 ? '0' : '') + x.toFixed(1); };
  const drawAngle = (ctx, W, H, i, big) => {
    if (!inClip(i, p)) {
      ctx.fillStyle = '#0E0C12'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#8A8296'; ctx.font = '700 ' + Math.max(12, Math.round(W / 22)) + 'px ' + FONT_HK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText((i + 1) + ' 號機' + (p < pos[i] ? '未開機' : '熄咗機'), W / 2, H / 2); return;
    }
    const r = rAt(i, p);
    renderShot(ctx, W, H, camOf(i), mScene(r), MT0 + r, big ? { labels: crossed, gaze: crossed } : { look: { grain: 0.05, vig: 0.3 } });
    drawSlate(ctx, W, H, r, i + 1);
  };
  const prog = stage($('#lb-prog'), (ctx, W, H) => {
    const c = showCam(); drawAngle(ctx, W, H, c, true);
    tag(ctx, (c + 1) + ' 號機・' + MCAM[c].name, 10, 10, { bg: c ? MCAM[c].col : 'rgba(15,13,11,.8)' });
    if (playing) tagR(ctx, W, rec ? '● 剪緊' : '▶ 睇返你剪嘅', 10, { bg: rec ? 'rgba(208,54,42,.92)' : 'rgba(46,107,87,.92)' });
    if (warn) banner(ctx, W, H, warn.txt, 'rgba(208,54,42,.92)');
  });
  const tiles = [0, 1, 2].map(i => stage($('#lb-a' + i), (ctx, W, H) => {
    drawAngle(ctx, W, H, i, false);
    if (inClip(i, p)) { ctx.fillStyle = '#FF3B3B'; ctx.beginPath(); ctx.arc(12, H - 12, 4.5, 0, 7); ctx.fill(); ctx.font = '700 12px ' + FONT_SIGN; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(tcode(p - pos[i]), 21, H - 12); }
  }));
  const TH = {};
  const thumb = (i, r) => {
    const k = Math.round(clamp(r, MREC[i].s, MREC[i].e)), key = i + ':' + k + (i === 2 && crossed ? 'x' : '');
    if (TH[key]) return TH[key];
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 54;
    try { renderShot(cv.getContext('2d'), 96, 54, camOf(i), mScene(k), MT0 + k, { look: false }); } catch (e) { }
    return (TH[key] = cv);
  };
  let geo = null;
  const cuts = () => {
    const out = [];
    for (let k = 1; k < edit.length; k++) {
      const a = edit[k - 1].c, b = edit[k].c, q = edit[k].p; if (a === b) continue;
      out.push({ q, a, b, j: inClip(a, q) && inClip(b, q) ? rAt(b, q) - rAt(a, q) : 0, x: crossed && (a === 2 || b === 2) });
    }
    return out;
  };
  const tl = stage($('#lb-tl'), (ctx, W, H) => {
    ctx.clearRect(0, 0, W, H);
    const Lx = 64, R = W - 8, X = q => Lx + (R - Lx) * q / PM, Q = x => (x - Lx) / (R - Lx) * PM, fs = Math.max(11, Math.min(13, Math.round(W / 64)));
    const RY = [26, 72, 118], RH = 40, CY = 166, ok = synced(); geo = { Lx, R, RY, RH, CY };
    ctx.font = '600 ' + fs + 'px ' + FONT_SIGN; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillStyle = '#6F675D'; ctx.strokeStyle = '#B8AE9E'; ctx.lineWidth = 1;
    for (let s = 0; s <= PM; s++) { const x = X(s); ctx.beginPath(); ctx.moveTo(x, 15); ctx.lineTo(x, s % 2 ? 19 : 23); ctx.stroke(); if (s % 2 === 0) ctx.fillText(s + 's', x, 7); }
    for (let i = 0; i < 3; i++) {
      const y = RY[i], x0 = X(pos[i]), x1 = X(pos[i] + LEN[i]), th = 22, tw = th * 16 / 9;
      ctx.font = '700 ' + fs + 'px ' + FONT_HK; ctx.textAlign = 'left'; ctx.fillStyle = '#1C1915'; ctx.fillText((i + 1) + ' 號機', 2, y + 12);
      ctx.fillStyle = '#6F675D'; ctx.fillText(MCAM[i].name, 2, y + 29);
      ctx.save(); rr(ctx, x0, y, x1 - x0, RH, 5); ctx.clip();
      ctx.fillStyle = '#2B2825'; ctx.fillRect(x0, y, x1 - x0, RH);
      for (let x = x0; x < x1; x += tw) ctx.drawImage(thumb(i, rAt(i, Q(x + tw / 2))), x, y, tw, th);
      ctx.fillStyle = 'rgba(150,232,200,.9)'; const wy = y + th + (RH - th) / 2, wh = (RH - th - 3) / 2;
      for (let x = Math.ceil(x0); x < x1; x++) { const a = mAmp(rAt(i, Q(x))); ctx.fillRect(x, wy - a * wh, 1, Math.max(1, a * wh * 2)); }
      ctx.restore();
      ctx.strokeStyle = MCAM[i].col; ctx.lineWidth = 2.5; rr(ctx, x0, y, x1 - x0, RH, 5); ctx.stroke();
      const cxp = X(clapP(i)), col = ok ? '#2E7D4F' : '#D0362A';
      ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cxp, y - 2); ctx.lineTo(cxp, y + RH + 2); ctx.stroke();
      ctx.fillStyle = col; rr(ctx, cxp + 2, y + 2, fs * 1.4 + 6, fs + 6, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 ' + fs + 'px ' + FONT_HK; ctx.textAlign = 'left'; ctx.fillText('啪', cxp + 5, y + 5 + fs / 2);
    }
    if (ok) { const x = X(clapP(0)); ctx.font = '700 ' + fs + 'px ' + FONT_HK; const w = ctx.measureText('✓ 對齊咗').width + 12; ctx.fillStyle = '#2E7D4F'; rr(ctx, x - w / 2, 0, w, 17, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('✓ 對齊咗', x, 9); }
    ctx.font = '700 ' + fs + 'px ' + FONT_HK; ctx.textAlign = 'left'; ctx.fillStyle = '#1C1915'; ctx.fillText('剪接', 2, CY + 11);
    ctx.fillStyle = 'rgba(28,25,21,.08)'; rr(ctx, Lx, CY, R - Lx, 22, 4); ctx.fill();
    const end = playing && rec ? p : recEnd;
    for (let k = 0; k < edit.length; k++) {
      const a = edit[k].p, b = Math.min(end, k + 1 < edit.length ? edit[k + 1].p : end); if (b <= a) continue;
      ctx.fillStyle = MCAM[edit[k].c].col; rr(ctx, X(a), CY, Math.max(1, X(b) - X(a)), 22, 4); ctx.fill();
      if (X(b) - X(a) > 14) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(String(edit[k].c + 1), (X(a) + X(b)) / 2, CY + 11); }
    }
    for (const c of cuts()) if (Math.abs(c.j) > 0.05 || c.x) { ctx.fillStyle = '#D0362A'; ctx.beginPath(); ctx.moveTo(X(c.q), CY - 1); ctx.lineTo(X(c.q) - 5, CY - 8); ctx.lineTo(X(c.q) + 5, CY - 8); ctx.fill(); }
    ctx.strokeStyle = '#D0362A'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(p), 13); ctx.lineTo(X(p), CY + 24); ctx.stroke();
    ctx.fillStyle = '#D0362A'; ctx.beginPath(); ctx.moveTo(X(p), 19); ctx.lineTo(X(p) - 6, 11); ctx.lineTo(X(p) + 6, 11); ctx.fill();
  }, { fixedH: 192 });
  const plan = stage($('#lb-plan'), (ctx, W, H) => {
    const cz = -0.72, sc = Math.min(W / 2.9, H / 3.7), X = x => W / 2 + x * sc, Y = z => H / 2 - (z - cz) * sc;
    planBase(ctx, W, H, X, Y, sc, { halves: true });
    for (let i = 0; i < 3; i++) {
      const C = camOf(i), hf = Math.atan(Math.tan(C.fov * PI / 360) * 16 / 9), on = i === showCam();
      camIcon(ctx, X(C.pos[0]), Y(C.pos[2]), X(C.tgt[0]), Y(C.tgt[2]), String(i + 1), on ? '#1C1915' : i === 2 && crossed ? '#D0362A' : '#A39A8C', hf, on, Math.hypot(C.tgt[0] - C.pos[0], C.tgt[2] - C.pos[2]) * sc * 0.92);
    }
  }, { aspect: 0.95 });
  const dirty = () => { prog.dirty = tl.dirty = plan.dirty = true; tiles.forEach(s => s.dirty = true); };
  const verdict = () => {
    const v = $('#lb-v'), cs = cuts();
    if (!cs.length) {
      v.className = 'verdict' + (synced() ? ' ok' : ' mid');
      v.textContent = synced() ? '✓ 已經 sync：3 個「啪」對齊咗。撳「② 播放＋剪」，邊睇邊撳 1、2、3。' : '3 條片未對齊：每部機開機時間唔同，「啪」唔喺同一位。可以先試吓直接剪。';
      return;
    }
    const J = cs.filter(c => Math.abs(c.j) > 0.05), Xc = cs.filter(c => c.x);
    if (!J.length && !Xc.length) { v.className = 'verdict ok'; v.textContent = '✓ 剪咗 ' + cs.length + ' 刀，刀刀都接得：時間對齊，3 部機又喺同一邊。'; return; }
    v.className = 'verdict no';
    v.textContent = (J.length ? '✗ ' + J.length + ' 刀時間跳咗（最多 ' + Math.max(...J.map(c => Math.abs(c.j))).toFixed(1) + ' 秒）：未 sync。' : '') + (Xc.length ? '✗ ' + Xc.length + ' 刀用咗過咗線嘅 3 號機：A、B 都望右。' : '');
  };
  const ui = () => {
    $$('#lb .ang').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.c) === showCam()));
    $('#lb-rec').textContent = playing && rec ? '■ 停' : '② ▶ 播放＋剪';
    $('#lb-replay').textContent = playing && !rec ? '■ 停' : '▶ 睇返你剪嘅';
    $('#lb-replay').disabled = !(edit.length > 1 || recEnd > edit[0].p + 0.5) && !playing;
    $('#lb-cross').setAttribute('aria-pressed', crossed);
    $('#lb-sync').textContent = synced() ? '✓ 已經 sync' : '① Sync：對齊「啪」';
  };
  const stop = () => { playing = false; if (rec) { rec = false; recEnd = p; } verdict(); ui(); dirty(); };
  prog.tick = dt => {
    if (anim) { anim.u = Math.min(1, anim.u + dt / 0.8); const e = easeIO(anim.u); pos = anim.from.map((v, i) => lerp(v, anim.to[i], e)); p = lerp(anim.p0, clapP(0) + 0.03, e); if (anim.u >= 1) { anim = null; verdict(); ui(); } dirty(); }
    if (playing) {
      const prev = p, c = showCam(); p += dt;
      if (inClip(c, p) && rAt(c, prev) < 0 && rAt(c, p) >= 0) SND.clap();
      const endP = rec ? range()[1] : recEnd;
      if (p >= endP) { p = endP; stop(); }
      if (showCam() !== shown) { shown = showCam(); ui(); }
      dirty();
    }
    if (warn) { warn.t -= dt; if (warn.t <= 0) { warn = null; prog.dirty = true; } }
    prog.live = playing || !!anim || !!warn;
  };
  const sw = i => {
    if (playing && !rec) return;
    if (playing && rec) {
      if (i === cur) return;
      const a = cur; cur = i; edit.push({ p, c: i }); SND.tick();
      const j = inClip(a, p) && inClip(i, p) ? rAt(i, p) - rAt(a, p) : 0;
      if (Math.abs(j) > 0.05) warn = { t: 1.4, txt: '⤼ 時間跳咗 ' + Math.abs(j).toFixed(1) + ' 秒' };
      else if (crossed && (a === 2 || i === 2)) warn = { t: 1.4, txt: '✗ 過咗線：A、B 都望右' };
    } else { cur = i; if (edit.length === 1) edit = [{ p: edit[0].p, c: i }]; SND.tick(); }
    shown = showCam(); ui(); dirty();
  };
  $$('#lb .ang').forEach(b => b.onclick = () => sw(Number(b.dataset.c)));
  document.addEventListener('keydown', e => {
    if (!prog.vis || (e.target && e.target.closest && e.target.closest('input,textarea,select'))) return;
    if (e.key === '1' || e.key === '2' || e.key === '3') { e.preventDefault(); sw(Number(e.key) - 1); }
  });
  $('#lb-sync').onclick = () => { if (synced() || playing) return; anim = { u: 0, from: pos.slice(), to: SYNC.slice(), p0: p }; edit = [{ p: 0, c: cur }]; recEnd = 0; SND.tick(); ui(); };
  $('#lb-rec').onclick = () => {
    if (playing) { stop(); return; }
    p = range()[0]; edit = [{ p, c: cur }]; recEnd = p; warn = null; playing = rec = true; shown = cur; ui(); dirty();
    const v = $('#lb-v'); v.className = 'verdict mid'; v.textContent = '● 剪緊：撳 1、2、3（或者撳右邊畫面）轉機。';
  };
  $('#lb-replay').onclick = () => {
    if (playing) { stop(); return; }
    if (!(recEnd > edit[0].p + 0.1)) return;
    p = edit[0].p; playing = true; rec = false; warn = null; shown = showCam(); ui(); dirty();
  };
  $('#lb-reset').onclick = () => { pos = [0, 0, 0]; anim = null; crossed = false; cur = 0; p = 1.65; playing = rec = false; edit = [{ p: 0, c: 0 }]; recEnd = 0; warn = null; shown = 0; verdict(); ui(); dirty(); };
  $('#lb-cross').onclick = () => { crossed = !crossed; verdict(); ui(); dirty(); SND.tick(); };
  let drag = null;
  const qOf = e => { const b = tl.cv.getBoundingClientRect(); return [(e.clientX - b.left - geo.Lx) / (geo.R - geo.Lx) * PM, e.clientY - b.top]; };
  tl.cv.addEventListener('pointerdown', e => {
    if (!geo || playing || anim) return; const [q, y] = qOf(e), i = geo.RY.findIndex(ry => y >= ry - 3 && y <= ry + geo.RH + 3);
    if (i >= 0 && q >= pos[i] && q <= pos[i] + LEN[i]) { drag = { i, q0: q, p0: pos[i] }; tl.cv.setPointerCapture(e.pointerId); }
    else { p = clamp(q, 0, PM); drag = { scrub: true }; tl.cv.setPointerCapture(e.pointerId); dirty(); }
  });
  tl.cv.addEventListener('pointermove', e => {
    if (!drag) return; const [q] = qOf(e);
    if (drag.scrub) { p = clamp(q, 0, PM); dirty(); return; }
    let np = clamp(drag.p0 + q - drag.q0, 0, PM - LEN[drag.i]);
    for (let j = 0; j < 3; j++) if (j !== drag.i) { const want = clapP(j) + MREC[drag.i].s; if (Math.abs(np - want) < 0.2) np = want; }
    pos[drag.i] = np; edit = [{ p: 0, c: cur }]; recEnd = 0; verdict(); ui(); dirty();
  });
  tl.cv.addEventListener('pointerup', () => { drag = null; });
  verdict(); ui();
}

function boot() {
  buildDecals(); setupTop();
  for (const f of [initS1, initChase, initS2, initS3, initS4, initS5, initS6, initLabA, initLabB]) { try { f(); } catch (e) { console.error('init', f.name, e); } }
  requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildDecals(); dirtyAll(); });
}
boot();

