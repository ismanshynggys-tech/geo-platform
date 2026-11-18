// Yurt interior plate shared by the khan scenes (2880x1620).
import { rng, PAL, svg, spline, blob, paint, line, fill, wash } from "./kit.mjs";

export function interior(seed = 61, { hanging = PAL.red, warm = 1 } = {}) {
  const W = 2880, H = 1620;
  const R = rng(seed);
  let b = "";
  // felt dome interior, warm dim
  b += paint(`M-50,-50 L2930,-50 L2930,1700 L-50,1700 Z`, R, { top: "#d9c3a0", bottom: "#b99b74", blooms: ["#e8d2a8", "#c9a87c", "#a88a66", "#e2c48e"], nBlooms: 18, bbox: [0, 0, W, H] });
  // uyk poles radiating from the shanyrak
  const sx = 1500, sy = 60;
  let u = "";
  for (let i = 0; i < 26; i++) {
    const a = Math.PI * (0.02 + (0.96 * i) / 25);
    const ex = sx - Math.cos(a) * 2200, ey = 760 + Math.sin(a) * 120;
    u += `M${sx},${sy} Q${(sx + ex) / 2},${sy + 60} ${ex.toFixed(0)},${ey.toFixed(0)} `;
  }
  b += line(u, "#9b2f25", 9, 0.55, "wc");
  b += line(u, "#6e4a30", 3, 0.35, "ink");
  // shanyrak ring and its light
  b += `<ellipse cx="${sx}" cy="${sy}" rx="210" ry="70" fill="#f9ecc8" opacity="0.95" filter="url(#wc)"/>`;
  b += line(`M${sx - 210},${sy} A210,70 0 0 0 ${sx + 210},${sy} A210,70 0 0 0 ${sx - 210},${sy}`, PAL.woodDeep, 16, 0.85, "wc");
  b += line(`M${sx - 150},${sy - 40} L${sx + 150},${sy + 40} M${sx - 150},${sy + 40} L${sx + 150},${sy - 40} M${sx},${sy - 70} L${sx},${sy + 70}`, PAL.woodDeep, 8, 0.75, "wc");
  // light shaft
  b += `<path d="M${sx - 190},${sy + 30} L${sx + 190},${sy + 30} L${sx + 520 * warm},1500 L${sx - 300},1500 Z" fill="#fff1c9" opacity="0.28" filter="url(#soft50)"/>`;
  // kerege lattice wall (curved band)
  const top = (x) => 760 + Math.pow((x - 1440) / 1440, 2) * 90, bot = (x) => 1250 + Math.pow((x - 1440) / 1440, 2) * 60;
  const band = spline(Array.from({ length: 13 }, (_, i) => [i * 240, top(i * 240)])) + " L" + Array.from({ length: 13 }, (_, i) => `${2880 - i * 240},${bot(2880 - i * 240)}`).join(" L") + " Z";
  b += paint(band, R, { top: "#c7a578", bottom: "#a8865e", blooms: ["#d8b88a", "#94754f"], nBlooms: 8, bbox: [0, 740, W, 560] });
  let lat = "";
  for (let x = -300; x < 3100; x += 70) {
    lat += `M${x},${top(x)} L${x + 320},${bot(x + 320)} M${x + 320},${top(x + 320)} L${x},${bot(x)} `;
  }
  b += `<g clip-path="url(#latc)">${line(lat, "#7a3d26", 7, 0.7, "wc")}</g><clipPath id="latc"><path d="${band}"/></clipPath>`;
  b += line(spline(Array.from({ length: 13 }, (_, i) => [i * 240, top(i * 240) - 6])), "#8e3b2b", 22, 0.85, "wc");
  // embroidered wall hanging (тұскиіз) behind the place of honour
  const hx = 820, hy = 520, hw = 860, hh = 600;
  b += wash(`M${hx},${hy} L${hx + hw},${hy + 10} L${hx + hw - 10},${hy + hh} L${hx + 10},${hy + hh - 8} Z`, hanging, { op: 0.92, layers: 2, R, dx: 4 });
  b += line(`M${hx + 30},${hy + 30} L${hx + hw - 30},${hy + 38} L${hx + hw - 38},${hy + hh - 30} L${hx + 36},${hy + hh - 36} Z`, PAL.gold, 7, 0.8);
  // ram-horn motifs on the hanging
  let orn = "";
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const cx = hx + 140 + i * 195, cy = hy + 140 + j * 170;
      orn += `M${cx - 40},${cy + 20} q-30,-50 10,-60 q30,-2 18,30 M${cx + 40},${cy + 20} q30,-50 -10,-60 q-30,-2 -18,30 M${cx},${cy + 30} L${cx},${cy - 40} `;
    }
  b += line(orn, PAL.gold, 6, 0.75);
  // stacked chest with folded blankets (жүк) to the right
  const cx0 = 2050;
  b += wash(`M${cx0},1260 L${cx0},1020 L${cx0 + 620},1020 L${cx0 + 620},1270 Z`, "#7a4b2c", { op: 0.95, layers: 2, R });
  b += line(`M${cx0 + 40},1060 L${cx0 + 580},1060 M${cx0 + 40},1230 L${cx0 + 580},1230`, "#c9a24f", 8, 0.7);
  const bl = ["#b9473a", "#e1c98d", "#3f5f8c", "#a8443a", "#efe6d2"];
  for (let i = 0; i < 5; i++) b += wash(`M${cx0 + 20 - i * 6},${1020 - i * 64} L${cx0 + 600 + i * 4},${1020 - i * 64} L${cx0 + 590 + i * 4},${960 - i * 64} L${cx0 + 30 - i * 6},${960 - i * 64} Z`, bl[i], { op: 0.92, layers: 1, R });
  // floor carpets (сырмақ) in perspective
  b += paint(`M-50,1260 L2930,1270 L2930,1700 L-50,1700 Z`, R, { top: "#9c5a3c", bottom: "#7d4630", blooms: ["#b56a45", "#6f3d2a"], nBlooms: 8, bbox: [0, 1260, W, 400] });
  const carpet = `M300,1330 L2600,1330 L2800,1640 L100,1640 Z`;
  b += wash(carpet, "#b8473a", { op: 0.9, layers: 2, R, dx: 4 });
  b += line(`M380,1370 L2520,1370 L2690,1610 L210,1610 Z`, PAL.gold, 8, 0.75);
  let co = "";
  for (let i = 0; i < 7; i++) {
    const x = 520 + i * 300, y = 1490;
    co += `M${x - 70},${y + 25} q-40,-60 10,-70 q40,0 22,40 M${x + 70},${y + 25} q40,-60 -10,-70 q-40,0 -22,40 `;
  }
  b += line(co, "#f1d9a0", 7, 0.7);
  // warm vignette at the edges (dim interior)
  b += `<rect width="${W}" height="${H}" fill="url(#ivg)"/><radialGradient id="ivg" cx="0.5" cy="0.45" r="0.7"><stop offset="0.5" stop-color="#2a1a10" stop-opacity="0"/><stop offset="1" stop-color="#2a1a10" stop-opacity="0.45"/></radialGradient>`;
  return svg(W, H, b, seed, "#c9ad86");
}
