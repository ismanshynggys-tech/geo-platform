// Test 1: Abylai khan receives the Russian envoy in his orda (day one), then on another day talks with the Qing envoy outside it.
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, wash, outline, body as solid, yurt, horse, grass, featherGrass, person, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan, envoy, reachArm, khanHand, letter } from "../lib/figures.mjs";

const SK = "#d7a47c", SKS = "#b37b57";
export const ABYLAI = { robe: "#6e2a2e", under: "#d4b47a", hat: "#2f4f6f", beardGrey: 0.1 };

// Qing envoy, standing, three-quarter view facing left, hands joined inside his sleeves (feet at x, y)
export function qingEnvoy(x, y, s, R) {
  const k = (px, py) => `${(x + px * s).toFixed(1)},${(y + py * s).toFixed(1)}`;
  const P = (arr) => spline(arr.map(([a, b]) => [x + a * s, y + b * s]), true);
  let g = `<ellipse cx="${x}" cy="${y + 4 * s}" rx="${120 * s}" ry="${18 * s}" fill="${PAL.shadow}" opacity="0.35" filter="url(#wcsoft)"/>`;
  // boots
  g += fill(P([[-46, -6], [-44, -40], [-10, -40], [-8, 0], [-56, 4]]), "#1f1b1a", 0.95, "ink") + fill(P([[8, -4], [10, -40], [44, -40], [50, 2]]), "#1f1b1a", 0.95, "ink");
  // long under-robe to the ankles (slate blue) with a hem border
  const under = P([[-70, -40], [-62, -330], [0, -360], [62, -330], [76, -40], [0, -30]]);
  g += solid(under, "#5d7187", R) + outline(under, 2.4, 0.45);
  g += line(`M${k(-70, -58)} Q${k(0, -46)} ${k(76, -58)}`, "#c9a24f", 7 * s, 0.75);
  g += line(`M${k(-66, -80)} Q${k(0, -70)} ${k(74, -80)}`, "#8db0c4", 5 * s, 0.6);
  // dark surcoat (bufu) to the knee
  const coat = P([[-78, -200], [-70, -420], [-30, -452], [0, -456], [34, -452], [74, -420], [86, -200], [0, -186]]);
  g += solid(coat, "#1f2a44", R) + outline(coat, 2.6, 0.5);
  g += fill(P([[10, -452], [74, -420], [86, -200], [30, -192], [28, -330]]), "#000", 0.16);
  g += line(`M${k(0, -452)} L${k(4, -190)}`, "#3d4a6b", 4 * s, 0.8);
  // rank badge: a square with a gold border and a white bird
  const bx = -2, by = -350, bs = 62;
  g += fill(`M${k(bx - bs / 2, by - bs / 2)} L${k(bx + bs / 2, by - bs / 2)} L${k(bx + bs / 2, by + bs / 2)} L${k(bx - bs / 2, by + bs / 2)} Z`, "#2b3b63", 1, "ink");
  g += line(`M${k(bx - bs / 2 + 4, by - bs / 2 + 4)} L${k(bx + bs / 2 - 4, by - bs / 2 + 4)} L${k(bx + bs / 2 - 4, by + bs / 2 - 4)} L${k(bx - bs / 2 + 4, by + bs / 2 - 4)} Z`, "#d9b864", 4 * s, 0.95);
  g += fill(P([[bx - 18, by + 8], [bx - 4, by - 14], [bx + 14, by - 10], [bx + 20, by + 4], [bx + 2, by + 12]]), "#efe9df", 0.95, "ink") + line(`M${k(bx + 14, by - 10)} l${6 * s},${-10 * s}`, "#c2463a", 3 * s, 0.9);
  // court-bead necklace
  g += line(`M${k(-30, -444)} Q${k(-46, -330)} ${k(-14, -250)} Q${k(10, -330)} ${k(30, -444)}`, "#6b3a26", 6 * s, 0.85, "ink");
  g += fill(blob(x - 14 * s, y - 246 * s, 9 * s, 12 * s, R, 0.1, 7), "#b9473a", 0.95);
  // sleeves joined in front, the long horse-hoof cuffs hiding the hands
  const sl = P([[-74, -410], [-96, -330], [-70, -268], [-10, -262], [40, -270], [60, -300], [30, -306], [-30, -300], [-48, -330], [-40, -400]]);
  g += solid(sl, "#1f2a44", R) + outline(sl, 2.2, 0.5);
  g += fill(P([[-24, -300], [36, -306], [44, -272], [-20, -264]]), "#5d7187", 0.95, "ink");
  g += line(`M${k(-22, -298)} L${k(40, -304)}`, "#8db0c4", 4 * s, 0.7);
  // neck + head in three-quarter, facing left
  g += fill(P([[-18, -470], [18, -470], [16, -448], [-16, -448]]), SKS, 0.97);
  const face = P([[-40, -520], [-30, -556], [0, -566], [30, -552], [36, -520], [26, -486], [0, -470], [-28, -478], [-44, -500]]);
  g += fill(face, SK, 1, "ink") + fill(P([[8, -560], [32, -548], [36, -516], [26, -486], [10, -476], [16, -520]]), SKS, 0.45) + outline(face, 2, 0.55);
  g += `<circle cx="${x - 22 * s}" cy="${y - 520 * s}" r="${3.6 * s}" fill="#2a1e18"/><circle cx="${x + 2 * s}" cy="${y - 521 * s}" r="${3.6 * s}" fill="#2a1e18"/>`;
  g += line(`M${k(-32, -530)} q${8 * s},${-5 * s} ${16 * s},0 M${k(-6, -531)} q${8 * s},${-5 * s} ${16 * s},0`, "#2a1e18", 2.6 * s, 0.85);
  g += line(`M${k(-12, -516)} q${-6 * s},${12 * s} ${-2 * s},${18 * s}`, SKS, 2.4 * s, 0.85);
  g += line(`M${k(-26, -490)} q${10 * s},${4 * s} ${20 * s},0 M${k(-26, -492)} q${-8 * s},${6 * s} ${-10 * s},${14 * s} M${k(-6, -492)} q${8 * s},${6 * s} ${8 * s},${16 * s}`, "#2a1e18", 2.4 * s, 0.85);
  // queue down the back
  g += line(`M${k(26, -520)} Q${k(50, -440)} ${k(40, -300)}`, "#1d1a1a", 9 * s, 0.95, "wc");
  // summer hat: woven cone with red silk fringe and a crystal knob
  const cone = P([[-62, -548], [0, -604], [64, -548], [0, -556]]);
  g += fill(cone, "#e3cf98", 1, "ink") + outline(cone, 2, 0.5);
  let fr = "";
  for (let i = 0; i < 22; i++) {
    const a = (i / 21) * Math.PI;
    fr += `M${k(0, -604)} L${k(-58 * Math.cos(a), -560 - 12 * Math.sin(a))} `;
  }
  g += line(fr, "#b3352d", 3.2 * s, 0.85, "ink");
  g += fill(blob(x, y - 610 * s, 9 * s, 9 * s, R, 0.1, 8), "#e9eef2", 0.95, "ink") + `<circle cx="${x}" cy="${y - 612 * s}" r="${3 * s}" fill="#9fb6c8"/>`;
  return `<g>${g}</g>`;
}

