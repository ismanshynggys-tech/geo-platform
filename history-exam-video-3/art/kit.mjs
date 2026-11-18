// Watercolour illustration kit: seeded wobbly shapes, glazed washes and paper filters.
// Every scene file builds SVG strings with these helpers; build.mjs rasterises them to PNG.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PAL = {
  paper: "#f3ead7",
  ink: "#2e2a3b",
  skyTop: "#8fb3d1",
  skyMid: "#bcd3e0",
  skyLow: "#efe2c4",
  cloud: "#fbf6ec",
  cloudShade: "#c9cfdc",
  light: "#f6d9a0",
  steppe: "#a7b86d",
  steppeDeep: "#6f8a4b",
  steppeFar: "#9fae8a",
  gold: "#d9b864",
  goldDeep: "#b9934a",
  earth: "#b98a5a",
  earthDeep: "#8a5f3c",
  felt: "#efe6d2",
  feltShade: "#c8b89c",
  river: "#4f8fbf",
  riverLight: "#9cc6de",
  riverDeep: "#2f6b98",
  shadow: "#7c86a8",
  skin: "#dcae86",
  skinShade: "#b98663",
  red: "#a8443a",
  redDeep: "#7d2e2a",
  blue: "#3f5f8c",
  green: "#4f6e4a",
  fur: "#7a5a3e",
  furLight: "#a88563",
  wood: "#8c6744",
  woodDeep: "#5e4330",
  hair: "#2a2320",
  white: "#f8f3e8",
};

const f = (n) => Math.round(n * 10) / 10;

// Catmull-Rom spline through points -> cubic Bezier path
export function spline(pts, closed = false, tension = 0.5) {
  const p = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(p[1][0])},${f(p[1][1])}`;
  for (let i = 1; i < p.length - 2; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i], [x2, y2] = p[i + 1], [x3, y3] = p[i + 2];
    const c1x = x1 + ((x2 - x0) * tension) / 3, c1y = y1 + ((y2 - y0) * tension) / 3;
    const c2x = x2 - ((x3 - x1) * tension) / 3, c2y = y2 - ((y3 - y1) * tension) / 3;
    d += ` C${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(x2)},${f(y2)}`;
  }
  return closed ? d + "Z" : d;
}

// Add jitter to a polyline, subdividing long segments
export function jitter(pts, amt, R, step = 40) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    out.push([a[0] + (R() - 0.5) * amt, a[1] + (R() - 0.5) * amt]);
    if (i === pts.length - 1) break;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.floor(len / step);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      out.push([a[0] + (b[0] - a[0]) * t + (R() - 0.5) * amt, a[1] + (b[1] - a[1]) * t + (R() - 0.5) * amt]);
    }
  }
  return out;
}

// Organic closed blob
export function blob(cx, cy, rx, ry, R, irr = 0.18, n = 12, rot = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rot;
    const k = 1 + (R() - 0.5) * 2 * irr;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return spline(pts, true);
}

// A glazed wash: the same shape laid 2-3 times with small offsets, like layered watercolour
export function wash(d, color, { op = 0.55, layers = 2, R = Math.random, dx = 6, filter = "wc", extra = "" } = {}) {
  let s = "";
  for (let i = 0; i < layers; i++) {
    const tx = i === 0 ? 0 : (R() - 0.5) * dx * 2, ty = i === 0 ? 0 : (R() - 0.5) * dx * 2;
    s += `<path d="${d}" fill="${color}" fill-opacity="${i === 0 ? op : op * 0.45}" transform="translate(${f(tx)},${f(ty)})" ${extra}/>`;
  }
  return filter ? `<g filter="url(#${filter})">${s}</g>` : s;
}

// Filled path with filter, single layer
export const fill = (d, color, op = 1, filter = "wc", extra = "") =>
  `<path d="${d}" fill="${color}" fill-opacity="${op}" ${filter ? `filter="url(#${filter})"` : ""} ${extra}/>`;

// Brush line (ink or pencil)
export const line = (d, color, w = 3, op = 0.85, filter = "ink", extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round" ${filter ? `filter="url(#${filter})"` : ""} ${extra}/>`;

export function defs(seed = 3) {
  return `<defs>
  <filter id="wc" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="${seed}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="w"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${seed + 4}" result="g"/>
    <feColorMatrix in="g" type="luminanceToAlpha" result="ga"/>
    <feComponentTransfer in="ga" result="gb"><feFuncA type="linear" slope="0.9" intercept="0.5"/></feComponentTransfer>
    <feComposite in="w" in2="gb" operator="in" result="tex"/>
    <feMorphology in="w" operator="erode" radius="2.2" result="inner"/>
    <feComposite in="w" in2="inner" operator="out" result="rim"/>
    <feColorMatrix in="rim" type="matrix" values="0.62 0 0 0 0  0 0.62 0 0 0  0 0 0.66 0 0  0 0 0 0.55 0" result="rd"/>
    <feGaussianBlur in="rd" stdDeviation="0.7" result="rs"/>
    <feMerge><feMergeNode in="tex"/><feMergeNode in="rs"/></feMerge>
  </filter>
  <filter id="wcsoft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="${seed + 1}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="w"/>
    <feGaussianBlur in="w" stdDeviation="2.2" result="b"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="${seed + 9}" result="g"/>
    <feColorMatrix in="g" type="luminanceToAlpha" result="ga"/>
    <feComponentTransfer in="ga" result="gb"><feFuncA type="linear" slope="0.7" intercept="0.62"/></feComponentTransfer>
    <feComposite in="b" in2="gb" operator="in"/>
  </filter>
  <filter id="bloom" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${seed + 2}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="30" xChannelSelector="R" yChannelSelector="G" result="w"/>
    <feGaussianBlur in="w" stdDeviation="9"/>
  </filter>
  <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${seed + 5}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="soft6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="soft20"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="soft50" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>
</defs>`;
}

