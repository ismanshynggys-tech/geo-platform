// Sentence 1: an envoy rides out of the orda; seen from above, the road runs over the summer pasture (жайлау) and down to the winter camp (қыстау).
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, yurt, rider, PAL } from "../kit.mjs";

// a flat-roofed earthen winter house with a stone pen beside it
function qystauHouse(x, y, s, R) {
  const w = 170 * s, h = 80 * s;
  let g = `<ellipse cx="${x + w * 0.1}" cy="${y + 6 * s}" rx="${w * 0.75}" ry="${16 * s}" fill="${PAL.shadow}" opacity="0.3" filter="url(#wcsoft)"/>`;
  g += fill(`M${x - w / 2},${y} L${x - w / 2},${y - h} L${x + w / 2},${y - h} L${x + w / 2},${y} Z`, "#b48a5c", 0.97, "wc");
  g += fill(`M${x - w / 2 - 10 * s},${y - h} L${x - w / 2 + 6 * s},${y - h - 26 * s} L${x + w / 2 + 6 * s},${y - h - 26 * s} L${x + w / 2 + 12 * s},${y - h} Z`, "#8a6a44", 0.97, "wc");
  g += fill(`M${x - 20 * s},${y} L${x - 20 * s},${y - 48 * s} L${x + 14 * s},${y - 48 * s} L${x + 14 * s},${y} Z`, "#4a3424", 0.95, "ink");
  g += fill(`M${x + 40 * s},${y - 58 * s} L${x + 64 * s},${y - 58 * s} L${x + 64 * s},${y - 40 * s} L${x + 40 * s},${y - 40 * s} Z`, "#4a3424", 0.85, "ink");
  // stone pen
  const px = x + w * 0.95, py = y - 10 * s;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g += fill(blob(px + Math.cos(a) * 110 * s, py + Math.sin(a) * 40 * s, 12 * s, 8 * s, R, 0.2, 6), "#9a8a76", 0.9, null);
  }
  return g;
}

