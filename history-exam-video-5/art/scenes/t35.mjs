// Test 3: the gathering's talk turns into an evening zhyr by the fire; years later the young listener, now old, tells it to a child.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, grass, yurt, person, horse, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";
import { zhyrauOld } from "../lib/hill.mjs";

export const YOUTH = { robe: "#4f6e4a", under: "#c9b68a", hat: "#a8443a", hatKind: "takiya", beard: false, moustache: true, plume: false };
const seat = (x, y, sc, flip, inner) => `<g transform="translate(${x},${y}) scale(${flip ? -sc : sc},${sc}) translate(-1140,-1345)">${inner}</g>`;

export default function () {
  const W = 2400, H = 1350;
  let R = rng(541);
  // ---------------- dusk by the river ----------------
  let b = sky(W, H, R, { top: "#3d4870", mid: "#9a7a92", low: "#f0a868", warm: "#f6b070", sunX: 0.72 });
  b += cloud(700, 220, 520, R, 0.35) + cloud(1800, 170, 640, R, 0.3);
  b += paint(`${spline([[-80, 690], [700, 676], [1500, 700], [2480, 684]])} L2480,800 L-80,800 Z`, R, { top: "#6d5a74", bottom: "#7d6a70", blooms: ["#8a6a7a"], nBlooms: 5, edge: "wcsoft", bbox: [0, 670, W, 130] });
  b += `<path d="${spline([[-80, 744], [800, 736], [1600, 756], [2480, 742]])} L2480,770 L-80,770 Z" fill="#e9a970" opacity="0.55" filter="url(#wcsoft)"/>`;
  b += paint(`${spline([[-80, 770], [800, 760], [1600, 780], [2480, 766]])} L2480,1450 L-80,1450 Z`, R, { top: "#5d5a4a", bottom: "#3a3a2e", blooms: ["#6e6448", "#4a4636", "#7a6a48"], nBlooms: 16, streak: "#2e2e24", nStreaks: 70, bbox: [0, 760, W, 690] });
  for (const [x, y, s] of [[1500, 790, 0.38], [1600, 786, 0.42], [1720, 792, 0.36], [2050, 790, 0.4]]) b += yurt(x, y, s, R, { felt: "#bdb2a6", shade: "#8a8090", door: "#f2b45a" });
  b += horse(1900, 860, 0.5, R, { color: "#4a3a30", dir: -1, grazing: true });
  // warm ground light round the hearth
  b += `<ellipse cx="820" cy="1080" rx="760" ry="230" fill="#f2a24e" opacity="0.32" filter="url(#soft50)"/>`;
  // the hearth stones
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    b += fill(blob(820 + Math.cos(a) * 90, 1110 + Math.sin(a) * 26, 22, 14, R, 0.2, 7), "#5a5248", 0.95, "ink");
  }
  b += grass(0, W, 1320, R, { n: 90, hgt: 60, color: "#2e3226", light: "#7a6a40" });
  const plate = svg(W, H, b, 541, "#3a3a2e");
  // flames + glow, a layer of its own so it can flicker
  R = rng(543);
  let f = `<ellipse cx="900" cy="1040" rx="300" ry="190" fill="#ffb347" opacity="0.45" filter="url(#soft50)"/>`;
  f += fill(spline([[830, 1110], [850, 1020], [880, 960], [900, 890], [930, 980], [960, 1030], [970, 1110]], true), "#f08a2e", 0.95, "wc");
  f += fill(spline([[860, 1110], [880, 1040], [905, 975], [930, 1050], [945, 1110]], true), "#ffd36a", 0.95, "wc");
  f += fill(spline([[884, 1110], [900, 1060], [916, 1110]], true), "#fff3c4", 0.95, "wcsoft");
  const fire = svg(W, H, `<g transform="translate(-80,0)">${f}</g>`, 543);
  // the zhyrau, the listeners and the young man nearest the fire
  R = rng(545);
  let c = "";
  c += person(1260, 1000, 0.82, R, { robe: "#5f4a3a", hat: "kalpak", beard: "#d9d4c6", staff: true, dir: -1 });
  c += person(1340, 990, 0.8, R, { robe: "#a8443a", hat: "kimeshek", dir: -1 });
  c += person(1180, 984, 0.76, R, { robe: "#34507a", hat: "borik", hatColor: "#3a2f2a", dir: -1 });
  c += seat(540, 1205, 0.34, false, zhyrauOld(R));
  c += seat(650, 1250, 0.27, false, khan(R, { robe: "#34507a", under: "#c9b68a", hat: "#3a2f2a", hatKind: "borik", plume: false, beardColor: "#4a403a" }));
  c += seat(1100, 1250, 0.27, true, khan(R, { robe: "#7a5a3e", under: "#c9b68a", hat: "#3a2f2a", hatKind: "kalpak", plume: false, beardColor: "#bdb6aa", beardLen: 1.2 }));
  const youth = seat(930, 1300, 0.3, true, khan(R, YOUTH));
  const figs = svg(W, H, c, 545);
  const youthL = svg(W, H, youth, 547);
  // ---------------- years later: the same man, old now, tells it to a child ----------------
  const plate2 = interior(549, { hanging: "#2f5a6a", warm: 0.6 });
  R = rng(551);
  const elder = `<g transform="translate(560,0) scale(-1,1) translate(-1140,0)">${khan(R, { ...YOUTH, hat: "#ece4d2", hatKind: "kalpak", beard: true, beardColor: "#e9e5dc", beardLen: 1.4, beardGrey: 0, browColor: "#cfc8bb", reach: true })}</g>`;
  const kid = `<g transform="translate(1160,1420) scale(0.52) translate(-1140,-1345)">${khan(R, { robe: "#3f6a8c", under: "#d9b46a", hat: "#a8443a", hatKind: "takiya", beard: false, moustache: false, headScale: 1.22, plume: false })}</g>`;
  const later = svg(2880, 1620, elder + kid, 551);
  return [
    { file: "t35_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t35_fire", w: W, h: H, svg: fire },
    { file: "t35_figs", w: W, h: H, svg: figs },
    { file: "t35_youth", w: W, h: H, svg: youthL },
    { file: "t35_int", w: 2880, h: 1620, svg: plate2, jpg: true },
    { file: "t35_later", w: 2880, h: 1620, svg: later },
  ];
}