export function svg(w, h, body, seed = 3, bg = null) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(seed)}${
    bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ""
  }${body}</svg>`;
}

// ---------- landscape pieces ----------

export function sky(w, h, R, { top = PAL.skyTop, mid = PAL.skyMid, low = PAL.skyLow, warm = PAL.light, sunX = 0.25 } = {}) {
  const id = "sk" + Math.floor(R() * 1e6);
  let s = `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="0.55" stop-color="${mid}"/><stop offset="1" stop-color="${low}"/></linearGradient>`;
  s += `<rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" fill="url(#${id})" filter="url(#wcsoft)"/>`;
  s += `<ellipse cx="${w * sunX}" cy="${h * 0.62}" rx="${w * 0.35}" ry="${h * 0.3}" fill="${warm}" opacity="0.45" filter="url(#soft50)"/>`;
  return s;
}

// Cumulus cloud: stacked bumps with a shaded underside
export function cloud(cx, cy, wdt, R, op = 0.95) {
  let s = "";
  const n = 5 + Math.floor(R() * 4);
  const bumps = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = cx - wdt / 2 + t * wdt + (R() - 0.5) * wdt * 0.08;
    const r = wdt * (0.12 + Math.sin(t * Math.PI) * 0.14 + R() * 0.05);
    bumps.push([x, cy - r * 0.55, r]);
  }
  // shade underside
  s += `<ellipse cx="${cx}" cy="${cy + wdt * 0.05}" rx="${wdt * 0.55}" ry="${wdt * 0.11}" fill="${PAL.cloudShade}" opacity="0.65" filter="url(#wcsoft)"/>`;
  let body = "";
  for (const [x, y, r] of bumps) body += `<path d="${blob(x, y, r, r * 0.86, R, 0.08, 10)}" fill="${PAL.cloud}"/>`;
  body += `<path d="${blob(cx, cy, wdt * 0.52, wdt * 0.1, R, 0.06, 10)}" fill="${PAL.cloud}"/>`;
  s += `<g opacity="${op}" filter="url(#wcsoft)">${body}</g>`;
  // warm lit tops
  for (const [x, y, r] of bumps.slice(0, Math.ceil(n / 2)))
    s += `<path d="${blob(x - r * 0.15, y - r * 0.25, r * 0.55, r * 0.4, R, 0.1, 9)}" fill="${PAL.light}" opacity="0.16" filter="url(#wcsoft)"/>`;
  return s;
}

// A band of land between y0 (horizon line, wobbly) and the bottom
export function landBand(w, h, y0, amp, color, R, { op = 0.9, step = 120, darkTo = null, filter = "wc", grad = true } = {}) {
  const pts = [[-60, y0]];
  for (let x = 0; x <= w + 60; x += step) pts.push([x, y0 + Math.sin(x / (w / 2.3) + R() * 2) * amp + (R() - 0.5) * amp * 0.6]);
  const top = spline(pts, false);
  const d = `${top} L${w + 80},${h + 80} L-80,${h + 80} Z`;
  if (!grad) return fill(d, color, op, filter);
  const id = "lg" + Math.floor(R() * 1e7);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${darkTo || color}"/></linearGradient>${fill(
    d,
    `url(#${id})`,
    op,
    filter,
  )}`;
}

// Feather-grass / steppe grass tufts along a band
export function grass(x0, x1, y, R, { n = 60, hgt = 60, color = PAL.steppeDeep, light = PAL.gold, w = 2.2, op = 0.8 } = {}) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), yy = y + (R() - 0.5) * 20, hh = hgt * (0.5 + R() * 0.8);
    const lean = (R() - 0.35) * hh * 0.5;
    const c = R() < 0.35 ? light : color;
    s += `<path d="M${f(x)},${f(yy)} Q${f(x + lean * 0.3)},${f(yy - hh * 0.6)} ${f(x + lean)},${f(yy - hh)}" stroke="${c}" stroke-width="${f(w * (0.6 + R() * 0.8))}" stroke-opacity="${op}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g filter="url(#ink)">${s}</g>`;
}

// Feather grass plumes (ковыль) — silvery arcs
export function featherGrass(x0, x1, y, R, { n = 30, hgt = 120, color = "#efe7cf", op = 0.85 } = {}) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), hh = hgt * (0.6 + R() * 0.7), lean = hh * (0.45 + R() * 0.4);
    s += `<path d="M${f(x)},${f(y)} C${f(x + lean * 0.1)},${f(y - hh * 0.7)} ${f(x + lean * 0.6)},${f(y - hh)} ${f(x + lean)},${f(y - hh * 0.75)}" stroke="${color}" stroke-width="${f(2 + R() * 2.5)}" stroke-opacity="${op}" fill="none" stroke-linecap="round"/>`;
  }
  return `<g filter="url(#ink)">${s}</g>`;
}

// ---------- objects ----------

