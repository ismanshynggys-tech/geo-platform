// Test 2: on the Zhaiyk a herder ties the foals' tether line (желі), then joins the peasants gathering from the neighbouring auls.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, grass, featherGrass, yurt, horse, rider, person, riverBand, PAL } from "../kit.mjs";

export const HERDER = { robe: "#7a5a3e", trim: "#c9b68a", sash: "#a8443a", hat: "borik", hatColor: "#3a2f2a" };

// a thin post (filled, so its filter region is never clipped)
const post = (x, y0, y1, w = 9) => fill(`M${x - w},${y1} L${x - w * 0.7},${y0} L${x + w * 0.7},${y0} L${x + w},${y1} Z`, PAL.woodDeep, 0.95, "ink");

export default function () {
  const W = 2400, H = 1350;
  let R = rng(531);
  let b = sky(W, H, R, { sunX: 0.3 });
  b += cloud(420, 210, 560, R) + cloud(1350, 160, 700, R, 0.9) + cloud(2120, 260, 420, R, 0.85);
  // far bank with the auls on the other side
  b += paint(`${spline([[-80, 560], [700, 545], [1500, 566], [2480, 548]])} L2480,700 L-80,700 Z`, R, { top: "#a9b7a6", bottom: "#b8c08f", blooms: ["#95a7a8", "#c9c58b"], nBlooms: 6, edge: "wcsoft", bbox: [0, 540, W, 160] });
  for (const [x, y, s] of [[260, 612, 0.32], [330, 616, 0.28], [1500, 608, 0.3], [1580, 612, 0.34], [1660, 606, 0.28], [2120, 614, 0.3]]) b += yurt(x, y, s, R, { smoke: x === 1580 });
  // the Zhaiyk
  b += riverBand([[-80, 640], [700, 632], [1500, 650], [2480, 636]], [[-80, 742], [800, 730], [1600, 756], [2480, 738]], R, W);
  // near bank: grass, then a trodden patch where people gather
  b += paint(`${spline([[-80, 728], [800, 716], [1600, 742], [2480, 724]])} L2480,1450 L-80,1450 Z`, R, { top: "#b9c27e", bottom: "#7f9a52", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 22, streak: "#6f8a4b", nStreaks: 110, bbox: [0, 716, W, 734] });
  b += `<path d="${blob(820, 930, 560, 80, R, 0.18, 14)}" fill="#c9a77a" opacity="0.45" filter="url(#wcsoft)"/>`;
  // the желі: a rope stretched low between two stakes, three foals tied along it
  const rx0 = 90, rx1 = 800, ry = 1150;
  b += post(rx0, ry - 70, ry + 30) + post(rx1, ry - 70, ry + 30);
  b += line(`M${rx0},${ry - 50} Q${(rx0 + rx1) / 2},${ry - 20} ${rx1},${ry - 50}`, "#7a5a3e", 7, 0.95, "ink");
  for (const [x, c] of [[250, "#8a5a3c"], [450, "#b07a4f"], [640, "#5e3f2b"]]) {
    b += horse(x + 70, ry + 40, 0.62, R, { color: c, dir: -1, grazing: x === 450 });
    b += line(`M${x},${ry - 36} L${x + 26},${ry - 96}`, "#7a5a3e", 4, 0.9, "ink");
  }
  b += grass(0, W, 1300, R, { n: 120, hgt: 70 }) + featherGrass(0, 700, 1330, R, { n: 16, hgt: 110 });
  const plate = svg(W, H, b, 531, PAL.paper);

  // the herder bent over the last stake, tying the knot — and the same man upright, ready to walk
  R = rng(533);
  const bend = svg(W, H, `<g transform="rotate(-30 ${rx1 + 70} ${ry + 30})">${person(rx1 + 70, ry + 30, 1.45, R, { ...HERDER, arms: "out", dir: -1 })}</g>`, 533);
  R = rng(533);
  const stand = svg(W, H, person(rx1 + 70, ry + 30, 1.45, R, { ...HERDER, arms: "down", dir: 1 }), 533);

  // peasants from the neighbouring auls, a loose crowd by the water; two more arrive on horseback
  R = rng(535);
  let c = "";
  const robes = ["#4f6e4a", "#3f5f8c", "#6e2a2e", "#7a5a3e", "#5f4a3a", "#a8443a", "#34507a", "#6b5a48", "#4a5a3a", "#8a4b3b", "#3e4a5a", "#7d6a4a"];
  const spots = [[560, 905, 0.78], [640, 920, 0.8], [720, 898, 0.76], [810, 915, 0.8], [900, 902, 0.77], [980, 922, 0.8], [1060, 905, 0.76], [600, 960, 0.86], [700, 975, 0.88], [860, 970, 0.86], [1000, 968, 0.86], [1110, 950, 0.82]];
  spots.forEach(([x, y, s], i) => {
    c += person(x, y, s, R, { robe: robes[i], hat: i % 4 === 1 ? "kalpak" : i % 5 === 3 ? "skullcap" : "borik", hatColor: i % 2 ? "#3a2f2a" : "#7d2e2a", beard: i % 3 === 0 ? (i % 2 ? "#d9d4c6" : true) : false, staff: i % 4 === 2, arms: i === 4 ? "out" : i === 9 ? "up" : "down", dir: x < 820 ? 1 : -1 });
  });
  c += rider(300, 905, 0.74, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", horseColor: "#8a5a3c" });
  c += rider(170, 930, 0.78, R, { robe: "#34507a", hat: "kalpak", horseColor: "#b07a4f" });
  const crowd = svg(W, H, c, 535);
  return [
    { file: "t25_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t25_bend", w: W, h: H, svg: bend },
    { file: "t25_stand", w: W, h: H, svg: stand },
    { file: "t25_crowd", w: W, h: H, svg: crowd },
  ];
}
