// Khan's orda on the bank of the Zhaiyk: sky/land plate, yurts+horses layer, foreground grass.
import { rng, PAL, svg, sky, cloud, grass, featherGrass, yurt, horse, sheep, fill, blob, spline, line, paint } from "../kit.mjs";

export default function () {
  const W = 2400, H = 1350;
  let R = rng(11);
  let b = sky(W, H, R, { sunX: 0.2 });
  b += cloud(520, 300, 520, R, 0.95) + cloud(1450, 200, 660, R, 0.92) + cloud(2150, 330, 420, R, 0.85) + cloud(980, 470, 280, R, 0.7);
  // far hills (cool, hazy)
  const hills = spline([[-80, 650], [300, 610], [700, 640], [1100, 600], [1500, 630], [1900, 590], [2500, 640]]) + " L2500,900 L-80,900 Z";
  b += paint(hills, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8", "#cfc7a0"], nBlooms: 6, edge: "wcsoft", bbox: [0, 580, W, 300] });
  // far steppe
  const far = spline([[-80, 700], [600, 690], [1300, 715], [2000, 700], [2500, 712]]) + " L2500,1000 L-80,1000 Z";
  b += paint(far, R, { top: "#c9c58b", bottom: "#a9b46c", blooms: ["#d8c27a", "#93a65f", "#bfae6a"], nBlooms: 10, streak: "#7f9150", nStreaks: 30, bbox: [0, 690, W, 200] });
  // river
  const riv = spline([[-80, 762], [400, 748], [900, 774], [1300, 816], [1700, 856], [2100, 888], [2500, 910]]);
  const low = spline([[2500, 1010], [2100, 972], [1700, 930], [1300, 878], [900, 822], [400, 794], [-80, 808]]);
  const riverD = `${riv} L${low.slice(1)} Z`;
  b += paint(riverD, R, { top: "#a8cfe2", bottom: "#5a95c2", blooms: ["#e9f1ee", "#4f8fbf", "#b9d7e3", "#f3dfb4"], nBlooms: 12, streak: "#ffffff", nStreaks: 40, bbox: [0, 740, W, 280] });
  for (let i = 0; i < 26; i++) {
    const x = R() * W, y = 780 + (x / W) * 150 + R() * 40;
    b += line(`M${x},${y} l${30 + R() * 60},0`, "#ffffff", 3, 0.5, "ink");
  }
  // near bank meadow, lit from the left
  const near = spline([[-80, 812], [500, 802], [1100, 842], [1700, 914], [2100, 950], [2500, 975]]) + " L2500,1450 L-80,1450 Z";
  b += paint(near, R, { top: "#b8c070", bottom: "#6f8a4b", blooms: ["#d4c06e", "#8ea65a", "#e2cd86", "#7c9a50", "#c2b46a"], nBlooms: 16, streak: "#5f7a40", nStreaks: 80, bbox: [0, 800, W, 550] });
  // bank edge shadow + reeds
  b += line(spline([[-80, 812], [500, 802], [1100, 842], [1700, 914], [2100, 950], [2500, 975]]), "#5e7440", 6, 0.35, "wc");
  b += grass(0, 900, 818, R, { n: 90, hgt: 50, color: "#7d9150", light: PAL.gold });
  b += grass(1300, 2400, 936, R, { n: 80, hgt: 46, color: "#7d9150", light: PAL.gold });
  const plate = svg(W, H, b, 11, PAL.paper);

  R = rng(23);
  let m = "";
  m += yurt(1180, 905, 0.55, R);
  m += yurt(1420, 925, 0.62, R, { smoke: true });
  m += yurt(2040, 932, 0.6, R);
  m += yurt(2260, 962, 0.5, R);
  m += yurt(1740, 1012, 1.15, R, { felt: "#f7f1e4", big: true, smoke: true });
  m += horse(980, 980, 0.62, R, { color: "#8a5a3c", grazing: true });
  m += horse(860, 1000, 0.58, R, { color: "#5d4636", dir: -1 });
  m += horse(1050, 1030, 0.6, R, { color: "#b07a4f", grazing: true, dir: -1 });
  for (let i = 0; i < 9; i++) m += sheep(420 + R() * 380, 960 + R() * 90, 0.55 + R() * 0.15, R);
  const mid = svg(W, H, m, 23);

  R = rng(37);
  let fg = "";
  fg += featherGrass(-40, 700, 1360, R, { n: 46, hgt: 230 });
  fg += grass(-40, 800, 1360, R, { n: 120, hgt: 120, w: 3.4 });
  fg += featherGrass(1900, 2440, 1370, R, { n: 30, hgt: 200 });
  fg += grass(1850, 2440, 1370, R, { n: 80, hgt: 110, w: 3.2 });
  const front = svg(W, H, fg, 37);

  return [
    { file: "orda_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "orda_mid", w: W, h: H, svg: mid },
    { file: "orda_fg", w: W, h: H, svg: front },
  ];
}