// Kazakh yurt (киіз үй), side view. x = centre, y = ground, s = scale (s=1 -> 300px wide)
export function yurt(x, y, s, R, { felt = PAL.felt, shade = PAL.feltShade, door = PAL.red, big = false, smoke = false } = {}) {
  const W = 300 * s, H = 100 * s, D = 118 * s;
  const L = x - W / 2, Rr = x + W / 2, top = y - H;
  let g = "";
  // ground shadow
  g += `<ellipse cx="${x + W * 0.08}" cy="${y + 4 * s}" rx="${W * 0.62}" ry="${18 * s}" fill="${PAL.shadow}" opacity="0.35" filter="url(#wcsoft)"/>`;
  // wall
  const wall = `M${L},${y} Q${L - 5 * s},${(y + top) / 2} ${L + 2 * s},${top} L${Rr - 2 * s},${top} Q${Rr + 5 * s},${(y + top) / 2} ${Rr},${y} Z`;
  g += wash(wall, felt, { op: 0.95, layers: 2, R, dx: 2 });
  // shaded right part of wall
  g += fill(`M${x + W * 0.18},${top} L${Rr - 4 * s},${top} L${Rr},${y} L${x + W * 0.22},${y} Z`, shade, 0.55);
  // dome
  const dome = spline([[L - 8 * s, top + 6 * s], [L + W * 0.07, top - D * 0.4], [L + W * 0.24, top - D * 0.8], [x, top - D], [Rr - W * 0.24, top - D * 0.8], [Rr - W * 0.07, top - D * 0.4], [Rr + 8 * s, top + 6 * s]], false) + ` Z`;
  g += wash(dome, felt, { op: 0.97, layers: 2, R, dx: 2 });
  g += outline(dome.replace(/ Z$/, ""), 2.2 * Math.max(s, 0.6), 0.5) + outline(`M${L},${y} L${L + 4 * s},${top} M${Rr - 4 * s},${top} L${Rr},${y}`, 2 * Math.max(s, 0.6), 0.45);
  g += fill(spline([[x + W * 0.1, top - D * 0.98], [Rr - W * 0.1, top - D * 0.52], [Rr + 6 * s, top + 4 * s]]) + ` L${x + W * 0.16},${top + 4 * s} Z`, shade, 0.5);
  g += fill(spline([[L + W * 0.06, top - D * 0.3], [L + W * 0.2, top - D * 0.72], [x - W * 0.05, top - D * 0.95], [x - W * 0.1, top - D * 0.6], [L + W * 0.12, top - 2 * s]], true), PAL.light, 0.28, "wcsoft");
  // binding bands (басқұр) — ornamented ribbons
  g += line(`M${L + 2 * s},${top + H * 0.08} L${Rr - 2 * s},${top + H * 0.08}`, PAL.redDeep, 7 * s, 0.75);
  g += line(`M${L + 1 * s},${top + H * 0.42} L${Rr - 1 * s},${top + H * 0.42}`, PAL.redDeep, 4 * s, 0.55);
  // dome ribs (уық) hints
  for (let i = 1; i < 6; i++) {
    const t = i / 6, bx = L + W * t;
    g += line(`M${f(bx)},${f(top + 2 * s)} Q${f(bx + (x - bx) * 0.3)},${f(top - D * 0.6)} ${f(x + (bx - x) * 0.12)},${f(top - D * 0.95)}`, shade, 2 * s, 0.45);
  }
  // shanyrak (crown) + smoke
  g += fill(blob(x, top - D + 4 * s, 22 * s, 7 * s, R, 0.05, 10), PAL.woodDeep, 0.85);
  if (smoke) {
    for (let i = 0; i < 4; i++)
      g += `<path d="${blob(x + i * 18 * s + (R() - 0.5) * 10 * s, top - D - 30 * s - i * 46 * s, (16 + i * 8) * s, (12 + i * 5) * s, R, 0.2, 9)}" fill="#e8e4dc" opacity="${0.5 - i * 0.1}" filter="url(#wcsoft)"/>`;
  }
  // door
  const dw = (big ? 58 : 46) * s, dh = H * (big ? 0.96 : 0.9), dx0 = x - dw / 2 - W * 0.06;
  g += wash(`M${dx0},${y} L${dx0},${y - dh} L${dx0 + dw},${y - dh} L${dx0 + dw},${y} Z`, door, { op: 0.9, layers: 2, R, dx: 2 });
  // door ornament (қошқар мүйіз) — simple ram-horn curls
  const oc = PAL.gold;
  const ox = dx0 + dw / 2, oy = y - dh * 0.62;
  g += line(`M${ox - 14 * s},${oy} q${-8 * s},${-14 * s} ${2 * s},${-16 * s} q${8 * s},0 ${4 * s},${8 * s} M${ox + 14 * s},${oy} q${8 * s},${-14 * s} ${-2 * s},${-16 * s} q${-8 * s},0 ${-4 * s},${8 * s} M${ox},${oy + 6 * s} L${ox},${oy - 18 * s}`, oc, 2.6 * s, 0.9);
  g += line(`M${dx0},${y - dh} L${dx0 + dw},${y - dh}`, PAL.woodDeep, 4 * s, 0.8);
  return `<g>${g}</g>`;
}

// Horse, side view, facing right if dir=1. x,y = hooves centre on ground; s scale (s=1 -> ~200px long)
export function horse(x, y, s, R, { color = "#8a5a3c", dir = 1, grazing = false, mane = "#3a2a22", rider = null } = {}) {
  const k = (px, py) => [x + px * s * dir, y + py * s];
  const P = (arr) => arr.map(([a, b]) => k(a, b));
  const body = spline(P([[-70, -95], [-30, -112], [30, -110], [62, -100], [70, -80], [55, -62], [10, -58], [-40, -60], [-72, -70]]), true);
  const neck = grazing
    ? spline(P([[45, -105], [80, -90], [105, -40], [118, -8], [102, -6], [80, -45], [50, -70]]), true)
    : spline(P([[42, -104], [70, -140], [92, -170], [110, -168], [96, -130], [70, -82]]), true);
  const head = grazing ? blob(...k(116, -6), 20 * s, 10 * s, R, 0.1, 9) : spline(P([[88, -172], [108, -176], [132, -150], [126, -142], [104, -152]]), true);
  let g = `<ellipse cx="${x}" cy="${y + 2}" rx="${90 * s}" ry="${9 * s}" fill="${PAL.shadow}" opacity="0.3" filter="url(#wcsoft)"/>`;
  const legs = [[-58, -64, -62, 0], [-44, -62, -40, 0], [42, -62, 48, 0], [56, -64, 60, 0]];
  let L = "";
  for (const [a, b, c, d] of legs) {
    const [x1, y1] = k(a, b), [x2, y2] = k(c, d);
    L += `M${f(x1)},${f(y1)} L${f(x2)},${f(y2)} `;
  }
  let LG = "";
  for (const [a, b, c] of [[-60, -66, -64], [-44, -64, -40], [40, -64, 46], [56, -66, 62]]) {
    const pts = [k(a - 7, b), k(a + 7, b), k((a + c) / 2 + 5, -30), k(c + 4, -4), k(c + 6, 0), k(c - 6, 0), k(c - 4, -4), k((a + c) / 2 - 5, -30)];
    LG += `<path d="M${pts.map((q) => q.map(f).join(",")).join(" L")} Z" fill="${color}"/>`;
  }
  g += `<g filter="url(#wc)">${LG}</g>`;
  g += wash(body, color, { op: 0.95, layers: 2, R, dx: 2 });
  g += outline(body, 1.8 * Math.max(s, 0.7), 0.4);
  g += wash(neck, color, { op: 0.95, layers: 1, R });
  g += fill(head, color, 0.95);
  // belly shade
  g += fill(spline(P([[-60, -66], [0, -60], [55, -66], [40, -74], [-40, -74]]), true), "#000", 0.12);
  // mane & tail
  g += line(spline(P(grazing ? [[48, -106], [78, -88], [100, -42]] : [[46, -106], [72, -142], [92, -170]])), mane, 7 * s, 0.85);
  g += line(spline(P([[-70, -92], [-88, -70], [-92, -40]])), mane, 8 * s, 0.85);
  if (rider) g += rider(k(0, -110), s, dir);
  return `<g>${g}</g>`;
}

