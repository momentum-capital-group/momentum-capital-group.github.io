/* Construction drawings on the home page's light sections (client, 2026-11-24: "more elements, lots of them, several
   kinds of plans, lots of detail"), from where the globe ends to the form:
   1. a sheet of drawings in each section's one-screen sticky layer (.hm-bg, or the form's .bg), packed around the edges
      and kept off the middle where the words are: furnished apartment plans, a villa with its pool and terrace, a site
      plan with parking and trees, tower elevations, a building section with hatched slabs, a structural grid with its
      columns, and the sheet's furniture (north arrow, scale bar, title block, level marks, dimension chains). Each line
      has its own start (--s) and length (--d) in the section's --pr (0 to 1 through it), so the sheet draws as you
      scroll, spread over the whole section so the sheet is still being written while you read (client: the plans must
      be written as you scroll; the guide line down the page was removed). Lines are grouped into few paths. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = (tag, attrs, pl = true) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pl) e.setAttribute('pathLength', '1'); return e; };
  const f = n => +n.toFixed(1);

  /* ---------- a sheet: everything is drawn into it with add(d, start, length, kind) ---------- */
  function sheet() {
    const svg = mk('svg', { class: 'bp', viewBox: '0 0 1600 900', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, false);
    const at = s => (0.04 + Math.max(0, s - 0.04) * 1.75).toFixed(3);
    const add = (d, s, dur = 0.16, cls) => { if (!d) return; const e = mk('path', { d }); e.style.setProperty('--s', at(s)); e.style.setProperty('--d', (dur * 1.9).toFixed(3)); if (cls) e.setAttribute('class', cls); svg.appendChild(e); };
    /* colour (client, 2026-11-24): a soft wash of colour under a room or a pool, laid under the lines, that comes in
       once the pen has drawn it; and the room's name in small letters */
    const wash = (d, s, c, o = 0.4) => { const e = mk('path', { d, class: 'wash' }, false); e.style.setProperty('--c', c); e.style.setProperty('--o', o); e.dataset.s = at(s + 0.05); svg.insertBefore(e, svg.firstChild); };
    const label = (x, y, key, s, cls = '') => { const t = mk('text', { x: f(x), y: f(y), class: 'lb ' + cls }, false); t.textContent = WORDS[key] || key; t.dataset.s = at(s + 0.06); svg.appendChild(t); };
    return { svg, add, wash, label };
  }
  /* the rooms' names, in the page's language */
  const HE = document.documentElement.lang === 'he';
  const WORDS = HE ? {
    bed: 'חדר שינה', study: 'חדר עבודה', living: 'סלון', dining: 'פינת אוכל', entry: 'מבואה', kitchen: 'מטבח', bath: 'מקלחת', balcony: 'מרפסת',
    pool: 'בריכה', terrace: 'מרפסת מקורה', garden: 'גינה', parking: 'חניה', building: 'בניין', road: 'כביש',
    tApt: 'תוכנית דירה', tVilla: 'תוכנית וילה', tSite: 'תוכנית מגרש', tElev: 'חזית', tSection: 'חתך', tGrid: 'רשת עמודים'
  } : {
    bed: 'Bedroom', study: 'Study', living: 'Living room', dining: 'Dining', entry: 'Entrance', kitchen: 'Kitchen', bath: 'Bathroom', balcony: 'Balcony',
    pool: 'Pool', terrace: 'Covered terrace', garden: 'Garden', parking: 'Parking', building: 'Building', road: 'Road',
    tApt: 'Apartment plan', tVilla: 'Villa plan', tSite: 'Site plan', tElev: 'Elevation', tSection: 'Section', tGrid: 'Column grid'
  };
  /* the washes' colours: warm sand for living, sea-glass for kitchen and bath, clay for bedrooms, sage outside, pool blue */
  const C = { living: '#E9C27A', kitchen: '#8FC1C4', bed: '#E3A68C', bath: '#9ED0D8', out: '#B4C98E', pool: '#6FB2C8', sand: '#DDBB8A', glass: '#9CC5C9', slab: '#7FA9AE' };
  const rect = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  const circ = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0`;
  /* 45° hatching inside a box */
  const hatch = (x, y, w, h, gap) => { let d = ''; for (let k = gap; k < w + h; k += gap) { const x1 = x + Math.max(0, k - h), y1 = y + Math.min(h, k), x2 = x + Math.min(w, k), y2 = y + Math.max(0, k - w); d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`; } return d; };
  const dimH = (x1, x2, y) => `M${f(x1)} ${f(y)}H${f(x2)}M${f(x1 - 5)} ${f(y + 5)}l10 -10M${f(x2 - 5)} ${f(y + 5)}l10 -10M${f(x1)} ${f(y - 9)}v18M${f(x2)} ${f(y - 9)}v18`;
  const dimV = (x, y1, y2) => `M${f(x)} ${f(y1)}V${f(y2)}M${f(x - 5)} ${f(y1 + 5)}l10 -10M${f(x - 5)} ${f(y2 + 5)}l10 -10M${f(x - 9)} ${f(y1)}h18M${f(x - 9)} ${f(y2)}h18`;
  const door = (x, y, r, a0) => { const c = Math.cos, s = Math.sin, a1 = a0 + Math.PI / 2; return `M${f(x)} ${f(y)}L${f(x + r * c(a0))} ${f(y + r * s(a0))}M${f(x + r * c(a0))} ${f(y + r * s(a0))}A${r} ${r} 0 0 1 ${f(x + r * c(a1))} ${f(y + r * s(a1))}`; };
  const win3 = (x1, y1, x2, y2) => { const v = x1 === x2; let d = ''; for (const o of [-3, 0, 3]) d += v ? `M${f(x1 + o)} ${f(y1)}V${f(y2)}` : `M${f(x1)} ${f(y1 + o)}H${f(x2)}`; return d; };
  const tree = (x, y, r) => circ(x, y, r) + circ(x, y, r * 0.18) + `M${f(x - r * 0.7)} ${f(y)}h${f(r * 1.4)}M${f(x)} ${f(y - r * 0.7)}v${f(r * 1.4)}`;

  /* ---------- the drawings ---------- */
  /* a furnished apartment: walls, rooms, doors, windows, beds, sofa, table and chairs, kitchen, bathroom */
  function apartment({ add, wash, label }, X, Y, W, H, s0) {
    const t = 8;
    add(rect(X, Y, W, H) + rect(X + t, Y + t, W - 2 * t, H - 2 * t), s0, 0.18);
    add(hatch(X, Y, W, t, 7) + hatch(X, Y + H - t, W, t, 7), s0 + 0.05, 0.12, 'thin');
    const a = X + W * 0.42, b = Y + H * 0.5, c = X + W * 0.72;
    add(`M${a} ${Y + t}V${b - 34}M${a} ${b + 6}V${Y + H - t}M${X + t} ${b}H${a - 38}M${a} ${b}H${c}M${c} ${b}V${Y + H - t}`, s0 + 0.06, 0.14);
    add(door(a - 38, b, 32, -Math.PI / 2) + door(a, b - 34, 30, 0) + door(c, b + 30, 26, Math.PI / 2), s0 + 0.1, 0.08, 'thin');
    add(win3(X + W * 0.1, Y + 1, X + W * 0.3, Y + 1) + win3(X + W * 0.55, Y + 1, X + W * 0.86, Y + 1) + win3(X + 1, Y + H * 0.6, X + 1, Y + H * 0.85) + win3(X + W - 1, Y + H * 0.15, X + W - 1, Y + H * 0.35), s0 + 0.12, 0.08, 'thin');
    /* bedroom: a double bed with pillows and the side tables */
    const bx = X + W * 0.08, by = Y + H * 0.1, bw = W * 0.24, bh = H * 0.3;
    add(rect(bx, by, bw, bh) + rect(bx + 6, by + 6, bw / 2 - 9, bh * 0.16) + rect(bx + bw / 2 + 3, by + 6, bw / 2 - 9, bh * 0.16) + `M${f(bx)} ${f(by + bh * 0.34)}H${f(bx + bw)}` + rect(bx - 22, by, 16, 16) + rect(bx + bw + 6, by, 16, 16), s0 + 0.13, 0.12, 'thin');
    /* living room: a sofa, its coffee table, and a dining table with six chairs */
    const lx = a + W * 0.05, ly = Y + H * 0.08;
    add(`M${f(lx)} ${f(ly)}h${f(W * 0.2)}v${f(H * 0.1)}h${f(-W * 0.2)}Z` + `M${f(lx)} ${f(ly + H * 0.04)}h${f(W * 0.2)}` + rect(lx + W * 0.05, ly + H * 0.16, W * 0.1, H * 0.08), s0 + 0.15, 0.1, 'thin');
    const tx = a + W * 0.08, ty = Y + H * 0.33, tw = W * 0.14, th = H * 0.08;
    let ch = rect(tx, ty, tw, th); for (let k = 0; k < 3; k++) { ch += rect(tx + 4 + k * (tw / 3), ty - 12, tw / 3 - 8, 8) + rect(tx + 4 + k * (tw / 3), ty + th + 4, tw / 3 - 8, 8); }
    add(ch, s0 + 0.17, 0.1, 'thin');
    /* kitchen: the counter along the wall, sink and four burners */
    const kx = c + 6, ky = Y + H * 0.08;
    add(`M${f(kx)} ${f(ky)}h${f(X + W - t - kx)}M${f(kx)} ${f(ky + 22)}h${f(X + W - t - kx)}` + rect(kx + 8, ky + 3, 22, 16) + circ(kx + 48, ky + 8, 4) + circ(kx + 60, ky + 8, 4) + circ(kx + 48, ky + 17, 3) + circ(kx + 60, ky + 17, 3), s0 + 0.19, 0.1, 'thin');
    /* bathroom: tub, toilet and basin */
    const wx = c + 8, wy = b + 10, ww = X + W - t - wx - 4;
    add(rect(wx, wy + 4, ww, 26) + rect(wx + 4, wy + 8, ww - 8, 18) + `M${f(wx + 10)} ${f(wy + 52)}h18v12a9 9 0 0 1 -18 0Z` + rect(wx + ww - 30, wy + 46, 26, 16) + circ(wx + ww - 17, wy + 54, 5), s0 + 0.21, 0.1, 'thin');
    add(dimH(X, X + W, Y + H + 26) + `M${a} ${Y + H + 17}v18M${c} ${Y + H + 17}v18`, s0 + 0.24, 0.12, 'g');
    add(dimV(X - 26, Y, Y + H), s0 + 0.25, 0.1, 'g');
    /* the balcony off the living room, with its railing */
    add(rect(a, Y - 46, c - a, 46) + `M${f(a + 4)} ${f(Y - 40)}H${f(c - 4)}`, s0 + 0.2, 0.1, 'thin');
    /* colour under each room, and its name */
    wash(rect(X + t, Y + t, a - X - t, b - Y - t), s0 + 0.13, C.bed, 0.34); wash(rect(X + t, b, a - X - t, Y + H - t - b), s0 + 0.14, C.bed, 0.2);
    wash(rect(a, Y + t, c - a, b - Y - t), s0 + 0.15, C.living, 0.4); wash(rect(a, b, c - a, Y + H - t - b), s0 + 0.16, C.sand, 0.22);
    wash(rect(c, Y + t, X + W - t - c, b - Y - t), s0 + 0.19, C.kitchen, 0.42); wash(rect(c, b, X + W - t - c, Y + H - t - b), s0 + 0.21, C.bath, 0.45);
    wash(rect(a, Y - 46, c - a, 46), s0 + 0.2, C.out, 0.45);
    label((X + a) / 2, b - 16, 'bed', s0 + 0.13); label((X + a) / 2, Y + H - 22, 'study', s0 + 0.14); label((a + c) / 2, Y + H * 0.27, 'living', s0 + 0.15);
    label((a + c) / 2, Y + H - 22, 'entry', s0 + 0.16); label((c + X + W) / 2, b - 16, 'kitchen', s0 + 0.19); label((c + X + W) / 2, Y + H - 22, 'bath', s0 + 0.21);
    label((a + c) / 2, Y - 18, 'balcony', s0 + 0.2); label(X, Y + H + 60, 'tApt', s0 + 0.24, 'title');
  }
  /* a villa: a long body, a covered terrace with hatching, the pool with its steps, a garden with trees */
  function villa({ add, wash, label }, X, Y, W, H, s0) {
    add(rect(X, Y, W * 0.62, H * 0.55) + rect(X + 7, Y + 7, W * 0.62 - 14, H * 0.55 - 14), s0, 0.16);
    add(`M${X + W * 0.25} ${Y + 7}V${Y + H * 0.55 - 7}M${X + W * 0.25} ${Y + H * 0.3}H${X + W * 0.62 - 7}`, s0 + 0.05, 0.1);
    add(door(X + W * 0.25, Y + H * 0.38, 24, 0) + win3(X + W * 0.06, Y + H * 0.55 - 1, X + W * 0.2, Y + H * 0.55 - 1) + win3(X + W * 0.34, Y + H * 0.55 - 1, X + W * 0.56, Y + H * 0.55 - 1), s0 + 0.08, 0.08, 'thin');
    const tx = X + W * 0.62, ty = Y + H * 0.1;
    add(rect(tx, ty, W * 0.36, H * 0.4) + hatch(tx, ty, W * 0.36, H * 0.4, 12), s0 + 0.1, 0.14, 'thin');
    const px = X + W * 0.08, py = Y + H * 0.66, pw = W * 0.6, ph = H * 0.22;
    add(rect(px, py, pw, ph) + rect(px + 6, py + 6, pw - 12, ph - 12) + `M${px + 6} ${py + 12}h22M${px + 6} ${py + 20}h16M${px + 6} ${py + 28}h10`, s0 + 0.14, 0.12);
    let w = ''; for (let k = 1; k < 4; k++) w += `M${f(px + 30)} ${f(py + ph * k / 4)}q${f(pw * 0.15)} -6 ${f(pw * 0.3)} 0t${f(pw * 0.3)} 0`;
    add(w, s0 + 0.18, 0.1, 'thin');
    add(tree(X + W * 0.82, Y + H * 0.72, 22) + tree(X + W * 0.94, Y + H * 0.86, 16) + tree(X + W * 0.76, Y + H * 0.92, 13), s0 + 0.2, 0.1, 'thin');
    add(dimH(X, X + W * 0.62, Y - 24), s0 + 0.22, 0.1, 'g');
    wash(rect(X + 7, Y + 7, W * 0.25 - 7, H * 0.55 - 14), s0 + 0.05, C.bed, 0.3); wash(rect(X + W * 0.25, Y + 7, W * 0.37 - 7, H * 0.55 - 14), s0 + 0.06, C.living, 0.38);
    wash(rect(tx, ty, W * 0.36, H * 0.4), s0 + 0.1, C.sand, 0.4); wash(rect(px, py, pw, ph), s0 + 0.14, C.pool, 0.5);
    wash(circ(X + W * 0.82, Y + H * 0.72, 22) + circ(X + W * 0.94, Y + H * 0.86, 16) + circ(X + W * 0.76, Y + H * 0.92, 13), s0 + 0.2, C.out, 0.55);
    label(X + W * 0.125, Y + H * 0.3, 'bed', s0 + 0.05); label(X + W * 0.43, Y + H * 0.2, 'living', s0 + 0.06); label(tx + W * 0.18, ty + H * 0.24, 'terrace', s0 + 0.1);
    label(px + pw / 2, py + ph / 2 + 5, 'pool', s0 + 0.14); label(X + W * 0.85, Y + H * 0.6, 'garden', s0 + 0.2); label(X, Y + H + 34, 'tVilla', s0 + 0.22, 'title');
  }
  /* a site plan: the plot's boundary, the building's footprint, parking bays, the road, trees and the north arrow */
  function site({ add, wash, label }, X, Y, W, H, s0) {
    add(`M${X} ${Y}L${X + W} ${Y + 14}L${X + W - 10} ${Y + H}L${X + 6} ${Y + H - 8}Z`, s0, 0.16);
    add(rect(X + W * 0.12, Y + H * 0.14, W * 0.42, H * 0.36) + hatch(X + W * 0.12, Y + H * 0.14, W * 0.42, H * 0.36, 9), s0 + 0.05, 0.16, 'thin');
    let p = ''; for (let k = 0; k <= 7; k++) p += `M${f(X + W * 0.1 + k * W * 0.07)} ${f(Y + H * 0.62)}v${f(H * 0.16)}`;
    add(p + `M${X + W * 0.1} ${Y + H * 0.78}h${W * 0.49}`, s0 + 0.1, 0.12, 'thin');
    add(`M${X - 30} ${Y + H + 24}H${X + W + 30}M${X - 30} ${Y + H + 56}H${X + W + 30}`, s0 + 0.12, 0.14);
    let dash = ''; for (let k = 0; k < 9; k++) dash += `M${f(X - 20 + k * (W + 40) / 9)} ${f(Y + H + 40)}h${f((W + 40) / 18)}`;
    add(dash, s0 + 0.15, 0.1, 'thin');
    add(tree(X + W * 0.72, Y + H * 0.25, 18) + tree(X + W * 0.84, Y + H * 0.42, 14) + tree(X + W * 0.72, Y + H * 0.62, 16) + tree(X + W * 0.86, Y + H * 0.76, 12), s0 + 0.17, 0.1, 'thin');
    north(add, X + W - 26, Y - 46, s0 + 0.2);
    wash(`M${X} ${Y}L${X + W} ${Y + 14}L${X + W - 10} ${Y + H}L${X + 6} ${Y + H - 8}Z`, s0, C.out, 0.22); wash(rect(X + W * 0.12, Y + H * 0.14, W * 0.42, H * 0.36), s0 + 0.05, C.bed, 0.35);
    wash(rect(X + W * 0.1, Y + H * 0.62, W * 0.49, H * 0.16), s0 + 0.1, C.slab, 0.22); wash(rect(X - 30, Y + H + 24, W + 60, 32), s0 + 0.12, C.slab, 0.16);
    label(X + W * 0.33, Y + H * 0.34, 'building', s0 + 0.05); label(X + W * 0.35, Y + H * 0.72, 'parking', s0 + 0.1); label(X + W / 2, Y + H + 45, 'road', s0 + 0.12);
    label(X, Y + H + 86, 'tSite', s0 + 0.2, 'title');
  }
  /* tower elevations: three towers with their window grids, the ground, and their heights */
  function towers({ add, wash, label }, X, Y, W, H, s0) {
    const G = Y + H, specs = [[0, 0.3, 0.92], [0.34, 0.26, 0.7], [0.64, 0.34, 1]];
    add(`M${X - 20} ${G}H${X + W + 20}`, s0, 0.12);
    specs.forEach(([o, w, h], i) => {
      const x = X + W * o, bw = W * w, top = G - H * h, s1 = s0 + 0.04 + i * 0.05;
      add(rect(x, top, bw, G - top) + `M${f(x - 8)} ${f(top)}h${f(bw + 16)}`, s1, 0.14);
      wash(rect(x, top, bw, G - top), s1, i === 1 ? C.sand : C.glass, i === 1 ? 0.32 : 0.36);
      let g = ''; for (let y = top + 18; y < G - 6; y += 16) g += `M${f(x + 6)} ${f(y)}H${f(x + bw - 6)}`;
      for (let k = 1; k < 4; k++) g += `M${f(x + bw * k / 4)} ${f(top + 12)}V${f(G - 4)}`;
      add(g, s1 + 0.05, 0.14, 'thin');
    });
    add(dimV(X + W + 24, G - H, G) + `M${X + W + 14} ${G - H * 0.7}h20`, s0 + 0.2, 0.1, 'g');
    label(X, G + 30, 'tElev', s0 + 0.2, 'title');
  }
  /* a building section: slabs with hatching, walls, a stair zigzag, the roof, and the level marks */
  function section({ add, wash, label }, X, Y, W, H, s0) {
    const n = 4, fh = H / n;
    let slabs = '', hz = ''; for (let k = 0; k <= n; k++) { const y = Y + k * fh; slabs += rect(X, y - 5, W, 10); hz += hatch(X, y - 5, W, 10, 6); }
    add(slabs, s0, 0.16); add(hz, s0 + 0.05, 0.12, 'thin');
    add(`M${X + 8} ${Y}V${Y + H}M${X + W - 8} ${Y}V${Y + H}`, s0 + 0.06, 0.12);
    let st = ''; for (let k = 0; k < n; k++) { const y0 = Y + (k + 1) * fh - 5, x0 = X + W * 0.55; let d = `M${f(x0)} ${f(y0)}`; for (let j = 0; j < 6; j++) d += `v${f(-(fh - 10) / 6)}h${f(W * 0.035)}`; st += d; }
    add(st, s0 + 0.1, 0.14, 'thin');
    add(`M${X - 14} ${Y - 5}L${X + W / 2} ${Y - 44}L${X + W + 14} ${Y - 5}`, s0 + 0.13, 0.1);
    let lv = ''; for (let k = 0; k <= n; k++) { const y = Y + k * fh; lv += `M${f(X + W + 16)} ${f(y)}h46M${f(X + W + 16)} ${f(y)}l9 -9M${f(X + W + 16)} ${f(y)}l9 9`; }
    add(lv, s0 + 0.16, 0.12, 'g');
    for (let k = 0; k < n; k++) wash(rect(X + 8, Y + k * fh + 5, W - 16, fh - 10), s0 + 0.06 + k * 0.02, k % 2 ? C.living : C.glass, 0.3);
    wash(`M${X - 14} ${Y - 5}L${X + W / 2} ${Y - 44}L${X + W + 14} ${Y - 5}Z`, s0 + 0.13, C.bed, 0.35);
    label(X, Y + H + 34, 'tSection', s0 + 0.16, 'title');
  }
  /* a structural grid: axes, their bubbles, and the columns where they cross */
  function grid({ add, label }, X, Y, W, H, s0, nx = 4, ny = 3) {
    let ax = '', bub = '', col = '';
    for (let i = 0; i < nx; i++) { const x = X + W * i / (nx - 1); ax += `M${f(x)} ${f(Y - 10)}V${f(Y + H + 10)}`; bub += circ(x, Y - 26, 12); }
    for (let j = 0; j < ny; j++) { const y = Y + H * j / (ny - 1); ax += `M${f(X - 10)} ${f(y)}H${f(X + W + 10)}`; bub += circ(X - 26, y, 12); }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) col += rect(X + W * i / (nx - 1) - 6, Y + H * j / (ny - 1) - 6, 12, 12);
    add(ax, s0, 0.16, 'ax'); add(bub, s0 + 0.04, 0.1, 'g'); add(col, s0 + 0.08, 0.1);
    label(X - 26, Y + H + 52, 'tGrid', s0 + 0.1, 'title');
  }
  /* the sheet's furniture */
  function north(add, x, y, s) { add(circ(x, y, 18) + `M${x} ${y - 26}L${x - 7} ${y + 6}L${x} ${y}L${x + 7} ${y + 6}Z`, s, 0.08, 'g'); }
  function scale({ add }, x, y, s) { let d = `M${x} ${y}h160M${x} ${y + 8}h160`; for (let k = 0; k <= 4; k++) d += `M${x + k * 40} ${y - 6}v20`; add(d + hatch(x, y, 40, 8, 5) + hatch(x + 80, y, 40, 8, 5), s, 0.1, 'thin'); }
  function title({ add }, x, y, s) { add(rect(x, y, 230, 86) + `M${x} ${y + 30}h230M${x} ${y + 58}h230M${x + 150} ${y}v86M${x + 150} ${y + 44}h80` + `M${x + 12} ${y + 15}h90M${x + 12} ${y + 44}h110M${x + 12} ${y + 72}h70M${x + 162} ${y + 20}h56M${x + 162} ${y + 66}h40`, s, 0.12, 'thin'); }
  function compass({ add }, x, y, s) { let d = circ(x, y, 30) + circ(x, y, 22); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r1 = k % 4 ? 26 : 16; d += `M${f(x + r1 * Math.cos(a))} ${f(y + r1 * Math.sin(a))}L${f(x + 34 * Math.cos(a))} ${f(y + 34 * Math.sin(a))}`; } add(d, s, 0.1, 'thin'); }

  /* ---------- four sheets, one per light section: packed around the edges, the middle kept clear for the words ---------- */
  const SHEETS = [
    S => { apartment(S, 60, 470, 360, 300, 0.04); grid(S, 1240, 160, 300, 180, 0.1); section(S, 1260, 470, 230, 300, 0.18); north(S.add, 470, 150, 0.12); scale(S, 70, 830, 0.3); compass(S, 520, 820, 0.26); title(S, 1330, 806, 0.34); towers(S, 70, 140, 280, 220, 0.22); },
    S => { villa(S, 50, 480, 460, 330, 0.04); towers(S, 1200, 120, 330, 300, 0.1); apartment(S, 1210, 500, 330, 270, 0.18); grid(S, 80, 150, 260, 160, 0.24); scale(S, 1240, 838, 0.32); north(S.add, 1520, 470, 0.3); },
    S => { site(S, 70, 470, 360, 290, 0.04); section(S, 80, 120, 210, 250, 0.12); apartment(S, 1200, 470, 340, 290, 0.12); grid(S, 1250, 150, 280, 170, 0.2); compass(S, 1520, 840, 0.3); title(S, 40, 806, 0.36); },
    S => { apartment(S, 60, 160, 330, 280, 0.04); villa(S, 40, 540, 400, 280, 0.14); site(S, 1210, 170, 330, 260, 0.1); towers(S, 1200, 520, 340, 290, 0.2); scale(S, 1260, 860, 0.34); north(S.add, 470, 520, 0.3); }
  ];
  /* the pen: each sheet is drawn by one pen, line after line, as you scroll (client, 2026-11-24: the plans must visibly be
     written with the scroll). Each line takes its turn by its length, and a mustard point rides at the pen's tip. */
  const sheets = [];
  [...document.querySelectorAll('.pe-day > .hm-bg, .pe-day.co-home > .bg')].forEach((host, i) => {
    host.classList.add('bp-on');
    const S = sheet();
    SHEETS[i % SHEETS.length](S);
    const pen = mk('circle', { class: 'pen', r: 4.5 }, false), ring = mk('circle', { class: 'pen-r', r: 11 }, false);
    S.svg.append(ring, pen);
    host.appendChild(S.svg);
    sheets.push({ sec: host.parentElement, svg: S.svg, pen, ring, paths: [...S.svg.querySelectorAll('path:not(.wash)')], reveals: [...S.svg.querySelectorAll('.wash, .lb')], slots: null, last: -1, cur: 0 });
  });
  const measure = sh => {
    /* the drawing order: by each line's own start, each line's share of the pen's time by its length (long hatching
       doesn't hold the pen for ages) */
    const items = sh.paths.map(p => ({ p, s: +p.style.getPropertyValue('--s') || 0, L: p.getTotalLength() || 1 })).sort((a, b) => a.s - b.s);
    const w = items.map(it => Math.pow(it.L, 0.55)), tot = w.reduce((a, b) => a + b, 0);
    let acc = 0; sh.slots = items.map((it, k) => { const a = acc / tot; acc += w[k]; return { p: it.p, L: it.L, s: it.s, a, b: acc / tot, f: -1 }; });
    /* a room's colour and name come in when the pen reaches the lines drawn at the same moment */
    sh.reveals = sh.reveals.map(el => { const s = +el.dataset.s, sl = sh.slots.find(x => x.s >= s); return { el, th: sl ? sl.b : 1, on: null }; });
  };
  /* faster, and smooth (client, 2026-11-24: "speed up the drawings, even if they're not seen to the end, it must flow"):
     the sheet is written over 2 to 4 screens (client, later the same day: "slow them down a lot"), and the pen glides toward where the scroll says it should be instead of
     jumping with each scroll step */
  let raf = 0, lastT = 0;
  function frame(now) {
    raf = 0;
    const vh = innerHeight, dt = Math.min(0.1, Math.max(0.001, ((now || performance.now()) - (lastT || now || performance.now())) / 1000));
    lastT = now || performance.now();
    let moving = false;
    sheets.forEach(sh => {
      const r = sh.sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      if (!sh.slots) measure(sh);
      const win = Math.min(vh * 4, Math.max(vh * 2, r.height * 0.6));
      const target = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.95 - r.top) / win));
      sh.cur += (target - sh.cur) * (reduce ? 1 : 1 - Math.exp(-dt * 4));
      if (Math.abs(target - sh.cur) < 0.0008) sh.cur = target; else moving = true;
      const p = sh.cur;
      if (Math.abs(p - sh.last) < 0.0003) return; sh.last = p;
      let tipAt = null;
      sh.slots.forEach(sl => {
        const k = Math.min(1, Math.max(0, (p - sl.a) / (sl.b - sl.a)));
        if (k !== sl.f) { sl.f = k; sl.p.style.strokeDashoffset = (1 - k).toFixed(4); }
        if (k > 0 && k < 1) tipAt = sl;
      });
      sh.reveals.forEach(rv => { const on = p >= rv.th; if (on !== rv.on) { rv.on = on; rv.el.classList.toggle('on', on); } });
      if (tipAt) {
        const pt = tipAt.p.getPointAtLength(tipAt.f * tipAt.L);
        [sh.pen, sh.ring].forEach(c => { c.setAttribute('cx', pt.x.toFixed(1)); c.setAttribute('cy', pt.y.toFixed(1)); });
        sh.svg.classList.add('writing');
      } else sh.svg.classList.remove('writing');
    });
    if (moving) raf = requestAnimationFrame(frame); else lastT = 0;
  }  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  kick();
})();