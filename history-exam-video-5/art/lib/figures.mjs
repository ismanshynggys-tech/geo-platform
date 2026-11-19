// Test 1: inside the khan's yurt — the envoy offers a folded, sealed letter to Abulkhair khan.
import { rng, PAL, svg, spline, blob, line, fill, wash, outline, body as solid } from "../kit.mjs";
import { interior } from "../interior.mjs";

const SK = "#d7a47c", SKS = "#b37b57";

export function khan(R, { robe = "#34507a", under = "#a8443a", hat = "#9b2f2a", beardGrey = 0.25, reach = false, hx = 1120, hy = 530, beardColor = "#2f2622", beardLen = 1, plume = true, hatKind = "borik", browColor = "#2a1e18", beard: hasBeard = true, moustache = true, headScale = 1 } = {}) {
  let g = "";
  const dx = hx - 1120, dy = hy - 530;
  const T = (d) => `<g transform="translate(${dx},${dy}) translate(1120,660) scale(${headScale}) translate(-1120,-660)">${d}</g>`;
  // cushion
  g += `<ellipse cx="1140" cy="1345" rx="360" ry="62" fill="#7c86a8" opacity="0.35" filter="url(#wcsoft)"/>`;
  g += solid(spline([[780, 1330], [820, 1270], [1140, 1255], [1470, 1272], [1500, 1335], [1140, 1385]], true), "#8e2f2a", R);
  g += line(spline([[790, 1328], [1140, 1380], [1490, 1333]]), PAL.gold, 7, 0.8);
  // crossed legs under the robe
  const base = spline([[830, 1325], [870, 1180], [1000, 1120], [1140, 1105], [1290, 1125], [1420, 1180], [1460, 1325], [1140, 1345]], true);
  g += solid(base, robe, R);
  g += fill(spline([[1150, 1110], [1290, 1125], [1420, 1180], [1460, 1325], [1180, 1340]], true), "#000", 0.14);
  g += outline(base, 3, 0.45);
  // boots peeking out
  g += fill(blob(900, 1300, 70, 26, R, 0.1, 9), "#3a2a20", 0.92) + fill(blob(1390, 1305, 70, 26, R, 0.1, 9), "#3a2a20", 0.92);
  // torso
  const torso = spline([[935, 705], [1040, 660], [1120, 650], [1210, 662], [1310, 708], [1335, 900], [1310, 1130], [1140, 1150], [970, 1130], [925, 900]], true);
  g += solid(torso, robe, R);
  // red under-robe V
  g += fill(spline([[1075, 655], [1165, 655], [1150, 840], [1120, 905], [1092, 840]], true), under, 0.93);
  // gold trim on the opening and hem
  g += line(spline([[1075, 655], [1095, 860], [1125, 1135]]), PAL.gold, 12, 0.85) + line(spline([[1165, 655], [1150, 860], [1135, 1140]]), PAL.gold, 12, 0.85);
  g += line(spline([[860, 1250], [1140, 1290], [1430, 1250]]), PAL.gold, 10, 0.65);
  // light from the shanyrak on his left shoulder, shade on right side
  g += fill(spline([[1200, 670], [1310, 708], [1335, 900], [1310, 1130], [1215, 1140], [1240, 900]], true), "#000", 0.12);
  g += fill(spline([[945, 715], [1040, 668], [1070, 700], [1000, 860], [940, 880]], true), "#fff1c9", 0.18, "wcsoft");
  // belt with silver plates
  g += line(spline([[950, 1060], [1140, 1085], [1320, 1060]]), "#5a3a26", 26, 0.92, "wc");
  for (let i = 0; i < 6; i++) g += fill(blob(990 + i * 62, 1068 + Math.sin(i / 5 * Math.PI) * 16, 16, 12, R, 0.1, 8), "#d9d4c6", 0.95);
  g += outline(torso, 3, 0.45);
  // left arm (viewer's right) resting on the knee
  const armL = spline([[1290, 715], [1360, 820], [1395, 960], [1370, 1100], [1300, 1150], [1270, 1090], [1310, 960], [1260, 800]], true);
  g += solid(armL, robe, R);
  g += line(spline([[1300, 1150], [1372, 1098]]), PAL.gold, 12, 0.8);
  g += fill(blob(1300, 1165, 38, 28, R, 0.1, 9), SK, 0.97) + outline(blob(1300, 1165, 38, 28, R, 0.05, 9), 2, 0.4);
  g += outline(armL, 2.6, 0.4);
  // right arm reaching toward the letter
  if (reach) {
    const armR = spline([[965, 712], [905, 790], [905, 880], [960, 960], [1010, 985], [1030, 950], [990, 890], [990, 820], [1015, 760]], true);
    g += solid(armR, robe, R);
    g += line(spline([[958, 962], [1012, 990]]), PAL.gold, 14, 0.85);
    const handR = spline([[1000, 985], [1040, 978], [1068, 996], [1060, 1022], [1020, 1028], [996, 1010]], true);
    g += fill(handR, SK, 1, "ink") + outline(handR, 2, 0.45);
    g += outline(armR, 2.6, 0.4);
  }
  // neck + head
  g += T(fill(spline([[1085, 600], [1160, 600], [1165, 668], [1080, 668]], true), SKS, 0.97));
  const face = spline([[1045, 520], [1060, 455], [1120, 430], [1185, 455], [1200, 525], [1185, 590], [1150, 628], [1105, 632], [1065, 600]], true);
  g += T(fill(face, SK, 1, "ink") + fill(spline([[1150, 450], [1195, 470], [1200, 530], [1180, 600], [1150, 625], [1165, 540]], true), SKS, 0.45) + outline(face, 2.4, 0.55));
  g += T(fill(blob(1203, 540, 16, 26, R, 0.1, 8), SKS, 0.9));
  // eyes (looking left at the envoy), brows
  const eye = (x, y) => fill(spline([[x - 20, y], [x - 4, y - 9], [x + 16, y - 4], [x + 2, y + 6]], true), "#f4ead8", 0.95, null) + `<circle cx="${x - 7}" cy="${y - 1}" r="7" fill="#2a1e18"/>` + line(`M${x - 22},${y - 1} Q${x - 2},${y - 13} ${x + 18},${y - 4}`, "#2a1e18", 3, 0.85);
  g += T(eye(1080, 520) + eye(1150, 518));
  g += T(line(`M1056,494 Q1080,482 1104,490 M1128,488 Q1155,478 1180,490`, browColor, 7, 0.9, "wc"));
  // nose
  g += T(line(`M1112,522 Q1104,560 1094,576 Q1104,584 1118,578`, SKS, 4, 0.9));
  // moustache + beard (dark with grey)
  const bl = (v) => 600 + (v - 600) * beardLen;
  const beard = spline([[1060, 590], [1090, 604], [1120, 600], [1150, 604], [1176, 590], [1160, bl(640)], [1130, bl(700)], [1108, bl(722)], [1088, bl(690)], [1068, bl(640)]], true);
  if (hasBeard) g += T(fill(beard, beardColor, 0.97, "wc") + fill(spline([[1100, 640], [1130, 650], [1118, 712], [1104, 700]], true), "#8a8580", beardGrey, "wcsoft") + outline(beard, 1.6, 0.35));
  else g += T(line(`M1092,604 Q1112,612 1134,604`, "#8a4b3b", 4, 0.8));
  if (moustache) g += T(line(`M1060,590 Q1085,582 1112,594 Q1140,582 1178,592`, beardColor === "#2f2622" ? "#241c18" : beardColor, hasBeard ? 10 : 6, 0.95, "wc"));
  if (hatKind === "kalpak") {
    // tall white felt kalpak with dark-lined, split brim
    const kp = `M1018,470 L1062,300 Q1120,270 1178,300 L1222,470 Z`;
    g += T(fill(kp, "#f1ebde", 1, "ink") + wash(kp, "#e6dccb", { op: 0.5, layers: 2, R }) + outline(kp, 2.4, 0.55));
    g += T(fill(`M1010,478 L1020,446 L1110,440 L1104,474 Z M1132,474 L1130,440 L1222,446 L1230,478 Z`, "#2b2624", 0.95, "ink"));
    g += T(line(`M1040,420 Q1120,404 1200,420`, "#b9a888", 3, 0.7));
  } else if (hatKind === "takiya") {
    // embroidered skullcap over dark hair
    g += T(fill(blob(1120, 470, 84, 40, R, 0.05, 12), "#2a2320", 0.95, "ink"));
    const tk = `M1036,468 Q1044,404 1120,396 Q1196,404 1204,468 Q1120,452 1036,468 Z`;
    g += T(fill(tk, hat, 1, "ink") + wash(tk, hat, { op: 0.4, layers: 2, R }) + line(`M1046,452 L1066,438 L1086,452 L1106,438 L1126,452 L1146,438 L1166,452 L1186,438 L1198,450`, PAL.gold, 4, 0.85) + outline(tk, 2.2, 0.5));
  } else if (hatKind === "none") {
    g += T(fill(spline([[1040, 520], [1046, 450], [1120, 420], [1196, 450], [1202, 520], [1186, 470], [1120, 452], [1056, 470]], true), "#2a2320", 0.95, "ink"));
  } else if (hatKind !== "kalpak") {
  // borik: velvet crown, fur band, owl-feather plume
    const crown = spline([[1022, 452], [1040, 380], [1120, 342], [1200, 380], [1220, 452]], false) + " Z";
    g += T(solid(crown, hat, R) + line(`M1050,420 Q1120,392 1192,420 M1120,350 L1120,430`, PAL.gold, 5, 0.8) + outline(crown, 2.4, 0.5));
    let furS = "";
    for (let i = 0; i < 70; i++) {
      const a = Math.PI + (i / 69) * Math.PI, x = 1122 + Math.cos(a) * 112, y = 455 + Math.sin(a) * 22 + 22;
      furS += `M${x.toFixed(1)},${y.toFixed(1)} l${((R() - 0.5) * 10).toFixed(1)},${(-(8 + R() * 14)).toFixed(1)} `;
    }
    g += T(fill(blob(1122, 462, 116, 36, R, 0.06, 12), "#5a3f2b", 0.97) + line(furS, "#7d5a3d", 4, 0.8, "ink") + fill(blob(1100, 452, 60, 14, R, 0.2, 9), "#8f6a48", 0.5, "wcsoft"));
    if (plume) {
    let plume = "";
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (R() - 0.5) * 1.2, l = 50 + R() * 50;
      plume += `M1150,345 q${(Math.cos(a) * l * 0.4).toFixed(1)},${(Math.sin(a) * l * 0.6).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)} `;
    }
    g += T(line(plume, "#efe9df", 6, 0.9, "ink") + line(plume, "#8c8478", 2, 0.5, "ink"));
    }
  }
  return g;
}