// Sheep cluster
export function sheep(x, y, s, R, { color = "#ece4d2", head = "#3a302a" } = {}) {
  let g = `<ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${6 * s}" fill="${PAL.shadow}" opacity="0.3" filter="url(#wcsoft)"/>`;
  g += line(`M${x - 16 * s},${y - 14 * s} l0,${14 * s} M${x + 14 * s},${y - 14 * s} l0,${14 * s}`, head, 4 * s, 0.9, "ink");
  g += fill(blob(x, y - 24 * s, 30 * s, 18 * s, R, 0.15, 11), color, 0.97);
  g += fill(blob(x + 30 * s, y - 28 * s, 10 * s, 8 * s, R, 0.1, 8), head, 0.9);
  return g;
}

// Bactrian camel, side view (facing right), optional load
export function camel(x, y, s, R, { color = "#b48a5c", load = false } = {}) {
  const k = (px, py) => [x + px * s, y + py * s];
  const P = (arr) => arr.map(([a, b]) => k(a, b));
  let g = `<ellipse cx="${x}" cy="${y + 2}" rx="${95 * s}" ry="${9 * s}" fill="${PAL.shadow}" opacity="0.3" filter="url(#wcsoft)"/>`;
  let L = "";
  for (const [a, c] of [[-50, -54], [-36, -38], [40, 44], [54, 58]]) {
    const [x1, y1] = k(a, -70), [x2, y2] = k(c, 0);
    L += `M${f(x1)},${f(y1)} L${f(x2)},${f(y2)} `;
  }
  g += line(L, color, 10 * s, 0.95, "wc");
  const body = spline(P([[-70, -80], [-60, -120], [-38, -150], [-20, -122], [0, -118], [22, -152], [44, -124], [66, -110], [76, -86], [50, -66], [-50, -66]]), true);
  g += wash(body, color, { op: 0.95, layers: 2, R, dx: 2 });
  g += wash(spline(P([[66, -104], [98, -112], [112, -150], [130, -160], [140, -148], [118, -136], [104, -96], [76, -84]]), true), color, { op: 0.95, layers: 1, R });
  g += fill(spline(P([[-62, -76], [0, -68], [60, -76], [40, -86], [-40, -86]]), true), "#000", 0.12);
  if (load) {
    g += wash(spline(P([[-30, -150], [-12, -176], [14, -178], [30, -150], [14, -128], [-14, -128]]), true), PAL.felt, { op: 0.95, layers: 1, R });
    g += line(`M${k(-26, -164)} L${k(26, -164)} M${k(-24, -140)} L${k(24, -140)}`.replace(/,/g, " ").replace(/ (?=[-\d.]+ )/g, ","), PAL.redDeep, 4 * s, 0.8);
    g += fill(blob(...k(0, -186), 30 * s, 10 * s, R, 0.1, 9), PAL.wood, 0.9);
  }
  return `<g>${g}</g>`;
}

// Wooden fort (острог): palisade with pointed logs + watchtower
export function fort(x, y, s, R, { width = 600, tower = true, flag = false } = {}) {
  const W = width * s, H = 120 * s;
  let g = `<ellipse cx="${x + W / 2}" cy="${y + 6 * s}" rx="${W * 0.58}" ry="${16 * s}" fill="${PAL.shadow}" opacity="0.35" filter="url(#wcsoft)"/>`;
  let logs = "";
  const n = Math.floor(W / (18 * s));
  for (let i = 0; i < n; i++) {
    const lx = x + i * (W / n), h = H * (0.92 + R() * 0.12), lw = W / n - 1.5 * s;
    const c = R() < 0.5 ? PAL.wood : "#9a7650";
    logs += `<path d="M${f(lx)},${f(y)} L${f(lx)},${f(y - h)} L${f(lx + lw / 2)},${f(y - h - 14 * s)} L${f(lx + lw)},${f(y - h)} L${f(lx + lw)},${f(y)} Z" fill="${c}" fill-opacity="0.95"/>`;
  }
  g += `<g filter="url(#wc)">${logs}</g>`;
  g += line(`M${x},${y - H * 0.3} L${x + W},${y - H * 0.3} M${x},${y - H * 0.72} L${x + W},${y - H * 0.72}`, PAL.woodDeep, 4 * s, 0.6);
  g += fill(`M${x},${y} L${x + W},${y} L${x + W},${y - H * 0.4} L${x},${y - H * 0.4} Z`, "#000", 0.1);
  if (tower) {
    const tx = x + W * 0.62, tw = 90 * s, th = 230 * s;
    g += wash(`M${tx},${y} L${tx + 6 * s},${y - th} L${tx + tw - 6 * s},${y - th} L${tx + tw},${y} Z`, "#94704a", { op: 0.97, layers: 2, R, dx: 2 });
    for (let i = 1; i < 9; i++) g += line(`M${f(tx + 4 * s)},${f(y - (th * i) / 9)} L${f(tx + tw - 4 * s)},${f(y - (th * i) / 9)}`, PAL.woodDeep, 2 * s, 0.45);
    // roof
    g += wash(`M${tx - 14 * s},${y - th} L${tx + tw / 2},${y - th - 70 * s} L${tx + tw + 14 * s},${y - th} Z`, PAL.woodDeep, { op: 0.95, layers: 1, R });
    g += fill(`M${tx + tw * 0.3},${y - th + 40 * s} L${tx + tw * 0.7},${y - th + 40 * s} L${tx + tw * 0.7},${y - th + 70 * s} L${tx + tw * 0.3},${y - th + 70 * s} Z`, "#2b2420", 0.85);
    if (flag) {
      g += line(`M${tx + tw / 2},${y - th - 70 * s} L${tx + tw / 2},${y - th - 150 * s}`, PAL.woodDeep, 3 * s, 0.9);
      g += fill(`M${tx + tw / 2},${y - th - 150 * s} q${30 * s},${8 * s} ${60 * s},0 l0,${30 * s} q${-30 * s},${8 * s} ${-60 * s},0 Z`, "#e9e4d8", 0.95);
    }
  }
  return `<g>${g}</g>`;
}

