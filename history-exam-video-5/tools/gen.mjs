// Scaffold generator for 5-нұсқа: writes compositions/*.html and index.html from the narration timings.
// It was used once to lay the film out; the HTML it writes is the source of truth afterwards.
// Usage: node tools/gen.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(readFileSync(join(ROOT, "assets/voice/timings.json"), "utf8"));
const FONTS = readFileSync(join(ROOT, "assets/fonts/fonts.css"), "utf8").trim();

// scene slots on the root timeline and where the narration starts inside each
export const SCENES = {
  intro: { start: 0, dur: 5, vo: 1.0 },
  t1: { start: 5, dur: 16, vo: 1.0 },
  t2: { start: 21, dur: 16, vo: 1.2 },
  t3: { start: 37, dur: 16, vo: 1.3 },
  s1: { start: 53, dur: 22, vo: 1.2 },
  s2: { start: 75, dur: 22, vo: 1.2 },
  s3: { start: 97, dur: 23, vo: 1.4 },
  essay: { start: 120, dur: 60, vo: 0.8 },
};
const WIPES = [20.45, 52.45, 96.45, 119.45];
const r3 = (n) => Math.round(n * 1000) / 1000;
const at = (scene, chunk) => r3(SCENES[scene].vo + T[scene].chunks.find((c) => c.id === chunk).start);
const end = (scene, chunk) => r3(SCENES[scene].vo + T[scene].chunks.find((c) => c.id === chunk).end);
// camera: put art point (ax, ay) at frame point (fx, fy) at scale s
const clampX = (x, s, W) => Math.min(0, Math.max(1920 - W * s, x));
const clampY = (y, s, H) => Math.min(0, Math.max(1080 - H * s, y));
const cam = (s, fx, fy, ax, ay, W = 2400, H = 1350) => ({ scale: s, x: r3(clampX(fx - ax * s, s, W)), y: r3(clampY(fy - ay * s, s, H)) });
const J = (o) => JSON.stringify(o);
const F = 1 / 30;

const BASE_CSS = `
${FONTS}
#root { position: absolute; inset: 0; overflow: hidden; background: #d8c9a8; font-family: 'NunitoKZ', sans-serif; color: #2e2a3b; }
.cam { position: absolute; left: 0; top: 0; }
.lay { position: absolute; left: 0; top: 0; display: block; }
.fill { position: absolute; inset: 0; }
.card { position: absolute; }
.card > .bg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: block; }
.card > .in { position: absolute; }
.tag { font-family: 'CaveatKZ', cursive; font-weight: 700; color: #7a3d26; font-size: 54px; line-height: 1; }
.q { font-weight: 800; font-size: 41px; line-height: 1.24; margin: 14px 0 26px; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 22px; }
.opt { position: relative; font-weight: 700; font-size: 32px; line-height: 1.2; padding: 12px 64px 12px 14px; }
.opt .hl { position: absolute; left: 0; top: 0; right: 0; bottom: 0; border-radius: 14px; background: rgba(79, 143, 191, 0.24); }
.opt .tx { position: relative; }
.opt .L { font-weight: 800; color: #7a3d26; margin-right: 8px; }
.opt .tick { position: absolute; right: 4px; top: 50%; width: 58px; height: 58px; margin-top: -34px; overflow: visible; }
.sent { font-weight: 800; font-size: 40px; line-height: 1.32; margin: 10px 0 0; }
.ans { position: relative; }
.ans .w { opacity: 0; color: #2f6b98; }
.ans .dl { position: absolute; left: 0; right: 0; bottom: 0; border-bottom: 4px dotted rgba(122, 61, 38, 0.75); }
.dz { display: inline-block; width: 0; position: relative; }
.dz .dots { position: absolute; left: 6px; bottom: -6px; font-weight: 800; font-size: 46px; color: #7a3d26; white-space: nowrap; }
`;

function scene(id, css, html, js) {
  return `<template>
  <style>${BASE_CSS}${css}
  </style>
  <div id="root" data-composition-id="${id}" data-width="1920" data-height="1080">
${html}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
${js}
      window.__timelines["${id}"] = tl;
    })();
  </script>
</template>
`;
}

const TICK = (id) => `<svg class="tick" viewBox="0 0 60 60"><path id="${id}" d="M7,33 C13,38 18,44 22,51 C30,34 40,19 55,7" pathLength="1" stroke="#2f6b98" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0"/></svg>`;

// ---------- test card ----------
function testCard(p, label, q, opts, correct) {
  const L = ["А)", "В)", "С)", "D)"];
  const items = opts
    .map(
      (o, i) => `          <div class="opt" id="${p}-o${i}">${i === correct ? `<div class="hl" id="${p}-hl"></div>` : ""}<span class="tx"><span class="L">${L[i]}</span>${o}</span>${i === correct ? TICK(p + "-tick") : ""}</div>`,
    )
    .join("\n");
  return `    <div class="card" id="${p}-card" style="left:872px; top:150px; width:900px; height:${q.length > 60 ? 600 : 560}px;">
      <img class="bg" src="assets/art/card_test.png" alt="" />
      <div class="in" style="left:62px; top:58px; width:776px;">
        <div class="tag" id="${p}-tag">${label}</div>
        <p class="q" id="${p}-q">${q}</p>
        <div class="opts">
${items}
        </div>
      </div>
    </div>`;
}
function testCardJs(p, tIn, tAns, tOut) {
  return `
      tl.fromTo("#${p}-card", { opacity: 0, y: 26, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, ${tIn});
      tl.fromTo("#${p}-card .opt", { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out", stagger: 0.09 }, ${r3(tIn + 0.3)});
      tl.fromTo("#${p}-hl", { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, ${r3(tAns)});
      tl.set("#${p}-tick", { opacity: 1 }, ${r3(tAns + F)});
      tl.fromTo("#${p}-tick", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.35, ease: "power2.out" }, ${r3(tAns + F)});
      tl.to("#${p}-card", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${tOut});`;
}

