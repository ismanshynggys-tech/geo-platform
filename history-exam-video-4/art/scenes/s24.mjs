// Sentence 2: a hand-drawn map — the seasonal routes run from the southern winter grounds north across the Zhaiyk;
// a chain of forts goes up along the river and the routes are cut.
import { rng, svg, paint, spline, blob, fill, line, wash, PAL } from "../kit.mjs";

// river course (north at the top): from the north-east down to Orsk, west past Orenburg, then south to the Caspian
export const ZHAIYK = [[1700, 300], [1660, 520], [1560, 640], [1360, 660], [1140, 650], [940, 672], [760, 690], [600, 720], [520, 820], [470, 960], [420, 1080]];
export const FORTS = [[1600, 600], [1450, 655], [1300, 662], [1140, 650], [980, 668], [820, 684], [660, 706], [540, 780]];
const ROUTES = [[[700, 1180], [690, 1000], [720, 820], [700, 560]], [[1000, 1200], [1020, 1000], [990, 820], [1010, 560]], [[1300, 1190], [1280, 1000], [1310, 820], [1290, 560]], [[1580, 1150], [1600, 960], [1570, 800], [1600, 520]]];

function arrow(pts, R, color, w = 10, op = 0.85) {
  const d = spline(pts);
  const [x2, y2] = pts[pts.length - 1], [x1, y1] = pts[pts.length - 2];
  const a = Math.atan2(y2 - y1, x2 - x1), L = 44;
  const p1 = [x2 - Math.cos(a - 0.5) * L, y2 - Math.sin(a - 0.5) * L], p2 = [x2 - Math.cos(a + 0.5) * L, y2 - Math.sin(a + 0.5) * L];
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" stroke-dasharray="26 18" stroke-linecap="round" opacity="${op}" filter="url(#wcsoft)"/>` + fill(`M${x2},${y2} L${p1[0]},${p1[1]} L${p2[0]},${p2[1]} Z`, color, op, "wcsoft");
}

export default function () {
  const W = 2400, H = 1350;
  let R = rng(751);
  // parchment
  let b = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#efe2c4", bottom: "#e0cda4", blooms: ["#f6ecd2", "#d6c092", "#e9d8b0", "#c9b07e"], nBlooms: 26, bbox: [0, 0, W, H] });
  b += `<rect x="40" y="40" width="2320" height="1270" fill="none" stroke="#9a7a52" stroke-width="6" opacity="0.6" filter="url(#wc)"/>`;
  // land tint: green north (summer pastures), ochre south (winter grounds)
  b += `<path d="${blob(1150, 470, 900, 200, R, 0.1, 14)}" fill="#b9c27e" opacity="0.35" filter="url(#soft50)"/>`;
  b += `<path d="${blob(1150, 1080, 950, 190, R, 0.1, 14)}" fill="#d0ad74" opacity="0.35" filter="url(#soft50)"/>`;
  // Caspian (lower left) and Aral (lower right)
  b += wash(`M-60,1000 C120,960 300,1020 380,1110 C420,1200 360,1300 300,1420 L-60,1420 Z`, "#8fb3c6", { op: 0.75, layers: 2, R });
  b += wash(`${blob(2120, 1170, 190, 120, R, 0.12, 12)}`, "#8fb3c6", { op: 0.75, layers: 2, R });
  // rivers: the Zhaiyk and the Elek joining it from the south-east
  b += `<path d="${spline(ZHAIYK)}" stroke="#4f8fbf" stroke-width="16" fill="none" opacity="0.85" filter="url(#wc)"/>`;
  b += `<path d="${spline([[1180, 1000], [1060, 880], [930, 760], [880, 676]])}" stroke="#4f8fbf" stroke-width="9" fill="none" opacity="0.75" filter="url(#wc)"/>`;
  // small hills and a compass rose
  for (let i = 0; i < 14; i++) {
    const x = 200 + R() * 2000, y = 150 + R() * 300;
    b += line(`M${x},${y} q30,-34 60,0 M${x + 40},${y + 6} q24,-26 48,0`, "#9a7a52", 4, 0.55);
  }
  const cx = 2150, cy = 300;
  b += fill(`M${cx},${cy - 110} L${cx + 20},${cy} L${cx},${cy + 110} L${cx - 20},${cy} Z`, "#9a7a52", 0.7, "ink") + fill(`M${cx - 110},${cy} L${cx},${cy - 18} L${cx + 110},${cy} L${cx},${cy + 18} Z`, "#b9934a", 0.6, "ink");
  const plate = svg(W, H, b, 751, "#efe2c4");
  // seasonal routes
  R = rng(753);
  const routes = svg(W, H, ROUTES.map((p) => arrow(p, R, "#7a3d26")).join(""), 753);
  // the fort chain along the river
  R = rng(755);
  let f = "";
  FORTS.forEach(([x, y], i) => {
    const s = i === 4 ? 1.5 : 1;
    f += fill(`M${x - 26 * s},${y + 22 * s} L${x - 26 * s},${y - 18 * s} L${x + 26 * s},${y - 18 * s} L${x + 26 * s},${y + 22 * s} Z`, "#5e4330", 0.95, "ink");
    f += fill(`M${x - 32 * s},${y - 18 * s} L${x - 26 * s},${y - 30 * s} L${x - 20 * s},${y - 18 * s} M${x - 6 * s},${y - 18 * s} L${x},${y - 30 * s} L${x + 6 * s},${y - 18 * s} M${x + 20 * s},${y - 18 * s} L${x + 26 * s},${y - 30 * s} L${x + 32 * s},${y - 18 * s} Z`, "#5e4330", 0.95, "ink");
    f += fill(`M${x - 2},${y - 30 * s} L${x - 2},${y - 70 * s} L${x + 2},${y - 70 * s} L${x + 2},${y - 30 * s} Z`, "#3a2a20", 0.95, "ink") + fill(`M${x + 2},${y - 70 * s} L${x + 34},${y - 62 * s} L${x + 2},${y - 54 * s} Z`, "#a8443a", 0.95, "ink");
  });
  f += `<path d="${spline(FORTS)}" stroke="#5e4330" stroke-width="7" fill="none" stroke-dasharray="4 14" opacity="0.8" filter="url(#wcsoft)"/>`;
  const forts = svg(W, H, f, 755);
  // where the routes meet the line: crosses, and the routes forced to turn back
  R = rng(757);
  let x = "";
  ROUTES.forEach((p) => {
    const cxx = p[2][0], cyy = 690;
    x += fill(`M${cxx - 40},${cyy - 32} L${cxx - 28},${cyy - 44} L${cxx + 40},${cyy + 32} L${cxx + 28},${cyy + 44} Z M${cxx + 40},${cyy - 32} L${cxx + 28},${cyy - 44} L${cxx - 40},${cyy + 32} L${cxx - 28},${cyy + 44} Z`, "#b3352d", 0.95, "ink");
    x += arrow([[cxx + 10, 760], [cxx + 70, 800], [cxx + 120, 900]], R, "#b3352d", 8, 0.8);
  });
  const cut = svg(W, H, x, 757);
  return [
    { file: "s24_map", w: W, h: H, svg: plate, jpg: true },
    { file: "s24_routes", w: W, h: H, svg: routes },
    { file: "s24_forts", w: W, h: H, svg: forts },
    { file: "s24_cut", w: W, h: H, svg: cut },
  ];
}
