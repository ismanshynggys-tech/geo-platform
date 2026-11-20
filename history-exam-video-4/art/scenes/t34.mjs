// Test 3: Töle bi, seated on the tör, hears two men in a dispute and raises his hand to give judgement.
import { rng, svg, blob, fill, person, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";

export const TOLE = { robe: "#3e4a5a", under: "#c9b68a", hat: "#ece4d2", hatKind: "kalpak", beardColor: "#ecebe6", beardLen: 1.6, beardGrey: 0, browColor: "#d8d2c6", plume: false };

export default function () {
  const W = 2880, H = 1620;
  const plate = interior(731, { hanging: "#4f6e4a" });
  let R = rng(733);
  // the bi, his staff (асатаяқ) at his side, right hand raised
  const bi = `<g transform="translate(-180,0)">${khan(R, { ...TOLE, reach: true })}${fill(`M1416,640 L1430,1330 L1446,1330 L1432,640 Z`, PAL.woodDeep, 0.95, "ink")}${fill(blob(1424, 636, 18, 14, R, 0.1, 8), "#8c6744", 0.95, "ink")}</g>`;
  const figs = svg(W, H, bi, 733);
  // the two men who brought the dispute, standing before him
  R = rng(735);
  const a = person(200, 1500, 3.2, R, { robe: "#6e2a2e", hat: "borik", hatColor: "#3a2f2a", arms: "out", dir: 1, beard: true });
  const bman = person(500, 1530, 3.1, R, { robe: "#7a5a3e", hat: "borik", hatColor: "#7d2e2a", dir: 1 });
  const men = svg(W, H, a + bman, 735);
  return [
    { file: "t34_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t34_bi", w: W, h: H, svg: figs },
    { file: "t34_men", w: W, h: H, svg: men },
  ];
}
