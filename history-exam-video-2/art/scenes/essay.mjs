// Essay: Aqtamberdi zhyrau sings a tolgau to a young man by an evening fire.
import { rng, svg, sky, paint, spline, grass, blob, fill, line, dombra, PAL } from "../kit.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(391);
  let b = sky(W, H, R, { top: "#36486a", mid: "#9b6f6a", low: "#e3995a", warm: "#f0a35a", sunX: 0.5 });
  b += paint(`${spline([[-80, 700], [700, 680], [1400, 705], [2480, 690]])} L2480,1450 L-80,1450 Z`, R, { top: "#6d6a4a", bottom: "#3e3a2c", blooms: ["#7a6e48", "#4f4a36", "#8a6a44"], nBlooms: 14, streak: "#2e2a20", nStreaks: 80, bbox: [0, 680, W, 670] });
  b += grass(0, W, 720, R, { n: 140, hgt: 40, color: "#4f4a36", light: "#a88a54" });
  // firelight pooling on the ground
  b += `<ellipse cx="1200" cy="1130" rx="760" ry="260" fill="#f2a24a" opacity="0.38" filter="url(#soft50)"/>`;
  const plate = svg(W, H, b, 391, "#2e2a20");
  R = rng(393);
  // Aqtamberdi (left, facing right) with a spear planted behind him; the young man (right, facing left)
  const aq = khan(R, { robe: "#5a3a2a", under: "#c9a36a", hat: "#3a2f2a", beardColor: "#6a645c", beardLen: 1.35, plume: false, hatKind: "borik", browColor: "#4a443c" });
  let g = line(`M560,1180 L760,300`, PAL.woodDeep, 12, 0.95, "wc") + fill(`M752,300 L790,214 L776,312 Z`, "#9aa0a6", 1, "ink");
  g += `<g transform="translate(640,1180) scale(-0.52,0.52) translate(-1140,-1345)">${aq}${dombra(1220, 1090, 760, -52, R)}${fill(blob(1235, 1090, 34, 26, R, 0.1, 8), "#d7a47c", 1, "ink")}${fill(blob(980, 840, 30, 24, R, 0.1, 8), "#d7a47c", 1, "ink")}${fill(blob(1112, 607, 16, 10, R, 0.1, 8), "#5a2a22", 0.95, "ink")}</g>`;
  const ym = khan(R, { robe: "#3f5f8c", under: "#d9b46a", hat: "#a8443a", hatKind: "takiya", beard: false, moustache: true, plume: false });
  g += `<g transform="translate(1760,1180) scale(0.5) translate(-1140,-1345)">${ym}</g>`;
  // the fire
  let f = `<ellipse cx="1200" cy="1150" rx="160" ry="34" fill="#3a2a20" opacity="0.8" filter="url(#wc)"/>`;
  f += line(`M1100,1150 L1300,1120 M1110,1120 L1290,1155`, "#4a3220", 18, 0.95, "wc");
  f += `<path d="${blob(1200, 1060, 90, 110, R, 0.25, 10)}" fill="#f08a2a" opacity="0.9" filter="url(#wc)"/>`;
  f += `<path d="${blob(1200, 1080, 55, 70, R, 0.25, 10)}" fill="#ffd36a" opacity="0.95" filter="url(#wc)"/>`;
  f += `<circle cx="1200" cy="1070" r="260" fill="#ffb24a" opacity="0.28" filter="url(#soft50)"/>`;
  const figs = svg(W, H, g + f, 393);
  return [
    { file: "e_aq_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "e_aq_figs", w: W, h: H, svg: figs },
  ];
}
