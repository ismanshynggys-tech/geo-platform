// Intro: a skylark's-eye view of the river and the old caravan route winding over the steppe (tall plate).
import { rng, svg, sky, cloud, paint, spline, blob, fill, line, yurt, PAL } from "../kit.mjs";
export default function () {
  const W = 2400, H = 2100, HZ = 620, R = rng(401);
  let b = sky(W, 900, R, { sunX: 0.4 });
  b += cloud(500, 240, 560, R, 0.9) + cloud(1500, 180, 700, R, 0.85) + cloud(2150, 320, 420, R, 0.8);
  b += paint(`${spline([[-80, HZ], [600, HZ - 20], [1300, HZ + 10], [2480, HZ - 10]])} L2480,${H + 80} L-80,${H + 80} Z`, R, { top: "#b9bf8f", bottom: "#8fa457", blooms: ["#d7c27a", "#9db060", "#c8b46a", "#7f9a4c", "#e2cd86"], nBlooms: 34, streak: "#6f8a4b", nStreaks: 160, bbox: [0, HZ, W, H - HZ] });
  // the river: a band that widens toward the viewer
  const cl = [[1700, HZ + 4], [1500, 760], [1650, 930], [1300, 1150], [1550, 1400], [1150, 1700], [1450, 2150]];
  const wd = (y) => 6 + (y - HZ) * 0.17;
  const left = cl.map(([x, y]) => [x - wd(y), y]), right = cl.map(([x, y]) => [x + wd(y), y]).reverse();
  b += paint(`${spline(left)} L${spline(right).slice(1)} Z`, R, { top: "#b9d7e3", bottom: "#4f8fbf", blooms: ["#eaf2ee", "#4f8fbf", "#f3dfb4"], nBlooms: 14, streak: "#ffffff", nStreaks: 40, bbox: [1000, HZ, 900, H - HZ] });
  b += `<path d="${spline(cl)}" stroke="#9fb36a" stroke-width="160" fill="none" opacity="0.25" filter="url(#wcsoft)"/>`;
  // the old caravan route: worn ochre ruts from the foreground to the horizon
  const rt = [[900, HZ + 2], [1050, 720], [880, 860], [1060, 1050], [760, 1300], [980, 1600], [700, 2150]];
  const rw = (y) => 3 + (y - HZ) * 0.05;
  const rl = rt.map(([x, y]) => [x - rw(y), y]), rr = rt.map(([x, y]) => [x + rw(y), y]).reverse();
  b += fill(`${spline(rl)} L${spline(rr).slice(1)} Z`, "#c9a77a", 0.85);
  b += line(spline(rt.map(([x, y]) => [x - rw(y) * 0.45, y])), "#9a7a52", 3, 0.55) + line(spline(rt.map(([x, y]) => [x + rw(y) * 0.45, y])), "#9a7a52", 3, 0.55);
  // kurgans, an aul, herds
  for (const [x, y, r] of [[420, 820, 60], [600, 1100, 90], [1950, 1250, 110], [300, 1500, 130], [2000, 1700, 140]]) b += `<path d="${blob(x, y, r * 1.6, r * 0.5, R, 0.1, 10)}" fill="#9aa063" opacity="0.7" filter="url(#wc)"/><path d="${blob(x - r * 0.2, y - r * 0.12, r * 1.1, r * 0.3, R, 0.1, 9)}" fill="#c9c27e" opacity="0.5" filter="url(#wcsoft)"/>`;
  for (const [x, y, s] of [[1250, 760, 0.1], [1290, 766, 0.12], [1330, 762, 0.1], [1220, 772, 0.09]]) b += yurt(x, y, s, R);
  for (const [cx, cy, n, sz] of [[700, 950, 20, 4], [1850, 1000, 18, 5], [500, 1350, 26, 7]]) for (let i = 0; i < n; i++) b += fill(blob(cx + (R() - 0.5) * 160, cy + (R() - 0.5) * 50, sz, sz * 0.6, R, 0.2, 6), "#6b5a48", 0.6, null);
  return [{ file: "in3_aerial", w: W, h: H, svg: svg(W, H, b, 401, PAL.paper), jpg: true }];
}
