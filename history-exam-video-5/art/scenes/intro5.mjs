// Intro (and the essay's ending): a hand holding the rein on a horse's neck, then hands opening a sealed letter.
import { rng, svg, paint, spline, blob, fill, line, wash, outline, body as solid, PAL } from "../kit.mjs";

const SK = "#d7a47c", SKS = "#b37b57", SLEEVE = "#6e2a2e";

// a rounded capsule between two points (filled, so the filter region never clips it)
function cap(x1, y1, x2, y2, r) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = Math.cos(a + Math.PI / 2) * r, ny = Math.sin(a + Math.PI / 2) * r;
  return `M${x1 + nx},${y1 + ny} L${x2 + nx},${y2 + ny} A${r},${r} 0 0 0 ${x2 - nx},${y2 - ny} L${x1 - nx},${y1 - ny} A${r},${r} 0 0 0 ${x1 + nx},${y1 + ny} Z`;
}

function rein(R) {
  const W = 2400, H = 1350;
  // soft morning steppe, far out of focus
  let b = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#bcd0df", bottom: "#d9c88e", blooms: ["#f4dca6", "#cdd9de", "#e9d6a0", "#b9c58a"], nBlooms: 16, edge: "wcsoft", bbox: [0, 0, W, H] });
  b += `<ellipse cx="1700" cy="420" rx="620" ry="300" fill="#fff0c8" opacity="0.55" filter="url(#soft50)"/>`;
  b += paint(`M-50,760 C600,720 1500,760 2450,730 L2450,1400 L-50,1400 Z`, R, { top: "#c7c68f", bottom: "#9fae67", blooms: ["#e2d08f", "#a9b873"], nBlooms: 10, edge: "wcsoft", bbox: [0, 720, W, 680] });
  // the horse's neck seen from the saddle: it rises from the bottom, the head and ears at the top left
  const neck = spline([[-120, 1400], [-90, 980], [-20, 700], [90, 470], [210, 340], [330, 330], [430, 430], [560, 640], [690, 930], [780, 1400]], true);
  b += solid(neck, "#8a5a3c", R, 0.6) + outline(neck, 3, 0.5);
  b += fill(spline([[780, 1400], [690, 930], [560, 640], [470, 520], [500, 760], [560, 1100], [560, 1400]], true), "#5e3a26", 0.35, "wcsoft");
  b += fill(spline([[0, 900], [90, 600], [200, 420], [170, 560], [80, 820]], true), "#f2d3a0", 0.25, "wcsoft");
  // ears
  for (const [x, y, a] of [[230, 350, -0.25], [340, 345, 0.2]]) {
    const e = spline([[x - 34, y + 10], [x + Math.sin(a) * 160, y - 150], [x + 36, y + 6]], true);
    b += solid(e, "#7a4e34", R, 0.5) + outline(e, 2.4, 0.5) + fill(spline([[x - 14, y], [x + Math.sin(a) * 130, y - 118], [x + 16, y - 2]], true), "#4a2f20", 0.5);
  }
  // the mane falls along the crest toward the rider
  let mane = "";
  for (let i = 0; i < 52; i++) {
    const t = i / 51, x = 360 + t * 420 + Math.sin(t * 3) * 10, y = 380 + t * 1000;
    mane += `M${x.toFixed(0)},${y.toFixed(0)} q${(30 + R() * 40).toFixed(0)},${(20 + R() * 30).toFixed(0)} ${(50 + R() * 50).toFixed(0)},${(40 + R() * 50).toFixed(0)} `;
  }
  b += line(mane, "#2f2218", 12, 0.9, "wc") + line(mane, "#5a4232", 4, 0.6, "ink");
  // forelock and the bridle's crownpiece behind the ears
  b += fill(cap(170, 420, 400, 440, 18), "#3a2a20", 0.95, "ink") + fill(cap(120, 600, 210, 430, 14), "#3a2a20", 0.95, "ink");
  const plate = svg(W, H, b, 601, PAL.paper);
  // the rider's hand in a gold-cuffed sleeve, fist round the two reins
  R = rng(603);
  let h = "";
  // reins: from the bit (lower left) up into the fist, the loose end hanging below it
  h += fill(`M140,640 C600,760 1000,720 1300,640 L1310,676 C1010,756 600,800 130,684 Z`, "#4a2f20", 0.97, "ink");
  h += fill(`M150,700 C620,840 1060,780 1310,700 L1316,730 C1060,812 620,880 140,740 Z`, "#5b3a26", 0.97, "ink");
  h += fill(`M1390,720 C1420,860 1380,1000 1330,1120 L1296,1108 C1346,990 1380,860 1356,726 Z`, "#4a2f20", 0.97, "ink");
  h += line(`M200,660 C600,770 1000,730 1300,654`, "#8a6044", 3, 0.6) + line(`M200,722 C620,850 1060,792 1308,712`, "#8a6044", 3, 0.6);
  // sleeve
  const sl = spline([[2500, 360], [2050, 380], [1700, 470], [1530, 560], [1500, 760], [1600, 860], [1900, 880], [2500, 960]], true);
  h += solid(sl, SLEEVE, R, 0.55) + outline(sl, 3, 0.5);
  h += fill(spline([[1700, 470], [1530, 560], [1500, 760], [1600, 860], [1640, 820], [1590, 720], [1620, 560], [1740, 490]], true), PAL.gold, 0.9, "ink");
  h += fill(spline([[1900, 880], [2500, 960], [2500, 820], [2000, 800]], true), "#000", 0.14);
  // fist: palm, four curled fingers over the reins, thumb on top
  const palm = spline([[1290, 560], [1420, 520], [1540, 560], [1560, 700], [1520, 820], [1400, 850], [1290, 800], [1260, 680]], true);
  h += fill(palm, SK, 1, "ink") + fill(spline([[1450, 540], [1540, 560], [1560, 700], [1520, 820], [1460, 830], [1500, 700]], true), SKS, 0.45) + outline(palm, 2.6, 0.55);
  for (let i = 0; i < 4; i++) {
    const y = 600 + i * 58;
    const f = cap(1280, y, 1360, y + 8, 30);
    h += fill(f, SK, 1, "ink") + outline(f, 2.2, 0.5) + fill(blob(1262, y + 4, 10, 16, R, 0.1, 7), "#e8c3a2", 0.7, null);
  }
  const th = cap(1300, 560, 1470, 540, 32);
  h += fill(th, SK, 1, "ink") + outline(th, 2.4, 0.55) + fill(blob(1298, 556, 14, 18, R, 0.1, 7), "#f0d2b6", 0.8, null);
  h += line(`M1390,700 q30,-6 60,6 M1392,760 q30,-6 60,6`, SKS, 3, 0.6);
  const hand = svg(W, H, h, 603);
  return [plate, hand];
}

