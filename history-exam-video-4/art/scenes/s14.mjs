// Sentence 1: Anyrakai — Kazakh riders with standards sweep down the slope; far off the enemy line breaks.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, grass, featherGrass, rider, inkRider, PAL } from "../kit.mjs";

// a standard (ту): a pole with a horse-tail tassel and a triangular pennant, drawn as filled shapes
export function standard(x, y, h, R, color = "#a8443a") {
  let g = fill(`M${x - 4},${y} L${x - 3},${y - h} L${x + 3},${y - h} L${x + 4},${y} Z`, PAL.woodDeep, 0.95, "ink");
  g += fill(`M${x},${y - h} L${x + 6},${y - h - 26} L${x + 12},${y - h} Z`, "#8b8f96", 0.95, "ink");
  g += fill(`M${x + 3},${y - h + 10} L${x + 120},${y - h + 34} L${x + 3},${y - h + 62} Z`, color, 0.95, "wc");
  let tail = "";
  for (let i = 0; i < 9; i++) tail += `M${x},${y - h + 6} q${-20 - R() * 14},${30 + R() * 10} ${-36 - R() * 20},${70 + R() * 30} `;
  g += line(tail, "#2f2218", 5, 0.85, "ink");
  return g;
}

export default function () {
  const W = 2400, H = 1350;
  let R = rng(741);
  let b = sky(W, H, R, { top: "#8fa9c8", mid: "#d6d4c6", low: "#f0d8a8", sunX: 0.2 });
  b += cloud(700, 200, 560, R, 0.8) + cloud(1700, 160, 640, R, 0.75);
  // dry ranges of the Anyrakai hills
  b += paint(`M-80,640 L200,520 L420,600 L700,470 L980,580 L1250,500 L1500,590 L1800,480 L2100,570 L2480,520 L2480,760 L-80,760 Z`, R, { top: "#a99a8c", bottom: "#bfae8e", blooms: ["#9a8c80", "#c9b89a"], nBlooms: 8, edge: "wc", bbox: [0, 470, W, 290] });
  b += paint(`M-80,720 L300,640 L600,700 L900,630 L1300,710 L1700,650 L2100,720 L2480,680 L2480,820 L-80,820 Z`, R, { top: "#b39d78", bottom: "#c4b089", blooms: ["#a68f6c", "#d0bb92"], nBlooms: 8, edge: "wc", bbox: [0, 630, W, 190] });
  // the valley floor
  b += paint(`${spline([[-80, 790], [800, 778], [1600, 800], [2480, 786]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9bf86", bottom: "#93984f", blooms: ["#d8c88a", "#a5a35e", "#e2cd86"], nBlooms: 20, streak: "#7a7a45", nStreaks: 100, bbox: [0, 778, W, 672] });
  // far right: the enemy line breaking and turning away in its own dust
  for (let i = 0; i < 18; i++) b += `<path d="${blob(1900 + R() * 450, 820 + R() * 40, 60 + R() * 70, 20 + R() * 16, R, 0.2, 9)}" fill="#d8c8a0" opacity="0.5" filter="url(#soft50)"/>`;
  for (let i = 0; i < 9; i++) b += `<g transform="translate(${1950 + i * 48 + R() * 20},${834 + R() * 22}) scale(-0.22,0.22)">${inkRider(0, 0, 1, R, { ink: "#4a3e38", op: 0.75, spear: i % 3 === 0 })}</g>`;
  b += grass(0, W, 1310, R, { n: 110, hgt: 64 });
  const plate = svg(W, H, b, 741, PAL.paper);
  // the Kazakh riders sweeping right, lances and standards up
  R = rng(743);
  let c = "";
  const robes = ["#6e2a2e", "#34507a", "#4f6e4a", "#7a5a3e", "#a8443a", "#3e4a5a", "#5f4a3a"];
  const ride = [[180, 900, 0.62], [380, 930, 0.68], [560, 905, 0.6], [760, 950, 0.74], [940, 920, 0.66], [300, 1010, 0.86], [620, 1040, 0.92], [900, 1060, 0.96]];
  ride.forEach(([x, y, s], i) => {
    if (i === 1 || i === 6) c += standard(x + 30 * s, y - 120 * s, 360 * s, R, i === 1 ? "#a8443a" : "#2f4f6f");
    c += rider(x, y, s, R, { robe: robes[i % robes.length], hat: i % 3 === 0 ? "kalpak" : "borik", hatColor: "#3a2f2a", horseColor: ["#8a5a3c", "#5e3f2b", "#b07a4f", "#6e4a32"][i % 4], dir: 1, lance: i !== 1 && i !== 6, arms: "out" });
  });
  const riders = svg(W, H, c, 743);
  // dust thrown up behind them
  R = rng(745);
  let d = "";
  for (let i = 0; i < 16; i++) d += `<path d="${blob(-100 + R() * 1000, 880 + R() * 220, 120 + R() * 160, 36 + R() * 30, R, 0.2, 10)}" fill="#e2d2a8" opacity="${(0.3 + R() * 0.25).toFixed(2)}" filter="url(#soft50)"/>`;
  const dust = svg(W, H, d, 745);
  R = rng(747);
  const fg = svg(W, H, featherGrass(0, W, 1350, R, { n: 30, hgt: 170 }), 747);
  return [
    { file: "s14_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s14_riders", w: W, h: H, svg: riders },
    { file: "s14_dust", w: W, h: H, svg: dust },
    { file: "s14_fg", w: W, h: H, svg: fg },
  ];
}
