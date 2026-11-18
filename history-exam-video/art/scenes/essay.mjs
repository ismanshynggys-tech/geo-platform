// Essay: wide steppe, fort across the migration route, herders at the crossing, a poor camp, the child's palm.
import { rng, PAL, svg, sky, cloud, paint, spline, grass, featherGrass, fort, camel, horse, sheep, person, soldier, yurt, fill, blob, line, outline, body, wash } from "../kit.mjs";
const W = 2400, H = 1350;

function steppeWide() {
  const R = rng(141);
  let b = sky(W, H, R, { top: "#88aed0", mid: "#c7d9e2", low: "#f1dfb6", sunX: 0.5 });
  b += cloud(420, 260, 600, R) + cloud(1300, 170, 760, R, 0.92) + cloud(2100, 300, 500, R, 0.88);
  b += paint(`${spline([[-80, 700], [600, 680], [1300, 705], [2000, 676], [2480, 696]])} L2480,1000 L-80,1000 Z`, R, { top: "#b7b99a", bottom: "#cfc28e", blooms: ["#a8b3a0", "#dccb94"], nBlooms: 8, edge: "wcsoft", bbox: [0, 670, W, 330] });
  b += paint(`${spline([[-80, 760], [800, 752], [1600, 770], [2480, 756]])} L2480,1450 L-80,1450 Z`, R, { top: "#d6c27a", bottom: "#9a9a52", blooms: ["#e6cf86", "#b3b464", "#c9a95c", "#a6b06a", "#efd896"], nBlooms: 22, streak: "#8a8a48", nStreaks: 120, bbox: [0, 750, W, 600] });
  for (let i = 0; i < 18; i++) b += fill(blob(1500 + R() * 400, 770 + R() * 20, 6, 3.5, R, 0.2, 6), "#6b5a48", 0.55, null);
  b += yurt(1650, 790, 0.18, R) + yurt(1720, 795, 0.15, R);
  return svg(W, H, b, 141, PAL.paper);
}
function steppeFg() {
  const R = rng(143);
  return svg(W, H, featherGrass(-40, 2440, 1380, R, { n: 120, hgt: 260, color: "#f4e7c4" }) + grass(-40, 2440, 1380, R, { n: 200, hgt: 140, w: 3.4, color: "#8a8a48", light: "#e6c77a" }), 143);
}
function fortRoute() {
  const R = rng(151);
  let b = sky(W, H, R, { sunX: 0.3 });
  b += cloud(700, 240, 600, R) + cloud(1800, 200, 560, R, 0.9);
  b += paint(`${spline([[-80, 640], [700, 610], [1500, 640], [2480, 612]])} L2480,900 L-80,900 Z`, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8"], nBlooms: 5, edge: "wcsoft", bbox: [0, 610, W, 300] });
  b += paint(`${spline([[-80, 700], [800, 690], [1600, 712], [2480, 696]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9c58b", bottom: "#7f9a52", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 20, streak: "#6f8a4b", nStreaks: 100, bbox: [0, 690, W, 660] });
  // the migration track running into the distance
  b += `<path d="M700,1450 C900,1150 1100,930 1180,760 L1240,760 C1220,940 1180,1150 1250,1450 Z" fill="#c9a77a" opacity="0.75" filter="url(#wc)"/>`;
  // a line of fortifications (шеп) cutting across the track
  b += line(`M-80,830 C600,820 1500,832 2480,820`, "#7a5a3c", 10, 0.7, "wc");
  return svg(W, H, b, 151, PAL.paper);
}
function fortRouteMid() {
  const R = rng(153);
  let m = fort(700, 840, 1.1, R, { width: 1200, flag: true });
  m += soldier(1150, 856, 0.55, R) + soldier(1300, 858, 0.55, R, -1);
  m += camel(1000, 1080, 1.0, R, { load: true }) + camel(1350, 1110, 0.95, R, { load: true, color: "#a87e52" });
  m += horse(1620, 1130, 0.9, R, { color: "#5d4636", dir: -1 });
  m += person(800, 1140, 1.0, R, { robe: "#6b4a32", hat: "borik", hatColor: "#7d2e2a", staff: true });
  for (let i = 0; i < 10; i++) m += sheep(700 + R() * 1100, 1180 + R() * 120, 0.85, R);
  return svg(W, H, m, 153);
}
function herdersLayer() {
  // for the s1 panorama: herders and a crowded flock waiting on the near bank at the crossing
  const R = rng(161);
  const W3 = 3600;
  let m = "";
  for (let i = 0; i < 40; i++) m += sheep(2300 + R() * 1200, 1090 + R() * 200, 0.9 + R() * 0.3, R);
  m += horse(2350, 1240, 1.0, R, { color: "#8a5a3c" }) + horse(3350, 1260, 0.95, R, { color: "#5d4636", dir: -1 });
  m += person(2600, 1290, 1.25, R, { robe: "#6b4a32", hat: "borik", hatColor: "#7d2e2a", staff: true });
  m += person(3150, 1300, 1.25, R, { robe: "#4f6e4a", hat: "kalpak", beard: true, dir: -1 });
  m += person(2850, 1320, 1.1, R, { robe: "#a8443a", hat: "kimeshek" });
  return svg(W3, H, m, 161);
}
function hardship() {
  const R = rng(171);
  let b = sky(W, H, R, { top: "#9aa6b4", mid: "#c3c3bb", low: "#d9d0bb", warm: "#e2d6bc", sunX: 0.6 });
  b += cloud(600, 260, 700, R, 0.7) + cloud(1700, 230, 800, R, 0.7);
  b += paint(`${spline([[-80, 700], [800, 690], [1600, 712], [2480, 696]])} L2480,1450 L-80,1450 Z`, R, { top: "#b8ad88", bottom: "#8f8664", blooms: ["#a69a74", "#c7b98e", "#7f7658"], nBlooms: 16, streak: "#6e664e", nStreaks: 120, bbox: [0, 690, W, 660] });
  return svg(W, H, b, 171, PAL.paper);
}
function hardshipMid() {
  const R = rng(173);
  let m = yurt(1200, 1000, 1.25, R, { felt: "#cfc2a8", shade: "#9f927a", door: "#7d4a3a" });
  // patches on the worn felt
  for (const [x, y, w, h] of [[1060, 880, 70, 46], [1330, 900, 60, 40], [1180, 800, 50, 34]]) m += fill(`M${x},${y} l${w},4 l-4,${h} l${-w},-3 Z`, "#a89a7c", 0.9) + outline(`M${x},${y} l${w},4 l-4,${h} l${-w},-3 Z`, 1.6, 0.5);
  m += person(900, 1060, 1.25, R, { robe: "#6b5a48", beard: "#d9d4c6", hat: "kalpak", staff: true });
  m += person(1520, 1070, 1.15, R, { robe: "#7a4a3a", hat: "kimeshek", dir: -1 });
  m += sheep(1750, 1120, 0.9, R, { color: "#d6cdb8" }) + sheep(1880, 1150, 0.8, R, { color: "#d6cdb8" });
  m += horse(600, 1120, 0.9, R, { color: "#7a6656", grazing: true });
  return svg(W, H, m, 173);
}
function palm() {
  const R = rng(181);
  const SK = "#dcae86", SKS = "#b98663";
  let g = "";
  // open palm rising from the bottom of frame
  const hand = spline([[880, 1450], [900, 1180], [860, 1000], [900, 900], [1020, 860], [1240, 850], [1420, 880], [1520, 960], [1540, 1100], [1500, 1250], [1480, 1450]], true);
  g += body(hand, SK, R, 0.45) + outline(hand, 3, 0.5);
  // fingers curling up around the grass
  const fingers = [[960, 900, 880, 620], [1090, 870, 1050, 540], [1230, 866, 1230, 530], [1360, 890, 1410, 600]];
  for (const [x0, y0, x1, y1] of fingers) {
    const f = spline([[x0 - 40, y0 + 20], [x0 - 42, (y0 + y1) / 2], [x1 - 30, y1 + 16], [x1, y1 - 8], [x1 + 30, y1 + 16], [x0 + 38, (y0 + y1) / 2], [x0 + 40, y0 + 20]], true);
    g += body(f, SK, R, 0.4) + outline(f, 2.6, 0.5) + line(`M${x0 - 30},${(y0 + y1) / 2 + 10} q30,10 60,0`, SKS, 3, 0.5);
  }
  // thumb
  const th = spline([[1480, 1000], [1600, 900], [1680, 820], [1730, 840], [1700, 920], [1560, 1080]], true);
  g += body(th, SK, R, 0.4) + outline(th, 2.6, 0.5);
  // palm creases
  g += line(`M960,1080 Q1150,1020 1420,1060 M1000,1180 Q1200,1120 1380,1200`, SKS, 4, 0.55);
  // a handful of steppe grass and feather grass in the palm
  let gr = "";
  for (let i = 0; i < 60; i++) {
    const x = 1050 + R() * 320, y = 980 + R() * 60, h = 300 + R() * 340, lean = (R() - 0.5) * 260;
    gr += `<path d="M${x.toFixed(0)},${y.toFixed(0)} Q${(x + lean * 0.3).toFixed(0)},${(y - h * 0.6).toFixed(0)} ${(x + lean).toFixed(0)},${(y - h).toFixed(0)}" stroke="${["#8a9156", "#c9b06a", "#e9dcb4", "#6f8a4b"][i % 4]}" stroke-width="${(3 + R() * 4).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
  }
  g = `<g filter="url(#ink)">${gr}</g>` + g;
  // fingers in front of the grass stems
  return svg(W, H, g, 181);
}
export default function () {
  return [
    { file: "e_steppe", w: W, h: H, svg: steppeWide(), jpg: true },
    { file: "e_steppe_fg", w: W, h: H, svg: steppeFg() },
    { file: "e_fort_plate", w: W, h: H, svg: fortRoute(), jpg: true },
    { file: "e_fort_mid", w: W, h: H, svg: fortRouteMid() },
    { file: "e_herders", w: 3600, h: H, svg: herdersLayer() },
    { file: "e_hard_plate", w: W, h: H, svg: hardship(), jpg: true },
    { file: "e_hard_mid", w: W, h: H, svg: hardshipMid() },
    { file: "e_palm", w: W, h: H, svg: palm() },
  ];
}
