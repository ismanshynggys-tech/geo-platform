// Test 2: an ink sketch-map of the western steppe; a warm layer marks the Kishi zhuz settlements on the Zhaiyk.
import { rng, svg, paint, spline, blob, line, fill } from "../kit.mjs";
export const ZHAIYK = [[700, -60], [690, 120], [760, 260], [700, 420], [640, 560], [690, 700], [630, 840], [600, 960]];
export default function () {
  const W = 2400, H = 1350, R = rng(321);
  const ink = "#3b3430";
  const bg = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#f3e9d4", bottom: "#ece0c4", blooms: ["#e8dab9", "#f7efdc", "#e0d1ad"], nBlooms: 14, bbox: [0, 0, W, H] });
  let b = "";
  // Caspian Sea (south-west) and the Aral (south-east)
  const casp = spline([[-80, 900], [200, 880], [420, 930], [560, 1000], [600, 1120], [520, 1260], [300, 1400], [-80, 1420]], true);
  b += fill(casp, "#9fbccd", 0.8, "wcsoft") + line(casp, ink, 4.5, 0.8);
  const aral = blob(1180, 1060, 120, 90, R, 0.25, 12);
  b += fill(aral, "#9fbccd", 0.8, "wcsoft") + line(aral, ink, 4.5, 0.8);
  // rivers: Zhaiyk, Elek, Oiyl, Zhem
  b += line(spline(ZHAIYK), "#6f9cbc", 16, 0.5, "wcsoft") + line(spline(ZHAIYK), ink, 8, 0.9);
  b += line(spline([[1000, 120], [900, 220], [800, 250], [760, 262]]), ink, 5, 0.8);
  b += line(spline([[980, 520], [880, 640], [760, 760], [640, 900]]), ink, 4.5, 0.7);
  b += line(spline([[1080, 560], [980, 720], [860, 860], [720, 980]]), ink, 4.5, 0.7);
  // Mugalzhar hills (hachures)
  let h = "";
  for (let i = 0; i < 90; i++) { const x = 1000 + R() * 140, y = 360 + R() * 300; h += `M${x.toFixed(0)},${y.toFixed(0)} l${(8 + R() * 8).toFixed(0)},${(-10 - R() * 8).toFixed(0)} `; }
  b += line(h, ink, 2.5, 0.55);
  // settlements along the Zhaiyk drawn as small ink tents
  for (const [x, y] of [[700, 110], [745, 250], [705, 420], [650, 570], [688, 700], [632, 840], [610, 940], [820, 330], [900, 600]]) b += fill(`M${x + 14},${y + 10} L${x + 28},${y - 12} L${x + 42},${y + 10} Z`, ink, 0.85, "ink");
  // compass rose in the corner of the sheet
  b += line(`M190,150 L190,70 M150,110 L230,110`, ink, 3, 0.6) + fill(`M190,62 L182,86 L198,86 Z`, ink, 0.8, null);
  const plate = svg(W, H, bg + `<g transform="translate(-230,0)">${b}</g>`, 321, "#f3e9d4");
  // warm highlight: the Kishi zhuz lands and settlements along the Zhaiyk
  const R2 = rng(323);
  let w = `<path d="${spline([[560, 120], [840, 60], [1120, 200], [1180, 560], [1080, 880], [760, 1000], [600, 960], [560, 700], [520, 400]], true)}" fill="#e3a14a" opacity="0.42" filter="url(#wcsoft)"/>`;
  for (const [x, y] of [[700, 110], [745, 250], [705, 420], [650, 570], [688, 700], [632, 840], [610, 940], [820, 330], [900, 600]]) {
    w += `<circle cx="${x + 28}" cy="${y}" r="26" fill="#f2b24f" opacity="0.55" filter="url(#wcsoft)"/>`;
    w += fill(blob(x + 28, y, 9, 9, R2, 0.05, 8), "#c0582a", 0.95, "ink");
  }
  const hl = svg(W, H, `<g transform="translate(-230,0)">${w}</g>`, 323);
  return [
    { file: "t2_map", w: W, h: H, svg: plate, jpg: true },
    { file: "t2_warm", w: W, h: H, svg: hl },
  ];
}
