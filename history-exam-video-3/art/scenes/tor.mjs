// Test 2 / essay: the khan's place of honour (tör) in the orda, its khan, and the aul people who gather in council.
import { rng, svg, person, fill, blob, line, spline, PAL } from "../kit.mjs";
import { interior } from "../interior.mjs";
import { khan } from "../lib/figures.mjs";
export default function () {
  const W = 2880, H = 1620;
  let R = rng(421);
  const plate = interior(423, { hanging: "#7a3d4a" });
  // the empty seat: a raised cushion with a fur throw
  let seat = `<ellipse cx="1290" cy="1345" rx="360" ry="62" fill="#7c86a8" opacity="0.35" filter="url(#wcsoft)"/>`;
  seat += fill(spline([[930, 1330], [970, 1270], [1290, 1255], [1620, 1272], [1650, 1335], [1290, 1385]], true), "#8e2f2a", 1, "ink") + line(spline([[940, 1328], [1290, 1380], [1640, 1333]]), PAL.gold, 7, 0.8);
  seat += fill(blob(1290, 1255, 230, 30, R, 0.12, 12), "#6a4a32", 0.95, "wc");
  // the seat and its khan sit left of centre so the people gather in front of the question card
  const SH = -480;
  const seatL = svg(W, H, `<g transform="translate(${SH},0)">${seat}</g>`, 425);
  const nur = khan(R, { robe: "#2f4f6f", under: "#a8443a", hat: "#7d2e2a", beardColor: "#3a322c", beardLen: 1.1 });
  const khanL = svg(W, H, `<g transform="translate(${150 + SH},0)">${nur}</g>`, 427);
  // the aul people gathering, from both sides
  R = rng(429);
  let l = "", r = "";
  const ppl = [["#6b4a32", "borik", "#7d2e2a"], ["#a8443a", "kimeshek", null], ["#4f6e4a", "kalpak", null], ["#3f5f8c", "borik", "#3a2f2a"], ["#7a5a3e", "kalpak", null], ["#6e2a2e", "borik", "#2f4f6f"]];
  ppl.slice(0, 3).forEach(([robe, hat, hc], i) => (l += person(160 + i * 190, 1420 + (i % 2) * 40, 2.6 - i * 0.15, R, { robe, hat, hatColor: hc || PAL.red, beard: i === 0 ? "#d9d4c6" : hat === "kimeshek" ? false : true, staff: i === 0 })));
  ppl.slice(3).forEach(([robe, hat, hc], i) => (r += person(1560 - i * 190, 1420 + (i % 2) * 40, 2.6 - i * 0.15, R, { robe, hat, hatColor: hc || PAL.red, beard: true, dir: -1, arms: i === 1 ? "out" : "down" })));
  return [
    { file: "t23_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t23_seat", w: W, h: H, svg: seatL },
    { file: "t23_khan", w: W, h: H, svg: khanL },
    { file: "t23_left", w: W, h: H, svg: svg(W, H, l, 431) },
    { file: "t23_right", w: W, h: H, svg: svg(W, H, r, 433) },
  ];
}