export default function () {
  const W = 2400, H = 2700, HZ = 230;
  let R = rng(561);
  let b = sky(W, 600, R, { sunX: 0.6 });
  b += cloud(500, 110, 520, R, 0.85) + cloud(1600, 80, 640, R, 0.8);
  // far ridge, then the land falling toward us
  b += paint(`${spline([[-80, HZ], [700, HZ - 18], [1500, HZ + 8], [2480, HZ - 10]])} L2480,420 L-80,420 Z`, R, { top: "#9fae9a", bottom: "#a9b98a", blooms: ["#94a6a8"], nBlooms: 5, edge: "wcsoft", bbox: [0, HZ - 20, W, 200] });
  // жайлау: bright, rolling green
  b += paint(`${spline([[-80, 330], [800, 316], [1600, 340], [2480, 320]])} L2480,1900 L-80,1900 Z`, R, { top: "#b7c788", bottom: "#7fa257", blooms: ["#cfe08e", "#93b462", "#e2d987", "#6f9a4b", "#a9c46e"], nBlooms: 40, streak: "#5f8a45", nStreaks: 180, bbox: [0, 320, W, 1580] });
  for (const [x, y, rx, ry] of [[400, 700, 300, 60], [1900, 820, 380, 80], [600, 1250, 420, 90], [1850, 1500, 460, 110], [300, 1700, 400, 100]])
    b += `<path d="${blob(x, y, rx, ry, R, 0.15, 12)}" fill="#6f9a4b" opacity="0.45" filter="url(#wc)"/><path d="${blob(x - rx * 0.2, y - ry * 0.3, rx * 0.6, ry * 0.35, R, 0.15, 10)}" fill="#d9e59a" opacity="0.4" filter="url(#wcsoft)"/>`;
  // a stream across the pasture
  const st = [[-80, 1180], [500, 1120], [1000, 1220], [1500, 1150], [2480, 1240]];
  b += `<path d="${spline(st)}" stroke="#4f8fbf" stroke-width="34" fill="none" opacity="0.75" filter="url(#wc)"/><path d="${spline(st)}" stroke="#cfe6ee" stroke-width="8" fill="none" opacity="0.6" filter="url(#wcsoft)"/>`;
  // flowers
  for (let i = 0; i < 260; i++) b += `<circle cx="${(R() * W).toFixed(0)}" cy="${(360 + R() * 1450).toFixed(0)}" r="${(3 + R() * 4).toFixed(1)}" fill="${["#f1d36a", "#e9a0a8", "#f4efe0", "#c9a0d8"][i % 4]}" opacity="0.8"/>`;
  // қыстау: the land turns ochre toward the sheltering hills
  b += paint(`${spline([[-80, 1840], [700, 1800], [1500, 1860], [2480, 1820]])} L2480,2800 L-80,2800 Z`, R, { top: "#b9b075", bottom: "#a98a5a", blooms: ["#c9a96a", "#9a7a4a", "#d8c08a", "#8a7048"], nBlooms: 30, streak: "#7a6040", nStreaks: 140, bbox: [0, 1800, W, 1000] });
  for (const [x, y, rx, ry] of [[200, 2100, 420, 160], [2200, 2050, 460, 180], [1900, 2550, 520, 200], [300, 2600, 480, 180]])
    b += `<path d="${blob(x, y, rx, ry, R, 0.15, 12)}" fill="#8a6a44" opacity="0.5" filter="url(#wc)"/><path d="${blob(x + rx * 0.2, y - ry * 0.3, rx * 0.6, ry * 0.3, R, 0.15, 10)}" fill="#d8c08a" opacity="0.4" filter="url(#wcsoft)"/>`;
  // the road from the orda down to the winter camp
  const rd = [[1150, 470], [1010, 700], [1240, 1000], [920, 1400], [1160, 1800], [960, 2200], [1120, 2760]];
  const rw = (y) => 4 + y * 0.012;
  const rl = rd.map(([x, y]) => [x - rw(y), y]), rr = rd.map(([x, y]) => [x + rw(y), y]).reverse();
  b += fill(`${spline(rl)} L${spline(rr).slice(1)} Z`, "#c9a77a", 0.85);
  // the orda camp at the top
  for (const [x, y, s] of [[1000, 420, 0.2], [1080, 405, 0.18], [1260, 418, 0.2], [1330, 404, 0.17], [1420, 420, 0.19]]) b += yurt(x, y, s, R);
  b += yurt(1160, 440, 0.3, R, { big: true, smoke: true });
  b += fill(`M1212,330 L1216,446 L1222,446 L1218,330 Z`, PAL.woodDeep, 0.95, "ink") + fill(`M1218,334 Q1250,342 1280,338 Q1250,356 1218,362 Z`, "#2f4f6f", 0.9);
  // summer auls on the pasture
  for (const [x, y, s] of [[420, 880, 0.26], [480, 870, 0.24], [540, 886, 0.27], [1800, 1330, 0.3], [1880, 1316, 0.28], [1960, 1336, 0.3]]) b += yurt(x, y, s, R, { smoke: x === 480 || x === 1880 });
  // flocks and horse herds
  for (const [cx, cy, n, sz, col] of [[700, 980, 40, 7, "#f2ede0"], [1650, 900, 34, 7, "#f2ede0"], [600, 1500, 46, 9, "#f2ede0"], [1500, 1600, 18, 10, "#7a4e34"], [1900, 1050, 14, 9, "#5e3f2b"]])
    for (let i = 0; i < n; i++) b += fill(blob(cx + (R() - 0.5) * 260, cy + (R() - 0.5) * 80, sz * 1.4, sz, R, 0.2, 6), col, 0.92, null);
  // winter houses, empty in summer
  for (const [x, y, s] of [[640, 2150, 0.9], [1500, 2080, 0.85], [1680, 2300, 1.0], [520, 2470, 1.1], [1450, 2560, 1.15]]) b += qystauHouse(x, y, s, R);
  // haystacks
  for (const [x, y] of [[880, 2280], [1880, 2440], [760, 2620]]) b += fill(blob(x, y, 60, 40, R, 0.15, 9), "#d9b864", 0.95, "wc") + fill(blob(x - 10, y - 14, 34, 18, R, 0.1, 8), "#f0d68a", 0.6, "wcsoft");
  const plate = svg(W, H, b, 561, PAL.paper);
  // the envoy on his horse (small sprite)
  R = rng(563);
  const sprite = svg(400, 400, rider(200, 360, 0.9, R, { robe: "#34507a", hat: "borik", hatColor: "#7d2e2a", horseColor: "#6e4a32" }), 563);
  return [
    { file: "s15_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s15_rider", w: 400, h: 400, svg: sprite },
  ];
}
