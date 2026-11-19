// Sentence 2: on a rise above the valley, representatives of several auls meet in one council about the fate of their land.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, wash, grass, featherGrass, yurt, horse, person, PAL } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";

const seat = (x, y, sc, flip, inner) => `<g transform="translate(${x},${y}) scale(${flip ? -sc : sc},${sc}) translate(-1140,-1345)">${inner}</g>`;

export default function () {
  const W = 2400, H = 1350;
  let R = rng(571);
  let b = sky(W, H, R, { sunX: 0.35 });
  b += cloud(380, 200, 540, R) + cloud(1250, 150, 700, R, 0.9) + cloud(2100, 240, 460, R, 0.85);
  // far hills
  b += paint(`${spline([[-80, 520], [400, 470], [900, 510], [1400, 460], [1900, 505], [2480, 470]])} L2480,700 L-80,700 Z`, R, { top: "#9fae9a", bottom: "#aab98d", blooms: ["#94a6a8", "#b9c39a"], nBlooms: 6, edge: "wcsoft", bbox: [0, 460, W, 240] });
  // the valley floor with a river and several auls
  b += paint(`${spline([[-80, 600], [800, 586], [1600, 610], [2480, 594]])} L2480,1000 L-80,1000 Z`, R, { top: "#b5c08a", bottom: "#98ad66", blooms: ["#cfd98e", "#8fa85c", "#e0d48a"], nBlooms: 16, streak: "#6f8a4b", nStreaks: 60, bbox: [0, 586, W, 414] });
  const rv = [[-80, 760], [600, 720], [1200, 780], [1800, 730], [2480, 770]];
  b += `<path d="${spline(rv)}" stroke="#5f97c2" stroke-width="30" fill="none" opacity="0.7" filter="url(#wc)"/><path d="${spline(rv)}" stroke="#d6ebf2" stroke-width="7" fill="none" opacity="0.6" filter="url(#wcsoft)"/>`;
  const auls = [[[240, 660, 0.22], [290, 664, 0.2], [340, 658, 0.22]], [[900, 690, 0.24], [960, 696, 0.22], [1020, 688, 0.24]], [[1500, 670, 0.22], [1560, 676, 0.2]], [[2050, 690, 0.24], [2110, 684, 0.22], [2170, 692, 0.24]]];
  for (const g of auls) for (const [x, y, s] of g) b += yurt(x, y, s, R, { smoke: s > 0.23 });
  for (const [cx, cy] of [[600, 640], [1300, 650], [1800, 640]]) for (let i = 0; i < 20; i++) b += fill(blob(cx + (R() - 0.5) * 200, cy + (R() - 0.5) * 40, 6, 4, R, 0.2, 6), "#f2ede0", 0.9, null);
  // the rise where the council sits
  b += paint(`M-80,1000 C300,880 900,840 1300,860 C1800,880 2200,940 2480,980 L2480,1450 L-80,1450 Z`, R, { top: "#a9b86a", bottom: "#748f48", blooms: ["#c9c27e", "#86a252", "#d8c27a"], nBlooms: 16, streak: "#5f7a3e", nStreaks: 80, bbox: [0, 840, W, 610] });
  // felt mats laid in a ring
  b += wash(`${blob(760, 1150, 560, 110, R, 0.08, 14)}`, "#d8c8a6", { op: 0.85, layers: 2, R });
  b += line(`${blob(760, 1150, 520, 96, R, 0.05, 14)}`, "#a8443a", 6, 0.5);
  b += grass(0, W, 1320, R, { n: 120, hgt: 70 }) + featherGrass(1500, 2400, 1340, R, { n: 16, hgt: 110 });
  const plate = svg(W, H, b, 571, PAL.paper);
  // the representatives: elders seated round the mats, one standing to point at the valley
  R = rng(573);
  let c = "";
  c += horse(1500, 1040, 0.72, R, { color: "#8a5a3c", dir: -1 }) + horse(1660, 1060, 0.72, R, { color: "#b07a4f", dir: -1, grazing: true });
  const el = (o) => khan(R, { plume: false, ...o });
  c += seat(320, 1180, 0.25, false, el({ robe: "#5f4a3a", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#d9d4c6", beardLen: 1.3 }));
  c += seat(520, 1120, 0.22, false, el({ robe: "#4f6e4a", hat: "#7d2e2a", hatKind: "borik" }));
  c += seat(1000, 1120, 0.22, true, el({ robe: "#34507a", hat: "#a8443a", hatKind: "borik", beardColor: "#4a403a" }));
  c += seat(1200, 1180, 0.25, true, el({ robe: "#6e2a2e", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#bdb6aa", beardLen: 1.2 }));
  c += seat(620, 1250, 0.26, false, el({ robe: "#7a5a3e", hat: "#3a2f2a", hatKind: "borik", beardColor: "#2f2622" }));
  c += seat(920, 1255, 0.26, true, el({ robe: "#3e4a5a", hat: "#ece4d2", hatKind: "kalpak", beardColor: "#e9e5dc", beardLen: 1.4 }));
  const speaker = person(770, 1140, 1.1, R, { robe: "#5f4a3a", hat: "kalpak", beard: "#d9d4c6", arms: "out", dir: 1, staff: false });
  return [
    { file: "s25_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s25_council", w: W, h: H, svg: svg(W, H, c, 573) },
    { file: "s25_speaker", w: W, h: H, svg: svg(W, H, speaker, 575) },
  ];
}
