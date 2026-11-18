// Intro: a child plucks a dombra string inside a yurt; then the envoys' caravan crosses the steppe.
import { rng, svg, dombra, blob, fill, rider, camel, person } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";

export function child(R) {
  const c = khan(R, { robe: "#3f6a8c", under: "#d9b46a", hat: "#a8443a", hatKind: "takiya", beard: false, moustache: false, headScale: 1.22, plume: false, browColor: "#2a1e18" });
  const dom = dombra(1220, 1090, 760, -52, R);
  return `<g transform="translate(1660,0) scale(-1,1)">${c}${dom}${fill(blob(980, 840, 30, 24, R, 0.1, 8), "#d7a47c", 1, "ink")}</g>`;
}
export const childHand = (R) => `<g transform="translate(1660,0) scale(-1,1)">${fill(blob(1235, 1090, 36, 27, R, 0.1, 8), "#d7a47c", 1, "ink")}</g>`;

export default function () {
  const W = 2880, H = 1620;
  let R = rng(301);
  const plate = interior(303, { hanging: "#7a3d4a" });
  const fig = svg(W, H, `<g transform="translate(700,1345) scale(0.82) translate(-700,-1345)">${child(R)}</g>`, 305);
  const hand = svg(W, H, `<g transform="translate(700,1345) scale(0.82) translate(-700,-1345)">${childHand(R)}</g>`, 306);
  // envoys' caravan for the steppe shot (on the 2400x1350 steppe plate)
  R = rng(307);
  let c = "";
  const envoyR = { robe: "#3e5a3f", coat: true, hat: "tricorn", trim: "#a8443a", sash: "#a8443a" };
  const cossack = { robe: "#2f4f6f", coat: true, hat: "kalpak", sash: "#a8443a", lance: true };
  c += rider(560, 905, 0.62, R, { ...cossack, horseColor: "#5d4636" });
  c += rider(760, 915, 0.66, R, { ...envoyR, horseColor: "#8a5a3c" });
  c += rider(930, 905, 0.62, R, { ...envoyR, horseColor: "#b07a4f" });
  c += camel(1130, 912, 0.6, R, { load: true });
  c += camel(1300, 905, 0.56, R, { load: true, color: "#a87e52" });
  c += rider(1470, 915, 0.64, R, { ...cossack, horseColor: "#6b4a32" });
  c += rider(380, 912, 0.6, R, { robe: "#7a5a3e", hat: "borik", hatColor: "#7d2e2a", horseColor: "#8a5a3c" });
  const caravan = svg(2400, 1350, `<g transform="translate(-260,-60) scale(1.32)">${c}</g>`, 309);
  return [
    { file: "in_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "in_child", w: W, h: H, svg: fig },
    { file: "in_hand", w: W, h: H, svg: hand },
    { file: "in_caravan", w: 2400, h: 1350, svg: caravan },
  ];
}