function letterScene(R) {
  const W = 2400, H = 1350;
  // a felt rug under the letter, warm lamplight
  let b = paint(`M-50,-50 L2450,-50 L2450,1400 L-50,1400 Z`, R, { top: "#8e3b2b", bottom: "#6e2a22", blooms: ["#a8443a", "#5a221c", "#b9573f"], nBlooms: 14, bbox: [0, 0, W, H] });
  let orn = "";
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const cx = 140 + i * 430, cy = 130 + j * 360;
      orn += `M${cx - 60},${cy + 30} q-45,-75 15,-90 q45,-3 27,45 M${cx + 60},${cy + 30} q45,-75 -15,-90 q-45,-3 -27,45 M${cx},${cy + 45} L${cx},${cy - 60} `;
    }
  b += line(orn, PAL.gold, 8, 0.5);
  b += `<ellipse cx="1200" cy="600" rx="1100" ry="560" fill="#ffe2a8" opacity="0.32" filter="url(#soft50)"/>`;
  const bg = svg(W, H, b, 611, "#6e2a22");
  // paper halves: the fold runs across at y = 675
  const X0 = 760, X1 = 1640, F = 675, HT = 380;
  const handwriting = (y0, n, R) => {
    let d = "";
    for (let i = 0; i < n; i++) {
      const y = y0 + i * 44;
      let x = X0 + 80;
      const end = X1 - 80 - (i === n - 1 ? 260 : 0);
      d += `M${x},${y} `;
      while (x < end) {
        const w = 18 + R() * 26;
        d += `q${(w / 2).toFixed(0)},${(-10 - R() * 12).toFixed(0)} ${w.toFixed(0)},0 `;
        x += w;
        if (R() < 0.12) { x += 18; d += `M${x.toFixed(0)},${y} `; }
      }
    }
    return line(d, "#3a2e3e", 3.6, 0.8, "ink");
  };
  const paper = (y0, y1) => `M${X0},${y0} L${X1},${y0 + 4} L${X1 - 4},${y1} L${X0 + 4},${y1 - 2} Z`;
  R = rng(613);
  let lo = `<path d="M${X0 + 20},${F + HT + 10} L${X1 + 20},${F + HT + 14} L${X1 + 30},${F + HT + 40} L${X0 + 30},${F + HT + 36} Z" fill="#2a1410" opacity="0.4" filter="url(#wcsoft)"/>`;
  lo += fill(paper(F, F + HT), "#f6efe0", 1, "ink") + wash(paper(F, F + HT), "#efe2c6", { op: 0.4, layers: 1, R }) + outline(paper(F, F + HT), 2.2, 0.6);
  lo += handwriting(F + 50, 6, R);
  lo += line(`M${X1 - 340},${F + 320} q40,-30 80,0 q30,20 70,-10`, "#3a2e3e", 4, 0.85, "ink");
  let up = fill(paper(F - HT, F), "#f6efe0", 1, "ink") + wash(paper(F - HT, F), "#efe2c6", { op: 0.4, layers: 1, R }) + outline(paper(F - HT, F), 2.2, 0.6);
  up += handwriting(F - HT + 70, 7, R);
  up += line(`M${X0 + 4},${F} L${X1 - 4},${F + 2}`, "#cdbf9f", 4, 0.9);
  // the folded flap: the outside of the top half, lying over the bottom half, with the wax seal
  let fl = fill(paper(F, F + HT), "#eee3cb", 1, "ink") + wash(paper(F, F + HT), "#e2d2b0", { op: 0.5, layers: 2, R }) + outline(paper(F, F + HT), 2.4, 0.6);
  fl += line(`M${X0 + 40},${F + 40} L${(X0 + X1) / 2},${F + 200} L${X1 - 40},${F + 40}`, "#d8c8a6", 3, 0.7);
  fl += fill(blob((X0 + X1) / 2, F + 200, 62, 56, R, 0.12, 10), "#9b2c25", 1, "ink") + `<circle cx="${(X0 + X1) / 2 - 4}" cy="${F + 194}" r="26" fill="#c2463a"/>` + line(`M${(X0 + X1) / 2 - 20},${F + 190} l40,8 M${(X0 + X1) / 2 - 6},${F + 176} l8,36`, "#7a1f1a", 4, 0.8);
  // two hands hold the lower corners, sleeves from the bottom of the frame
  let hd = "";
  for (const [x, flip] of [[X0 + 30, 1], [X1 - 30, -1]]) {
    const sx = (v) => x + (v - x) * flip;
    const sl = spline([[sx(x - 260), 1400], [sx(x - 220), 1150], [sx(x - 80), 1060], [sx(x + 80), 1080], [sx(x + 110), 1220], [sx(x + 60), 1400]], true);
    hd += solid(sl, SLEEVE, R, 0.55) + outline(sl, 2.6, 0.5) + fill(cap(sx(x - 90), 1080, sx(x + 90), 1095, 22), PAL.gold, 0.9, "ink");
    const pm = spline([[sx(x - 70), 1070], [sx(x - 60), 980], [sx(x), 950], [sx(x + 70), 990], [sx(x + 80), 1070]], true);
    hd += fill(pm, SK, 1, "ink") + outline(pm, 2.2, 0.55);
    const thumb = cap(sx(x - 10), 1000, sx(x + 50), 1030, 20);
    hd += fill(thumb, SK, 1, "ink") + outline(thumb, 2, 0.5);
  }
  return [bg, svg(W, H, lo, 613), svg(W, H, up, 613), svg(W, H, fl, 613), svg(W, H, hd, 613)];
}

export default function () {
  const [rp, rh] = rein(rng(601));
  const [bg, lo, up, fl, hd] = letterScene(rng(611));
  return [
    { file: "in5_rein", w: 2400, h: 1350, svg: rp, jpg: true },
    { file: "in5_rein_hand", w: 2400, h: 1350, svg: rh },
    { file: "in5_letter_bg", w: 2400, h: 1350, svg: bg, jpg: true },
    { file: "in5_letter_lo", w: 2400, h: 1350, svg: lo },
    { file: "in5_letter_up", w: 2400, h: 1350, svg: up },
    { file: "in5_letter_flap", w: 2400, h: 1350, svg: fl },
    { file: "in5_letter_hands", w: 2400, h: 1350, svg: hd },
  ];
}
