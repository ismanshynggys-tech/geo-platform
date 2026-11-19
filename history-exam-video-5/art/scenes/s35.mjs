// Sentence 3: children who have just heard of a batyr's deeds run out of the yurt; the wind lifts a felt, one catches it and the others run to help.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, wash, outline, grass, featherGrass, yurt, person, horse, PAL } from "../kit.mjs";

export const KIDS = [
  { robe: "#a8443a", trim: "#d9b864", hat: "skullcap", hatColor: "#3f5f8c" },
  { robe: "#3f6a8c", trim: "#d9b864", hat: "skullcap", hatColor: "#a8443a" },
  { robe: "#4f6e4a", trim: "#d9b864", hat: "kimeshek" },
];

export default function () {
  const W = 2400, H = 1350;
  let R = rng(581);
  let b = sky(W, H, R, { sunX: 0.55 });
  b += cloud(900, 230, 520, R, 0.9) + cloud(1800, 170, 640, R, 0.85);
  b += paint(`${spline([[-80, 680], [700, 664], [1500, 690], [2480, 672]])} L2480,820 L-80,820 Z`, R, { top: "#a9b7a6", bottom: "#b8c08f", blooms: ["#95a7a8"], nBlooms: 5, edge: "wcsoft", bbox: [0, 660, W, 160] });
  for (const [x, y, s] of [[1700, 730, 0.4], [1800, 724, 0.36], [2150, 734, 0.42]]) b += yurt(x, y, s, R);
  b += paint(`${spline([[-80, 760], [800, 748], [1600, 772], [2480, 754]])} L2480,1450 L-80,1450 Z`, R, { top: "#c2c584", bottom: "#86a052", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 20, streak: "#6f8a4b", nStreaks: 120, bbox: [0, 748, W, 702] });
  b += horse(1980, 900, 0.55, R, { color: "#8a5a3c", dir: -1, grazing: true });
  // the yurt the children run out of, its door left open
  b += yurt(520, 1060, 2.2, R, { door: "#3a2a20", smoke: true });
  // a spare felt, pegged down at one corner, lies by the wall
  b += wash(`M780,1078 L1000,1070 L1010,1096 L770,1104 Z`, "#c9b28a", { op: 0.9, layers: 1, R });
  // grass bent by the wind
  let gr = "";
  for (let i = 0; i < 160; i++) {
    const x = R() * W, y = 1150 + R() * 200, h = 40 + R() * 60;
    gr += `M${x.toFixed(0)},${y.toFixed(0)} q${(h * 0.3).toFixed(0)},${(-h * 0.6).toFixed(0)} ${(h * 0.9).toFixed(0)},${(-h * 0.8).toFixed(0)} `;
  }
  b += line(gr, "#6f8a4b", 2.6, 0.75, "ink");
  b += featherGrass(1300, 2400, 1340, R, { n: 16, hgt: 100 });
  const plate = svg(W, H, b, 581, PAL.paper);
  // the felt (сырмақ), drawn round the canvas centre so it can fly, turn and be held
  R = rng(583);
  const cx = 1200, cy = 675, fw = 220, fh = 140;
  const rect = `M${cx - fw},${cy - fh} L${cx + fw},${cy - fh + 8} L${cx + fw - 6},${cy + fh} L${cx - fw + 4},${cy + fh - 6} Z`;
  let f = wash(rect, "#b8473a", { op: 0.95, layers: 2, R, dx: 3 }) + outline(rect, 2.4, 0.55);
  f += line(`M${cx - fw + 22},${cy - fh + 22} L${cx + fw - 22},${cy - fh + 28} L${cx + fw - 26},${cy + fh - 22} L${cx - fw + 24},${cy + fh - 26} Z`, "#e9d3a0", 10, 0.85);
  let orn = "";
  for (let i = 0; i < 3; i++) {
    const ox = cx - 130 + i * 130, oy = cy + 10;
    orn += `M${ox - 38},${oy + 20} q-28,-48 10,-58 q28,-2 17,28 M${ox + 38},${oy + 20} q28,-48 -10,-58 q-28,-2 -17,28 M${ox},${oy + 28} L${ox},${oy - 40} `;
  }
  f += line(orn, "#e9d3a0", 8, 0.9);
  const felt = svg(W, H, f, 583);
  // the three children at the places they end up; the timeline runs them out of the door
  R = rng(585);
  const c1 = svg(W, H, person(1220, 1130, 1.55, R, { ...KIDS[0], child: true, arms: "up", dir: -1 }), 585);
  const c2 = svg(W, H, person(1440, 1140, 1.55, R, { ...KIDS[1], child: true, arms: "up", dir: -1 }), 586);
  const c3 = svg(W, H, person(960, 1150, 1.55, R, { ...KIDS[2], child: true, arms: "up", dir: 1 }), 587);
  // gusts: pale strokes that sweep across
  R = rng(589);
  let w = "";
  for (let i = 0; i < 14; i++) {
    const x = R() * 1800, y = 560 + R() * 520, l = 160 + R() * 260;
    w += `M${x.toFixed(0)},${y.toFixed(0)} q${(l / 2).toFixed(0)},${(-26 - R() * 20).toFixed(0)} ${l.toFixed(0)},${(-6 + R() * 12).toFixed(0)} `;
  }
  const wind = svg(W, H, line(w, "#ffffff", 5, 0.55, "wcsoft"), 589);
  return [
    { file: "s35_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s35_felt", w: W, h: H, svg: felt },
    { file: "s35_c1", w: W, h: H, svg: c1 },
    { file: "s35_c2", w: W, h: H, svg: c2 },
    { file: "s35_c3", w: W, h: H, svg: c3 },
    { file: "s35_wind", w: W, h: H, svg: wind },
  ];
}