// attendant holding a yellow parasol over the envoy (canopy centred at cx, cy)
function parasolBearer(x, y, s, R, cx, cy) {
  let g = person(x, y, s, R, { robe: "#384a6a", trim: "#c9a24f", sash: "#1f2a44", hat: "skullcap", hatColor: "#1f1b1a", arms: "up", dir: -1 });
  const hx = x - 52 * s, hy = y - 256 * s;
  // the pole, a thin filled quad (a stroked vertical line would be clipped by its filter region)
  const nx = -(cy - hy), ny = cx - hx, nl = Math.hypot(nx, ny), w = 5;
  const ox = (nx / nl) * w, oy = (ny / nl) * w;
  g += fill(`M${hx + ox},${hy + oy + 30} L${cx + ox},${cy + oy} L${cx - ox},${cy - oy} L${hx - ox},${hy - oy + 30} Z`, PAL.woodDeep, 0.95, "ink");
  g += fill(blob(hx, hy, 9 * s, 8 * s, R, 0.1, 8), PAL.skin, 0.95);
  const can = spline([[cx - 160, cy + 26], [cx - 120, cy - 30], [cx, cy - 58], [cx + 120, cy - 30], [cx + 160, cy + 26], [cx, cy + 6]], true);
  g += solid(can, "#e2b744", R, 0.4) + outline(can, 2.4, 0.5);
  let ribs = "";
  for (let i = -3; i <= 3; i++) ribs += `M${cx},${cy - 56} L${cx + i * 50},${cy + 20} `;
  g += line(ribs, "#a8443a", 3, 0.6, "ink");
  g += line(`M${cx - 160},${cy + 26} Q${cx},${cy + 44} ${cx + 160},${cy + 26}`, "#a8443a", 14, 0.85, "wc");
  return g;
}