// ---------- sentence card ----------
function sentenceCard(p, label, before, answer, after) {
  const words = answer
    .split(" ")
    .map((w) => `<span class="w">${w}</span>`)
    .join(" ");
  return `    <div class="card" id="${p}-card" style="left:180px; top:92px; width:1560px; height:330px;">
      <img class="bg" src="assets/art/card_sentence.png" alt="" />
      <div class="in" style="left:70px; top:46px; width:1420px;">
        <div class="tag">${label}</div>
        <p class="sent">${before} <span class="dz"><span class="dots" id="${p}-dots">…</span></span><span class="ans" id="${p}-ans"><span class="dl" id="${p}-dl"></span>${words}</span>${after ? " " + after : ""}</p>
      </div>
    </div>`;
}
function sentenceCardJs(p, tIn, tAns, tOut) {
  return `
      tl.fromTo("#${p}-card", { opacity: 0, y: -22, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, ${tIn});
      tl.to("#${p}-dots", { opacity: 0, filter: "blur(6px)", duration: 0.15, ease: "power2.in" }, ${r3(tAns)});
      tl.to("#${p}-dl", { opacity: 0, duration: 0.3 }, ${r3(tAns)});
      tl.fromTo("#${p}-ans .w", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.16, ease: "power2.out", stagger: 0.07 }, ${r3(tAns + 0.04)});
      tl.to("#${p}-card", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${tOut});`;
}

const img = (id, file, w, h, extra = "") => `<img class="lay" id="${id}" src="assets/art/${file}" alt="" style="width:${w}px; height:${h}px;${extra}" />`;


// ===================== INTRO =====================
// the rein in a hand, then hands opening a sealed letter (the same two images return at the essay's end)
function intro() {
  const html = `
    <div class="fill" id="in-a">
      <div class="cam" id="in-a-cam">${img("in-rein", "in5_rein.jpg", 2400, 1350)}${img("in-hand", "in5_rein_hand.png", 2400, 1350)}</div>
    </div>
    <div class="fill" id="in-b" style="opacity:0;">
      <div class="cam" id="in-b-cam">${img("in-lbg", "in5_letter_bg.jpg", 2400, 1350)}${img("in-llo", "in5_letter_lo.png", 2400, 1350)}${img("in-lup", "in5_letter_up.png", 2400, 1350, " transform-origin:1200px 675px;")}${img("in-lfl", "in5_letter_flap.png", 2400, 1350, " transform-origin:1200px 675px;")}${img("in-lhd", "in5_letter_hands.png", 2400, 1350)}</div>
    </div>
    <div class="card" id="intro-title" style="left:1040px; top:56px; width:820px; height:350px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:60px; top:52px; width:700px;">
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:92px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:76px; line-height:1.1; color:#7a3d26; margin-top:6px;"><span class="iw">5-нұсқа</span></div>
      </div>
    </div>
    <div class="fill" id="in-out" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set(["#in-a-cam", "#in-b-cam"], { transformOrigin: "0 0" }, 0);
      // the hand takes up the rein
      tl.fromTo("#in-a-cam", ${J(cam(0.86, 960, 560, 1150, 650))}, { ...${J(cam(0.93, 960, 560, 1150, 650))}, duration: 2.8, ease: "sine.inOut" }, 0);
      tl.set("#in-hand", { transformOrigin: "1500px 700px" }, 0);
      tl.fromTo("#in-hand", { rotation: 0, x: 0, y: 0 }, { rotation: -2.5, x: 16, y: -10, duration: 0.7, ease: "power2.out" }, 0.45);
      tl.to("#in-hand", { rotation: -1, x: 6, y: -4, duration: 1.1, ease: "sine.inOut" }, 1.15);
      // the letter is unfolded
      tl.fromTo("#in-b", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "sine.inOut" }, 2.3);
      tl.to("#in-a", { opacity: 0, duration: 0.01 }, 2.72);
      tl.fromTo("#in-b-cam", ${J(cam(0.95, 760, 560, 1200, 675))}, { ...${J(cam(1.0, 760, 545, 1200, 675))}, duration: 2.7, ease: "sine.inOut" }, 2.3);
      tl.fromTo("#in-lfl", { scaleY: 1 }, { scaleY: 0, duration: 0.42, ease: "power2.in" }, 2.95);
      tl.fromTo("#in-lup", { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "power2.out" }, 3.37);
      tl.fromTo("#in-lhd", { y: 0 }, { y: 10, duration: 0.6, ease: "sine.inOut" }, 3.0);
      tl.fromTo("#intro-title", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0.3);
      tl.fromTo("#intro-title .iw", { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.12 }, 0.45);
      tl.to("#intro-title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, 3.4);
      tl.fromTo("#in-out", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.in" }, 4.6);`;
  return scene("intro", "", html, js);
}

