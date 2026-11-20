// Scaffold generator for 4-нұсқа: writes compositions/*.html and index.html from the narration timings.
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



const TIMELINE = (p, { left, top, width, y1 = null, y2 = null }) => `
    <div class="card" id="${p}-tl" style="left:${left}px; top:${top}px; width:${width}px; height:210px; opacity:0;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <svg class="lay" width="${width}" height="210" viewBox="0 0 ${width} 210" style="overflow:visible;">
        <path id="${p}-tll" d="M60,120 L${width - 60},120" pathLength="1" stroke="#2f6b98" stroke-width="10" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" />
        <path d="M60,100 L60,140 M${width - 60},100 L${width - 60},140" stroke="#3b3430" stroke-width="6" stroke-linecap="round" />
      </svg>
      <div class="tly" style="left:10px; top:140px;">${y1}</div>
      <div class="tly" style="left:${width - 110}px; top:140px;">${y2}</div>
      <div class="tlc" style="left:0; width:${width}px; top:26px;">Ақтабан шұбырынды</div>
    </div>`;
const TL_CSS = `
  .tly { position: absolute; width: 100px; text-align: center; font-family: 'CaveatKZ'; font-weight: 700; font-size: 46px; color: #3b3430; }
  .tlc { position: absolute; text-align: center; font-family: 'CaveatKZ'; font-weight: 700; font-size: 50px; line-height: 1; color: #7a3d26; }`;

// ===================== INTRO =====================
// dawn: a lone rider on a rise, feather grass moving in front
function intro() {
  const html = `
    <div class="cam" id="in-cam">${img("in-plate", "in4_plate.jpg", 2400, 1350)}${img("in-rider", "in4_rider.png", 2400, 1350)}</div>
    <div class="cam" id="in-fcam">${img("in-fg", "in4_fg.png", 2400, 1350, " transform-origin:1200px 1350px;")}</div>
    <div class="card" id="intro-title" style="left:1000px; top:150px; width:820px; height:350px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:60px; top:52px; width:700px;">
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:92px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:76px; line-height:1.1; color:#7a3d26; margin-top:6px;"><span class="iw">4-нұсқа</span></div>
      </div>
    </div>
    <div class="fill" id="in-out" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set(["#in-cam", "#in-fcam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#in-cam", ${J(cam(0.86, 700, 600, 900, 820))}, { ...${J(cam(0.95, 640, 600, 860, 800))}, duration: 5, ease: "sine.inOut" }, 0);
      tl.fromTo("#in-fcam", { scale: 0.86, x: -40, y: -80 }, { scale: 0.96, x: -150, y: -120, duration: 5, ease: "sine.inOut" }, 0);
      tl.fromTo("#in-fg", { skewX: 0 }, { skewX: 2.5, duration: 0.9, ease: "sine.inOut", repeat: 5, yoyo: true }, 0);
      tl.fromTo("#intro-title", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0.3);
      tl.fromTo("#intro-title .iw", { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.12 }, 0.45);
      tl.to("#intro-title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, 4.1);
      tl.fromTo("#in-out", { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power1.in" }, 4.6);`;
  return scene("intro", "", html, js);
}

