// Sentence 1: a messenger reaches Abulkhair, who takes counsel in the orda; then the khan's envoy mounts up.
import { rng, svg, person, horse, line, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  const W = 2880, H = 1620;
  let R = rng(341);
  const plate = interior(343, { hanging: PAL.red });
  const biyL = khan(R, { robe: "#5f4a3a", under: "#c9b68a", hat: "#3a2f2a", beardColor: "#bdb6aa", beardLen: 1.3, plume: false, hatKind: "kalpak", browColor: "#9a948a" });
  const biyR = khan(R, { robe: "#4f6e4a", under: "#d4b47a", hat: "#3a2f2a", beardColor: "#4a403a", beardLen: 1.2, plume: false, hatKind: "borik", browColor: "#2a1e18" });
  const ab = khan(R, {});
  let g = "";
  g += `<g transform="translate(740,1345) scale(-0.82,0.82) translate(-1140,-1345)">${biyL}</g>`;
  g += `<g transform="translate(2060,1345) scale(0.82) translate(-1140,-1345)">${biyR}</g>`;
  g += `<g transform="translate(250,0)">${ab}</g>`;
  g += person(150, 1420, 3.1, R, { robe: "#7a5a3e", hat: "borik", hatColor: "#3a2f2a", sash: "#a8443a", arms: "out" });
  const figs = svg(W, H, g, 345);
  // outside: the envoy beside his saddled horse, then in the saddle
  R = rng(347);
  const env = { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", trim: PAL.gold, sash: "#2f4f6f" };
  const hx = 1000, hy = 1180, hs = 1.35;
  const hrs = svg(2400, 1350, horse(hx, hy, hs, R, { color: "#5d4636" }) + line(`M${hx - 30},${hy - 150} l60,0`, "#7a2e2a", 22, 0.9, "wc"), 349);
  const stand = svg(2400, 1350, person(hx - 70, hy + 40, 1.35, R, { ...env, arms: "up" }), 351);
  const ride = svg(2400, 1350, line(`M${hx - 4 * hs},${hy - 100 * hs} L${hx + 2 * hs},${hy - 52 * hs}`, "#3b2c24", 12 * hs, 0.95, "wc") + person(hx - 6 * hs, hy - 44 * hs, hs * 0.9, R, { ...env, boots: false }), 353);
  return [
    { file: "s1_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s1_council", w: W, h: H, svg: figs },
    { file: "s1_horse", w: 2400, h: 1350, svg: hrs },
    { file: "s1_stand", w: 2400, h: 1350, svg: stand },
    { file: "s1_ride", w: 2400, h: 1350, svg: ride },
  ];
}
