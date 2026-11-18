// Test 1: from one watchtower the camera pulls back over a chain of forts linked along the river (шеп).
import { rng, svg, sky, cloud, paint, spline, grass, featherGrass, fort, tower, riverBand, line, PAL } from "../kit.mjs";
export default function () {
  const W = 2400, H = 1350;
  let R = rng(411);
  let b = sky(W, H, R, { sunX: 0.3 });
  b += cloud(450, 230, 520, R) + cloud(1300, 170, 640, R, 0.9) + cloud(2050, 280, 460, R);
  b += paint(`${spline([[-80, 600], [700, 575], [1500, 600], [2480, 580]])} L2480,900 L-80,900 Z`, R, { top: "#a9b7a6", bottom: "#c3c09a", blooms: ["#95a7a8", "#cfc7a0"], nBlooms: 6, edge: "wcsoft", bbox: [0, 575, W, 330] });
  b += paint(`${spline([[-80, 640], [800, 630], [1600, 660], [2480, 650]])} L2480,1450 L-80,1450 Z`, R, { top: "#c4c48a", bottom: "#7f9a52", blooms: ["#d8c27a", "#93a65f", "#e2cd86"], nBlooms: 20, streak: "#6f8a4b", nStreaks: 90, bbox: [0, 630, W, 820] });
  // river receding to the left horizon
  b += riverBand([[-80, 664], [500, 668], [1100, 700], [1700, 760], [2480, 860]], [[-80, 678], [500, 690], [1100, 745], [1700, 840], [2480, 990]], R, W, { glints: 40 });
  // the chain of forts on the far bank, linked by a palisade line
  const forts = [[120, 664, 0.22], [430, 668, 0.3], [820, 690, 0.42], [1320, 735, 0.6]];
  b += line(spline([[0, 662], [430, 664], [820, 686], [1320, 730], [1900, 800]]), "#6e5238", 7, 0.8, "wc");
  let f = "";
  for (const [x, y, s] of forts) f += fort(x, y, s, R, { width: 520, flag: s > 0.4 });
  const plate = svg(W, H, b + f, 411, PAL.paper);
  R = rng(413);
  let t = tower(1980, 1260, 1.7, R) + grass(1500, 2440, 1300, R, { n: 80, hgt: 90, w: 3 });
  t += featherGrass(-40, 2440, 1380, R, { n: 50, hgt: 180 });
  const near = svg(W, H, t, 415);
  return [
    { file: "t13_plate", w: W, h: H, svg: plate, jpg: true },
    { file: "t13_tower", w: W, h: H, svg: near, dpr: 2 },
  ];
}