// ===================== TEST 1 =====================
// Orenburg on the Zhaiyk; a trading caravan comes down to the crossing
function t1() {
  const tA = at("t1", "t1_a");
  const html = `
    <div class="cam" id="t1-cam">
      ${img("t1-plate", "t14_plate.jpg", 2400, 1350)}
      <div class="lay" id="t1-cw" style="width:2400px; height:1350px;">${img("t1-car", "t14_car.png", 2400, 1350)}</div>
    </div>
${testCard("t1", "1-тест", "XVIII ғасырда Ресейдің Кіші жүзбен саяси және сауда байланысының орталығына айналған бекініс қала қайсы?", ["Түркістан", "Орынбор", "Сарайшық", "Сауран"], 1)}
    <div class="fill" id="t1-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const js = `
      tl.set(["#t1-cam", "#t1-cw"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t1-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#t1-cam", ${J(cam(0.86, 760, 600, 900, 760))}, { ...${J(cam(0.95, 560, 600, 760, 760))}, duration: 16, ease: "sine.inOut" }, 0);
      tl.fromTo("#t1-cw", { x: 0 }, { x: -260, y: -30, duration: 16, ease: "none" }, 0);
      tl.fromTo("#t1-car", { y: 0 }, { y: -5, duration: 0.3, ease: "sine.inOut", repeat: 53, yoyo: true }, 0);
${testCardJs("t1", 1.6, tA, 14.7)}`;
  return scene("t1", "", html, js);
}

// ===================== TEST 2 =====================
// «Ақтабан шұбырынды»: the long column walking to the lake in the dust; on the answer the years appear
function t2() {
  const tA = at("t2", "t2_a");
  const html = `
    <div class="cam" id="t2-cam">
      ${img("t2-plate", "t24_plate.jpg", 2400, 1350)}
      ${img("t2-col", "t24_col.png", 2400, 1350)}
      ${img("t2-dust", "t24_dust.png", 2400, 1350)}
    </div>
${TIMELINE("t2", { left: 110, top: 110, width: 660, y1: "1723", y2: "1727" })}
${testCard("t2", "2-тест", "«Ақтабан шұбырынды, Алқакөл сұлама» оқиғасы қай жылдары болды?", ["1680–1684 жылдар", "1723–1727 жылдар", "1756–1758 жылдар", "1783–1797 жылдар"], 1)}`;
  const js = `
      tl.set("#t2-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t2-cam", ${J(cam(0.92, 700, 660, 700, 880))}, { ...${J(cam(0.84, 760, 600, 1000, 820))}, duration: 16, ease: "sine.inOut" }, 0);
      tl.fromTo("#t2-col", { x: 0 }, { x: 70, duration: 16, ease: "none" }, 0);
      tl.fromTo("#t2-dust", { x: -60, opacity: 0.75 }, { x: 160, opacity: 1, duration: 16, ease: "none" }, 0);
      // on the answer: the span of years
      tl.fromTo("#t2-tl", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(tA - 0.1)});
      tl.fromTo("#t2-tll", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.1, ease: "power2.inOut" }, ${r3(tA + 0.2)});
      tl.to("#t2-tl", { opacity: 0, duration: 0.3 }, 14.7);
${testCardJs("t2", 1.8, tA, 14.7)}`;
  return scene("t2", TL_CSS, html, js);
}

// ===================== TEST 3 =====================
// Töle bi hears a dispute and raises his hand to give judgement
function t3() {
  const tA = at("t3", "t3_a");
  const W2 = 2880, H2 = 1620;
  const html = `
    <div class="cam" id="t3-cam">
      ${img("t3-plate", "t34_plate.jpg", W2, H2)}
      ${img("t3-bi", "t34_bi.png", W2, H2)}
      ${img("t3-men", "t34_men.png", W2, H2)}
    </div>
${testCard("t3", "3-тест", "XVIII ғасырда Ұлы жүздің атақты биі кім болды?", ["Қазыбек би", "Әйтеке би", "Төле би", "Абылай хан"], 2)}
    <div class="fill" id="t3-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const js = `
      tl.set("#t3-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t3-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#t3-cam", ${J(cam(0.7, 620, 600, 900, 1000, W2, H2))}, { ...${J(cam(0.76, 560, 620, 860, 1000, W2, H2))}, duration: 16, ease: "sine.inOut" }, 0);
      tl.set("#t3-men", { transformOrigin: "200px 1500px" }, 0);
      tl.fromTo("#t3-men", { rotation: 0 }, { rotation: 1.2, duration: 0.8, ease: "sine.inOut", repeat: 7, yoyo: true }, 0.4);
      tl.set("#t3-bi", { transformOrigin: "960px 1345px" }, 0);
      tl.fromTo("#t3-bi", { scale: 1 }, { scale: 1.012, duration: 1.6, ease: "sine.inOut", repeat: 9, yoyo: true }, 0);
${testCardJs("t3", 1.9, tA, 14.7)}`;
  return scene("t3", "", html, js);
}

// ===================== SENTENCES =====================
// 1: Anyrakai — the riders sweep forward under their standards
function s1() {
  const tA = at("s1", "s1_a");
  const html = `
    <div class="cam" id="s1-cam">
      ${img("s1-plate", "s14_plate.jpg", 2400, 1350)}
      <div class="lay" id="s1-rw" style="width:2400px; height:1350px;">${img("s1-dust", "s14_dust.png", 2400, 1350)}${img("s1-riders", "s14_riders.png", 2400, 1350)}</div>
      ${img("s1-fg", "s14_fg.png", 2400, 1350)}
    </div>
${sentenceCard("s1", "1-сөйлем", "Аңырақай шайқасында", "қазақ жасақтары жоңғар әскерін талқандап, халықтың азаттыққа деген сенімін нығайтты.", "")}
    <div class="fill" id="s1-out" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set(["#s1-cam", "#s1-rw"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s1-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.9, 900, 700, 1150, 950))}, duration: 22, ease: "sine.inOut" }, 0);
      tl.fromTo("#s1-rw", { x: -120 }, { x: 700, duration: 21.5, ease: "none" }, 0);
      tl.fromTo("#s1-riders", { y: 0 }, { y: -12, duration: 0.18, ease: "sine.inOut", repeat: 119, yoyo: true }, 0);
      tl.fromTo("#s1-dust", { opacity: 0.6, x: 0 }, { opacity: 1, x: -120, duration: 21.5, ease: "none" }, 0);
