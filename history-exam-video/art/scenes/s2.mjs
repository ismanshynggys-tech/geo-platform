// Sentence 2: a migrating caravan halts on the near bank; over the herder's shoulder, the lush far bank.
import { rng, PAL, svg, sky, cloud, paint, spline, grass, featherGrass, riverBand, camel, horse, sheep, person, barrier, soldier, fill, blob, line, outline, body } from "../kit.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(111);
  let b = sky(W, H, R, { sunX: 0.7 });
  b += cloud(600, 250, 520, R) + cloud(1600, 190, 640, R, 0.9) + cloud(2200, 330, 380, R, 0.85);
  b += paint(`${spline([[-80, 600], [600, 570], [1300, 600], [2000, 560], [2480, 590]])} L2480,900 L-80,900 Z`, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8", "#cfc7a0"], nBlooms: 6, edge: "wcsoft", bbox: [0, 560, W, 300] });
  // far bank: lush, sunlit pasture full of flowers
  b += paint(`${spline([[-80, 640], [800, 625], [1600, 650], [2480, 630]])} L2480,800 L-80,800 Z`, R, { top: "#a8c46a", bottom: "#6f9a45", blooms: ["#c6d77a", "#5f8f3e", "#e6d27a", "#8fbf5a"], nBlooms: 18, streak: "#4f7a35", nStreaks: 50, bbox: [0, 620, W, 180] });
  for (let i = 0; i < 160; i++) { const x = R() * W, y = 650 + R() * 120; b += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + R() * 3).toFixed(1)}" fill="${["#f2d46a", "#f7f1e4", "#d98a7a", "#c7a6d8"][i % 4]}" opacity="0.85"/>`; }
  b += riverBand([[-80, 780], [700, 772], [1400, 790], [2480, 776]], [[-80, 930], [700, 944], [1400, 928], [2480, 946]], R, W);
  // near bank: dusty, trampled
  b += paint(`${spline([[-80, 930], [700, 944], [1400, 928], [2480, 946]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9b27a", bottom: "#9a8458", blooms: ["#b9a06a", "#d6c08a", "#8f7a50", "#a9b46c"], nBlooms: 16, streak: "#7a6646", nStreaks: 90, bbox: [0, 930, W, 420] });
  b += grass(0, W, 942, R, { n: 80, hgt: 36, color: "#8a9156", light: PAL.gold });
  const plate = svg(W, H, b, 111, PAL.paper);

  R = rng(113);
  let m = "";
  // guard post on the far bank (the restriction)
  m += barrier(1820, 770, 0.9, R) + soldier(1790, 772, 0.42, R) + soldier(2080, 772, 0.42, R, -1);
  // halted caravan
  m += camel(1150, 1080, 1.1, R, { load: true });
  m += camel(1480, 1060, 1.0, R, { load: true, color: "#a87e52" });
  m += horse(1800, 1090, 0.95, R, { color: "#8a5a3c", dir: -1 });
  m += person(1950, 1110, 0.95, R, { robe: "#a8443a", hat: "kimeshek", trim: PAL.gold, dir: -1 });
  m += person(2050, 1120, 0.95, R, { robe: "#3f5f8c", hat: "skullcap", hatColor: "#7a2e2a", child: true, dir: -1 });
  for (let i = 0; i < 12; i++) m += sheep(950 + R() * 1200, 1150 + R() * 120, 0.8 + R() * 0.2, R);
  const mid = svg(W, H, m, 113);

  // foreground: the herder seen from behind, staff in hand, looking across
  R = rng(117);
  let f = "";
  f += featherGrass(-40, 2440, 1380, R, { n: 50, hgt: 160 });
  const coat = spline([[150, 1450], [170, 1100], [230, 900], [330, 820], [480, 800], [620, 830], [700, 920], [740, 1100], [760, 1450]], true);
  f += body(coat, "#6b4a32", R) + outline(coat, 3, 0.45);
  f += fill(spline([[500, 820], [620, 840], [690, 930], [730, 1100], [740, 1450], [560, 1450], [600, 1100], [580, 920]], true), "#000", 0.16);
  f += line(spline([[220, 1180], [440, 1200], [700, 1176]]), "#a8443a", 26, 0.9, "wc");
  // head from behind with fur-trimmed borik
  f += fill(blob(455, 720, 92, 98, R, 0.05, 12), "#d7a47c", 1, "ink");
  f += fill(blob(455, 735, 90, 80, R, 0.05, 12), "#2a2320", 0.92, "ink");
  f += body(spline([[360, 680], [380, 580], [455, 545], [530, 580], [550, 680]], false) + " Z", "#7d2e2a", R);
  f += fill(blob(455, 690, 108, 34, R, 0.1, 14), "#5a3f2b", 1, "ink");
  // staff
  f += line(`M760,1450 L840,560`, "#5e4330", 18, 0.95, "wc");
  f += fill(blob(770, 1010, 40, 46, R, 0.1, 9), "#d7a47c", 1, "ink");
  const front = svg(W, H, f, 117);
  return [
    { file: "s2_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s2_mid", w: W, h: H, svg: mid },
    { file: "s2_fg", w: W, h: H, svg: front },
  ];
}
