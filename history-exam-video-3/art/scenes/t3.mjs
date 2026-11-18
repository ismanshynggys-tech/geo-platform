// Test 3 (an earlier time): a zhyrau rides into the aul and, with the hand that holds the reins, takes up his dombra.
import { rng, svg, horse, person, dombra, line, PAL } from "../kit.mjs";
export default function () {
  const R = rng(441);
  const x = 900, y = 1180, s = 1.6;
  let g = horse(x, y, s, R, { color: "#5d4636" });
  // reins from the bit to the rider's hand
  g += line(`M${x + 120 * s},${y - 150 * s} Q${x + 70 * s},${y - 120 * s} ${x + 30 * s},${y - 140 * s}`, "#3a2a20", 3 * s, 0.9);
  g += line(`M${x - 4 * s},${y - 100 * s} L${x + 2 * s},${y - 52 * s}`, "#3b2c24", 12 * s, 0.95, "wc");
  g += person(x - 6 * s, y - 44 * s, s * 0.9, R, { robe: "#5a3a2a", hat: "borik", hatColor: "#3a2f2a", beard: "#6a645c", boots: false, arms: "out", sash: "#a8443a" });
  const rider = svg(2400, 1350, g, 443);
  // the dombra slung on his back, and the same dombra taken into his rein hand
  const back = svg(2400, 1350, dombra(870, 960, 520, -32, R), 445);
  const held = svg(2400, 1350, dombra(1000, 960, 520, 58, R), 447);
  return [
    { file: "t33_rider", w: 2400, h: 1350, svg: rider },
    { file: "t33_dom_back", w: 2400, h: 1350, svg: back },
    { file: "t33_dom_hand", w: 2400, h: 1350, svg: held },
  ];
}