// ---------- people ----------
// Standing figure. x = feet centre, y = ground. s=1 -> ~260 px tall. Options pick clothing.
export function person(x, y, s, R, o = {}) {
  const {
    robe = PAL.blue, trim = PAL.gold, sash = PAL.red, skin = PAL.skin, hat = "borik", hatColor = PAL.red, fur = PAL.fur,
    dir = 1, beard = false, child = false, back = false, arms = "down", staff = false, musket = false, coat = false, op = 1,
  } = o;
  const k = (px, py) => [x + px * s * dir, y + py * s];
  const P = (arr) => arr.map(([a, b]) => k(a, b));
  const hh = child ? 0.72 : 1;
  const Y = (v) => v * hh;
  let g = `<ellipse cx="${x}" cy="${y + 2}" rx="${46 * s}" ry="${8 * s}" fill="${PAL.shadow}" opacity="0.3" filter="url(#wcsoft)"/>`;
  // boots
  if (o.boots !== false) g += line(`M${k(-12, 0).join(",")} L${k(-12, Y(-40)).join(",")} M${k(12, 0).join(",")} L${k(12, Y(-40)).join(",")}`, "#3b2c24", 13 * s, 0.95, "wc");
  // robe body (long shapan widening to the hem)
  const robeD = coat
    ? spline(P([[-30, Y(-150)], [-34, Y(-200)], [0, Y(-212)], [34, Y(-200)], [30, Y(-150)], [36, Y(-60)], [-36, Y(-60)]]), true)
    : spline(P([[-28, Y(-196)], [0, Y(-210)], [28, Y(-196)], [40, Y(-100)], [50, Y(-28)], [0, Y(-22)], [-50, Y(-28)], [-40, Y(-100)]]), true);
  g += body(robeD, robe, R);
  g += outline(robeD, 2 * Math.max(s, 0.6), 0.45);
  // shading half
  g += fill(spline(P([[6, Y(-206)], [28, Y(-196)], [40, Y(-100)], [50, Y(-28)], [10, Y(-24)], [8, Y(-120)]]), true), "#000", 0.13);
  if (!coat) {
    // trim along front opening and hem
    g += line(spline(P([[-6, Y(-205)], [-2, Y(-140)], [4, Y(-60)], [8, Y(-24)]])), trim, 6 * s, 0.85);
    g += line(spline(P([[-50, Y(-30)], [0, Y(-24)], [50, Y(-30)]])), trim, 6 * s, 0.75);
  } else {
    g += line(`M${k(-30, Y(-60)).join(",")} L${k(30, Y(-60)).join(",")}`, PAL.woodDeep, 4 * s, 0.6);
    g += line(spline(P([[0, Y(-205)], [0, Y(-62)]])), "#d7c38c", 3 * s, 0.8);
  }
  // sash
  g += line(spline(P([[-32, Y(-130)], [0, Y(-126)], [32, Y(-130)]])), sash, 9 * s, 0.85);
  // arms
  const armD = arms === "out"
    ? spline(P([[18, Y(-196)], [44, Y(-170)], [78, Y(-150)], [96, Y(-146)]]))
    : arms === "up"
      ? spline(P([[18, Y(-196)], [38, Y(-220)], [50, Y(-250)]]))
      : spline(P([[22, Y(-196)], [34, Y(-160)], [38, Y(-118)]]));
  g += line(armD, robe, 17 * s, 0.97 * op, "wc");
  g += line(spline(P([[-22, Y(-196)], [-32, Y(-160)], [-36, Y(-120)]])), robe, 17 * s, 0.97 * op, "wc");
  const hand = arms === "out" ? k(100, Y(-146)) : arms === "up" ? k(52, Y(-256)) : k(38, Y(-112));
  g += fill(blob(...hand, 8 * s, 7 * s, R, 0.1, 8), skin, 0.95);
  g += fill(blob(...k(-36, Y(-114)), 8 * s, 7 * s, R, 0.1, 8), skin, 0.95);
  if (staff) g += line(`M${k(40, Y(-250)).join(",")} L${k(40, 0).join(",")}`, PAL.woodDeep, 5 * s, 0.9);
  if (o.lance) g += line(`M${k(34, Y(-380)).join(",")} L${k(30, Y(-40)).join(",")}`, PAL.woodDeep, 5 * s, 0.95) + fill(`M${k(28, Y(-380)).join(",")} L${k(34, Y(-420)).join(",")} L${k(40, Y(-380)).join(",")} Z`, "#8b8f96", 0.95, "ink");
  if (musket) g += line(`M${k(30, Y(-300)).join(",")} L${k(36, Y(-60)).join(",")}`, "#3a2e28", 6 * s, 0.95) + line(`M${k(30, Y(-300)).join(",")} L${k(31, Y(-330)).join(",")}`, "#8b8f96", 3 * s, 0.9);
  // head
  const [hx, hy] = k(0, Y(-232));
  g += fill(blob(hx, hy, 21 * s, 24 * s, R, 0.05, 10), skin, 1, "ink");
  if (!back) {
    g += fill(blob(hx + 7 * s * dir, hy + 3 * s, 10 * s, 14 * s, R, 0.1, 8), PAL.skinShade, 0.3);
    // eyes, brows (closed-arc storybook style)
    g += line(`M${f(hx + 2 * s * dir)},${f(hy - 2 * s)} q${3 * s * dir},${-2 * s} ${6 * s * dir},0 M${f(hx + 12 * s * dir)},${f(hy - 2 * s)} q${3 * s * dir},${-2 * s} ${5 * s * dir},0`, PAL.hair, 1.8 * s, 0.9, "ink");
    g += fill(blob(hx - 6 * s * dir, hy + 4 * s, 4 * s, 3 * s, R, 0.1, 6), "#d58f78", 0.4);
  } else {
    g += fill(blob(hx, hy - 4 * s, 20 * s, 18 * s, R, 0.08, 9), PAL.hair, 0.85);
  }
  if (beard && !back) g += fill(spline([[hx - 12 * s, hy + 10 * s], [hx + 4 * s * dir, hy + 36 * s], [hx + 18 * s * dir, hy + 10 * s], [hx + 4 * s * dir, hy + 16 * s]], true), beard === true ? PAL.hair : beard, 0.9);
  // hats
  if (hat === "borik") {
    g += fill(blob(hx, hy - 20 * s, 24 * s, 16 * s, R, 0.06, 10), hatColor, 0.95);
    g += fill(blob(hx, hy - 10 * s, 27 * s, 8 * s, R, 0.12, 12), fur, 0.95);
  } else if (hat === "tricorn") {
    g += fill(`M${hx - 30 * s},${hy - 14 * s} Q${hx},${hy - 44 * s} ${hx + 30 * s},${hy - 14 * s} Q${hx},${hy - 22 * s} ${hx - 30 * s},${hy - 14 * s} Z`, "#2b2826", 0.95);
  } else if (hat === "kimeshek") {
    g += fill(blob(hx, hy - 6 * s, 27 * s, 30 * s, R, 0.05, 10), PAL.white, 0.95);
    g += fill(blob(hx, hy - 30 * s, 22 * s, 12 * s, R, 0.05, 10), PAL.white, 0.95);
  } else if (hat === "kalpak") {
    g += fill(`M${hx - 24 * s},${hy - 12 * s} L${hx - 8 * s},${hy - 54 * s} L${hx + 8 * s},${hy - 54 * s} L${hx + 24 * s},${hy - 12 * s} Z`, "#ece4d2", 0.95);
    g += line(`M${hx - 24 * s},${hy - 12 * s} L${hx + 24 * s},${hy - 12 * s}`, PAL.ink, 3 * s, 0.6);
  } else if (hat === "skullcap") {
    g += fill(blob(hx, hy - 16 * s, 20 * s, 10 * s, R, 0.05, 10), hatColor, 0.95);
  }
  return `<g>${g}</g>`;
}

