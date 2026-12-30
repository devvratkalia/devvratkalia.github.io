// Inputs inside a sentence. Values are kept in metric; only what is shown changes.
const Lesson = (() => {
  const to = {m: [3.28084, 'ft'], km: [0.621371, 'miles'], cm: [0.393701, 'in']};
  let us = false;
  const unit = q => us && to[q] ? to[q] : [1, q];
  const tidy = x => {
    const a = Math.abs(x);
    return a >= 1000 ? Math.round(x).toLocaleString('en') : a >= 100 ? x.toFixed(0) : a >= 10 ? String(+x.toFixed(1)) : String(+x.toFixed(2));
  };
  const brief = x => Math.abs(x) >= 1 && Math.abs(x) < 10 ? String(+x.toFixed(1)) : tidy(x);
  const show = (x, q) => { const [k, name] = unit(q); return brief(x * k) + ' ' + (name === 'miles' && brief(x * k) === '1' ? 'mile' : name); };
  const start = draw => {
    const v = {}, drags = [...document.querySelectorAll('.drag input')], picks = [...document.querySelectorAll('.pick button')];
    const inputs = [...document.querySelectorAll('.try input')];
    const paint = skip => {
      for (const i of inputs) {
        const [k, name] = unit(i.dataset.q || '');
        if (i !== skip) i.value = tidy(v[i.id] * k).replace(/,/g, '');
        const b = i.parentNode.querySelector('b');
        if (b && to[i.dataset.q]) b.textContent = name;
      }
      for (const d of drags) if (d !== skip) d.value = v[d.id];
      for (const b of picks) b.setAttribute('aria-pressed', v[b.dataset.k] === b.dataset.v);
      draw(v, show);
    };
    for (const d of drags) { v[d.id] = +d.value; d.oninput = () => { v[d.id] = +d.value; paint(d); }; }
    for (const b of picks) { if (!(b.dataset.k in v)) v[b.dataset.k] = b.dataset.v; b.onclick = () => { v[b.dataset.k] = b.dataset.v; paint(); }; }
    for (const i of inputs) {
      v[i.id] = +i.value;
      i.oninput = () => {
        const n = parseFloat(i.value.replace(',', '.').replace('\u2212', '-'));
        if (!isFinite(n)) return;
        v[i.id] = Math.min(+i.dataset.max, Math.max(+i.dataset.min, n / unit(i.dataset.q || '')[0]));
        paint(i);
      };
      i.onblur = () => paint();
    }
    document.querySelectorAll('.units button').forEach(b => b.onclick = () => {
      us = b.dataset.u === 'us';
      document.querySelectorAll('.units button').forEach(o => o.setAttribute('aria-pressed', o === b));
      paint();
    });
    paint();
    return {set: (id, x) => { v[id] = x; paint(); }};
  };
  return {start};
})();
const $ = s => document.querySelector(s);
const put = (s, text, cls) => { const e = $(s); e.textContent = text; if (cls !== undefined) e.className = cls; };
const log10 = Math.log10;
// First Fresnel zone radius in metres; distances in km, frequency in GHz.
const zone = (a, b, f) => 17.32 * Math.sqrt(a * b / (f * (a + b)));
// How far the Earth's curve rises into the path, in metres, with ordinary bending (k = 4/3).
const bulge = (a, b) => a * b / 16.99;
const spaceLoss = (km, ghz) => 92.45 + 20 * log10(km) + 20 * log10(ghz);
// Runs a moving picture while it is on screen. Readers who ask for less motion get one still frame.
const moving = frame => {
  let seen = true, last = 0, t = 0;
  frame(.35);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe($('.view'));
  const tick = now => { if (seen) { t += Math.min(.05, (now - last) / 1000); frame(t); } last = now; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};
const line = (x0, x1, y, step = 6) => { let d = ''; for (let x = x0; x <= x1; x += step) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y(x).toFixed(1); return d; };
const metres = m => m >= 1000 ? +(m / 1000).toPrecision(3) + ' km' : m >= 1 ? +m.toPrecision(3) + ' m' : m >= .01 ? +(m * 100).toPrecision(3) + ' cm' : m >= 1e-3 ? +(m * 1000).toPrecision(3) + ' mm' : m >= 1e-6 ? +(m * 1e6).toPrecision(3) + ' µm' : m >= 1e-9 ? +(m * 1e9).toPrecision(3) + ' nm' : +(m * 1e12).toPrecision(3) + ' pm';
