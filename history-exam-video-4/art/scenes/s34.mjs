// Sentence 3: on a high place above the camps of the three zhuz, the three biys sit together; people and standards round them.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, wash, grass, featherGrass, yurt, horse, person, PAL } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";
import { standard } from "./s14.mjs";

const seat = (x, y, sc, flip, inner) => `<g transform="translate(${x},${y}) scale(${flip ? -sc : sc},${sc}) translate(-1140,-1345)">${inner}</g>`;

export default function () {
  const W = 2400, H = 1350;
  let R = rng(761);
  let b = sky(W, H, R, { sunX: 0.5 });
  b += cloud(420, 210, 560, R) + cloud(1300, 150, 720, R, 0.9) + cloud(2150, 250, 440, R, 0.85);
  b += paint(`${spline([[-80, 540], [500, 500], [1000, 530], [1500, 490], [2000, 525], [2480, 500]])} L2480,700 L-80,700 Z`, R, { top: "#9fae9a", bottom: "#aab98d", blooms: ["#94a6a8", "#b9c39a"], nBlooms: 6, edge: "wcsoft", bbox: [0, 490, W, 210] });
  b += paint(`${spline([[-80, 620], [800, 606], [1600, 630], [2480, 612]])} L2480,1000 L-80,1000 Z`, R, { top: "#b5c08a", bottom: "#98ad66", blooms: ["#cfd98e", "#8fa85c", "#e0d48a"], nBlooms: 16, streak: "#6f8a4b", nStreaks: 60, bbox: [0, 606, W, 394] });
  // three camps in the valley, each with its own standard
  const camps = [[[300, 700], [360, 708], [420, 698], [480, 712], [540, 702]], [[1000, 690], [1060, 698], [1120, 688], [1180, 700], [1240, 692]], [[1750, 702], [1810, 694], [1870, 706], [1930, 696], [1990, 708]]];
  camps.forEach((g, k) => {
    for (const [x, y] of g) b += yurt(x, y, 0.24, R, { smoke: x % 120 === 0 });
    b += standard(g[2][0] + 40, g[2][1] - 10, 120, R, ["#a8443a", "#2f4f6f", "#4f6e4a"][k]);
  });
  // the high place
  b += paint(`M-80,1010 C300,890 900,850 1300,870 C1800,890 2200,950 2480,990 L2480,1450 L-80,1450 Z`, R, { top: "#a9b86a", bottom: "#748f48", blooms: ["#c9c27e", "#86a252", "#d8c27a"], nBlooms: 16, streak: "#5f7a3e", nStreaks: 80, bbox: [0, 850, W, 600] });
  b += wash(`${blob(780, 1170, 520, 100, R, 0.08, 14)}`, "#d8c8a6", { op: 0.85, layers: 2, R });
  b += line(`${blob(780, 1170, 480, 86, R, 0.05, 14)}`, "#a8443a", 6, 0.5);
  b += grass(0, W, 1320, R, { n: 120, hgt: 70 }) + featherGrass(1500, 2400, 1340, R, { n: 16, hgt: 110 });
  const plate = svg(W, H, b, 761, PAL.paper);
  // people of the three zhuz gathered round, standards held up
  R = rng(763);
  let c = "";
  const robes = ["#4f6e4a", "#3f5f8c", "#6e2a2e", "#7a5a3e", "#5f4a3a", "#a8443a", "#34507a", "#6b5a48", "#4a5a3a", "#8a4b3b"];
  [[260, 1080, 0.82], [340, 1060, 0.8], [420, 1050, 0.78], [1140, 1050, 0.78], [1220, 1060, 0.8], [1300, 1080, 0.82], [200, 1130, 0.9], [1360, 1130, 0.9]].forEach(([x, y, s], i) => {
    c += person(x, y, s, R, { robe: robes[i], hat: i % 3 === 1 ? "kalpak" : i % 4 === 2 ? "kimeshek" : "borik", hatColor: "#3a2f2a", staff: i % 4 === 0, dir: x < 780 ? 1 : -1 });
  });
  c += standard(470, 1052, 300, R, "#a8443a") + standard(780, 1030, 320, R, "#2f4f6f") + standard(1090, 1052, 300, R, "#4f6e4a");
  c += horse(1650, 1060, 0.7, R, { color: "#8a5a3c", dir: -1 }) + horse(1820, 1080, 0.7, R, { color: "#b07a4f", dir: -1, grazing: true });
  const crowd = svg(W, H, c, 763);
  // the three biys, seated side by side on the felt
  R = rng(765);
  const el = (o) => khan(R, { plume: false, ...o });
  let d = seat(560, 1240, 0.27, false, el({ robe: "#3e4a5a", under: "#c9b68a", hat: "#ece4d2", hatKind: "kalpak", beardColor: "#ecebe6", beardLen: 1.5, beardGrey: 0, browColor: "#d8d2c6" }));
  d += seat(790, 1250, 0.28, false, el({ robe: "#6e2a2e", under: "#d4b47a", hat: "#3a2f2a", hatKind: "borik", beardColor: "#bdb6aa", beardLen: 1.3 }));
  d += seat(1020, 1240, 0.27, true, el({ robe: "#4f6e4a", under: "#c9b68a", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#4a403a", beardLen: 1.1 }));
  const biys = svg(W, H, d, 765);
  return [
    { file: "s34_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s34_crowd", w: W, h: H, svg: crowd },
    { file: "s34_biys", w: W, h: H, svg: biys },
  ];
}
