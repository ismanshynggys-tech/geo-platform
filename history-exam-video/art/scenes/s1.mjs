// Sentence 1: panorama along the river — the log fort, then the guarded crossing.
import { rng, PAL, svg, sky, cloud, paint, spline, grass, featherGrass, fort, riverBand, barrier, hut, soldier, line, fill, blob, person, sheep } from "../kit.mjs";
export const W = 3600, H = 1350;
const riverTop = [[-80, 842], [600, 836], [1300, 852], [2000, 840], [2700, 854], [3680, 842]];
const riverBot = [[-80, 1030], [600, 1042], [1300, 1024], [2000, 1046], [2700, 1032], [3680, 1040]];
export function plate(seed = 101) {
  const R = rng(seed);
  let b = sky(W, H, R, { sunX: 0.3 });
  b += cloud(500, 280, 560, R) + cloud(1350, 200, 600, R, 0.9) + cloud(2250, 300, 520, R) + cloud(3100, 220, 600, R, 0.9);
  b += paint(`${spline([[-80, 640], [500, 600], [1200, 630], [1900, 596], [2600, 625], [3680, 600]])} L3680,900 L-80,900 Z`, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8", "#cfc7a0"], nBlooms: 8, edge: "wcsoft", bbox: [0, 590, W, 300] });
  b += paint(`${spline([[-80, 690], [900, 680], [1800, 700], [2700, 684], [3680, 696]])} L3680,880 L-80,880 Z`, R, { top: "#c9c58b", bottom: "#a5b26b", blooms: ["#d8c27a", "#93a65f", "#e0c98a"], nBlooms: 16, streak: "#7f9150", nStreaks: 60, bbox: [0, 680, W, 200] });
  b += riverBand(riverTop, riverBot, R, W, { glints: 60 });
  b += paint(`${spline(riverBot)} L3680,1450 L-80,1450 Z`, R, { top: "#b8c070", bottom: "#6f8a4b", blooms: ["#d4c06e", "#8ea65a", "#e2cd86", "#7c9a50"], nBlooms: 20, streak: "#5f7a40", nStreaks: 100, bbox: [0, 1020, W, 330] });
  b += line(spline(riverBot), "#5e7440", 6, 0.4, "wc");
  b += grass(0, W, 1036, R, { n: 160, hgt: 46, color: "#7d9150", light: PAL.gold });
  // a beaten track down to the landing on the near bank
  b += `<path d="M2700,1450 C2760,1250 2850,1120 2930,1048 L3030,1048 C2960,1140 2900,1260 2900,1450 Z" fill="#c9a77a" opacity="0.7" filter="url(#wc)"/>`;
  return b;
}
export default function () {
  let R = rng(101);
  const p = svg(W, H, plate(101), 101, PAL.paper);
  R = rng(103);
  let m = "";
  m += fort(180, 850, 1.55, R, { width: 820, flag: true });
  for (let i = 0; i < 3; i++) m += soldier(420 + i * 330, 852, 0.62, R);
  // the guarded crossing on the far bank
  m += hut(2520, 848, 1.3, R);
  m += barrier(2880, 850, 1.45, R);
  m += soldier(2840, 852, 0.78, R, 1) + soldier(3300, 854, 0.78, R, -1);
  // landing stage on the near bank
  m += fill(`M2900,1046 L3070,1044 L3080,1080 L2890,1084 Z`, "#7a5a3c", 1, "ink") + line(`M2905,1060 L3075,1058`, "#5e4330", 3, 0.6);
  const mid = svg(W, H, m, 103);
  R = rng(107);
  let fg = featherGrass(-40, 900, 1370, R, { n: 50, hgt: 220 }) + grass(-40, 1000, 1370, R, { n: 130, hgt: 120, w: 3.4 });
  fg += featherGrass(1700, 2500, 1370, R, { n: 40, hgt: 200 }) + grass(1600, 2600, 1370, R, { n: 100, hgt: 110, w: 3.2 });
  fg += featherGrass(3200, 3640, 1370, R, { n: 26, hgt: 210 });
  const front = svg(W, H, fg, 107);
  return [
    { file: "s1_plate", w: W, h: H, svg: p, jpg: true },
    { file: "s1_mid", w: W, h: H, svg: mid },
    { file: "s1_fg", w: W, h: H, svg: front },
  ];
}
