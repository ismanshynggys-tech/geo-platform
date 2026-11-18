// Test 3: on a hilltop riders who came from two sides listen to the zhyrau, above their common settlement.
import { rng, svg, sky, cloud, paint, spline, grass, featherGrass, yurt, rider, dombra, fill, blob, PAL } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";
export function zhyrauOld(R, extra = "") {
  const z = khan(R, { robe: "#7a5a3e", under: "#c9b68a", hat: "#3a2f2a", beardGrey: 0, beardColor: "#e9e5dc", beardLen: 1.55, plume: false, hatKind: "kalpak", browColor: "#cfc8bb" });
  return `<g transform="translate(1660,0) scale(-1,1)">${z}${dombra(1220, 1090, 760, -52, R)}${fill(blob(1235, 1090, 34, 26, R, 0.1, 8), "#d7a47c", 1, "ink")}${fill(blob(980, 840, 30, 24, R, 0.1, 8), "#d7a47c", 1, "ink")}${extra}</g>`;
}
export default function () {
  const W = 2400, H = 1350;
  let R = rng(331);
  let b = sky(W, H, R, { top: "#93b0cc", mid: "#ead6ae", low: "#f3cf95", warm: "#f6c27a", sunX: 0.62 });
  b += cloud(500, 230, 520, R, 0.85) + cloud(1500, 170, 640, R, 0.8) + cloud(2150, 300, 420, R, 0.8);
  b += paint(`${spline([[-80, 600], [600, 570], [1300, 600], [2480, 575]])} L2480,900 L-80,900 Z`, R, { top: "#b2a991", bottom: "#cbb98c", blooms: ["#a89f8e", "#e2c48e"], nBlooms: 6, edge: "wcsoft", bbox: [0, 570, W, 330] });
  // the valley floor with a river and the shared settlement
  b += paint(`${spline([[-80, 680], [700, 668], [1400, 690], [2480, 672]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9c07c", bottom: "#a3a85e", blooms: ["#d9c27a", "#93a65f", "#e2c48a"], nBlooms: 14, streak: "#7f9150", nStreaks: 50, bbox: [0, 670, W, 780] });
  b += `<path d="${spline([[-80, 760], [400, 745], [900, 770], [1500, 752], [2480, 770]])}" stroke="#7fb0cf" stroke-width="22" fill="none" opacity="0.85" filter="url(#wc)"/>`;
  for (const [x, y, s] of [[380, 808, 0.2], [470, 818, 0.24], [560, 806, 0.2], [650, 820, 0.26], [760, 810, 0.22], [860, 822, 0.2], [960, 812, 0.18], [1080, 818, 0.2]]) b += yurt(x, y, s, R, { smoke: s > 0.23 });
  for (let i = 0; i < 26; i++) b += fill(blob(1200 + R() * 500, 830 + R() * 40, 7, 4, R, 0.2, 6), "#6b5a48", 0.55, null);
  // the hill in the foreground
  b += paint(`${spline([[-80, 1000], [300, 960], [700, 945], [1100, 960], [1500, 1010], [1900, 1080], [2480, 1150]])} L2480,1450 L-80,1450 Z`, R, { top: "#b9b46a", bottom: "#7d8a4a", blooms: ["#d4bf6e", "#8ea65a", "#e2cd86", "#c9a65c"], nBlooms: 16, streak: "#5f7a40", nStreaks: 80, bbox: [0, 940, W, 410] });
  b += grass(0, 1800, 975, R, { n: 120, hgt: 46, color: "#7d8a4a", light: "#e2b86a" });
  const plate = svg(W, H, b, 331, PAL.paper);
  R = rng(333);
  const zh = svg(W, H, `<g transform="translate(570,1060) scale(0.46) translate(-1140,-1340)">${zhyrauOld(R)}</g>`, 333);
  R = rng(335);
  const left = svg(W, H, rider(70, 1080, 1.4, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", horseColor: "#8a5a3c", lance: true }) + rider(290, 1120, 1.45, R, { robe: "#4f6e4a", hat: "borik", hatColor: "#7d2e2a", horseColor: "#5d4636" }), 335);
  const right = svg(W, H, rider(850, 1120, 1.45, R, { robe: "#34507a", hat: "borik", hatColor: "#a8443a", horseColor: "#b07a4f", dir: -1 }) + rider(1060, 1075, 1.35, R, { robe: "#7a5a3e", hat: "kalpak", horseColor: "#6b4a32", dir: -1, lance: true }), 337);
  const fg = svg(W, H, featherGrass(-40, 2440, 1380, R, { n: 60, hgt: 200, color: "#f3e3bc" }), 339);
  return [
    { file: "t3h_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t3h_zhyrau", w: W, h: H, svg: zh },
    { file: "t3h_left", w: W, h: H, svg: left },
    { file: "t3h_right", w: W, h: H, svg: right },
    { file: "t3h_fg", w: W, h: H, svg: fg },
  ];
}
