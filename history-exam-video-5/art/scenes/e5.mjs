// Essay ending: a peaceful aul on the move to new pasture, in early morning light.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, grass, featherGrass, camel, horse, sheep, rider, person, yurt, PAL } from "../kit.mjs";

// a loaded camel carrying the folded yurt: lattice bundle, felt rolls and the crown on top
function packCamel(x, y, s, R, color) {
  let g = camel(x, y, s, R, { color, load: false });
  const bx = x, by = y - 126 * s;
  g += fill(`M${bx - 70 * s},${by} L${bx + 70 * s},${by} L${bx + 60 * s},${by - 60 * s} L${bx - 60 * s},${by - 60 * s} Z`, "#efe6d2", 0.97, "wc");
  g += line(`M${bx - 64 * s},${by - 20 * s} L${bx + 64 * s},${by - 20 * s} M${bx - 62 * s},${by - 42 * s} L${bx + 62 * s},${by - 42 * s}`, "#a8443a", 5 * s, 0.8);
  let lat = "";
  for (let i = -5; i <= 5; i++) lat += `M${bx + i * 12 * s},${by - 60 * s} l${16 * s},${-36 * s} `;
  g += line(lat, "#8c6744", 3.4 * s, 0.85, "ink");
  g += fill(blob(bx, by - 104 * s, 30 * s, 10 * s, R, 0.05, 10), PAL.woodDeep, 0.9);
  return g;
}

export default function () {
  const W = 2400, H = 1350;
  let R = rng(591);
  let b = sky(W, H, R, { top: "#9fc0d8", mid: "#d6dfdc", low: "#f6dca8", warm: "#f8d898", sunX: 0.2 });
  b += cloud(700, 220, 560, R, 0.9) + cloud(1650, 160, 700, R, 0.85) + cloud(2250, 280, 360, R, 0.8);
  b += `<circle cx="480" cy="600" r="150" fill="#fff0c0" opacity="0.7" filter="url(#soft50)"/>`;
  b += paint(`${spline([[-80, 610], [500, 580], [1100, 620], [1700, 570], [2480, 600]])} L2480,780 L-80,780 Z`, R, { top: "#9faab0", bottom: "#b7bd96", blooms: ["#a9b0b8", "#c5c49a"], nBlooms: 6, edge: "wcsoft", bbox: [0, 570, W, 210] });
  b += paint(`${spline([[-80, 700], [800, 686], [1600, 712], [2480, 694]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9c98e", bottom: "#86a052", blooms: ["#e2d08f", "#9db060", "#f0d896", "#7f9a4c"], nBlooms: 24, streak: "#6f8a4b", nStreaks: 120, bbox: [0, 686, W, 764] });
  // the track they follow, and the last yurt of the old camp being left behind
  b += `<path d="M-80,1120 C500,1060 1200,1000 2480,900 L2480,960 C1200,1060 500,1130 -80,1190 Z" fill="#cfb488" opacity="0.6" filter="url(#wc)"/>`;
  b += yurt(260, 820, 0.4, R, { smoke: false });
  b += grass(0, W, 1310, R, { n: 120, hgt: 70 }) + featherGrass(0, 900, 1335, R, { n: 18, hgt: 110 });
  const plate = svg(W, H, b, 591, PAL.paper);
  // the caravan
  R = rng(593);
  let c = "";
  for (let i = 0; i < 26; i++) c += sheep(1480 + R() * 520, 1010 + R() * 70, 0.7, R);
  c += rider(1350, 1030, 0.82, R, { robe: "#34507a", hat: "borik", hatColor: "#7d2e2a", horseColor: "#6e4a32" });
  c += packCamel(1120, 1065, 0.85, R, "#b48a5c");
  c += rider(930, 1085, 0.8, R, { robe: "#a8443a", hat: "kimeshek", horseColor: "#b07a4f" });
  c += packCamel(720, 1110, 0.88, R, "#a87e52");
  c += rider(560, 1120, 0.7, R, { robe: "#4f6e4a", hat: "skullcap", hatColor: "#a8443a", horseColor: "#8a5a3c", child: true });
  c += person(420, 1140, 0.9, R, { robe: "#5f4a3a", hat: "kalpak", beard: "#d9d4c6", staff: true });
  c += horse(250, 1160, 0.66, R, { color: "#5e3f2b" }) + horse(120, 1170, 0.6, R, { color: "#b07a4f" });
  const car = svg(W, H, c, 593);
  return [
    { file: "e5_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "e5_car", w: W, h: H, svg: car },
  ];
}
