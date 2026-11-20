// Test 1: Orenburg — a walled fortress-town on the far bank of the Zhaiyk; a Kazakh trading caravan comes down to the crossing.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, wash, outline, body as solid, grass, featherGrass, fort, camel, rider, sheep, person, riverBand, PAL } from "../kit.mjs";

// an onion-domed church rising over the walls
function church(x, y, s, R) {
  let g = solid(`M${x - 70 * s},${y} L${x - 70 * s},${y - 150 * s} L${x + 70 * s},${y - 150 * s} L${x + 70 * s},${y} Z`, "#ece4d2", R, 0.4) + outline(`M${x - 70 * s},${y} L${x - 70 * s},${y - 150 * s} L${x + 70 * s},${y - 150 * s} L${x + 70 * s},${y}`, 2, 0.45);
  g += solid(`M${x - 34 * s},${y - 150 * s} L${x - 34 * s},${y - 230 * s} L${x + 34 * s},${y - 230 * s} L${x + 34 * s},${y - 150 * s} Z`, "#e4dccb", R, 0.4);
  const dome = spline([[x - 46 * s, y - 230 * s], [x - 40 * s, y - 280 * s], [x, y - 320 * s], [x + 40 * s, y - 280 * s], [x + 46 * s, y - 230 * s]], false) + " Z";
  g += solid(dome, "#4f7a6a", R, 0.45) + outline(dome, 2, 0.5);
  g += fill(`M${x - 3 * s},${y - 320 * s} L${x - 3 * s},${y - 370 * s} L${x + 3 * s},${y - 370 * s} L${x + 3 * s},${y - 320 * s} Z`, "#c9a24f", 0.95, "ink");
  g += fill(`M${x - 14 * s},${y - 352 * s} L${x + 14 * s},${y - 352 * s} L${x + 14 * s},${y - 346 * s} L${x - 14 * s},${y - 346 * s} Z`, "#c9a24f", 0.95, "ink");
  for (let i = -1; i <= 1; i++) g += fill(`M${x + i * 36 * s - 9 * s},${y - 60 * s} L${x + i * 36 * s - 9 * s},${y - 110 * s} Q${x + i * 36 * s},${y - 124 * s} ${x + i * 36 * s + 9 * s},${y - 110 * s} L${x + i * 36 * s + 9 * s},${y - 60 * s} Z`, "#5a4a3e", 0.8, "ink");
  return g;
}
// corner bastion: a squat log tower with a pyramid roof
function bastion(x, y, s, R) {
  const w = 110 * s, h = 170 * s;
  let g = wash(`M${x - w / 2},${y} L${x - w / 2 + 6 * s},${y - h} L${x + w / 2 - 6 * s},${y - h} L${x + w / 2},${y} Z`, "#94704a", { op: 0.97, layers: 2, R, dx: 2 });
  for (let i = 1; i < 7; i++) g += line(`M${x - w / 2 + 4 * s},${y - (h * i) / 7} L${x + w / 2 - 4 * s},${y - (h * i) / 7}`, PAL.woodDeep, 2 * s, 0.45);
  g += wash(`M${x - w / 2 - 14 * s},${y - h} L${x},${y - h - 70 * s} L${x + w / 2 + 14 * s},${y - h} Z`, PAL.woodDeep, { op: 0.95, layers: 1, R });
  g += fill(`M${x - 12 * s},${y - h + 50 * s} L${x + 12 * s},${y - h + 50 * s} L${x + 12 * s},${y - h + 76 * s} L${x - 12 * s},${y - h + 76 * s} Z`, "#2b2420", 0.85);
  return g;
}

export default function () {
  const W = 2400, H = 1350;
  let R = rng(711);
  let b = sky(W, H, R, { sunX: 0.4 });
  b += cloud(450, 200, 560, R) + cloud(1350, 150, 700, R, 0.9) + cloud(2150, 260, 420, R, 0.85);
  b += paint(`${spline([[-80, 560], [700, 548], [1500, 570], [2480, 552]])} L2480,700 L-80,700 Z`, R, { top: "#a9b7a6", bottom: "#b8c08f", blooms: ["#95a7a8"], nBlooms: 5, edge: "wcsoft", bbox: [0, 548, W, 152] });
  // the town behind its walls on the far bank
  b += church(520, 640, 1.0, R) + church(980, 652, 0.75, R);
  for (const [x, w] of [[300, 120], [700, 140], [1100, 120]]) b += solid(`M${x},660 L${x},610 L${x + w / 2},570 L${x + w},610 L${x + w},660 Z`, "#b89a74", R, 0.4);
  b += fort(140, 712, 1.0, R, { width: 1150, tower: false });
  b += bastion(140, 716, 1.0, R) + bastion(1290, 716, 1.0, R);
  // gate tower with a banner
  b += bastion(720, 720, 1.25, R);
  b += fill(`M694,720 L694,640 Q720,620 746,640 L746,720 Z`, "#3a2a20", 0.9, "ink");
  b += fill(`M717,500 L717,420 L723,420 L723,500 Z`, PAL.woodDeep, 0.95, "ink") + fill(`M723,424 q34,8 68,0 l0,34 q-34,8 -68,0 Z`, "#e9e4d8", 0.95);
  // the Zhaiyk
  b += riverBand([[-80, 740], [700, 732], [1500, 752], [2480, 738]], [[-80, 860], [800, 846], [1600, 872], [2480, 856]], R, W);
  b += paint(`${spline([[-80, 846], [800, 836], [1600, 860], [2480, 842]])} L2480,1450 L-80,1450 Z`, R, { top: "#c2c584", bottom: "#86a052", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 20, streak: "#6f8a4b", nStreaks: 100, bbox: [0, 836, W, 614] });
  // a ferry raft at the crossing and the track down to it
  b += `<path d="M2480,1150 C1900,1060 1300,960 820,880 L860,866 C1320,940 1920,1020 2480,1100 Z" fill="#c9a77a" opacity="0.7" filter="url(#wc)"/>`;
  b += solid(`M660,820 L860,816 L880,846 L640,850 Z`, "#8c6744", R, 0.5) + line(`M700,820 L700,760 M820,818 L820,760`, PAL.woodDeep, 4, 0.8, "ink");
  b += person(760, 830, 0.55, R, { robe: "#3e5a3f", hat: "tricorn", coat: true, dir: 1 });
  b += grass(0, W, 1300, R, { n: 120, hgt: 70 }) + featherGrass(1400, 2400, 1330, R, { n: 16, hgt: 110 });
  const plate = svg(W, H, b, 711, PAL.paper);
  // the caravan: traders, loaded camels, sheep for the exchange yard
  R = rng(713);
  let c = "";
  for (let i = 0; i < 22; i++) c += sheep(1620 + R() * 420, 1080 + R() * 60, 0.72, R);
  c += rider(1500, 1060, 0.8, R, { robe: "#34507a", hat: "borik", hatColor: "#7d2e2a", horseColor: "#6e4a32", dir: -1 });
  c += camel(1300, 1030, 0.82, R, { load: true }) + camel(1110, 1000, 0.8, R, { load: true, color: "#a87e52" });
  c += rider(940, 975, 0.76, R, { robe: "#6e2a2e", hat: "kalpak", horseColor: "#8a5a3c", dir: -1 });
  c += person(2120, 1110, 0.86, R, { robe: "#7a5a3e", hat: "borik", hatColor: "#3a2f2a", staff: true, dir: -1 });
  const car = svg(W, H, c, 713);
  return [
    { file: "t14_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t14_car", w: W, h: H, svg: car },
  ];
}
