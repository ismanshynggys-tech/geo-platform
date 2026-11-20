// Test 2: «Ақтабан шұбырынды» — under a dust-hazed sky a long column of people, worn out, trails toward the lake.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, grass, camel, horse, person, rider, PAL } from "../kit.mjs";

export default function () {
  const W = 2400, H = 1350;
  let R = rng(721);
  let b = sky(W, H, R, { top: "#b9a98e", mid: "#dcc7a0", low: "#e8cf9c", warm: "#f0d6a0", sunX: 0.3 });
  b += `<circle cx="720" cy="300" r="70" fill="#fff4d6" opacity="0.7" filter="url(#soft50)"/>`;
  b += cloud(1500, 200, 700, R, 0.35);
  b += paint(`${spline([[-80, 600], [700, 586], [1500, 608], [2480, 592]])} L2480,740 L-80,740 Z`, R, { top: "#b9a68c", bottom: "#c9b48e", blooms: ["#b8a48c"], nBlooms: 5, edge: "wcsoft", bbox: [0, 586, W, 154] });
  // dry, worn ground
  b += paint(`${spline([[-80, 680], [800, 668], [1600, 700], [2480, 686]])} L2480,1450 L-80,1450 Z`, R, { top: "#cdb88a", bottom: "#a88e5c", blooms: ["#d9c394", "#9a7f52", "#bfa676"], nBlooms: 22, streak: "#8a7048", nStreaks: 110, bbox: [0, 668, W, 782] });
  // the lake, pale under the haze
  b += paint(`M1400,720 C1650,676 2100,670 2480,690 L2480,880 C2100,900 1700,880 1440,800 Z`, R, { top: "#b9d0da", bottom: "#6f9fbc", blooms: ["#dfe8e6", "#8fb3c6"], nBlooms: 8, edge: "wc", bbox: [1400, 670, 1080, 230] });
  let cr = "";
  for (let i = 0; i < 40; i++) {
    const x = R() * W, y = 900 + R() * 400;
    cr += `M${x.toFixed(0)},${y.toFixed(0)} l${(20 + R() * 40).toFixed(0)},${(R() * 16 - 8).toFixed(0)} l${(10 + R() * 30).toFixed(0)},${(R() * 20 - 10).toFixed(0)} `;
  }
  b += line(cr, "#8a7048", 2.4, 0.4, "ink");
  b += `<path d="M-80,1030 C500,960 1100,860 1700,760 L1720,790 C1120,900 520,1010 -80,1090 Z" fill="#dcc9a0" opacity="0.6" filter="url(#wcsoft)"/>`;
  b += grass(0, W, 1310, R, { n: 60, hgt: 50, color: "#8a7a48", light: "#c9b070" });
  const plate = svg(W, H, b, 721, PAL.paper);
  // the column, from the far end of the track to the near foreground
  R = rng(723);
  let c = "";
  const far = [[1640, 772, 0.32], [1590, 782, 0.33], [1540, 790, 0.34], [1480, 800, 0.36], [1420, 812, 0.37], [1360, 822, 0.38]];
  far.forEach(([x, y, s], i) => (c += i % 3 === 1 ? camel(x, y, s, R, { load: true }) : person(x, y, s, R, { robe: ["#7a5a3e", "#6b5a48", "#8a4b3b"][i % 3], hat: i % 2 ? "kimeshek" : "borik", hatColor: "#3a2f2a", staff: i % 2 === 0, dir: 1 })));
  c += camel(1240, 850, 0.48, R, { load: true, color: "#a87e52" }) + person(1150, 868, 0.52, R, { robe: "#5f4a3a", hat: "kalpak", beard: "#d9d4c6", staff: true, dir: 1 });
  c += person(1080, 880, 0.5, R, { robe: "#a8443a", hat: "kimeshek", dir: 1 }) + person(1040, 888, 0.36, R, { robe: "#3f6a8c", child: true, hat: "skullcap", hatColor: "#a8443a", dir: 1 });
  c += horse(940, 905, 0.5, R, { color: "#6e4a32", dir: 1 }) + camel(820, 925, 0.58, R, { load: true });
  c += rider(660, 950, 0.62, R, { robe: "#34507a", hat: "borik", hatColor: "#7d2e2a", horseColor: "#8a5a3c", dir: 1 });
  c += person(520, 975, 0.66, R, { robe: "#6b5a48", hat: "kimeshek", dir: 1 }) + person(470, 985, 0.46, R, { robe: "#4f6e4a", child: true, hat: "skullcap", hatColor: "#3f5f8c", dir: 1 });
  c += camel(310, 1010, 0.72, R, { load: true, color: "#b48a5c" }) + person(150, 1040, 0.78, R, { robe: "#7a5a3e", hat: "borik", hatColor: "#3a2f2a", staff: true, dir: 1 });
  const col = svg(W, H, c, 723);
  // drifting dust
  R = rng(725);
  let d = "";
  for (let i = 0; i < 18; i++) d += `<path d="${blob(R() * W, 780 + R() * 380, 160 + R() * 220, 40 + R() * 50, R, 0.2, 10)}" fill="#e2cfa4" opacity="${(0.25 + R() * 0.25).toFixed(2)}" filter="url(#soft50)"/>`;
  const dust = svg(W, H, d, 725);
  return [
    { file: "t24_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t24_col", w: W, h: H, svg: col },
    { file: "t24_dust", w: W, h: H, svg: dust },
  ];
}