export default function () {
  // ---------------- day one: inside the orda, the Russian envoy offers a letter ----------------
  const W = 2880, H = 1620;
  const plate = interior(511);
  let R = rng(513);
  const E = envoy(R);
  const shift = (x) => `<g transform="translate(130,0)">${x}</g>`;
  const figs = svg(W, H, E.body + shift(khan(R, ABYLAI)) + shift(reachArm(R, ABYLAI.robe)) + letter(R) + E.hands + shift(khanHand(R)), 513);

  // ---------------- another day: the Qing envoy outside the orda, golden evening ----------------
  const W2 = 2400, H2 = 1350;
  R = rng(521);
  let b = sky(W2, H2, R, { top: "#a9b9cf", mid: "#e6cfa6", low: "#f3cf8f", warm: "#f6c27a", sunX: 0.78 });
  b += cloud(520, 230, 520, R, 0.85) + cloud(1500, 170, 640, R, 0.75) + cloud(2150, 300, 380, R, 0.7);
  b += `<circle cx="1880" cy="560" r="120" fill="#fbe3a8" opacity="0.8" filter="url(#soft50)"/>`;
  b += paint(`${spline([[-80, 640], [700, 622], [1500, 650], [2480, 630]])} L2480,820 L-80,820 Z`, R, { top: "#b7a9a0", bottom: "#c8b38e", blooms: ["#a99aa6"], nBlooms: 5, edge: "wcsoft", bbox: [0, 620, W2, 200] });
  b += paint(`${spline([[-80, 720], [800, 700], [1600, 725], [2480, 705]])} L2480,1450 L-80,1450 Z`, R, { top: "#c9b673", bottom: "#8f9a50", blooms: ["#e2c27a", "#a3a35a", "#f0cf86"], nBlooms: 20, streak: "#7f7f45", nStreaks: 90, bbox: [0, 700, W2, 750] });
  // the camp behind: other yurts, a tethered horse line, a standard
  for (const [x, y, s] of [[1350, 760, 0.55], [1600, 750, 0.45], [1820, 770, 0.5], [2100, 760, 0.42]]) b += yurt(x, y, s, R, { smoke: x === 1600 });
  b += horse(1980, 880, 0.55, R, { color: "#6e4a32", dir: -1, grazing: true }) + horse(2160, 890, 0.55, R, { color: "#a87a52", dir: -1 });
  b += line(`M1230,620 L1236,980`, PAL.woodDeep, 8, 0.9) + fill(`M1236,630 Q1300,650 1360,640 Q1300,676 1236,690 Z`, "#2f4f6f", 0.9);
  b += line(`M1236,616 l-8,-30 l16,0 Z`, "#8b8f96", 4, 0.9);
  // the khan's white orda behind the place of reception
  b += yurt(380, 960, 1.05, R, { big: true });
  // the reception carpet
  const carpet = `M40,1080 L1180,1060 L1300,1260 L-40,1290 Z`;
  b += wash(carpet, "#b8473a", { op: 0.92, layers: 2, R, dx: 4 }) + line(`M90,1100 L1150,1082 L1250,1240 L20,1265 Z`, PAL.gold, 7, 0.75);
  b += `<path d="M40,1300 L1300,1270 L1600,1330 L-20,1340 Z" fill="#6d5a6e" opacity="0.25" filter="url(#wcsoft)"/>`;
  // a low table with two tea bowls between host and guest
  b += solid(`M520,1170 L700,1166 L716,1188 L506,1194 Z`, "#7a4b2c", R, 0.5) + line(`M520,1194 L522,1222 M700,1190 L702,1218`, PAL.woodDeep, 8, 0.9);
  b += fill(blob(570, 1162, 22, 11, R, 0.1, 8), "#e9e2d2", 0.95, "ink") + fill(blob(650, 1160, 22, 11, R, 0.1, 8), "#e9e2d2", 0.95, "ink") + line(`M552,1158 L588,1158 M632,1156 L668,1156`, "#3f5f8c", 3, 0.7);
  b += grass(0, W2, 1310, R, { n: 110, hgt: 70 }) + featherGrass(1500, 2400, 1330, R, { n: 18, hgt: 110 });
  const ext = svg(W2, H2, b, 521, PAL.paper);
  R = rng(523);
  // Abylai seated on the carpet, turned toward his guest
  const ab = `<g transform="translate(400,1210) scale(0.4) translate(-1140,-1345)">${khan(R, ABYLAI)}</g>`;
  // a biy sits beside him
  const biy = `<g transform="translate(170,1236) scale(-0.3,0.3) translate(-1140,-1345)">${khan(R, { robe: "#5f4a3a", under: "#c9b68a", hat: "#3a2f2a", hatKind: "kalpak", beardColor: "#d9d4c6", beardLen: 1.3, plume: false })}</g>`;
  const qing = qingEnvoy(800, 1226, 0.78, R) + parasolBearer(1000, 1214, 1.6, R, 830, 650);
  const figs2 = svg(W2, H2, biy + ab + qing, 523);
  return [
    { file: "t15_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t15_figs", w: W, h: H, svg: figs },
    { file: "t15_ext", w: W2, h: H2, svg: ext, jpg: true },
    { file: "t15_qing", w: W2, h: H2, svg: figs2 },
  ];
}
