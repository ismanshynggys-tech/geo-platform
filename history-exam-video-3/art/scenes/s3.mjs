// Sentence 3: two young men who heard the zhyrau's tolgau ride side by side toward their aul at dusk.
import { rng, svg, sky, cloud, paint, spline, grass, yurt, rider, PAL } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(471);
  let b = sky(W, H, R, { top: "#7f93b4", mid: "#e8b98a", low: "#f2c88e", warm: "#f5b46a", sunX: 0.8 });
  b += cloud(700, 220, 520, R, 0.8) + cloud(1700, 170, 600, R, 0.75);
  b += paint(`${spline([[-80, 640], [700, 620], [1500, 645], [2480, 625]])} L2480,1450 L-80,1450 Z`, R, { top: "#b9a46a", bottom: "#6f6a40", blooms: ["#d6b06e", "#8e8a52", "#c9a65c"], nBlooms: 20, streak: "#5f5a36", nStreaks: 100, bbox: [0, 620, W, 830] });
  for (const [x, y, s] of [[1800, 690, 0.22], [1900, 700, 0.26], [2000, 692, 0.2], [2120, 702, 0.24]]) b += yurt(x, y, s, R, { smoke: s > 0.23 });
  b += grass(0, W, 700, R, { n: 140, hgt: 40, color: "#6f6a40", light: "#e2b86a" });
  const plate = svg(W, H, b, 471, PAL.paper);
  R = rng(473);
  const pair = rider(900, 1120, 1.5, R, { robe: "#3f5f8c", hat: "borik", hatColor: "#a8443a", horseColor: "#5d4636" }) + rider(700, 1220, 1.6, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", horseColor: "#8a5a3c" });
  // a second young listener for the fireside shot (sits beside the first)
  R = rng(475);
  const y2 = khan(R, { robe: "#4f6e4a", under: "#d4b47a", hat: "#3a2f2a", hatKind: "borik", beard: false, moustache: false, plume: false });
  return [
    { file: "s33_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s33_pair", w: W, h: H, svg: svg(W, H, pair, 477) },
    { file: "s33_youth2", w: W, h: H, svg: svg(W, H, `<g transform="translate(2050,1200) scale(0.46) translate(-1140,-1345)">${y2}</g>`, 479) },
  ];
}
