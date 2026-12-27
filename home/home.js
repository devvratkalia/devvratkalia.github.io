/* Scroll drives everything here: which app is on stage, the page colour, and each drawing. */
(() => {
  const reel = document.querySelector('.reel'), scenes = [...reel.querySelectorAll('.scene')], n = scenes.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const FONT = '"Instrument Sans", system-ui, sans-serif';
  const say = (c, t, x, y, size, align = 'left', weight = 600) => { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.fillText(t, x, y); };
  const line = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };

  const draw = {
    // First Fresnel zone, F1 = 17.32 * sqrt(d1*d2 / (f*D)), with earth bulge at K = 4/3. Masts rise until 60% is clear.
    rf(c, w, h, t, ink) {
      const D = 7.1, f = 5.8, mast = mix(8, 22.5, ease(.12, .8, t)), fs = clamp(w / 38, 12, 17);
      const ground = d => 9 + 15 * Math.exp(-(((d - 3.9) / 1.05) ** 2)) + 6 * Math.exp(-(((d - 1.9) / .7) ** 2)) + 1.6 * Math.sin(d * 3.1);
      const X = d => w * .06 + d / D * w * .88, Y = m => h * .86 - m * h * .0168;
      const a = ground(0) + mast, b = ground(D) + mast, los = d => mix(a, b, d / D);
      const F = d => 17.32 * Math.sqrt(Math.max(0, d * (D - d)) / (f * D)), bulge = d => d * (D - d) / (12.74 * 4 / 3);
      let worst = 9, at = 0; const S = 90;
      for (let i = 4; i <= S - 4; i++) { const d = D * i / S, r = (los(d) - ground(d) - bulge(d)) / F(d); if (r < worst) { worst = r; at = d; } }
      const ok = worst >= .6;
      const zone = k => { c.beginPath(); for (let i = 0; i <= S; i++) { const d = D * i / S; c.lineTo(X(d), Y(los(d) + F(d) * k)); } for (let i = S; i >= 0; i--) { const d = D * i / S; c.lineTo(X(d), Y(los(d) - F(d) * k)); } c.closePath(); };
      c.fillStyle = ok ? 'rgba(98,224,178,.22)' : 'rgba(255,150,92,.25)'; zone(1); c.fill();
      c.fillStyle = ok ? 'rgba(98,224,178,.35)' : 'rgba(255,150,92,.4)'; zone(.6); c.fill();
      c.fillStyle = '#34587c'; c.beginPath(); c.moveTo(X(0) - w * .06, h);
      for (let i = 0; i <= S; i++) { const d = D * i / S; if (!i) c.lineTo(X(0) - w * .06, Y(ground(0))); c.lineTo(X(d), Y(ground(d) + bulge(d))); }
      c.lineTo(w, Y(ground(D))); c.lineTo(w, h); c.fill();
      c.strokeStyle = ink; c.lineWidth = 3; line(c, [[X(0), Y(ground(0))], [X(0), Y(a)]]); line(c, [[X(D), Y(ground(D))], [X(D), Y(b)]]);
      c.lineWidth = 1.5; line(c, [[X(0), Y(a)], [X(D), Y(b)]]);
      c.setLineDash([4, 5]); line(c, [[X(at), Y(los(at))], [X(at), Y(ground(at) + bulge(at))]]); c.setLineDash([]);
      c.fillStyle = ink; say(c, `${Math.round(mast)} m masts`, X(0), Y(a) - 14, fs); say(c, '7.1 km at 5.8 GHz', X(D), Y(b) - 14, fs, 'right', 500);
      c.fillStyle = ok ? '#7ff0c4' : '#ffb287'; say(c, ok ? 'Clear link' : 'Blocked', w / 2, h * .06, fs * 1.9, 'center', 700);
      say(c, `${Math.max(0, Math.round(worst * 100))}% of the zone is free. It needs 60%.`, w / 2, h * .06 + fs * 1.7, fs, 'center', 500);
    },
    // A week of three meals, portions added up from the people at the table.
    mealy(c, w, h, t, ink) {
      const fs = clamp(w / 38, 12, 17), left = Math.max(w * .15, 66), gw = (w - left) / 7, top = h * .3, gh = (h * .94 - top) / 3, full = t * 30 - 3;
      const eat = 1 + ease(.1, .2, t) + .6 * ease(.3, .4, t), P = [['Anita', 1, 0], ['Harish', 1, .1], ['Kiran, a child', .6, .3]];
      let x = 0; c.fillStyle = ink;
      P.forEach(([name, s, when]) => { const k = when ? ease(when, when + .1, t) : 1; c.globalAlpha = .25 + .75 * k; say(c, name, x, h * .06, fs); say(c, k > .5 ? `${s} serving` : 'not home yet', x, h * .06 + fs * 1.35, fs * .9, 'left', 500); x += w / 3.1; });
      c.globalAlpha = 1; say(c, `${eat.toFixed(1)} servings, 21 meals`, 0, h * .21, fs * 1.7, 'left', 700);
      ['Breakfast', 'Lunch', 'Dinner'].forEach((m, r) => { say(c, m, 0, top + gh * (r + .55), fs * .85, 'left', 500); });
      const tone = ['#e2574c', '#f2a93b', '#7a9e4b', '#b5495b', '#d98046', '#5f8f7a'];
      for (let d = 0; d < 7; d++) for (let r = 0; r < 3; r++) {
        const i = d * 3 + r, k = ease(0, 1.6, full - i), cx = left + gw * (d + .5), cy = top + gh * (r + .5), R = Math.min(gw, gh) * .42, swap = i === 10 ? ease(.86, .96, t) : 0;
        c.fillStyle = 'rgba(60,18,22,.1)'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
        if (k > 0) { c.fillStyle = tone[(i * 5 + d + (swap > .5 ? 2 : 0)) % 6]; c.beginPath(); c.arc(cx, cy, R * .78 * k * (1 - .9 * Math.sin(Math.PI * swap)), 0, 7); c.fill(); }
      }
    },
    // The alarm's noise dies down only as the answer goes in.
    alarmx(c, w, h, t, ink) {
      const cx = w / 2, cy = h * .5, R = Math.min(w, h) * .47, typed = t < .38 ? '' : t < .56 ? '5' : '54', quiet = ease(.58, .74, t), loud = 1 - quiet;
      for (let i = 0; i < 9; i++) {
        const base = R * (.42 + i * .072), amp = R * .05 * loud * (1 + i * .12);
        c.strokeStyle = `rgba(154,165,255,${(.85 - i * .075) * (1 - .75 * quiet)})`; c.lineWidth = 2.5; c.beginPath();
        for (let a = 0; a <= 180; a++) { const g = a / 180 * Math.PI * 2, r = base + amp * Math.sin(g * (11 + i) + t * 60 + i); c.lineTo(cx + Math.cos(g) * r, cy + Math.sin(g) * r); }
        c.closePath(); c.stroke();
      }
      const fs = R * .17; c.fillStyle = ink; say(c, '87 − 33', cx, cy - fs * .35, fs, 'center', 600);
      c.fillStyle = quiet > .5 ? '#ffd27a' : '#9aa5ff'; say(c, typed || '?', cx, cy + fs * 1.05, fs * 1.35, 'center', 700);
      c.fillStyle = ink; say(c, quiet > .5 ? 'Quiet. You’re up.' : 'Still ringing', cx, h - 6, clamp(w / 34, 13, 18), 'center', 600);
    },
    // A height field turned by scroll. Partway along the trail GPS stops and counted steps carry on.
    trekker(c, w, h, t, ink) {
      const N = 34, yaw = mix(-.75, .55, t), tilt = .56, s = Math.min(w * .47, h * .7);
      const H = (x, y) => .72 * Math.exp(-Math.sqrt((x - .1) ** 2 + (y + .12) ** 2 + .004) * 3.3) + .27 * Math.exp(-((x + .5) ** 2 + (y - .3) ** 2) * 9) + .2 * Math.exp(-((x - .6) ** 2 + (y - .35) ** 2) * 11) + .025 * Math.sin(x * 13 + y * 5) + .02 * Math.cos(y * 17 - x * 6);
      const P = (x, y, up = 0) => { const X = x * Math.cos(yaw) - y * Math.sin(yaw), Y = x * Math.sin(yaw) + y * Math.cos(yaw), k = 1 / (1 - Y * .22); return [w / 2 + X * s * .74 * k, h * .56 + Y * s * .74 * tilt * k - (H(x, y) + up) * s * 1.15 * k]; };
      c.lineWidth = 1.3; c.lineJoin = 'round';
      for (let j = 0; j <= N; j++) { const a = [], b = [], v = j / N * 2 - 1; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1; a.push(P(u, v)); b.push(P(v, u)); } c.strokeStyle = 'rgba(22,32,8,.42)'; line(c, a); c.strokeStyle = 'rgba(22,32,8,.2)'; line(c, b); }
      const trail = k => [mix(-.85, .1, k) + .13 * Math.sin(k * 7), mix(.85, -.12, k) + .1 * Math.sin(k * 5 + 1) * (1 - k)], go = ease(.08, .9, t), lost = .55, A = [], B = [];
      for (let i = 0; i <= 80; i++) { const k = i / 80; if (k > go) break; (k <= lost ? A : B).push(P(...trail(k), .012)); }
      c.lineCap = 'round'; c.strokeStyle = '#10210a'; c.lineWidth = 5; if (A.length > 1) line(c, A);
      if (B.length > 1) { c.strokeStyle = '#c22f16'; c.setLineDash([1, 10]); line(c, [A[A.length - 1], ...B]); c.setLineDash([]); }
      const me = P(...trail(go), .012); c.fillStyle = go > lost ? '#c22f16' : '#10210a'; c.beginPath(); c.arc(me[0], me[1], 9, 0, 7); c.fill();
      const fs = clamp(w / 36, 13, 18); c.fillStyle = ink; say(c, go > lost ? 'No GPS. Counting your steps.' : 'GPS on', w / 2, h - 6, fs, 'center', 650);
    },
    // A jointed figure on hands and knees reaching into bird dog, seen from all round.
    backform(c, w, h, t, ink) {
      const k = ease(.18, .62, t), yaw = mix(-.35, Math.PI * 1.35, t), s = Math.min(w / 3.7, h / 1.6);
      const J = { head: [.78, .8, 0], neck: [.56, .72, 0], hip: [-.42, .7, 0], sL: [.5, .7, .17], sR: [.5, .7, -.17], hL: [-.42, .68, .13], hR: [-.42, .68, -.13], haR: [.5, 0, -.17], kL: [-.42, 0, .13], fL: [-.92, .02, .13] };
      const arm = mix(-Math.PI / 2, .08, k); J.haL = [.5 + .68 * Math.cos(arm), .7 + .68 * Math.sin(arm), .17];
      const a = -Math.PI / 2 - (Math.PI / 2 + .04) * k, sh = mix(Math.PI, Math.PI - .04, k);
      J.kR = [-.42 + .67 * Math.cos(a), .68 + .67 * Math.sin(a), -.13]; J.fR = [J.kR[0] + .5 * Math.cos(sh), J.kR[1] + .5 * Math.sin(sh), -.13];
      const V = p => { const x = p[0] * Math.cos(yaw) - p[2] * Math.sin(yaw), z = p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw), q = 1 / (1 + z * .16); return [w / 2 + x * s * q, h * .72 - (p[1] - z * .22) * s * q, z]; };
      const mat = [[-1.2, 0, -.42], [1.2, 0, -.42], [1.2, 0, .42], [-1.2, 0, .42]].map(V); c.fillStyle = 'rgba(131,214,190,.16)'; c.beginPath(); mat.forEach(p => c.lineTo(p[0], p[1])); c.fill();
      const bones = [['haR', 'sR', 0], ['hL', 'kL', 0], ['kL', 'fL', 0], ['hR', 'kR', 1], ['kR', 'fR', 1], ['sL', 'haL', 1], ['neck', 'hip', 2], ['neck', 'head', 0], ['sL', 'sR', 0], ['hL', 'hR', 0]].sort((p, q) => V(J[q[0]])[2] - V(J[p[0]])[2]);
      c.lineCap = 'round'; bones.forEach(([p, q, m]) => { c.strokeStyle = m === 2 ? '#f0b34a' : m ? '#83d6be' : '#e9f3ee'; c.lineWidth = s * (m === 2 ? .17 : .1); line(c, [V(J[p]), V(J[q])]); });
      c.fillStyle = '#e9f3ee'; const hd = V(J.head); c.beginPath(); c.arc(hd[0] , hd[1], s * .135, 0, 7); c.fill();
      c.fillStyle = '#143f36'; Object.keys(J).forEach(q => { if (q === 'head') return; const p = V(J[q]); c.beginPath(); c.arc(p[0], p[1], s * .021, 0, 7); c.fill(); });
      const fs = clamp(w / 36, 13, 18); c.fillStyle = ink; say(c, 'Bird dog. Opposite arm and leg, spine level.', w / 2, h - 6, fs, 'center', 600);
    },
    // Recall fades; each check resets it and stretches the next gap. An illustration, not measured data.
    study(c, w, h, t, ink) {
      const fs = clamp(w / 38, 12, 17), L = 4, B = h * .86, T = Math.max(h * .1, fs * 2.4), gaps = [1, 2.4, 5.2, 11], stab = [2.2, 5.3, 11.5, 24], total = 19.6, go = ease(.04, .92, t) * total, X = d => L + d / total * (w - L - 6), Y = r => mix(B, T, r);
      c.strokeStyle = 'rgba(38,25,0,.25)'; c.lineWidth = 1.5; line(c, [[L, B], [w - 6, B]]);
      let start = 0; const marks = [];
      gaps.forEach((g, i) => { if (go <= start) return; const pts = [], end = Math.min(go, start + g); for (let j = 0; j <= 40; j++) { const d = mix(start, end, j / 40); pts.push([X(d), Y(Math.exp(-(d - start) / stab[i]))]); }
        c.fillStyle = `rgba(31,58,122,${.16 + i * .07})`; c.beginPath(); c.moveTo(pts[0][0], B); pts.forEach(p => c.lineTo(...p)); c.lineTo(pts[40][0], B); c.fill(); c.strokeStyle = '#1f3a7a'; c.lineWidth = 4; c.lineJoin = 'round'; line(c, pts);
        if (go >= start + g) { c.setLineDash([3, 6]); c.lineWidth = 2; line(c, [pts[40], [X(start + g), Y(1)]]); c.setLineDash([]); marks.push([X(start + g), Y(1)]); } start += g; });
      c.fillStyle = '#1f3a7a'; marks.forEach(m => { c.beginPath(); c.arc(m[0], m[1], 8, 0, 7); c.fill(); });
      c.fillStyle = ink; say(c, 'What you remember', L, T - 14 > fs ? T - 16 : fs, fs); say(c, 'Each check buys a longer gap', w - 6, h - 8, fs, 'right');
    },
    // The word for "word" in each of the game's 18 languages.
    shabd(c, w, h, t, ink) {
      const W = ['word', 'palabra', 'palavra', 'mot', 'Wort', 'parola', 'слово', 'kelime', 'kata', 'शब्द', 'শব্দ', 'ਸ਼ਬਦ', 'शब्द', 'શબ્દ', 'சொல்', 'పదం', 'ಪದ', 'വാക്ക്'];
      const N = ['English', 'Spanish', 'Portuguese', 'French', 'German', 'Italian', 'Russian', 'Turkish', 'Indonesian', 'Hindi', 'Bengali', 'Punjabi', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'];
      const cx = w / 2, cy = h / 2, rx = Math.min(w * .42, 330), ry = h * .42, turn = t * 17.2, now = Math.round(turn) % 18;
      c.textBaseline = 'middle';
      W.forEach((x, i) => { const g = (i - turn) / 18 * Math.PI * 2 - Math.PI / 2, near = i === now; c.globalAlpha = near ? 1 : .55; c.fillStyle = near ? '#ffd34d' : ink; say(c, x, cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, clamp(w / 27, 14, 23), 'center', near ? 700 : 500); });
      c.globalAlpha = 1; c.fillStyle = '#ffd34d'; say(c, W[now], cx, cy - 6, clamp(w / 7, 48, 92), 'center', 700);
      c.fillStyle = ink; say(c, N[now], cx, cy + clamp(w / 11, 40, 66), clamp(w / 30, 14, 20), 'center', 600); c.textBaseline = 'alphabetic';
    }
  };

  const S = scenes.map(el => ({ el, id: el.dataset.app, bg: rgb(el.style.getPropertyValue('--c').trim()), ink: el.style.getPropertyValue('--i').trim(), words: el.querySelector('.words'), cv: el.querySelector('canvas'), on: null }));
  const dock = [...reel.querySelectorAll('.dock a')], start = rgb('#e6ebee'), root = document.documentElement.style;
  const paint = (s, t) => {
    const w = s.cv.clientWidth, h = s.cv.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return;
    if (s.cv.width !== Math.round(w * k) || s.cv.height !== Math.round(h * k)) { s.cv.width = Math.round(w * k); s.cv.height = Math.round(h * k); }
    const c = s.cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; draw[s.id](c, w, h, t, s.ink);
  };
  let queued = false;
  const frame = () => {
    queued = false;
    if (!reel.classList.contains('live')) { S.forEach(s => paint(s, .95)); return; }
    const vh = reel.querySelector('.pin').offsetHeight, r = reel.getBoundingClientRect(), seg = r.height / n, pos = -r.top / seg;
    // pos runs 0..n; the pinned part ends at n - vh/seg.
    const last = n - vh / seg, u = clamp(pos / last) * n, at = Math.min(n - 1, Math.floor(u));
    S.forEach((s, i) => {
      const t = u - i, first = i === 0, end = i === n - 1;
      const show = (first ? ease(-.45, -.05, pos) : ease(.012, .11, t)) * (end ? 1 : 1 - ease(.89, .985, t)), on = i === at && show > .001 && r.bottom > 0 && r.top < vh;
      if (on !== s.on) { s.el.style.visibility = on ? 'visible' : 'hidden'; s.on = on; }
      if (!on) return;
      s.words.style.opacity = show; s.words.style.transform = `translateY(${(t < .5 ? 1 : -1) * (1 - show) * 36}px)`;
      s.cv.style.opacity = show; s.cv.style.transform = `scale(${.94 + .06 * show})`; paint(s, clamp((t - .08) / .74));
    });
    const j = Math.floor(u + .025), t = u + .025 - j, to = S[Math.min(n - 1, j)].bg, from = j ? S[Math.min(n - 1, j - 1)].bg : to, m = j ? ease(0, .05, t) : 1;
    let col = from.map((v, i) => mix(v, to[i], m)); if (pos < 0) { const q = ease(-.42, -.12, pos); col = start.map((v, i) => mix(v, S[0].bg[i], q)); root.setProperty('--ink', q > .5 ? '#eaf2fa' : '#10181f'); }
    root.setProperty('--bg', `rgb(${col.map(Math.round)})`);
    dock.forEach((d, i) => i === at ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    fades();
  };
  const soft = [...document.querySelectorAll('[data-fade]')];
  const fades = () => soft.forEach(el => { const b = el.getBoundingClientRect(), vh = innerHeight; if (b.top > vh * 1.2 || b.bottom < -vh * .2) return; const v = ease(1, .84, b.top / vh) * ease(0, .1, b.bottom / vh); el.style.opacity = v; el.style.transform = `translateY(${b.top > vh * .5 ? (1 - v) * 28 : 0}px)`; });
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  const setup = () => {
    const live = !still.matches && innerHeight >= (innerWidth < 896 ? 600 : 480); reel.classList.add('drawn'); reel.classList.toggle('live', live); reel.style.setProperty('--n', n);
    if (!live) { S.forEach(s => { s.on = null; s.el.style.visibility = ''; [s.words, s.cv].forEach(e => { e.style.opacity = ''; e.style.transform = ''; }); }); soft.forEach(e => { e.style.opacity = ''; e.style.transform = ''; }); root.removeProperty('--bg'); root.removeProperty('--ink'); }
    ask();
  };
  const go = i => { const r = reel.getBoundingClientRect(), vh = reel.querySelector('.pin').offsetHeight; scrollTo({ top: scrollY + r.top + (r.height - vh) * (i + .5) / n, behavior: 'smooth' }); };
  dock.forEach((d, i) => d.addEventListener('click', e => { if (reel.classList.contains('live')) { e.preventDefault(); go(i); } }));
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', setup); still.addEventListener('change', setup);
  document.fonts && document.fonts.ready.then(ask); setup();
})();