${sentenceCardJs("s1", 0.7, tA, 21.2)}
      tl.fromTo("#s1-out", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.in" }, 21.5);`;
  return scene("s1", "", html, js);
}

// 2: the map — routes north across the Zhaiyk, the fort chain along it, the routes cut
function s2() {
  const tA = at("s2", "s2_a");
  const lab = (t, x, y, sz = 48, rot = 0) => `<div class="mlab" style="left:${x}px; top:${y}px; font-size:${sz}px; transform:rotate(${rot}deg);">${t}</div>`;
  const html = `
    <div class="cam" id="s2-cam">
      ${img("s2-map", "s24_map.jpg", 2400, 1350)}
      ${img("s2-routes", "s24_routes.png", 2400, 1350, " opacity:0;")}
      ${img("s2-forts", "s24_forts.png", 2400, 1350, " opacity:0; transform-origin:1100px 680px;")}
      ${img("s2-cut", "s24_cut.png", 2400, 1350, " opacity:0;")}
      ${lab("Жайық", 330, 880, 54, -62)}
      ${lab("Елек", 1090, 820, 44, 40)}
      ${lab("Каспий теңізі", 40, 1180, 50)}
      ${lab("Арал теңізі", 1960, 1020, 46)}
      ${lab("Орынбор", 900, 560, 48)}
      ${lab("жазғы жайылым", 1700, 610, 46)}
      ${lab("қысқы қоныс", 1700, 1060, 46)}
    </div>
${sentenceCard("s2", "2-сөйлем", "Әскери бекіністер мен шептердің салынуы", "қазақтардың маусымдық көші-қон жолдарын тарылтып, жайылым тапшылығын", "күшейтті.")}
    <div class="fill" id="s2-in" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const css = `
  .mlab { position: absolute; font-family: 'CaveatKZ'; font-weight: 700; color: #3f2c20; white-space: nowrap; line-height: 1; }`;
  const js = `
      tl.set("#s2-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s2-in", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.fromTo("#s2-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.9, 960, 640, 1150, 760))}, duration: 21.6, ease: "sine.inOut" }, 0);
      // the old routes north to summer pasture
      tl.fromTo("#s2-routes", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "power2.out" }, 0.5);
      // the forts go up along the river
      tl.fromTo("#s2-forts", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.6)" }, 2.0);
      // the routes are cut and turned back
      tl.to("#s2-routes", { opacity: 0.35, duration: 0.6, ease: "power1.out" }, ${r3(tA)});
      tl.fromTo("#s2-cut", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, ${r3(tA + 0.1)});
${sentenceCardJs("s2", 0.8, tA, 21.0)}`;
  return scene("s2", css, html, js);
}

// 3: the three biys together above the camps of the three zhuz
function s3() {
  const tA = at("s3", "s3_a");
  const html = `
    <div class="cam" id="s3-cam">
      ${img("s3-plate", "s34_plate.jpg", 2400, 1350)}
      ${img("s3-crowd", "s34_crowd.png", 2400, 1350)}
      ${img("s3-biys", "s34_biys.png", 2400, 1350)}
    </div>
${sentenceCard("s3", "3-сөйлем", "Төле, Қазыбек және Әйтеке билер", "жүздер арасындағы дауларды әділ шешіп, халықтың бірлігін нығайтуға", "үлес қосты.")}`;
  const js = `
      tl.set("#s3-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s3-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.95, 900, 760, 800, 1150))}, duration: 22.4, ease: "sine.inOut" }, 0);
      tl.set("#s3-biys", { transformOrigin: "790px 1250px" }, 0);
      tl.fromTo("#s3-biys", { scale: 1 }, { scale: 1.01, duration: 1.8, ease: "sine.inOut", repeat: 11, yoyo: true }, 0);
${sentenceCardJs("s3", 0.8, tA, 21.9)}`;
  return scene("s3", "", html, js);
}

// ===================== ESSAY =====================
function essay() {
  const S = (id) => at("essay", id);
  const bS = r3(S("e2a") - 0.35), b2S = r3(S("e2b") - 0.3), cS = r3(S("e3a") - 0.35), c2S = r3(S("e3b") - 0.35), dS = r3(S("e4a") - 0.35);
  const d2S = r3(dS + 6.5);
  const trace = r3(S("e2a") + 3.1);
  const titleOut = r3(end("essay", "e_title") + 0.25);
  const html = `
    <div class="fill shot" id="e-a"><div class="cam" id="e-a-cam">${img("e-a-plate", "pano_plate.jpg", 3600, 1350)}${img("e-a-mid", "pano_mid.png", 3600, 1350)}${img("e-a-herd", "e_herders.png", 3600, 1350)}${img("e-a-fg", "pano_fg.png", 3600, 1350)}</div></div>
    <div class="fill shot" id="e-b" style="opacity:0;"><div class="cam" id="e-b-cam">${img("e-b-plate", "t13_plate.jpg", 2400, 1350)}<svg class="lay" width="2400" height="1350" viewBox="0 0 2400 1350"><path id="e-b-line" d="M0,628 C430,628 820,650 1320,692 C1600,716 1800,746 1900,762" pathLength="1" stroke="#e3a14a" stroke-width="40" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" /></svg>${img("e-b-tower", "t13_tower.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-b2" style="opacity:0;"><div class="cam" id="e-b2-cam">${img("e-b2-plate", "s13_plate.jpg", 2400, 1350)}<div class="lay" id="e-b2-cw" style="width:2400px; height:1350px;">${img("e-b2-car", "s13_caravan.png", 2400, 1350)}</div></div></div>
    <div class="fill shot" id="e-c" style="opacity:0;"><div class="cam" id="e-c-cam">${img("e-c-plate", "s2_plate.jpg", 2400, 1350)}${img("e-c-herd", "s2_herd.png", 2400, 1350)}</div><div class="cam" id="e-c-fcam">${img("e-c-fg", "s2_fg.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-c2" style="opacity:0;"><div class="cam" id="e-c2-cam">${img("e-c2-plate", "ink_riders.jpg", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-d" style="opacity:0;"><div class="cam" id="e-d-cam">${img("e-d-plate", "e_hard_plate.jpg", 2400, 1350)}${img("e-d-mid", "e_hard_mid.png", 2400, 1350)}</div></div>
    <div class="fill shot" id="e-d2" style="opacity:0;"><div class="cam" id="e-d2-cam">${img("e-d2-plate", "in4_plate.jpg", 2400, 1350)}${img("e-d2-rider", "in4_rider.png", 2400, 1350)}${img("e-d2-fg", "in4_fg.png", 2400, 1350)}</div></div>
    <img class="lay" data-layout-allow-overflow id="e-wipe1" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <img class="lay" data-layout-allow-overflow id="e-wipe2" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="card" id="e-title" style="left:220px; top:250px; width:1480px; height:330px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:80px; top:56px; width:1320px;">
        <div class="tag">Эссе</div>
        <p style="font-weight:800; font-size:52px; line-height:1.22; margin:14px 0 0;">«Патша үкіметінің отарлық саясаты қазақтардың дәстүрлі шаруашылығына қалай әсер етті?»</p>
      </div>
    </div>
    <div class="card" id="e-strip" style="left:190px; top:100px; width:1200px; height:150px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:29px; line-height:1.25;"><span style="font-family:'CaveatKZ'; font-size:38px; color:#7a3d26;">Эссе</span> · Патша үкіметінің отарлық саясаты қазақтардың дәстүрлі шаруашылығына қалай әсер етті?</div>
    </div>
    <div class="card etag" id="e-tag1" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Тезис</div></div>
    <div class="card etag" id="e-tag2" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="e-tag3" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="card etag" id="e-tag4" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Қорытынды</div></div>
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
      tl.set([".cam", "#e-b2-cw"], { transformOrigin: "0 0" }, 0);
      tl.set(["#e-wipe1", "#e-wipe2"], { x: 1920 }, 0);
      // A — herders and their flocks on the Zhaiyk: title, then the thesis
      tl.fromTo("#e-a-cam", ${J(cam(0.86, 960, 560, 2950, 1000, 3600))}, { ...${J(cam(0.95, 960, 560, 3060, 1010, 3600))}, duration: ${r3(bS + 0.2)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#e-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 0.6);
      tl.to("#e-title", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${titleOut});
      tl.fromTo("#e-strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(titleOut + 0.3)});
${tag(1, S("e1a") - 0.2, bS - 0.3)}
      // B — 1-дәлел: from one watchtower out along the chain of forts; the line is traced
      ${wipe("e-wipe1", bS - 0.55)}
      tl.to("#e-a", { opacity: 0, duration: 0.01 }, ${bS}); tl.set("#e-b", { opacity: 1 }, ${bS});
      tl.set("#e-b-cam", ${J(cam(2.3, 960, 620, 1975, 560))}, 0);
      tl.to("#e-b-cam", { scale: 0.802, x: 0, y: 0, duration: 3.8, ease: "power2.inOut" }, ${r3(bS + 0.1)});
      tl.to("#e-b-cam", { ...${J(cam(0.86, 600, 560, 760, 700))}, duration: ${r3(b2S - bS - 3.4)}, ease: "sine.inOut" }, ${r3(bS + 3.9)});
      tl.set("#e-b-line", { opacity: 0.6 }, ${trace});
      tl.fromTo("#e-b-line", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.3, ease: "power2.inOut" }, ${trace});
${tag(2, bS + 0.3, cS - 0.3)}
      // "кедергі келтірді": the caravan is turned off its old route at the line
${xfade("e-b", "e-b2", b2S, 0.45)}
      tl.fromTo("#e-b2-cam", ${J(cam(0.86, 960, 640, 1100, 1000))}, { ...${J(cam(0.9, 960, 640, 1150, 960))}, duration: ${r3(cS - b2S)}, ease: "sine.inOut" }, ${b2S});
      tl.set("#e-b2-cw", { transformOrigin: "700px 1200px" }, 0);
      tl.fromTo("#e-b2-cw", { x: 100, y: -20, scale: 1 }, { x: 560, y: -120, scale: 0.92, duration: 2.6, ease: "sine.out" }, ${b2S});
      tl.to("#e-b2-cw", { x: 660, y: -320, scale: 0.7, duration: ${r3(cS - b2S - 2.6)}, ease: "sine.inOut" }, ${r3(b2S + 2.6)});
      tl.fromTo("#e-b2-car", { y: 0 }, { y: -6, duration: 0.3, ease: "sine.inOut", repeat: ${Math.floor((cS - b2S) / 0.3)}, yoyo: true }, ${b2S});
      // C — 2-дәлел: the guarded Zhaiyk crossing, then the riders of Syrym's revolt
      ${wipe("e-wipe2", cS - 0.55)}
      tl.to("#e-b2", { opacity: 0, duration: 0.01 }, ${cS}); tl.set("#e-c", { opacity: 1 }, ${cS});
      tl.fromTo("#e-c-cam", ${J(cam(0.9, 960, 560, 1500, 860))}, { ...${J(cam(1.0, 960, 640, 1300, 1080))}, duration: ${r3(c2S - cS + 0.5)}, ease: "sine.inOut" }, ${cS});
      tl.fromTo("#e-c-fcam", { scale: 0.9, x: -60, y: -60 }, { scale: 0.98, x: -380, y: -110, duration: ${r3(c2S - cS + 0.5)}, ease: "sine.inOut" }, ${cS});
${tag(3, cS + 0.3, dS - 0.3)}
${xfade("e-c", "e-c2", c2S, 0.5)}
      tl.fromTo("#e-c2-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.93, 900, 700, 960, 1010))}, duration: ${r3(dS - c2S + 0.6)}, ease: "sine.inOut" }, ${c2S});
      // D — conclusion: the aul grown poor; then the lone rider at dawn again
${xfade("e-c2", "e-d", dS, 0.6)}
      tl.fromTo("#e-d-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.9, 960, 620, 1200, 820))}, duration: ${r3(d2S - dS + 0.8)}, ease: "sine.inOut" }, ${dS});
${xfade("e-d", "e-d2", d2S, 0.8)}
      tl.fromTo("#e-d2-cam", ${J(cam(0.86, 700, 600, 900, 820))}, { ...${J(cam(0.95, 640, 600, 860, 800))}, duration: ${r3(60 - d2S)}, ease: "sine.inOut" }, ${d2S});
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