export function envoy(R) {
  let g = "";
  const wrap = (x) => `<g transform="translate(620,1350) scale(1.22) translate(-620,-1350)">${x}</g>`;
  const coat = "#3e5a3f", cuff = "#a8443a";
  g += `<ellipse cx="600" cy="1350" rx="300" ry="40" fill="#7c86a8" opacity="0.35" filter="url(#wcsoft)"/>`;
  // folded leg (back) and kneeling leg (front)
  g += wash(spline([[430, 1345], [470, 1250], [560, 1235], [600, 1300], [570, 1352]], true), "#2c2a2a", { op: 0.95, layers: 1, R });
  g += wash(spline([[600, 1250], [700, 1230], [790, 1270], [800, 1345], [690, 1352], [620, 1340]], true), "#e6dccb", { op: 0.95, layers: 1, R });
  g += wash(spline([[700, 1330], [800, 1300], [830, 1355], [700, 1365]], true), "#2c2a2a", { op: 0.95, layers: 1, R });
  // coat body leaning forward
  const body = spline([[500, 880], [600, 862], [680, 900], [720, 1040], [770, 1200], [760, 1290], [600, 1300], [430, 1300], [440, 1150], [470, 980]], true);
  g += solid(body, coat, R);
  g += fill(spline([[430, 1300], [450, 1150], [480, 1000], [520, 1100], [540, 1300]], true), "#000", 0.16);
  g += outline(body, 2.8, 0.45);
  // buttons
  for (let i = 0; i < 6; i++) g += `<circle cx="${672 + i * 9}" cy="${930 + i * 50}" r="7" fill="#d4b25a"/>`;
  // cravat
  g += fill(spline([[575, 838], [630, 845], [640, 900], [600, 925], [570, 890]], true), "#f4efe4", 0.97);
  // arms extended with both hands holding the letter
  const arm = spline([[600, 900], [700, 930], [800, 980], [850, 1000], [845, 1045], [790, 1040], [690, 1000], [590, 980]], true);
  g += solid(arm, coat, R) + outline(arm, 2.4, 0.45);
  g += fill(spline([[790, 985], [850, 998], [852, 1046], [792, 1042]], true), cuff, 0.95);
  // head in profile facing right
  g += fill(spline([[545, 800], [600, 800], [598, 850], [552, 850]], true), SKS, 1, "ink");
  const head = spline([[505, 760], [520, 712], [575, 690], [612, 712], [622, 748], [640, 772], [620, 780], [618, 800], [606, 820], [584, 834], [548, 828], [515, 800]], true);
  g += fill(head, SK, 1, "ink") + outline(head, 2.4, 0.55);
  g += `<circle cx="598" cy="748" r="5.5" fill="#2a1e18"/>` + line(`M585,734 Q600,728 612,736`, "#5a4a40", 4, 0.8);
  g += line(`M612,800 q-8,4 -18,1`, "#8a4b3b", 3, 0.8);
  // powdered wig with side curl and queue
  g += fill(spline([[500, 770], [505, 715], [545, 688], [590, 690], [560, 720], [548, 770], [530, 800]], true), "#e3ded3", 0.97);
  g += fill(blob(540, 782, 22, 16, R, 0.1, 8), "#d6d0c4", 0.97) + line(`M505,780 Q470,820 455,860`, "#d6d0c4", 16, 0.95, "wc") + fill(blob(476, 812, 12, 9, R, 0.1, 7), "#1d1a1a", 0.95);
  // tricorn hat
  const tri = `M470,712 Q520,640 600,662 Q650,672 668,706 Q600,690 560,700 Q510,712 470,712 Z`;
  g += solid(tri, "#22201f", R) + line(`M480,706 Q560,684 660,702`, "#c9a24f", 3, 0.8);
  const hands = fill(blob(858, 1028, 22, 18, R, 0.1, 9), SK, 1, "ink") + fill(blob(848, 990, 20, 15, R, 0.1, 9), SK, 1, "ink");
  return { body: wrap(g), hands: wrap(hands) };
}

