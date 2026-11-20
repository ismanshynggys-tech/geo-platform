// Torn watercolour-paper cards (text sits on these in HTML) and the paint-wash wipe used between scenes.
import { rng, svg, paint, jitter, spline } from "../kit.mjs";
function card(w, h, seed) {
  const R = rng(seed), m = 26;
  const pts = jitter([[m, m], [w - m, m], [w - m, h - m], [m, h - m]], 9, R, 22);
  const d = spline(pts, true, 0.3);
  let s = `<filter id="cs" x="-10%" y="-10%" width="120%" height="130%"><feGaussianBlur stdDeviation="9"/></filter>`;
  s += `<path d="${d}" fill="#3c2a1a" opacity="0.28" transform="translate(4,10)" filter="url(#cs)"/>`;
  s += paint(d, R, { top: "#f8f2e4", bottom: "#f3ead6", blooms: ["#efe3c9", "#fbf7ee", "#ebdcbe"], nBlooms: 8, edge: "ink", bbox: [0, 0, w, h] });
  s += `<path d="${d}" fill="none" stroke="#c9b48c" stroke-width="2" opacity="0.6" filter="url(#ink)"/>`;
  return svg(w, h, s, seed);
}
function wipe() {
  const W = 3800, H = 1350, R = rng(7);
  // a broad paper-coloured wash with ragged leading (left) and trailing (right) edges
  const lead = [], trail = [];
  for (let y = -60; y <= H + 60; y += 90) { lead.push([380 + (R() - 0.5) * 260, y]); trail.push([W - 380 + (R() - 0.5) * 260, y]); }
  const d = `${spline(lead)} L${spline([...trail].reverse()).slice(1)} Z`;
  return svg(W, H, paint(d, R, { top: "#efe2c6", bottom: "#e9d9b6", blooms: ["#dcc79c", "#f6ecd6", "#d8c08f", "#c9d3b8"], nBlooms: 24, streak: "#cdb88e", nStreaks: 60, edge: "wcsoft", bbox: [0, 0, W, H] }), 7);
}
export default function () {
  return [
    { file: "card_test", w: 960, h: 760, svg: card(960, 760, 201) },
    { file: "card_sentence", w: 1720, h: 400, svg: card(1720, 400, 203) },
    { file: "card_title", w: 1560, h: 380, svg: card(1560, 380, 205) },
    { file: "card_strip", w: 1260, h: 120, svg: card(1260, 120, 207) },
    { file: "card_tag", w: 330, h: 120, svg: card(330, 120, 209) },
    { file: "wash_wipe", w: 3800, h: 1350, svg: wipe() },
  ];
}
