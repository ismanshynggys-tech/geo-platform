// Sentence 2: at the council a herder draws the Edil and the Zhaiyk in the sand and shows the pasture with his palm.
import { rng, svg, paint, blob, fill, line, outline, body, spline, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(461);
  // sand close-up (the river lines are drawn live in the film)
  let s = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#e3c993", bottom: "#c9a76e", blooms: ["#efd6a2", "#b89560", "#dcc08a"], nBlooms: 22, streak: "#a9884f", nStreaks: 160, bbox: [0, 0, W, H] });
  for (let i = 0; i < 600; i++) s += `<circle cx="${(R() * W).toFixed(0)}" cy="${(R() * H).toFixed(0)}" r="${(1 + R() * 2.2).toFixed(1)}" fill="${R() < 0.5 ? "#9a7a48" : "#f5e2b8"}" opacity="0.55"/>`;
  const sand = svg(W, H, s, 461, "#d6b680");
  // the herder's open hand reaching in from the top, palm down
  R = rng(463);
  const SK = "#c99a72";
  // sleeve and wrist from the top edge, palm, four fingers (filled capsules) and the thumb
  let h = body(spline([[1080, -60], [1100, 230], [1420, 230], [1410, -60]], true), "#7a5a3e", R) + line(`M1092,220 L1418,220`, PAL.gold, 12, 0.85, null);
  const palmD = spline([[1110, 230], [1400, 230], [1430, 360], [1420, 520], [1260, 560], [1110, 520], [1090, 360]], true);
  h += body(palmD, SK, R, 0.4) + outline(palmD, 3, 0.5);
  const cap = (x, y, len, w, ang) => {
    const a = (ang * Math.PI) / 180, dx = Math.sin(a), dy = Math.cos(a);
    const x2 = x + dx * len, y2 = y + dy * len, nx = dy * w / 2, ny = -dx * w / 2;
    return `M${(x + nx).toFixed(1)},${(y + ny).toFixed(1)} L${(x2 + nx).toFixed(1)},${(y2 + ny).toFixed(1)} A${w / 2},${w / 2} 0 0 1 ${(x2 - nx).toFixed(1)},${(y2 - ny).toFixed(1)} L${(x - nx).toFixed(1)},${(y - ny).toFixed(1)} Z`;
  };
  for (const [x, len, ang] of [[1150, 230, 6], [1225, 270, 1], [1300, 260, -3], [1372, 215, -9]]) {
    const f = cap(x, 500, len, 64, ang);
    h += body(f, SK, R, 0.35) + outline(f, 2.6, 0.5);
  }
  const th = cap(1110, 380, 210, 70, 38);
  h += body(th, SK, R, 0.35) + outline(th, 2.6, 0.5);
  h += line(`M1160,430 Q1260,452 1380,430`, "#a87a56", 4, 0.5);
  const palm = svg(W, H, h, 463);
  // the wide council: elders seated in a ring round a patch of sand
  R = rng(465);
  const plate = interior(467, { hanging: "#2f5a6a" });
  const elder = (o) => khan(R, { plume: false, ...o });
  const seat = (x, y, sc, flip, o) => `<g transform="translate(${x},${y}) scale(${flip ? -sc : sc},${sc}) translate(-1140,-1345)">${elder(o)}</g>`;
  let c = fill(blob(1440, 1450, 420, 90, R, 0.1, 12), "#d6b680", 0.95, "wc");
  c += seat(620, 1420, 0.5, true, { robe: "#5f4a3a", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#d9d4c6", beardLen: 1.3 });
  c += seat(1000, 1350, 0.42, true, { robe: "#4f6e4a", hat: "#7d2e2a", hatKind: "borik" });
  c += seat(1880, 1350, 0.42, false, { robe: "#34507a", hat: "#a8443a", hatKind: "borik", beardColor: "#4a403a" });
  c += seat(2260, 1420, 0.5, false, { robe: "#6e2a2e", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#bdb6aa", beardLen: 1.2 });
  c += seat(1440, 1300, 0.38, false, { robe: "#7a5a3e", hat: "#3a2f2a", hatKind: "borik", beardColor: "#2f2622", reach: true });
  return [
    { file: "s23_sand", w: W, h: H, svg: sand, jpg: true },
    { file: "s23_palm", w: W, h: H, svg: palm },
    { file: "s23_plate", w: 2880, h: 1620, svg: plate, jpg: true },
    { file: "s23_council", w: 2880, h: 1620, svg: svg(2880, 1620, c, 469) },
  ];
}
