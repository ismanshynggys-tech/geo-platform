// Intro: a painted map of the steppe; the Zhaiyk meander is its own layer so the film can paint it in.
import { rng, PAL, svg, spline, blob, paint, line, fill } from "../kit.mjs";

export const RIVER_PTS = [[820, -80], [770, 110], [900, 255], [1085, 300], [1125, 430], [945, 545], [900, 685], [1080, 785], [1300, 805], [1385, 925], [1262, 1040], [1300, 1180], [1480, 1255], [1580, 1440]];
export const ORDA_AT = [1440, 1095];

export default function () {
  const W = 2400, H = 1350;
  let R = rng(51);
  const riverD = spline(RIVER_PTS);
  let b = "";
  // land washes
  b += paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#efe3c6", bottom: "#e6d6ad", blooms: ["#d9cf98", "#cbd39a", "#e4cf9a", "#c6c98d", "#dcc58a"], nBlooms: 26, streak: "#b9ad7a", nStreaks: 40, bbox: [0, 0, W, H] });
  // floodplain green following the river
  // hills with hachure
  for (const [cx, cy, rx, ry] of [[1950, 260, 330, 150], [300, 900, 260, 140], [2050, 980, 260, 120], [420, 260, 200, 90]]) {
    b += `<path d="${blob(cx, cy, rx, ry, R, 0.25, 12)}" fill="#c8a873" opacity="0.4" filter="url(#wcsoft)"/>`;
    let h = "";
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, rr = 0.55 + R() * 0.4;
      const x = cx + Math.cos(a) * rx * rr, y = cy + Math.sin(a) * ry * rr;
      h += `M${x.toFixed(1)},${y.toFixed(1)} l${(Math.cos(a) * 18).toFixed(1)},${(Math.sin(a) * 10).toFixed(1)} `;
    }
    b += line(h, "#8a6a44", 2.2, 0.45);
  }
  // small lakes
  for (const [cx, cy, r] of [[1750, 600, 40], [560, 600, 28], [2150, 700, 22]]) b += `<path d="${blob(cx, cy, r * 1.6, r, R, 0.25, 10)}" fill="#a9cbe0" opacity="0.8" filter="url(#wc)"/>`;
  // grazing herds (dots)
  for (const [cx, cy] of [[600, 420], [1650, 880], [700, 1150], [1900, 450]]) for (let i = 0; i < 14; i++) b += fill(blob(cx + (R() - 0.5) * 120, cy + (R() - 0.5) * 50, 4, 3, R, 0.2, 6), "#6b5a48", 0.55, null);
  // the orda seen from above: white circles with dark crowns
  const [ox, oy] = ORDA_AT;
  for (const [dx, dy, r] of [[0, 0, 26], [-60, -40, 15], [-70, 30, 14], [55, -55, 14], [70, 25, 15], [10, 70, 13], [-20, -95, 12]]) {
    b += `<circle cx="${ox + dx + 4}" cy="${oy + dy + 5}" r="${r}" fill="#7c86a8" opacity="0.35" filter="url(#wcsoft)"/>`;
    b += `<path d="${blob(ox + dx, oy + dy, r, r, R, 0.06, 10)}" fill="#f8f2e4" filter="url(#wc)"/>`;
    b += `<circle cx="${ox + dx}" cy="${oy + dy}" r="${r * 0.22}" fill="#6b4a32" opacity="0.8"/>`;
  }
  const plate = svg(W, H, b, 51, "#f1e6cf");

  // river layer (revealed along its path in the film)
  R = rng(52);
  let r = "";
  r += `<path d="${riverD}" stroke="#aebf78" stroke-width="200" fill="none" opacity="0.5" stroke-linecap="round" filter="url(#wcsoft)"/>`;
  r += `<path d="${riverD}" stroke="#93ab62" stroke-width="100" fill="none" opacity="0.4" stroke-linecap="round" filter="url(#wcsoft)"/>`;
  r += `<path d="${riverD}" stroke="${PAL.riverDeep}" stroke-width="46" fill="none" opacity="0.55" stroke-linecap="round" filter="url(#wcsoft)"/>`;
  r += `<path d="${riverD}" stroke="${PAL.river}" stroke-width="34" fill="none" opacity="0.95" stroke-linecap="round" filter="url(#wc)"/>`;
  r += `<path d="${riverD}" stroke="${PAL.riverLight}" stroke-width="12" fill="none" opacity="0.7" stroke-linecap="round" filter="url(#wcsoft)"/>`;
  const river = svg(W, H, r, 52);
  return [
    { file: "map_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "map_river", w: W, h: H, svg: river },
  ];
}
