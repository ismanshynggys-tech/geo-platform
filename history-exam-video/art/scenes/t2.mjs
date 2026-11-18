// Test 2: paper with an ink-wash drawing of Syrym Datuly's riders on the steppe (timeline is drawn live).
import { rng, svg, paint, inkRider, line, spline, blob } from "../kit.mjs";
export default function () {
  const W = 2400, H = 1350;
  const R = rng(81);
  let b = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#f3e9d4", bottom: "#ece0c4", blooms: ["#e8dab9", "#f7efdc", "#e0d1ad"], nBlooms: 14, bbox: [0, 0, W, H] });
  // ink-wash hills and horizon
  b += `<path d="${spline([[-50, 980], [300, 930], [620, 960], [900, 900], [1250, 950], [1600, 920], [2450, 960]])} L2450,1400 L-50,1400 Z" fill="#6b625a" opacity="0.18" filter="url(#wcsoft)"/>`;
  b += `<path d="${spline([[-50, 1040], [400, 1010], [800, 1050], [1300, 1020], [2450, 1060]])} L2450,1400 L-50,1400 Z" fill="#4a423c" opacity="0.14" filter="url(#wcsoft)"/>`;
  // dust behind the riders
  for (let i = 0; i < 9; i++) b += `<path d="${blob(150 + i * 60, 1080 + (R() - 0.5) * 30, 90, 26, R, 0.3, 10)}" fill="#8a7d6c" opacity="0.12" filter="url(#bloom)"/>`;
  // riders (Syrym's batyrs) galloping right, in three depths
  const riders = [[260, 1060, 1.25], [520, 1010, 1.0], [700, 1090, 1.4], [900, 1000, 0.85], [1060, 1070, 1.15], [1250, 1020, 0.95]];
  riders.forEach(([x, y, s], i) => (b += inkRider(x + 220, y, s, R, { op: 0.55 + s * 0.3, spear: i % 2 === 0 })));
  // brush texture strokes on the ground
  let st = "";
  for (let i = 0; i < 40; i++) { const x = R() * 1500, y = 1120 + R() * 140; st += `M${x.toFixed(0)},${y.toFixed(0)} l${(40 + R() * 90).toFixed(0)},${((R() - 0.5) * 6).toFixed(0)} `; }
  b += line(st, "#3b3430", 3, 0.25);
  return [{ file: "t2_plate", w: W, h: H, svg: svg(W, H, b, 81, "#f3e9d4"), jpg: true }];
}
