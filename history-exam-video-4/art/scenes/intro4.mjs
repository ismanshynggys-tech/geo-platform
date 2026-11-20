// Intro: dawn over the steppe; a lone rider on a rise watches the light come up, feather grass moving in front.
import { rng, svg, sky, cloud, paint, spline, blob, fill, grass, featherGrass, rider, PAL } from "../kit.mjs";

export default function () {
  const W = 2400, H = 1350;
  let R = rng(701);
  let b = sky(W, H, R, { top: "#7f9cc4", mid: "#e8c9a4", low: "#f7c98a", warm: "#ffd79a", sunX: 0.72 });
  b += cloud(520, 230, 520, R, 0.75) + cloud(1450, 170, 640, R, 0.7) + cloud(2150, 290, 380, R, 0.65);
  b += `<circle cx="1730" cy="640" r="110" fill="#fff1c8" opacity="0.95" filter="url(#soft50)"/><circle cx="1730" cy="640" r="260" fill="#ffd28a" opacity="0.45" filter="url(#soft50)"/>`;
  b += paint(`${spline([[-80, 660], [600, 640], [1300, 668], [2480, 648]])} L2480,780 L-80,780 Z`, R, { top: "#a99aa6", bottom: "#c3ad8e", blooms: ["#b7a3a8", "#d8b88a"], nBlooms: 6, edge: "wcsoft", bbox: [0, 640, W, 140] });
  b += paint(`${spline([[-80, 740], [800, 726], [1600, 752], [2480, 734]])} L2480,1450 L-80,1450 Z`, R, { top: "#d1bd7e", bottom: "#8f9a50", blooms: ["#e8cf8a", "#a7aa5f", "#f2d898"], nBlooms: 20, streak: "#7f7f45", nStreaks: 100, bbox: [0, 726, W, 724] });
  // the rise the rider stands on
  b += paint(`M-80,1000 C300,820 700,780 1000,800 C1300,820 1600,920 1950,1060 C2150,1130 2350,1170 2480,1190 L2480,1450 L-80,1450 Z`, R, { top: "#b9a865", bottom: "#7a7c40", blooms: ["#c9b874", "#8f8a4a"], nBlooms: 12, streak: "#6f6a3a", nStreaks: 60, bbox: [0, 780, W, 670] });
  b += `<path d="${blob(820, 800, 320, 40, R, 0.1, 10)}" fill="#f2d79a" opacity="0.4" filter="url(#wcsoft)"/>`;
  b += grass(0, W, 1300, R, { n: 100, hgt: 60 });
  const plate = svg(W, H, b, 701, PAL.paper);
  R = rng(703);
  const rd = svg(W, H, rider(820, 815, 1.15, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", horseColor: "#5e3f2b", dir: 1, lance: true }), 703);
  R = rng(705);
  const fg = svg(W, H, featherGrass(0, W, 1360, R, { n: 46, hgt: 220 }), 705);
  return [
    { file: "in4_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "in4_rider", w: W, h: H, svg: rd },
    { file: "in4_fg", w: W, h: H, svg: fg },
  ];
}
