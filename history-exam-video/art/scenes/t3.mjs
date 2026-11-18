// Test 3: dombra close-up (string), then Bukhar zhyrau speaking while Abylai khan listens.
import { rng, svg, paint, dombra, blob, fill, line, outline } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "./t1.mjs";

export default function () {
  // close-up of the dombra neck lying across the frame
  let R = rng(91);
  const W = 2400, H = 1350;
  let c = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#5a3b26", bottom: "#3b2618", blooms: ["#7a5236", "#2e1d12", "#8b6040"], nBlooms: 14, bbox: [0, 0, W, H] });
  c += `<ellipse cx="1300" cy="600" rx="1100" ry="380" fill="#f1d39a" opacity="0.25" filter="url(#soft50)"/>`;
  c += dombra(-400, 675, 3400, 90, R);
  const close = svg(W, H, c, 91, "#4a3020");

  // the two men in Abylai's orda
  const W2 = 2880, H2 = 1620;
  const plate = interior(93, { hanging: "#2f5a6a" });
  R = rng(95);
  const zh = khan(R, { robe: "#7a5a3e", under: "#c9b68a", hat: "#3a2f2a", beardGrey: 0, beardColor: "#e9e5dc", beardLen: 1.55, plume: false, hatKind: "kalpak", browColor: "#cfc8bb" });
  // dombra in the zhyrau's arms (drawn in khan coordinates, mirrored with him)
  const dom = dombra(1220, 1090, 760, -52, R) + fill(blob(1235, 1090, 34, 26, R, 0.1, 8), "#d7a47c", 1, "ink") + fill(blob(980, 840, 30, 24, R, 0.1, 8), "#d7a47c", 1, "ink");
  // open mouth — he is speaking
  const mouth = fill(blob(1112, 607, 16, 10, R, 0.1, 8), "#5a2a22", 0.95, "ink");
  const zhyrau = `<g transform="translate(1660,0) scale(-1,1)">${zh}${mouth}${dom}</g>`;
  const abylai = `<g transform="translate(60,0)">${khan(R, { robe: "#6e2a2e", under: "#d4b47a", hat: "#2f4f6f", beardGrey: 0.1 })}</g>`;
  const figs = svg(W2, H2, zhyrau + abylai, 95);
  return [
    { file: "t3_close", w: W, h: H, svg: close, jpg: true },
    { file: "t3_plate", w: W2, h: H2, svg: plate, jpg: true },
    { file: "t3_figs", w: W2, h: H2, svg: figs },
  ];
}
