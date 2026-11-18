// Test 1: the envoys arrive at the orda and dismount; their leader holds a folded letter.
import { rng, svg, person, horse, rider, fill, blob, line, outline, PAL } from "../kit.mjs";
export default function () {
  const R = rng(311);
  let g = "";
  const envoy = { robe: "#3e5a3f", coat: true, hat: "tricorn", trim: "#a8443a", sash: "#a8443a" };
  // horses being held, still saddled
  g += horse(560, 1110, 0.95, R, { color: "#8a5a3c" });
  g += horse(780, 1130, 0.95, R, { color: "#5d4636", grazing: true });
  g += rider(330, 1120, 0.95, R, { robe: "#2f4f6f", coat: true, hat: "kalpak", lance: true, horseColor: "#6b4a32" });
  // envoys on foot, the leader in front with the letter
  g += person(980, 1150, 1.05, R, envoy);
  g += person(1100, 1170, 1.0, R, envoy);
  g += person(1250, 1200, 1.15, R, { ...envoy, arms: "out" });
  // folded letter with a red seal in the leader's outstretched hand
  const L = `M1356,1006 L1404,998 L1408,1032 L1360,1040 Z`;
  g += fill(L, "#f6efe0", 1, "ink") + outline(L, 2, 0.6) + fill(blob(1382, 1019, 9, 8, R, 0.1, 8), "#9b2c25", 1, "ink");
  // the khan's guards at the door
  g += person(1600, 1080, 0.95, R, { robe: "#7d2e2a", hat: "borik", hatColor: "#3a2f2a", staff: true, dir: -1 });
  g += person(1900, 1090, 0.95, R, { robe: "#34507a", hat: "borik", hatColor: "#7d2e2a", staff: true, dir: -1 });
  return [{ file: "t1_envoys", w: 2400, h: 1350, svg: svg(2400, 1350, g, 313) }];
}