// ===================== TEST 1 =====================
// day one in the orda with the Russian envoy; another day, outside, with the Qing envoy
function t1() {
  const tA = at("t1", "t1_a");
  const W2 = 2880, H2 = 1620;
  const html = `
    <div class="fill" id="t1-a"><div class="cam" id="t1-a-cam">${img("t1-plate", "t15_plate.jpg", W2, H2)}${img("t1-figs", "t15_figs.png", W2, H2)}</div></div>
    <div class="fill" id="t1-b" style="opacity:0;"><div class="cam" id="t1-b-cam">${img("t1-ext", "t15_ext.jpg", 2400, 1350)}${img("t1-qing", "t15_qing.png", 2400, 1350)}</div></div>
    <div class="fill" id="t1-sun" data-layout-allow-occlusion style="background: radial-gradient(circle at 70% 40%, #fff3d6 0%, #f6d39a 55%, #e9b878 100%); opacity:0;"></div>
${testCard("t1", "1-тест", "Абылай хан Ресей мен Қытайға қатысты қандай саясат ұстанды?", ["Екі мемлекетпен де байланысты толық үзу", "Тек Қытайға сүйену", "Тек Ресейге сүйену", "Екі мемлекет арасында тепе-теңдік сақтауға ұмтылу"], 3)}
    <div class="fill" id="t1-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const js = `
      tl.set(["#t1-a-cam", "#t1-b-cam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t1-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#t1-a-cam", ${J(cam(0.7, 760, 600, 1100, 950, W2, H2))}, { ...${J(cam(0.76, 440, 600, 1000, 950, W2, H2))}, duration: 4.8, ease: "sine.inOut" }, 0);
      // another day: the light passes over, and we are outside the orda with the Qing envoy
      tl.fromTo("#t1-sun", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.in" }, 4.3);
      tl.to("#t1-a", { opacity: 0, duration: 0.01 }, 4.65);
      tl.set("#t1-b", { opacity: 1 }, 4.65);
      tl.to("#t1-sun", { opacity: 0, duration: 0.5, ease: "power1.out" }, 4.7);
      tl.fromTo("#t1-b-cam", ${J(cam(0.86, 430, 640, 600, 1000))}, { ...${J(cam(0.92, 430, 650, 620, 1010))}, duration: 11.3, ease: "sine.inOut" }, 4.65);
${testCardJs("t1", 2.0, tA, 14.7)}`;
  return scene("t1", "", html, js);
}

// ===================== TEST 2 =====================
// the Zhaiyk: a herder ties the желі, then walks over to the gathering of peasants
const HERD_END = { x: -400, y: -195, scale: 0.62 };
const T2_END = cam(0.86, 700, 640, 760, 1000);
function t2() {
  const tA = at("t2", "t2_a");
  const html = `
    <div class="cam" id="t2-cam">
      ${img("t2-plate", "t25_plate.jpg", 2400, 1350)}
      ${img("t2-crowd", "t25_crowd.png", 2400, 1350)}
      ${img("t2-bend", "t25_bend.png", 2400, 1350)}
      <div class="lay" id="t2-hw" style="width:2400px; height:1350px;">${img("t2-stand", "t25_stand.png", 2400, 1350, " opacity:0;")}</div>
    </div>
${testCard("t2", "2-тест", "Сырым Датұлы көтерілісінің негізгі қозғаушы күші кімдер болды?", ["Ресейдің өнеркәсіп жұмысшылары", "Қазақ шаруалары", "Шетелдік саудагерлер", "Патша шенеуніктері"], 1)}`;
  const js = `
      tl.set("#t2-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t2-cam", ${J(cam(1.0, 760, 700, 760, 1060))}, { ...${J(T2_END)}, duration: 7.2, ease: "sine.inOut" }, 0);
      // tying the knot at the last stake
      tl.set("#t2-bend", { transformOrigin: "870px 1180px" }, 0);
      tl.fromTo("#t2-bend", { rotation: 0 }, { rotation: 4, duration: 0.3, ease: "sine.inOut", repeat: 7, yoyo: true }, 0.2);
      // he straightens up and walks to the people by the water
      tl.to("#t2-bend", { opacity: 0, duration: 0.15 }, 2.55);
      tl.to("#t2-stand", { opacity: 1, duration: 0.15 }, 2.5);
      tl.set("#t2-hw", { transformOrigin: "870px 1180px" }, 0);
      tl.to("#t2-hw", { ...${J(HERD_END)}, duration: 3.7, ease: "sine.inOut" }, 2.7);
      tl.fromTo("#t2-stand", { y: 0 }, { y: -9, duration: 0.16, ease: "sine.inOut", repeat: 21, yoyo: true }, 2.75);
      tl.to("#t2-cam", { ...${J(cam(0.88, 700, 640, 740, 1000))}, duration: 8.6, ease: "sine.inOut" }, 7.2);
${testCardJs("t2", 1.8, tA, 14.7)}`;
  return scene("t2", "", html, js);
}

// ===================== TEST 3 =====================
// the gathering's voice becomes the evening zhyr; years later the listener tells it to a child
function t3() {
  const tA = at("t3", "t3_a");
  const W2 = 2880, H2 = 1620;
  const T2C = cam(0.88, 700, 640, 740, 1000);
  const html = `
    <div class="fill" id="t3-a"><div class="cam" id="t3-a-cam">${img("t3-dplate", "t25_plate.jpg", 2400, 1350)}${img("t3-dcrowd", "t25_crowd.png", 2400, 1350)}<div class="lay" id="t3-hw" style="width:2400px; height:1350px; transform-origin:870px 1180px; transform:translate(${HERD_END.x}px, ${HERD_END.y}px) scale(${HERD_END.scale});">${img("t3-dherd", "t25_stand.png", 2400, 1350)}</div></div></div>
    <div class="fill" id="t3-b" style="opacity:0;"><div class="cam" id="t3-b-cam">${img("t3-plate", "t35_plate.jpg", 2400, 1350)}${img("t3-figs", "t35_figs.png", 2400, 1350)}${img("t3-fire", "t35_fire.png", 2400, 1350)}${img("t3-youth", "t35_youth.png", 2400, 1350)}</div></div>
    <div class="fill" id="t3-c" style="opacity:0;"><div class="cam" id="t3-c-cam">${img("t3-int", "t35_int.jpg", W2, H2)}${img("t3-later", "t35_later.png", W2, H2)}</div></div>
    <div class="fill" id="t3-paper" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>
${testCard("t3", "3-тест", "XVIII ғасырда тарихи жадты сақтаудың кең тараған жолы қандай?", ["Теледидар хабарлары", "Күнделікті баспасөз", "Ауыз әдебиеті мен шежіре", "Кино өнері"], 2)}`;
  const js = `
      tl.set(["#t3-a-cam", "#t3-b-cam", "#t3-c-cam"], { transformOrigin: "0 0" }, 0);
      tl.set("#t3-a-cam", ${J(T2C)}, 0);
      // day turns to dusk round the fire
      tl.fromTo("#t3-b", { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "sine.inOut" }, 0.2);
      tl.to("#t3-a", { opacity: 0, duration: 0.01 }, 1.62);
      tl.fromTo("#t3-b-cam", ${J(cam(0.82, 700, 660, 900, 1100))}, { ...${J(cam(0.9, 600, 700, 760, 1150))}, duration: 5.6, ease: "sine.inOut" }, 0.2);
      tl.set("#t3-fire", { transformOrigin: "820px 1110px" }, 0);
      tl.fromTo("#t3-fire", { opacity: 0.85, scaleY: 0.96 }, { opacity: 1, scaleY: 1.05, duration: 0.17, ease: "sine.inOut", repeat: 33, yoyo: true }, 0.2);
      // years pass: the young listener, old now, tells it to a child
      tl.fromTo("#t3-paper", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.in" }, 5.3);
      tl.to("#t3-b", { opacity: 0, duration: 0.01 }, 5.72);
      tl.set("#t3-c", { opacity: 1 }, 5.72);
      tl.to("#t3-paper", { opacity: 0, duration: 0.45, ease: "power1.out" }, 5.75);
      tl.fromTo("#t3-c-cam", ${J(cam(0.7, 560, 600, 900, 1000, W2, H2))}, { ...${J(cam(0.76, 520, 620, 900, 1000, W2, H2))}, duration: 10.3, ease: "sine.inOut" }, 5.72);
${testCardJs("t3", 1.9, tA, 14.7)}`;
  return scene("t3", "", html, js);
}

// ===================== SENTENCES =====================
// 1: an envoy rides out of the orda; from above, the road over the жайлау down to the қыстау
function s1() {
  const tA = at("s1", "s1_a");
  const PTS = [[1150, 470], [1010, 700], [1240, 1000], [920, 1400], [1160, 1800], [960, 2200], [1120, 2600]];
  const T0 = 0.5, T1 = 21.2;
  const segs = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  const scl = (i) => r3(1.1 - (0.26 * i) / (PTS.length - 1));
  let js = `
      tl.set("#s1-cam", { transformOrigin: "0 0", ...${J(cam(1.1, 960, 700, PTS[0][0], PTS[0][1], 2400, 2700))} }, 0);
      tl.set("#s1-rider", { transformOrigin: "200px 360px", x: ${PTS[0][0] - 200}, y: ${PTS[0][1] - 360}, scaleX: -0.5, scaleY: 0.5 }, 0);
      tl.fromTo("#s1-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#s1-spr", { y: 0 }, { y: -10, duration: 0.2, ease: "sine.inOut", repeat: ${Math.floor((T1 - T0) / 0.2)}, yoyo: true }, ${T0});`;
  let t = T0;
  segs.forEach((d, i) => {
    const dur = r3(((T1 - T0) * d) / tot), [x, y] = PTS[i + 1], dir = x > PTS[i][0] ? 1 : -1;
    js += `
      tl.set("#s1-rider", { scaleX: ${dir * 0.5} }, ${r3(t)});
      tl.to("#s1-rider", { x: ${x - 200}, y: ${y - 360}, duration: ${dur}, ease: "sine.inOut" }, ${r3(t)});
      tl.to("#s1-cam", { ...${J(cam(scl(i + 1), 960, 700, x, y, 2400, 2700))}, duration: ${dur}, ease: "sine.inOut" }, ${r3(t)});`;
    t += dur;
  });
  const html = `
    <div class="cam" id="s1-cam">
      ${img("s1-plate", "s15_plate.jpg", 2400, 2700)}
      <div class="lay" id="s1-rider" style="width:400px; height:400px;">${img("s1-spr", "s15_rider.png", 400, 400)}</div>
    </div>
${sentenceCard("s1", "1-сөйлем", "Абылай ханның сыртқы саясаттағы басты мақсаттарының бірі —", "Қазақ хандығының саяси дербестігі мен аумақтық тұтастығын сақтау.", "")}
    <div class="fill" id="s1-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>
    <div class="fill" id="s1-out" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  js += `
${sentenceCardJs("s1", 0.7, tA, 21.2)}
      tl.fromTo("#s1-out", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.in" }, 21.5);`;
  return scene("s1", "", html, js);
}

// 2: representatives of several auls in one council on the rise above their valley
function s2() {
  const tA = at("s2", "s2_a");
  const html = `
    <div class="cam" id="s2-cam">
      ${img("s2-plate", "s25_plate.jpg", 2400, 1350)}
      ${img("s2-council", "s25_council.png", 2400, 1350)}
      ${img("s2-spk", "s25_speaker.png", 2400, 1350)}
    </div>
${sentenceCard("s2", "2-сөйлем", "Ұлт-азаттық күрес дегеніміз —", "халықтың отарлық езгі мен шетелдік үстемдікке қарсы, ұлттық еркіндігі мен тәуелсіздігін қорғауға бағытталған күресі.", "")}
    <div class="fill" id="s2-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const js = `
      tl.set("#s2-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s2-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#s2-cam", ${J(cam(0.84, 960, 640, 1200, 900))}, { ...${J(cam(0.95, 900, 740, 800, 1120))}, duration: 21.6, ease: "sine.inOut" }, 0);
      // the elder speaks, turning from the valley to the circle
      tl.set("#s2-spk", { transformOrigin: "770px 1140px" }, 0);
      tl.fromTo("#s2-spk", { rotation: 0 }, { rotation: -2.2, duration: 1.1, ease: "sine.inOut", repeat: 15, yoyo: true }, 0.8);
${sentenceCardJs("s2", 0.8, tA, 21.0)}`;
  return scene("s2", "", html, js);
}

// 3: the children run out; the wind lifts a felt, one catches it and the others come to help
function s3() {
  const tA = at("s3", "s3_a");
  const kid = (n, fx, fy) => `<div class="lay" id="s3-k${n}" style="width:2400px; height:1350px; opacity:0; transform-origin:${fx}px ${fy}px;">${img("s3-c" + n, "s35_c" + n + ".png", 2400, 1350)}</div>`;
  const html = `
    <div class="cam" id="s3-cam">
      ${img("s3-plate", "s35_plate.jpg", 2400, 1350)}
      ${img("s3-wind", "s35_wind.png", 2400, 1350, " opacity:0;")}
      ${kid(3, 960, 1150)}
      ${kid(1, 1220, 1130)}
      ${kid(2, 1440, 1140)}
      <div class="lay" id="s3-fw" style="width:2400px; height:1350px; transform-origin:1200px 675px;">${img("s3-felt", "s35_felt.png", 2400, 1350, " transform-origin:1200px 675px;")}</div>
    </div>
${sentenceCard("s3", "3-сөйлем", "XVIII ғасырдағы батырлар туралы жырлардың тәрбиелік маңызы —", "жас ұрпақты ерлікке, отансүйгіштікке, ел бірлігін сақтауға және туған жерін қорғауға тәрбиелеу.", "")}`;
  // each child: [layer, appear, mid-spot offset, time at mid, run to final at, arrive]
  const door = (fx, fy) => ({ x: 490 - fx, y: 1066 - fy, scale: 0.8 });
  const run = (n, fx, fy, tIn, mid, tMid, tGo, tEnd) => `
      tl.set("#s3-k${n}", { ...${J(door(fx, fy))} }, 0);
      tl.to("#s3-k${n}", { opacity: 1, duration: 0.2 }, ${tIn});
      tl.to("#s3-k${n}", { x: ${mid[0]}, y: ${mid[1]}, scale: 0.95, duration: ${r3(tMid - tIn)}, ease: "sine.out" }, ${tIn});
      tl.to("#s3-k${n}", { x: 0, y: 0, scale: 1, duration: ${r3(tEnd - tGo)}, ease: "sine.inOut" }, ${tGo});
      tl.fromTo("#s3-c${n}", { y: 0 }, { y: -12, duration: 0.15, ease: "sine.inOut", repeat: ${Math.round((tMid - tIn) / 0.15)}, yoyo: true }, ${tIn});
      tl.fromTo("#s3-c${n}", { y: 0 }, { y: -12, duration: 0.15, ease: "sine.inOut", repeat: ${Math.round((tEnd - tGo) / 0.15)}, yoyo: true, immediateRender: false }, ${tGo});`;
  const gust = (t) => `
      tl.set("#s3-wind", { opacity: 0, x: -500 }, ${t});
      tl.to("#s3-wind", { opacity: 0.85, x: 0, duration: 0.7, ease: "power1.out" }, ${t});
      tl.to("#s3-wind", { opacity: 0, x: 500, duration: 0.7, ease: "power1.in" }, ${r3(t + 0.7)});`;
  const js = `
      tl.set("#s3-cam", { transformOrigin: "0 0" }, 0);
      tl.set("#s3-wind", { opacity: 0, x: -500 }, 0);
      // the felt lies on the yurt's roof
      tl.set("#s3-fw", { x: -510, y: 25, rotation: 30, scale: 0.55 }, 0);
      tl.fromTo("#s3-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.86, 960, 600, 1100, 820))}, duration: 22.4, ease: "sine.inOut" }, 0);
      // out of the door, still talking about the batyr
${run(1, 1220, 1130, 0.3, [-320, -5], 2.0, 3.4, 4.6)}
${run(3, 960, 1150, 0.8, [-240, 0], 2.6, 4.9, 6.4)}
${run(2, 1440, 1140, 1.3, [-640, 10], 3.0, 5.1, 6.8)}
      // a gust lifts the felt off the roof...
${gust(2.2)}
      tl.to("#s3-fw", { x: -250, y: 20, rotation: -18, scale: 0.82, duration: 1.0, ease: "power2.out" }, 2.6);
      tl.fromTo("#s3-felt", { skewX: 0 }, { skewX: 9, duration: 0.18, ease: "sine.inOut", repeat: 11, yoyo: true }, 2.6);
      // ...one of them catches it...
      tl.to("#s3-fw", { x: -10, y: 95, rotation: -8, scale: 0.9, duration: 1.0, ease: "power2.inOut" }, 3.6);
${gust(5.0)}
      tl.to("#s3-fw", { rotation: 5, duration: 0.7, ease: "sine.inOut" }, 4.6);
      tl.to("#s3-fw", { rotation: -3, duration: 0.7, ease: "sine.inOut" }, 5.3);
      // ...and the others run to hold the corners
      tl.to("#s3-fw", { x: 0, y: 65, rotation: 0, scale: 1.15, duration: 0.8, ease: "sine.inOut" }, 6.2);
      tl.fromTo("#s3-felt", { skewX: 0 }, { skewX: 2.5, duration: 0.6, ease: "sine.inOut", repeat: 23, yoyo: true, immediateRender: false }, 7.0);
${gust(10.5)}
${gust(16.0)}
${sentenceCardJs("s3", 0.8, tA, 21.9)}`;
  return scene("s3", "", html, js);
}

// ===================== ESSAY =====================
function essay() {
  const S = (id) => at("essay", id);
  const W2 = 2880, H2 = 1620;
  const bS = r3(S("e2a") - 0.35), cS = r3(S("e3a") - 0.35), c2S = r3(S("e3c") - 0.3), dS = r3(S("e4a") - 0.35);
  const d2S = r3(dS + 2.5), d3S = r3(dS + 5.0);
  const titleOut = r3(end("essay", "e_title") + 0.25);
  const html = `
    <div class="fill shot" id="e-a"><div class="cam" id="e-a-cam">${img("e-a-plate", "s15_plate.jpg", 2400, 2700)}</div></div>
    <div class="fill shot" id="e-b" style="opacity:0;"><div class="cam" id="e-b-cam">${img("e-b-plate", "t25_plate.jpg", 2400, 1350)}${img("e-b-crowd", "t25_crowd.png", 2400, 1350)}<div class="lay" id="e-b-hw" style="width:2400px; height:1350px; transform-origin:870px 1180px; transform:translate(${HERD_END.x}px, ${HERD_END.y}px) scale(${HERD_END.scale});">${img("e-b-herd", "t25_stand.png", 2400, 1350)}</div></div></div>
    <div class="fill shot" id="e-c" style="opacity:0;"><div class="cam" id="e-c-cam">${img("e-c-ext", "t15_ext.jpg", 2400, 1350)}${img("e-c-qing", "t15_qing.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-c2" style="opacity:0;"><div class="cam" id="e-c2-cam">${img("e-c2-plate", "t15_plate.jpg", W2, H2)}${img("e-c2-figs", "t15_figs.png", W2, H2)}</div></div>
    <div class="fill shot" id="e-d1" style="opacity:0;"><div class="cam" id="e-d1-cam">${img("e-d1-rein", "in5_rein.jpg", 2400, 1350)}${img("e-d1-hand", "in5_rein_hand.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-d2" style="opacity:0;"><div class="cam" id="e-d2-cam">${img("e-d2-bg", "in5_letter_bg.jpg", 2400, 1350)}${img("e-d2-lo", "in5_letter_lo.png", 2400, 1350)}${img("e-d2-up", "in5_letter_up.png", 2400, 1350)}${img("e-d2-hd", "in5_letter_hands.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-d3" style="opacity:0;"><div class="cam" id="e-d3-cam">${img("e-d3-plate", "e5_plate.jpg", 2400, 1350)}<div class="lay" id="e-d3-cw" style="width:2400px; height:1350px;">${img("e-d3-car", "e5_car.png", 2400, 1350)}</div></div></div>
    <img class="lay" data-layout-allow-overflow id="e-wipe1" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <img class="lay" data-layout-allow-overflow id="e-wipe2" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="card" id="e-title" style="left:220px; top:250px; width:1480px; height:330px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:80px; top:56px; width:1320px;">
        <div class="tag">Эссе</div>
        <p style="font-weight:800; font-size:54px; line-height:1.22; margin:14px 0 0;">«Ел тәуелсіздігін сақтауда қарулы күрес пен дипломатияның рөлі қандай?»</p>
      </div>
    </div>
    <div class="card" id="e-strip" style="left:190px; top:100px; width:1200px; height:150px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:29px; line-height:1.25;"><span style="font-family:'CaveatKZ'; font-size:38px; color:#7a3d26;">Эссе</span> · Ел тәуелсіздігін сақтауда қарулы күрес пен дипломатияның рөлі қандай?</div>
    </div>
    <div class="card etag" id="e-tag1" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Тезис</div></div>
    <div class="card etag" id="e-tag2" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="e-tag3" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="card etag" id="e-tag4" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Қорытынды</div></div>
    <div class="fill" id="e-in" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>
    <div class="fill" id="e-end" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>`;
  const css = `
  .etag { width: 300px; height: 118px; opacity: 0; }
  .etag .in { left: 0; right: 0; top: 30px; text-align: center; font-size: 50px; }
  #e-strip { opacity: 0; }`;
  const tag = (n, s, e) => `
      tl.fromTo("#e-tag${n}", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${r3(s)});
      tl.to("#e-tag${n}", { opacity: 0, duration: 0.25 }, ${r3(e)});`;
  const xfade = (from, to, t, d = 0.5) => `
      tl.fromTo("#${to}", { opacity: 0 }, { opacity: 1, duration: ${d}, ease: "sine.inOut" }, ${r3(t)});
      tl.to("#${from}", { opacity: 0, duration: 0.01 }, ${r3(t + d)});`;
  const wipe = (id, t) => `tl.fromTo("#${id}", { x: 1920 }, { x: -3800, duration: 1.1, ease: "power1.inOut" }, ${r3(t)});`;
  const js = `
      tl.set([".cam", "#e-d3-cw"], { transformOrigin: "0 0" }, 0);
      tl.set(["#e-wipe1", "#e-wipe2"], { x: 1920 }, 0);
      // A — the wide land from above: title, then the thesis
      tl.fromTo("#e-a-cam", ${J(cam(0.85, 960, 600, 1200, 1150, 2400, 2700))}, { ...${J(cam(0.9, 960, 600, 1150, 1350, 2400, 2700))}, duration: ${r3(bS + 0.2)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#e-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 0.6);
      tl.to("#e-title", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${titleOut});
      tl.fromTo("#e-strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(titleOut + 0.3)});
${tag(1, S("e1a") - 0.2, bS - 0.3)}
      // B — Syrym's struggle: the people gathered on the Zhaiyk
      ${wipe("e-wipe1", bS - 0.55)}
      tl.to("#e-a", { opacity: 0, duration: 0.01 }, ${bS}); tl.set("#e-b", { opacity: 1 }, ${bS});
      tl.fromTo("#e-b-cam", ${J(cam(0.86, 700, 640, 760, 1000))}, { ...${J(cam(0.98, 640, 720, 700, 990))}, duration: ${r3(cS - bS + 0.2)}, ease: "sine.inOut" }, ${bS});
${tag(2, bS + 0.3, cS - 0.3)}
      // C — Abylai's policy: a reception at another time and place
      ${wipe("e-wipe2", cS - 0.55)}
      tl.to("#e-b", { opacity: 0, duration: 0.01 }, ${cS}); tl.set("#e-c", { opacity: 1 }, ${cS});
      tl.fromTo("#e-c-cam", ${J(cam(0.82, 430, 640, 600, 1000))}, { ...${J(cam(0.95, 520, 640, 620, 1040))}, duration: ${r3(c2S - cS + 0.5)}, ease: "sine.inOut" }, ${cS});
${tag(3, cS + 0.3, dS - 0.3)}
${xfade("e-c", "e-c2", c2S, 0.6)}
      tl.fromTo("#e-c2-cam", ${J(cam(0.7, 760, 600, 1100, 950, W2, H2))}, { ...${J(cam(0.8, 900, 600, 1150, 900, W2, H2))}, duration: ${r3(dS - c2S + 0.5)}, ease: "sine.inOut" }, ${c2S});
      // D — conclusion: the rein and the letter once more, then the peaceful aul on the move
${xfade("e-c2", "e-d1", dS, 0.5)}
      tl.fromTo("#e-d1-cam", ${J(cam(0.9, 960, 560, 1150, 650))}, { ...${J(cam(0.96, 960, 560, 1150, 650))}, duration: 3.0, ease: "sine.inOut" }, ${dS});
      tl.set("#e-d1-hand", { transformOrigin: "1500px 700px" }, 0);
      tl.fromTo("#e-d1-hand", { rotation: 0, y: 0 }, { rotation: -2, y: -8, duration: 0.8, ease: "power2.out" }, ${r3(dS + 0.4)});
${xfade("e-d1", "e-d2", d2S, 0.5)}
      tl.fromTo("#e-d2-cam", ${J(cam(1.0, 760, 545, 1200, 675))}, { ...${J(cam(1.06, 760, 545, 1200, 675))}, duration: 3.0, ease: "sine.inOut" }, ${d2S});
${xfade("e-d2", "e-d3", d3S, 0.8)}
      tl.fromTo("#e-d3-cam", ${J(cam(1.12, 960, 640, 900, 1050))}, { scale: 0.802, x: 0, y: 0, duration: ${r3(60 - d3S)}, ease: "sine.inOut" }, ${d3S});
      tl.fromTo("#e-d3-cw", { x: 0 }, { x: 150, duration: ${r3(60 - d3S)}, ease: "none" }, ${d3S});
      tl.fromTo("#e-d3-car", { y: 0 }, { y: -5, duration: 0.32, ease: "sine.inOut", repeat: ${Math.floor((60 - d3S) / 0.32)}, yoyo: true }, ${d3S});
${tag(4, dS + 0.3, 58.7)}
      tl.to("#e-strip", { opacity: 0, duration: 0.4 }, 58.6);
      tl.fromTo("#e-end", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.in" }, 59.15);`;
  return scene("essay", css, html, js);
}
// ===================== CAPTIONS =====================
function captions() {
  const groups = [];
  for (const [sc, v] of Object.entries(T)) {
    const chunks = v.chunks;
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i];
      if (c.sub === null) continue;
      let e = c.end;
      // a group whose follower has no subtitle of its own lasts through it (the two-part year answer)
      if (chunks[i + 1] && chunks[i + 1].sub === null) e = chunks[i + 1].end;
      const s = SCENES[sc].start + SCENES[sc].vo + c.start;
      groups.push({ id: c.id, text: c.sub, s: r3(s - 0.05), d: r3(e - c.start + 0.25) });
    }
  }
  const html = groups
    .map((g, i) => `    <div class="cap clip" id="cap-${g.id}" data-start="${g.s}" data-duration="${g.d}" data-track-index="${i % 2}"><span class="ct" id="ct-${g.id}">${g.text}</span></div>`)
    .join("\n");
  const css = `
  #root { background: transparent; }
  .cap { position: absolute; left: 160px; right: 160px; bottom: 86px; text-align: center; }
  .ct { display: inline; font-weight: 700; font-size: 34px; line-height: 1.5; color: #2e2a3b; background: rgba(248, 242, 229, 0.88); padding: 6px 20px; border-radius: 14px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }`;
  const js = groups
    .map((g) => `      tl.fromTo("#ct-${g.id}", { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "power1.out" }, ${g.s});\n      tl.to("#ct-${g.id}", { opacity: 0, duration: 0.12, ease: "power1.in" }, ${r3(g.s + g.d - 0.13)});`)
    .join("\n");
  return scene("captions", css, html, js);
}

// ===================== SOUND BED =====================
function bed() {
  const cues = JSON.parse(readFileSync(join(ROOT, "assets/audio/cues.json"), "utf8"));
  const L = [];
  L.push(`      <audio id="music" class="clip" src="assets/audio/music_dombra.wav" data-start="0" data-duration="180" data-track-index="11" data-volume="1"></audio>`);
  L.push(`      <audio id="wind" class="clip" src="assets/audio/amb_wind.wav" data-start="0" data-duration="180" data-track-index="12" data-volume="1"></audio>`);
  L.push(`      <audio id="river" class="clip" src="assets/audio/amb_river.wav" data-start="0" data-duration="180" data-track-index="13" data-volume="1"></audio>`);
  L.push(`      <audio id="fire" class="clip" src="assets/audio/amb_fire.wav" data-start="0" data-duration="180" data-track-index="15" data-volume="1"></audio>`);
  L.push(`      <audio id="hooves" class="clip" src="assets/audio/amb_hooves.wav" data-start="0" data-duration="180" data-track-index="16" data-volume="1"></audio>`);
  cues.ping.forEach((t, i) => L.push(`      <audio id="ping-${i + 1}" class="clip" src="assets/audio/sfx_ping_${"abc"[i % 3]}.wav" data-start="${r3(t + F)}" data-duration="1.8" data-track-index="14" data-volume="0.45"></audio>`));
  cues.swish.forEach((t, i) => L.push(`      <audio id="swish-${i + 1}" class="clip" src="assets/audio/sfx_swish_${"ab"[i % 2]}.wav" data-start="${r3(t)}" data-duration="${i % 2 ? 1.1 : 0.9}" data-track-index="14" data-volume="0.7"></audio>`));
  return L.join("\n");
}

// ===================== ROOT =====================
function root() {
  const hosts = Object.entries(SCENES)
    .map(([id, s]) => `      <div id="${id}" class="clip" data-composition-id="${id}" data-composition-src="compositions/${id}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:1;"></div>`)
    .join("\n");
  const vo = Object.entries(SCENES)
    .map(([id, s]) => `      <audio id="vo-${id}" class="clip" src="assets/voice/vo_${id}.wav" data-start="${r3(s.start + s.vo)}" data-duration="${r3(T[id].duration)}" data-track-index="10" data-volume="1"></audio>`)
    .join("\n");
  return `<!doctype html>
<html lang="kk">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #d8c9a8; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; }
      .wipe { position: absolute; left: 0; top: -135px; width: 3800px; height: 1350px; z-index: 2; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="180" data-width="1920" data-height="1080">
${hosts}
${WIPES.map((t, i) => `      <img id="wipe-${i + 1}" class="clip wipe" data-layout-allow-overflow src="assets/art/wash_wipe.png" alt="" data-start="${t}" data-duration="1.2" data-track-index="2" />`).join("\n")}
      <img id="paper" class="clip" data-layout-allow-occlusion src="assets/art/paper_overlay.jpg" alt="" data-start="0" data-duration="180" data-track-index="3" style="position:absolute; left:0; top:0; width:1920px; height:1080px; mix-blend-mode:multiply; z-index:3; pointer-events:none;" />
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="180" data-track-index="4" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:4;"></div>
${vo}
${bed()}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
${WIPES.map((t, i) => `      tl.fromTo("#wipe-${i + 1}", { x: 1920 }, { x: -3800, duration: 1.15, ease: "power1.inOut" }, ${t});`).join("\n")}
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
}

const out = { intro, t1, t2, t3, s1, s2, s3, essay, captions };
for (const [k, fn] of Object.entries(out)) writeFileSync(join(ROOT, "compositions", k + ".html"), fn());
writeFileSync(join(ROOT, "index.html"), root());
console.log("wrote", Object.keys(out).length, "compositions + index.html");