// ---------- painterly area fill ----------
// Lays a gradient wash inside shape d, adds wet-in-wet blooms and dry-brush streaks, then wobbles the edge.
let _pid = 0;
export function paint(d, R, { top, bottom = null, blooms = [], nBlooms = 6, streak = null, nStreaks = 0, op = 1, edge = "wc", bbox = [0, 0, 2400, 1350], dir = "v" } = {}) {
  const id = "pa" + _pid++;
  const [bx, by, bw, bh] = bbox;
  let s = `<clipPath id="${id}c"><path d="${d}"/></clipPath>`;
  s += `<linearGradient id="${id}g" x1="0" y1="0" x2="${dir === "h" ? 1 : 0}" y2="${dir === "h" ? 0 : 1}"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom || top}"/></linearGradient>`;
  let inner = `<rect x="${bx - 50}" y="${by - 50}" width="${bw + 100}" height="${bh + 100}" fill="url(#${id}g)"/>`;
  const cols = blooms.length ? blooms : [top];
  for (let i = 0; i < nBlooms; i++) {
    const c = cols[i % cols.length];
    const cx = bx + R() * bw, cy = by + R() * bh, rx = bw * (0.08 + R() * 0.18), ry = Math.max(bh * (0.1 + R() * 0.25), 20);
    inner += `<path d="${blob(cx, cy, rx, ry, R, 0.3, 10)}" fill="${c}" opacity="${(0.18 + R() * 0.22).toFixed(2)}" filter="url(#bloom)"/>`;
  }
  if (streak) {
    for (let i = 0; i < nStreaks; i++) {
      const cx = bx + R() * bw, cy = by + R() * bh, len = bw * (0.05 + R() * 0.12);
      inner += `<path d="${blob(cx, cy, len, 2 + R() * 4, R, 0.25, 10)}" fill="${streak}" opacity="${(0.12 + R() * 0.2).toFixed(2)}"/>`;
    }
  }
  return `${s}<g opacity="${op}" ${edge ? `filter="url(#${edge})"` : ""}><g clip-path="url(#${id}c)">${inner}</g></g>`;
}

// Sepia pencil outline for objects and figures (hand-drawn animation line)
export const outline = (d, w = 2.2, op = 0.55, color = "#4a3326") => line(d, color, w, op, "ink");

// Opaque body colour (for figures) with a watercolour glaze on top so nothing behind shows through.
export const body = (d, color, R, op = 0.55) => fill(d, color, 1, "ink") + wash(d, color, { op, layers: 2, R, dx: 3 });

