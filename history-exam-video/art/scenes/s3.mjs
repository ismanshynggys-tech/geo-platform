// Sentence 3: by the river at golden hour the zhyrau plays; children and elders gather around him.
import { rng, PAL, svg, sky, cloud, paint, spline, grass, featherGrass, riverBand, person, fill, blob, line, outline, body, wash } from "../kit.mjs";
import { khan } from "./t1.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(121);
  let b = sky(W, H, R, { top: "#9fb6cf", mid: "#f0d7a8", low: "#f6c98a", warm: "#f8c87a", sunX: 0.75 });
  b += cloud(500, 260, 460, R, 0.85) + cloud(1500, 200, 560, R, 0.8);
  b += `<ellipse cx="1800" cy="560" rx="160" ry="160" fill="#fbe3b0" opacity="0.9" filter="url(#wcsoft)"/>`;
  b += paint(`${spline([[-80, 610], [700, 590], [1400, 615], [2480, 595]])} L2480,900 L-80,900 Z`, R, { top: "#b8a98e", bottom: "#d1bd8e", blooms: ["#a89a86", "#e0c58f"], nBlooms: 6, edge: "wcsoft", bbox: [0, 590, W, 300] });
  b += riverBand([[-80, 690], [800, 680], [1600, 700], [2480, 690]], [[-80, 840], [800, 856], [1600, 838], [2480, 852]], R, W, { glints: 50 });
  b += `<ellipse cx="1800" cy="760" rx="300" ry="50" fill="#fbe3b0" opacity="0.55" filter="url(#soft20)"/>`;
  b += paint(`${spline([[-80, 840], [800, 856], [1600, 838], [2480, 852]])} L2480,1450 L-80,1450 Z`, R, { top: "#c8b86a", bottom: "#7f8a4a", blooms: ["#e2c27a", "#a0a85a", "#d9a868", "#8e9a50"], nBlooms: 18, streak: "#6f7a40", nStreaks: 90, bbox: [0, 840, W, 510] });
  b += grass(0, W, 850, R, { n: 120, hgt: 50, color: "#7d8a4a", light: "#e2b86a" });
  // a willow on the bank
  b += line(`M2050,1000 C2040,860 2070,760 2040,640`, "#5e4330", 30, 0.95, "wc");
  for (let i = 0; i < 9; i++) b += `<path d="${blob(1960 + R() * 200, 560 + R() * 160, 120, 90, R, 0.3, 10)}" fill="${["#7e8f4a", "#9aa45a", "#6c7a40"][i % 3]}" opacity="0.8" filter="url(#wc)"/>`;
  let wl = ""; for (let i = 0; i < 30; i++) { const x = 1880 + R() * 340; wl += `M${x.toFixed(0)},${(600 + R() * 120).toFixed(0)} q${((R() - 0.5) * 20).toFixed(0)},120 ${((R() - 0.5) * 30).toFixed(0)},${(200 + R() * 120).toFixed(0)} `; }
  b += line(wl, "#6c7a40", 6, 0.7);
  // rug where the zhyrau sits
  b += fill(spline([[960, 1090], [1440, 1084], [1490, 1150], [910, 1158]], true), "#a8443a", 0.95) + line(spline([[975, 1104], [1425, 1098], [1465, 1144], [930, 1150]], true), PAL.gold, 5, 0.75);
  const plate = svg(W, H, b, 121, PAL.paper);

  // zhyrau (scaled down, reuse the t3 drawing)
  R = rng(123);
  const zh = khan(R, { robe: "#7a5a3e", under: "#c9b68a", hat: "#3a2f2a", beardColor: "#e9e5dc", beardLen: 1.55, plume: false, hatKind: "kalpak", browColor: "#cfc8bb", beardGrey: 0 });
  const { dombra } = await_import();
  const zhyrau = svg(W, H, `<g transform="translate(1200,1130) scale(0.46) translate(-1140,-1340)">${zh}${dombra(1220, 1090, 760, -52, R)}${fill(blob(1235, 1090, 34, 26, R, 0.1, 8), "#d7a47c", 1, "ink")}${fill(blob(980, 840, 30, 24, R, 0.1, 8), "#d7a47c", 1, "ink")}</g>`, 123);

  // listeners: left group (children) and right group (elders)
  R = rng(127);
  let L = "";
  L += person(820, 1040, 1.2, R, { robe: "#5f7a40", child: true, hat: "skullcap", hatColor: "#a8443a" });
  L += person(640, 1130, 1.6, R, { robe: "#3f5f8c", child: true, hat: "skullcap", hatColor: "#a8443a" });
  L += person(860, 1200, 1.75, R, { robe: "#a8443a", child: true, hat: "skullcap", hatColor: "#3f5f8c" });
  L += person(430, 1250, 1.9, R, { robe: "#c9a24f", child: true, hat: "skullcap", hatColor: "#2f4f6f" });
  const left = svg(W, H, L, 127);
  R = rng(129);
  let Rg = "";
  Rg += person(1560, 1030, 1.15, R, { robe: "#4f6e4a", beard: true, hat: "kalpak", dir: -1 });
  Rg += person(1700, 1110, 1.5, R, { robe: "#6e2a2e", beard: "#e9e5dc", hat: "borik", hatColor: "#3a2f2a", staff: true, dir: -1 });
  Rg += person(1900, 1170, 1.6, R, { robe: "#a8443a", hat: "kimeshek", dir: -1 });
  Rg += person(1620, 1260, 1.25, R, { robe: "#3f5f8c", child: true, hat: "skullcap", hatColor: "#a8443a", dir: -1 });
  const right = svg(W, H, Rg, 129);
  R = rng(131);
  const front = svg(W, H, featherGrass(-40, 600, 1380, R, { n: 30, hgt: 200, color: "#f3e3bc" }) + featherGrass(1900, 2440, 1380, R, { n: 26, hgt: 190, color: "#f3e3bc" }), 131);
  return [
    { file: "s3_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "s3_zhyrau", w: W, h: H, svg: zhyrau },
    { file: "s3_left", w: W, h: H, svg: left },
    { file: "s3_right", w: W, h: H, svg: right },
    { file: "s3_fg", w: W, h: H, svg: front },
  ];
}
import * as KIT from "../kit.mjs";
function await_import() { return KIT; }
