// Sentence 2: the caravan halts at the crossing; the far pasture lies empty, the herds are packed on the near bank.
import { rng, svg, camel, horse, sheep, person, barrier, soldier } from "../kit.mjs";
export default function () {
  const R = rng(361);
  let m = barrier(1820, 770, 0.9, R) + soldier(1790, 772, 0.42, R) + soldier(2080, 772, 0.42, R, -1);
  m += camel(2050, 1060, 1.0, R, { load: true }) + camel(2260, 1040, 0.9, R, { load: true, color: "#a87e52" });
  m += person(1880, 1090, 0.95, R, { robe: "#a8443a", hat: "kimeshek", dir: -1 });
  // the flock crowded onto one patch of trampled ground
  const pts = [];
  for (let i = 0; i < 90; i++) pts.push([900 + R() * 820, 990 + Math.pow(R(), 0.8) * 260]);
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of pts) m += sheep(x, y, 0.7 + (y - 990) / 600, R, { color: R() < 0.2 ? "#cfc2a8" : "#ece4d2" });
  m += horse(1000, 1100, 0.9, R, { color: "#8a5a3c", dir: -1 }) + horse(1600, 1120, 0.95, R, { color: "#5d4636" }) + horse(1300, 1260, 1.0, R, { color: "#b07a4f", grazing: true });
  m += person(1750, 1230, 1.1, R, { robe: "#6b4a32", hat: "borik", hatColor: "#7d2e2a", staff: true, dir: -1 });
  return [{ file: "s2_herd", w: 2400, h: 1350, svg: svg(2400, 1350, m, 363) }];
}