// Galloping horse with rider, monochrome ink-wash (sumi-e) silhouette. x,y = belly centre; s scale; facing right.
export function inkRider(x, y, s, R, { ink = "#2b2522", op = 0.85, spear = false } = {}) {
  const k = (px, py) => `${(x + px * s).toFixed(1)},${(y + py * s).toFixed(1)}`;
  const leg = (pts, w0, w1) => {
    // tapered leg polygon through 3 points
    const [a, b, c] = pts;
    const n = (p, q, w) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [(-dy / L) * w, (dx / L) * w]; };
    const na = n(a, b, w0), nb = n(a, c, (w0 + w1) / 2), nc = n(b, c, w1);
    return `M${k(a[0] + na[0], a[1] + na[1])} L${k(b[0] + nb[0], b[1] + nb[1])} L${k(c[0] + nc[0], c[1] + nc[1])} L${k(c[0] - nc[0], c[1] - nc[1])} L${k(b[0] - nb[0], b[1] - nb[1])} L${k(a[0] - na[0], a[1] - na[1])} Z`;
  };
  let g = "";
  // barrel
  g += `<path d="M${k(-62, -4)} C${k(-60, -30)} ${k(-20, -34)} ${k(20, -32)} C${k(48, -30)} ${k(62, -18)} ${k(60, 2)} C${k(56, 20)} ${k(10, 24)} ${k(-20, 22)} C${k(-48, 20)} ${k(-64, 14)} ${k(-62, -4)} Z" fill="${ink}" fill-opacity="${op}"/>`;
  // neck + head reaching forward
  g += `<path d="M${k(34, -26)} C${k(52, -46)} ${k(70, -64)} ${k(88, -74)} L${k(100, -80)} L${k(106, -70)} L${k(128, -52)} C${k(132, -44)} ${k(126, -38)} ${k(118, -42)} L${k(98, -50)} C${k(84, -38)} ${k(70, -18)} ${k(58, -2)} Z" fill="${ink}" fill-opacity="${op}"/>`;
  g += `<path d="M${k(96, -80)} L${k(98, -94)} L${k(106, -82)} Z" fill="${ink}" fill-opacity="${op}"/>`;
  // legs: full gallop
  g += `<path d="${leg([[44, 8], [72, 26], [104, 30]], 7, 3.5)} ${leg([[34, 12], [52, 36], [44, 58]], 7, 3.5)} ${leg([[-46, 10], [-76, 26], [-102, 40]], 8, 3.5)} ${leg([[-36, 14], [-46, 40], [-30, 58]], 8, 3.5)}" fill="${ink}" fill-opacity="${op}"/>`;
  // tail and mane streaming in the wind
  g += `<path d="M${k(-60, -14)} C${k(-80, -24)} ${k(-100, -18)} ${k(-122, -28)}" stroke="${ink}" stroke-opacity="${op * 0.8}" stroke-width="${(8 * s).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  g += `<path d="M${k(86, -74)} C${k(70, -70)} ${k(54, -60)} ${k(38, -56)}" stroke="${ink}" stroke-opacity="${op * 0.7}" stroke-width="${(6 * s).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  // rider crouched forward, cloak flying
  g += `<path d="M${k(-14, -30)} C${k(-16, -58)} ${k(0, -80)} ${k(20, -88)} L${k(34, -80)} C${k(30, -60)} ${k(22, -44)} ${k(16, -30)} Z" fill="${ink}" fill-opacity="${op}"/>`;
  g += `<path d="M${k(-6, -76)} C${k(-30, -80)} ${k(-50, -70)} ${k(-70, -76)} L${k(-50, -62)} C${k(-30, -60)} ${k(-14, -60)} ${k(-4, -58)} Z" fill="${ink}" fill-opacity="${op * 0.6}"/>`;
  g += `<circle cx="${(x + 30 * s).toFixed(1)}" cy="${(y - 98 * s).toFixed(1)}" r="${(10 * s).toFixed(1)}" fill="${ink}" fill-opacity="${op}"/>`;
  g += `<path d="M${k(18, -102)} L${k(30, -122)} L${k(42, -102)} Z" fill="${ink}" fill-opacity="${op}"/>`;
  g += `<path d="M${k(24, -74)} L${k(66, -60)}" stroke="${ink}" stroke-opacity="${op}" stroke-width="${(6 * s).toFixed(1)}" stroke-linecap="round"/>`;
  if (spear) g += `<path d="M${k(-30, -40)} L${k(120, -150)}" stroke="${ink}" stroke-opacity="${op}" stroke-width="${(3 * s).toFixed(1)}" stroke-linecap="round"/>`;
  return `<g filter="url(#wc)">${g}</g>`;
}

// Dombra, body lower-left; length L from body bottom to head. (x,y) = body centre, angle in degrees.
export function dombra(x, y, L, angle, R) {
  const s = L / 900;
  const P = (px, py) => `${(px * s).toFixed(1)},${(py * s).toFixed(1)}`;
  let g = "";
  const bodyD = `M${P(0, -170)} C${P(120, -170)} ${P(150, -40)} ${P(120, 60)} C${P(90, 140)} ${P(40, 170)} ${P(0, 170)} C${P(-40, 170)} ${P(-90, 140)} ${P(-120, 60)} C${P(-150, -40)} ${P(-120, -170)} ${P(0, -170)} Z`;
  g += fill(bodyD, "#b07a45", 1, "ink") + wash(bodyD, "#9a6434", { op: 0.5, layers: 2, R }) + outline(bodyD, 3 * s + 1, 0.6);
  g += fill(`M${P(-24, -165)} L${P(24, -165)} L${P(20, -780)} L${P(-20, -780)} Z`, "#8a5a32", 1, "ink");
  g += fill(`M${P(-30, -780)} L${P(30, -780)} L${P(26, -900)} L${P(-26, -900)} Z`, "#6e4526", 1, "ink");
  for (let i = 0; i < 9; i++) g += line(`M${P(-22, -260 - i * 58)} L${P(22, -260 - i * 58)}`, "#3a2a1e", 2.2 * s + 1, 0.7, null);
  g += line(`M${P(-8, 120)} L${P(-8, -880)} M${P(8, 120)} L${P(8, -880)}`, "#efe8d6", 2 * s + 0.8, 0.9, null);
  g += fill(`M${P(-30, 110)} L${P(30, 110)} L${P(30, 126)} L${P(-30, 126)} Z`, "#3a2a1e", 0.9, null);
  return `<g transform="translate(${x},${y}) rotate(${angle})">${g}</g>`;
}

