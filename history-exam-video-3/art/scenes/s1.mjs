// Sentence 1: a caravan heading from winter camp to summer pasture follows the old track, then turns aside at the fort line.
import { rng, svg, sky, cloud, paint, spline, grass, fort, camel, horse, sheep, rider, line, fill, PAL } from "../kit.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(451);
  let b = sky(W, H, R, { sunX: 0.7 });
  b += cloud(600, 220, 560, R) + cloud(1700, 180, 620, R, 0.9);
  b += paint(`${spline([[-80, 620], [700, 600], [1500, 625], [2480, 605]])} L2480,900 L-80,900 Z`, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8"], nBlooms: 5, edge: "wcsoft", bbox: [0, 600, W, 300] });
  b += paint(`${spline([[-80, 690], [800, 680], [1600, 700], [2480, 690]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9c58b", bottom: "#7f9a52", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 20, streak: "#6f8a4b", nStreaks: 100, bbox: [0, 680, W, 770] });
  // the old track runs straight on to the line of fortifications...
  b += `<path d="M-80,1180 C500,1120 1100,1020 1500,930 L1560,950 C1150,1060 540,1180 -80,1250 Z" fill="#c9a77a" opacity="0.8" filter="url(#wc)"/>`;
  // ...a fresh detour branches off before it, bending away north
  b += `<path d="M1050,1040 C1150,960 1200,860 1180,760 L1215,760 C1240,870 1190,980 1100,1060 Z" fill="#d8bf92" opacity="0.75" filter="url(#wc)"/>`;
  b += line(`M1300,980 L2480,860`, "#6e5238", 9, 0.8, "wc");
  const plate = svg(W, H, b + fort(1560, 960, 0.9, R, { width: 700, flag: true }) + grass(0, W, 1300, R, { n: 120, hgt: 70 }), 451, PAL.paper);
  R = rng(453);
  let c = camel(250, 1200, 0.8, R, { load: true }) + camel(430, 1180, 0.78, R, { load: true, color: "#a87e52" });
  c += rider(80, 1225, 0.8, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", horseColor: "#8a5a3c" });
  c += rider(600, 1165, 0.76, R, { robe: "#a8443a", hat: "kimeshek", horseColor: "#b07a4f" });
  for (let i = 0; i < 12; i++) c += sheep(120 + R() * 520, 1235 + R() * 50, 0.7, R);
  return [
    { file: "s13_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s13_caravan", w: W, h: H, svg: svg(W, H, c, 455) },
  ];
}