export function reachArm(R, robe = "#34507a") {
  // khan's right arm reaching forward-left; drawn in khan coordinates (before the +130 shift)
  const arm = spline([[975, 712], [915, 772], [880, 860], [880, 935], [912, 968], [948, 948], [938, 880], [962, 806], [1012, 752]], true);
  return solid(arm, robe, R) + line(spline([[878, 935], [918, 970]]), PAL.gold, 14, 0.85) + outline(arm, 2.6, 0.4);
}
export function khanHand(R) {
  const h = spline([[890, 940], [925, 930], [950, 948], [944, 978], [912, 986], [884, 968]], true);
  return fill(h, SK, 1, "ink") + outline(h, 2, 0.5) + line(`M900,948 l-18,4 M904,958 l-20,6`, SKS, 3, 0.7);
}
export function letter(R) {
  const L = `M880,905 L1048,888 L1056,975 L886,994 Z`;
  return `<path d="M888,998 L1056,980 L1060,992 L892,1008 Z" fill="#7c86a8" opacity="0.4" filter="url(#wcsoft)"/>` +
    fill(L, "#f6efe0", 1, "ink") + line(`M884,950 L1052,932`, "#cdbf9f", 3, 0.85) + line(`M884,950 L968,980 L1052,932`, "#ded2b6", 2, 0.7) + outline(L, 2.2, 0.6) +
    fill(blob(968, 942, 21, 19, R, 0.1, 9), "#9b2c25", 1, "ink") + `<circle cx="966" cy="939" r="8" fill="#c2463a"/>`;
}

export default function () {
  const W = 2880, H = 1620;
  const plate = interior(61);
  const R = rng(71);
  const E = envoy(R);
  const shift = (x) => `<g transform="translate(130,0)">${x}</g>`;
  const figs = svg(W, H, E.body + shift(khan(R)) + shift(reachArm(R)) + letter(R) + E.hands + shift(khanHand(R)), 71);
  return [
    { file: "t1_plate", w: W, h: H, svg: plate, jpg: true, dpr: 1.5 },
    { file: "t1_figs", w: W, h: H, svg: figs, dpr: 1.5 },
  ];
}