// River band between two wobbly banks, painted with blooms and glints. top/bot = arrays of [x,y].
export function riverBand(topPts, botPts, R, W, { glints = 40 } = {}) {
  const d = `${spline(topPts)} L${spline([...botPts].reverse()).slice(1)} Z`;
  const ys = [...topPts, ...botPts].map((p) => p[1]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  let s = paint(d, R, { top: "#a9cfe2", bottom: "#4f8fbf", blooms: ["#eaf2ee", "#4f8fbf", "#b9d7e3", "#f3dfb4", "#3f7fae"], nBlooms: 16, streak: "#ffffff", nStreaks: 50, bbox: [0, y0, W, y1 - y0] });
  for (let i = 0; i < glints; i++) {
    const x = R() * W, y = y0 + 20 + R() * (y1 - y0 - 40);
    s += line(`M${x.toFixed(0)},${y.toFixed(0)} l${(30 + R() * 70).toFixed(0)},0`, "#ffffff", 3, 0.45, "ink");
  }
  s += line(spline(topPts), "#5e7440", 5, 0.35, "wc");
  return s;
}

// Striped barrier (шлагбаум) on two posts
export function barrier(x, y, s, R) {
  let g = line(`M${x},${y} L${x},${y - 90 * s} M${x + 260 * s},${y} L${x + 260 * s},${y - 70 * s}`, "#4a3a2c", 9 * s, 0.95, "wc");
  let st = "";
  for (let i = 0; i < 8; i++) st += `<path d="M${x + i * 34 * s},${y - 92 * s} L${x + (i + 0.5) * 34 * s},${y - 92 * s} L${x + (i + 0.5) * 34 * s},${y - 76 * s} L${x + i * 34 * s},${y - 76 * s} Z" fill="#1f1d1d"/>`;
  g += `<g filter="url(#wc)"><path d="M${x - 10 * s},${y - 92 * s} L${x + 275 * s},${y - 92 * s} L${x + 275 * s},${y - 76 * s} L${x - 10 * s},${y - 76 * s} Z" fill="#efe9dc"/>${st}</g>`;
  return g;
}

// Small log guard hut with a pitched roof
export function hut(x, y, s, R) {
  const w = 220 * s, h = 140 * s;
  let g = `<ellipse cx="${x + w / 2}" cy="${y + 4}" rx="${w * 0.7}" ry="${12 * s}" fill="${PAL.shadow}" opacity="0.35" filter="url(#wcsoft)"/>`;
  g += body(`M${x},${y} L${x},${y - h} L${x + w},${y - h} L${x + w},${y} Z`, "#94704a", R);
  for (let i = 1; i < 6; i++) g += line(`M${x},${y - (h * i) / 6} L${x + w},${y - (h * i) / 6}`, PAL.woodDeep, 2.4 * s, 0.5);
  g += body(`M${x - 20 * s},${y - h} L${x + w / 2},${y - h - 90 * s} L${x + w + 20 * s},${y - h} Z`, "#6e5238", R);
  g += fill(`M${x + w * 0.6},${y} L${x + w * 0.6},${y - h * 0.7} L${x + w * 0.85},${y - h * 0.7} L${x + w * 0.85},${y} Z`, "#2e241e", 0.9);
  g += outline(`M${x - 20 * s},${y - h} L${x + w / 2},${y - h - 90 * s} L${x + w + 20 * s},${y - h} M${x},${y - h} L${x},${y} L${x + w},${y} L${x + w},${y - h}`, 2, 0.45);
  return g;
}

export const soldier = (x, y, s, R, dir = 1) => person(x, y, s, R, { robe: "#3e5a3f", trim: "#a8443a", sash: "#a8443a", coat: true, hat: "tricorn", musket: true, dir });

// Horse with a mounted rider (long robe draped over the saddle). y = ground under the hooves.
export function rider(x, y, s, R, { horseColor = "#8a5a3c", dir = 1, grazing = false, ...p } = {}) {
  let g = horse(x, y, s, R, { color: horseColor, dir, grazing });
  // stirrup leg hanging on the near side
  g += line(`M${x - 4 * s * dir},${y - 100 * s} L${x + 2 * s * dir},${y - 52 * s}`, "#3b2c24", 12 * s, 0.95, "wc");
  g += person(x - 6 * s * dir, y - 44 * s, s * 0.9, R, { boots: false, ...p, dir });
  return g;
}

// Tall wooden watchtower on four legs with a roofed platform; a guard stands on it.
export function tower(x, y, s, R, { guard = true } = {}) {
  const w = 130 * s, h = 420 * s, top = y - h;
  let g = `<ellipse cx="${x}" cy="${y + 6}" rx="${w * 1.1}" ry="${16 * s}" fill="${PAL.shadow}" opacity="0.35" filter="url(#wcsoft)"/>`;
  // legs and cross-bracing
  g += line(`M${x - w / 2},${y} L${x - w / 2.6},${top + 60 * s} M${x + w / 2},${y} L${x + w / 2.6},${top + 60 * s}`, PAL.woodDeep, 14 * s, 0.95, "wc");
  let br = "";
  for (let i = 0; i < 4; i++) { const y0 = y - (i * h) / 4.6, y1 = y - ((i + 1) * h) / 4.6; br += `M${x - w / 2 + i * 4 * s},${y0} L${x + w / 2 - (i + 1) * 4 * s},${y1} M${x + w / 2 - i * 4 * s},${y0} L${x - w / 2 + (i + 1) * 4 * s},${y1} `; }
  g += line(br, "#7a5a3c", 6 * s, 0.85, "wc");
  // platform cabin
  const cab = `M${x - w * 0.62},${top + 70 * s} L${x + w * 0.62},${top + 70 * s} L${x + w * 0.62},${top - 10 * s} L${x - w * 0.62},${top - 10 * s} Z`;
  g += body(cab, "#94704a", R) + outline(cab, 2.2 * s, 0.5);
  for (let i = 1; i < 4; i++) g += line(`M${x - w * 0.62},${top + 70 * s - i * 20 * s} L${x + w * 0.62},${top + 70 * s - i * 20 * s}`, PAL.woodDeep, 2 * s, 0.5);
  if (guard) g += person(x + 8 * s, top + 40 * s, 0.55 * s, R, { robe: "#3e5a3f", coat: true, hat: "tricorn", musket: true, trim: "#a8443a", sash: "#a8443a", dir: -1 });
  // pitched roof on posts
  g += line(`M${x - w * 0.6},${top - 10 * s} L${x - w * 0.6},${top - 110 * s} M${x + w * 0.6},${top - 10 * s} L${x + w * 0.6},${top - 110 * s}`, PAL.woodDeep, 6 * s, 0.9, "wc");
  const roof = `M${x - w * 0.85},${top - 105 * s} L${x},${top - 190 * s} L${x + w * 0.85},${top - 105 * s} Z`;
  g += body(roof, PAL.woodDeep, R) + outline(roof, 2 * s, 0.5);
  return g;
}
