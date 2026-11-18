// Scaffold generator: writes compositions/*.html and index.html from the narration timings.
// It was used once to lay the film out; the HTML it writes is the source of truth afterwards.
// Usage: node tools/gen.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spline } from "../art/kit.mjs";
import { RIVER_PTS } from "../art/scenes/rivermap.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(readFileSync(join(ROOT, "assets/voice/timings.json"), "utf8"));
const FONTS = readFileSync(join(ROOT, "assets/fonts/fonts.css"), "utf8").trim();

// scene slots on the root timeline and where the narration starts inside each
export const SCENES = {
  intro: { start: 0, dur: 5, vo: 1.0 },
  t1: { start: 5, dur: 16, vo: 0.9 },
  t2: { start: 21, dur: 16, vo: 1.1 },
  t3: { start: 37, dur: 16, vo: 2.2 },
  s1: { start: 53, dur: 22, vo: 1.4 },
  s2: { start: 75, dur: 22, vo: 1.4 },
  s3: { start: 97, dur: 23, vo: 2.4 },
  essay: { start: 120, dur: 60, vo: 1.0 },
};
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
function intro() {
  const RIVER = spline(RIVER_PTS);
  const html = `
    <div class="fill" id="intro-mapwrap">
      <div class="cam" id="intro-mapcam">
        ${img("intro-map", "map_plate.jpg", 2400, 1350)}
        <svg class="lay" width="2400" height="1350" viewBox="0 0 2400 1350">
          <defs>
            <filter id="intro-soft"><feGaussianBlur stdDeviation="14" /></filter>
            <mask id="intro-rmask" maskUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1350">
              <path id="intro-rpath" d="${RIVER}" pathLength="1" stroke="#fff" stroke-width="260" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" filter="url(#intro-soft)" />
            </mask>
          </defs>
          <circle id="intro-drop" cx="780" cy="100" r="90" fill="#4f8fbf" opacity="0" filter="url(#intro-soft)" />
          <image href="assets/art/map_river.png" x="0" y="0" width="2400" height="1350" mask="url(#intro-rmask)" />
        </svg>
      </div>
    </div>
    <div class="fill" id="intro-ordawrap" style="opacity:0;">
      <div class="cam" id="intro-ordacam">
        ${img("intro-orda", "orda_plate.jpg", 2400, 1350)}
        ${img("intro-ordamid", "orda_mid.png", 2400, 1350)}
      </div>
      <div class="cam" id="intro-fgcam">${img("intro-ordafg", "orda_fg.png", 2400, 1350)}</div>
    </div>
    <div id="intro-title" style="position:absolute; left:200px; top:300px; width:900px;">
      <div style="font-family:'CaveatKZ'; font-weight:700; font-size:132px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
      <div style="font-family:'CaveatKZ'; font-weight:700; font-size:92px; line-height:1.1; color:#7a3d26; margin-top:6px;"><span class="iw">1-нұсқа</span></div>
    </div>
    <div class="fill" id="intro-dip" data-layout-allow-occlusion style="background:#2a1a10; opacity:0;"></div>`;
  const map0 = cam(0.802, 0, 0, 0, 0), map1 = cam(0.86, 960, 540, 1150, 640), map2 = cam(1.35, 960, 540, 1060, 790), map3 = cam(1.8, 960, 560, 1440, 1095), map4 = cam(3.2, 960, 560, 1440, 1095);
  const o0 = cam(0.802, 0, 0, 0, 0), o1 = cam(1.2, 1180, 600, 1719, 930), o2 = cam(6.5, 960, 540, 1719, 958);
  const f0 = cam(0.84, 0, -20, 0, 0), f1 = cam(1.5, 960, 700, 1719, 930), f2 = cam(9, 960, 540, 1719, 958);
  const js = `
      tl.set("#intro-mapcam", { transformOrigin: "0 0", ...${J(map0)} }, 0);
      tl.set(["#intro-ordacam", "#intro-fgcam"], { transformOrigin: "0 0" }, 0);
      tl.set("#intro-ordacam", ${J(o0)}, 0);
      tl.set("#intro-fgcam", ${J(f0)}, 0);
      // blue paint lands and spreads into the Zhaiyk meander
      tl.fromTo("#intro-drop", { attr: { r: 10 }, opacity: 0.9 }, { attr: { r: 150 }, opacity: 0, duration: 1.1, ease: "power2.out" }, 0.12);
      tl.set("#intro-rpath", { opacity: 1 }, 0.2);
      tl.fromTo("#intro-rpath", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 2.1, ease: "power1.inOut" }, 0.2);
      // title, word by word
      tl.fromTo("#intro-title .iw", { opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.2, ease: "power2.out", stagger: 0.12 }, 0.4);
      tl.to("#intro-title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, 3.15);
      // camera follows the river down to the orda
      tl.to("#intro-mapcam", { ...${J(map1)}, duration: 1.9, ease: "sine.inOut" }, 0.1);
      tl.to("#intro-mapcam", { ...${J(map2)}, duration: 0.8, ease: "power2.in" }, 2.0);
      tl.to("#intro-mapcam", { ...${J(map3)}, duration: 0.8, ease: "power2.out" }, 2.8);
      tl.to("#intro-mapcam", { ...${J(map4)}, duration: 0.45, ease: "power2.in" }, 3.6);
      tl.fromTo("#intro-ordawrap", { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power1.inOut" }, 3.55);
      tl.to("#intro-mapwrap", { opacity: 0, duration: 0.3 }, 3.85);
      // push to the khan's door
      tl.to("#intro-ordacam", { ...${J(o1)}, duration: 0.6, ease: "power2.out" }, 3.75);
      tl.to("#intro-fgcam", { ...${J(f1)}, duration: 0.6, ease: "power2.out" }, 3.75);
      tl.to("#intro-ordacam", { ...${J(o2)}, duration: 0.62, ease: "power3.in" }, 4.36);
      tl.to("#intro-fgcam", { ...${J(f2)}, duration: 0.5, ease: "power3.in" }, 4.36);
      tl.fromTo("#intro-dip", { opacity: 0 }, { opacity: 0.9, duration: 0.25, ease: "power2.in" }, 4.74);`;
  return scene("intro", "", html, js);
}

// ===================== TEST 1 =====================
function t1() {
  const tA = at("t1", "t1_a");
  const c0 = cam(1.45, 470, 600, 968, 942, 2880, 1620), c1 = cam(1.5, 470, 600, 968, 942, 2880, 1620), c2 = cam(1.0, 470, 400, 1250, 530, 2880, 1620), c3 = cam(1.04, 470, 400, 1250, 530, 2880, 1620), c4 = cam(50, 960, 540, 1025, 908, 2880, 1620);
  const html = `
    <div class="cam" id="t1-cam">
      ${img("t1-plate", "t1_plate.jpg", 2880, 1620)}
      ${img("t1-figs", "t1_figs.png", 2880, 1620)}
    </div>
${testCard("t1", "1-тест", "1731 жылы Ресей бодандығын қабылдауға ант берген Кіші жүз ханы кім?", ["Абылай хан", "Әбілқайыр хан", "Әбілмәмбет хан", "Нұралы хан"], 1)}
    <div class="fill" id="t1-dip" data-layout-allow-occlusion style="background:#2a1a10;"></div>
    <div class="fill" id="t1-paper" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set("#t1-cam", { transformOrigin: "0 0", ...${J(c0)} }, 0);
      tl.fromTo("#t1-dip", { opacity: 0.9 }, { opacity: 0, duration: 0.5, ease: "power2.out" }, 0);
      tl.to("#t1-cam", { ...${J(c1)}, duration: ${r3(tA - 0.1)}, ease: "sine.inOut" }, 0);
      // on the answer the camera rises from the khan's hand to his face
      tl.to("#t1-cam", { ...${J(c2)}, duration: 1.45, ease: "power2.inOut" }, ${tA});
      tl.to("#t1-cam", { ...${J(c3)}, duration: ${r3(14.95 - tA - 1.45)}, ease: "sine.inOut" }, ${r3(tA + 1.45)});
      // into the paper of the letter
      tl.to("#t1-cam", { ...${J(c4)}, duration: 1.0, ease: "power3.in" }, 14.95);
      tl.fromTo("#t1-paper", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.in" }, 15.66);
${testCardJs("t1", 0.45, tA, 14.8)}`;
  return scene("t1", "", html, js);
}

// ===================== TEST 2 =====================
function t2() {
  const tQ = at("t2", "t2_q"), tA1 = at("t2", "t2_a1"), tA2 = at("t2", "t2_a2");
  const html = `
    <div class="cam" id="t2-cam">${img("t2-plate", "t2_plate.jpg", 2400, 1350)}</div>
    <svg class="lay" id="t2-svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="overflow:visible;">
      <defs><filter id="t2-rough"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="4" /><feDisplacementMap in="SourceGraphic" scale="4" /></filter></defs>
      <rect id="t2-span" x="130" y="540" width="630" height="40" rx="16" fill="#4f8fbf" opacity="0" />
      <path id="t2-trace" d="M100,560 C300,556 560,566 790,558" pathLength="1" stroke="#2f6b98" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" filter="url(#t2-rough)" />
      <g id="t2-ticks" stroke="#2f6b98" stroke-width="7" stroke-linecap="round" opacity="0"><path d="M130,536 L130,584" /><path d="M760,534 L760,582" /><path d="M340,546 L340,572" /><path d="M550,546 L550,572" /></g>
      <line id="t2-string" x1="100" y1="560" x2="790" y2="558" stroke="#2f6b98" stroke-width="9" stroke-linecap="round" opacity="0" />
    </svg>
    <div class="yr" id="t2-y1" style="left:50px;">1783</div>
    <div class="yr" id="t2-y2" style="left:680px;">1797</div>
${testCard("t2", "2-тест", "Сырым Датұлы бастаған көтеріліс қай жылдары болды?", ["1723–1727 жылдар", "1773–1775 жылдар", "1783–1797 жылдар", "1836–1838 жылдар"], 2)}
    <div class="fill" id="t2-paper" data-layout-allow-occlusion style="background:#f3e9d4;"></div>
    <div class="fill" id="t2-dark" data-layout-allow-occlusion style="background:#4a3020; opacity:0;"></div>
    <svg class="lay" id="t2-svg2" width="1920" height="1080" viewBox="0 0 1920 1080"><line id="t2-string2" x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="5" stroke-linecap="round" opacity="0" /></svg>`;
  const css = `
  .yr { position: absolute; top: 440px; width: 160px; text-align: center; font-family: 'CaveatKZ'; font-weight: 700; font-size: 80px; line-height: 1; color: #2f6b98; clip-path: inset(0% 100% 0% 0%); }`;
  const js = `
      tl.set("#t2-cam", { transformOrigin: "0 0", scale: 0.85, x: 0, y: -30 }, 0);
      tl.fromTo("#t2-paper", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power1.out" }, 0);
      tl.to("#t2-cam", { x: -110, duration: 16, ease: "none" }, 0);
      // an ink trace runs across the paper and becomes a timeline
      tl.set("#t2-trace", { opacity: 1 }, 0.55);
      tl.fromTo("#t2-trace", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.1, ease: "power2.inOut" }, 0.55);
      tl.fromTo("#t2-ticks", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.5);
      // the answer: the two years are written at the two ends of the line
      tl.fromTo("#t2-y1", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power1.out" }, ${tA1});
      tl.fromTo("#t2-y2", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "power1.out" }, ${tA2});
      tl.fromTo("#t2-span", { opacity: 0, attr: { width: 0 } }, { opacity: 0.28, attr: { width: 700 }, duration: 0.6, ease: "power2.out" }, ${r3(tA2 + 0.1)});
${testCardJs("t2", 0.6, tA1, 14.5)}
      // the line tightens into a dombra string
      tl.to(["#t2-y1", "#t2-y2", "#t2-span", "#t2-ticks"], { opacity: 0, duration: 0.3 }, 14.7);
      tl.set("#t2-string", { opacity: 1 }, 14.95);
      tl.set("#t2-trace", { opacity: 0 }, 14.95);
      tl.to("#t2-string", { attr: { x1: -20, x2: 1940, y1: 516, y2: 516 }, duration: 0.6, ease: "power2.inOut" }, 14.95);
      tl.fromTo("#t2-dark", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 15.25);
      tl.fromTo("#t2-string2", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 15.55);
      tl.to("#t2-string", { opacity: 0, duration: 0.4 }, 15.55);`;
  return scene("t2", css, html, js);
}

// ===================== TEST 3 =====================
function t3() {
  const tA = at("t3", "t3_a");
  const z0 = cam(0.95, 520, 600, 800, 1000, 2880, 1620), z1 = { scale: 0.668, x: 0, y: 0 }, z2 = cam(0.7, 520, 380, 860, 560, 2880, 1620);
  const html = `
    <div class="fill" id="t3-closewrap">
      <div class="cam" id="t3-closecam">${img("t3-close", "t3_close.jpg", 2400, 1350)}</div>
      <svg class="lay" width="1920" height="1080" viewBox="0 0 1920 1080">
        <line x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="5" />
        <line id="t3-v1" x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="4" opacity="0.5" />
        <line id="t3-v2" x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="4" opacity="0.5" />
      </svg>
    </div>
    <div class="fill" id="t3-inwrap" style="opacity:0;">
      <div class="cam" id="t3-cam">
        ${img("t3-plate", "t3_plate.jpg", 2880, 1620)}
        ${img("t3-figs", "t3_figs.png", 2880, 1620)}
      </div>
    </div>
${testCard("t3", "3-тест", "Абылай ханның кеңесшісі болған жырау кім?", ["Бұқар жырау", "Махамбет Өтемісұлы", "Абай Құнанбайұлы", "Шоқан Уәлиханов"], 0)}`;
  const js = `
      tl.set("#t3-closecam", { transformOrigin: "0 0", scale: 0.802, x: 0, y: 0 }, 0);
      tl.set("#t3-cam", { transformOrigin: "0 0", ...${J(z0)} }, 0);
      // the string is plucked and rings
      tl.fromTo("#t3-v1", { attr: { y1: 523, y2: 523 } }, { attr: { y1: 516, y2: 516 }, duration: 1.6, ease: "power2.out" }, 0.3);
      tl.fromTo("#t3-v2", { attr: { y1: 509, y2: 509 } }, { attr: { y1: 516, y2: 516 }, duration: 1.6, ease: "power2.out" }, 0.3);
      // pull back from the dombra to the zhyrau and the khan
      tl.to("#t3-closecam", { scale: 0.62, x: 330, y: 160, duration: 1.0, ease: "power2.in" }, 1.6);
      tl.to("#t3-closewrap", { opacity: 0, duration: 0.6, ease: "power1.inOut" }, 1.9);
      tl.fromTo("#t3-inwrap", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 1.9);
      tl.to("#t3-cam", { ...${J(z1)}, duration: 2.0, ease: "power2.out" }, 1.9);
      tl.to("#t3-cam", { ...${J(z2)}, duration: 11.5, ease: "sine.inOut" }, 3.95);
${testCardJs("t3", 2.4, tA, 14.6)}`;
  return scene("t3", "", html, js);
}

// ===================== SENTENCES =====================
function s1() {
  const tA = at("s1", "s1_a");
  const html = `
    <div class="cam" id="s1-pcam">${img("s1-plate", "s1_plate.jpg", 3600, 1350)}</div>
    <div class="cam" id="s1-mcam">${img("s1-mid", "s1_mid.png", 3600, 1350)}</div>
    <div class="cam" id="s1-fcam">${img("s1-fg", "s1_fg.png", 3600, 1350)}</div>
${sentenceCard("s1", "1-сөйлем", "Ресей империясының қазақ жерінде әскери бекіністер салудағы мақсаттарының бірі —", "қазақ даласына әскери бақылау орнатып, отарлық ықпалын күшейту.", "")}`;
  const js = `
      tl.set(["#s1-pcam", "#s1-mcam", "#s1-fcam"], { transformOrigin: "0 0", scale: 0.802, x: 0, y: 0 }, 0);
      // pan along the river from the log fort to the guarded crossing (parallax 0.85 / 1 / 1.25)
      tl.to("#s1-pcam", { x: -646, duration: 20.2, ease: "power1.inOut" }, 0.3);
      tl.to("#s1-mcam", { x: -760, duration: 20.2, ease: "power1.inOut" }, 0.3);
      tl.to("#s1-fcam", { x: -950, duration: 20.2, ease: "power1.inOut" }, 0.3);
      // whip on into the next scene
      tl.to("#s1-pcam", { x: -816, duration: 0.5, ease: "power3.in" }, 21.5);
      tl.to("#s1-mcam", { x: -960, duration: 0.5, ease: "power3.in" }, 21.5);
      tl.to("#s1-fcam", { x: -1200, duration: 0.5, ease: "power3.in" }, 21.5);
${sentenceCardJs("s1", 0.8, tA, 21.1)}`;
  return scene("s1", "", html, js);
}
function s2() {
  const tA = at("s2", "s2_a");
  const p1 = cam(0.9, 960, 520, 1300, 700), p2 = cam(1.2, 960, 560, 1200, 860);
  const html = `
    <div class="cam" id="s2-cam">
      ${img("s2-plate", "s2_plate.jpg", 2400, 1350)}
      ${img("s2-mid", "s2_mid.png", 2400, 1350)}
    </div>
    <div class="cam" id="s2-fcam">${img("s2-fg", "s2_fg.png", 2400, 1350)}</div>
${sentenceCard("s2", "2-сөйлем", "Сырым Датұлы көтерілісінің негізгі себептерінің бірі —", "қазақтардың жайылымдық жерлерінің тарылуы және Жайықтан өтуіне қойылған шектеулер.", "")}`;
  const js = `
      tl.set(["#s2-cam", "#s2-fcam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s2-cam", { scale: 0.86, x: 0, y: -40 }, { scale: 0.86, x: -140, y: -40, duration: 0.7, ease: "power3.out" }, 0);
      tl.fromTo("#s2-fcam", { scale: 0.86, x: 120, y: -40 }, { scale: 0.86, x: -60, y: -40, duration: 0.7, ease: "power3.out" }, 0);
      // slow push past the herder's shoulder toward the far bank
      tl.to("#s2-cam", { ...${J(p1)}, duration: 19.6, ease: "sine.inOut" }, 0.8);
      tl.to("#s2-fcam", { scale: 0.95, x: -340, y: -90, duration: 19.6, ease: "sine.inOut" }, 0.8);
      // down to the water (match cut into the next scene)
      tl.to("#s2-cam", { ...${J(p2)}, duration: 1.4, ease: "power2.in" }, 20.6);
      tl.to("#s2-fcam", { x: -1100, duration: 1.2, ease: "power2.in" }, 20.6);
${sentenceCardJs("s2", 0.9, tA, 20.4)}`;
  return scene("s2", "", html, js);
}
function s3() {
  const tA = at("s3", "s3_a");
  const c0 = cam(1.6, 960, 540, 600, 760), c1 = { scale: 0.802, x: 0, y: 0 }, c2 = cam(0.88, 960, 640, 1200, 1000);
  const html = `
    <div class="cam" id="s3-cam">
      ${img("s3-plate", "s3_plate.jpg", 2400, 1350)}
      <div class="lay" id="s3-lw" style="width:2400px; height:1350px;">${img("s3-left", "s3_left.png", 2400, 1350)}</div>
      <div class="lay" id="s3-rw" style="width:2400px; height:1350px;">${img("s3-right", "s3_right.png", 2400, 1350)}</div>
      <div class="lay" id="s3-zw" style="width:2400px; height:1350px;">${img("s3-zhyrau", "s3_zhyrau.png", 2400, 1350)}</div>
      ${img("s3-fg", "s3_fg.png", 2400, 1350)}
    </div>
${sentenceCard("s3", "3-сөйлем", "XVIII ғасырдағы жыраулар шығармаларында", "ел бірлігі, ерлік, туған жерді қорғау және халықтың тәуелсіздігі", "тақырыптары көтерілді.")}`;
  const js = `
      tl.set("#s3-cam", { transformOrigin: "0 0", ...${J(c0)} }, 0);
      // from the water up to the gathering
      tl.to("#s3-cam", { ...${J(c1)}, duration: 3.3, ease: "power2.inOut" }, 0.3);
      tl.to("#s3-cam", { ...${J(c2)}, duration: 18.4, ease: "sine.inOut" }, 3.6);
      // children come from the left, elders from the right, with a walking bob
      tl.fromTo("#s3-lw", { x: -520 }, { x: 0, duration: 3.4, ease: "power2.out" }, 1.4);
      tl.fromTo("#s3-left", { y: 0 }, { y: -7, duration: 0.28, ease: "sine.inOut", repeat: 9, yoyo: true }, 1.4);
      tl.fromTo("#s3-rw", { x: 560 }, { x: 0, duration: 3.6, ease: "power2.out" }, 2.0);
      tl.fromTo("#s3-right", { y: 0 }, { y: -6, duration: 0.32, ease: "sine.inOut", repeat: 9, yoyo: true }, 2.0);
      // the zhyrau sways with his playing
      tl.set("#s3-zw", { transformOrigin: "1200px 1130px" }, 0);
      tl.fromTo("#s3-zw", { rotation: -0.7 }, { rotation: 0.7, duration: 1.1, ease: "sine.inOut", repeat: 17, yoyo: true }, 0.6);
${sentenceCardJs("s3", 1.0, tA, 21.8)}`;
  return scene("s3", "", html, js);
}

// ===================== ESSAY =====================
function essay() {
  const S = (id) => at("essay", id);
  // shot boundaries follow the narration: each argument's picture arrives just before its first word
  const bS = r3(S("e1a") - 0.5), cS = r3(S("e2a") - 0.35), dS = r3(S("e3a") - 0.45), eS = r3(S("e4a") - 0.35), fS = r3(S("e4b") - 0.2);
  const A = { s: 0, e: bS }, B = { s: bS, e: cS }, C = { s: cS, e: dS }, D = { s: dS, e: eS }, E = { s: eS, e: fS }, Fh = { s: fS, e: r3(fS + 3.3) };
  const titleOut = r3(end("essay", "e_title") + 0.2);
  const html = `
    <div class="fill shot" id="e-a">
      <div class="cam" id="e-a-cam">${img("e-a-plate", "e_steppe.jpg", 2400, 1350)}${img("e-a-fg", "e_steppe_fg.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-b" style="opacity:0;">
      <div class="cam" id="e-b-cam">${img("e-b-plate", "orda_plate.jpg", 2400, 1350)}${img("e-b-mid", "orda_mid.png", 2400, 1350)}${img("e-b-fg", "orda_fg.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-c" style="opacity:0;">
      <div class="cam" id="e-c-cam">${img("e-c-plate", "e_fort_plate.jpg", 2400, 1350)}${img("e-c-mid", "e_fort_mid.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-d" style="opacity:0;">
      <div class="cam" id="e-d-cam">${img("e-d-plate", "s1_plate.jpg", 3600, 1350)}${img("e-d-mid", "s1_mid.png", 3600, 1350)}${img("e-d-herd", "e_herders.png", 3600, 1350)}${img("e-d-fg", "s1_fg.png", 3600, 1350)}</div>
    </div>
    <div class="fill shot" id="e-e" style="opacity:0;">
      <div class="cam" id="e-e-cam">${img("e-e-plate", "e_hard_plate.jpg", 2400, 1350)}${img("e-e-mid", "e_hard_mid.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-f" style="opacity:0;">
      <div class="cam" id="e-f-cam">${img("e-f-plate", "e_steppe_blur.jpg", 2400, 1350)}</div>
      <div class="cam" id="e-f-pcam">${img("e-f-palm", "e_palm.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-g" style="opacity:0;">
      <div class="cam" id="e-g-cam">${img("e-g-plate", "e_steppe.jpg", 2400, 1350)}${img("e-g-fg", "e_steppe_fg.png", 2400, 1350)}</div>
    </div>
    <img class="lay" data-layout-allow-overflow id="e-wipe1" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <img class="lay" data-layout-allow-overflow id="e-wipe2" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="fill" id="e-dip" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>
    <div class="card" id="e-title" style="left:220px; top:250px; width:1480px; height:360px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:80px; top:56px; width:1320px;">
        <div class="tag">Эссе</div>
        <p style="font-weight:800; font-size:52px; line-height:1.22; margin:14px 0 0;">«Жер мәселесі неліктен ұлт-азаттық күрестің басты себептерінің бірі болды?»</p>
      </div>
    </div>
    <div class="card" id="e-strip" style="left:190px; top:100px; width:1200px; height:150px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:29px; line-height:1.25;"><span style="font-family:'CaveatKZ'; font-size:38px; color:#7a3d26;">Эссе</span> · Жер мәселесі неліктен ұлт-азаттық күрестің басты себептерінің бірі болды?</div>
    </div>
    <div class="card etag" id="e-tag1" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Тезис</div></div>
    <div class="card etag" id="e-tag2" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="e-tag3" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="card etag" id="e-tag4" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Қорытынды</div></div>
    <div class="fill" id="e-end" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>`;
  const css = `
  .etag { width: 300px; height: 118px; opacity: 0; }
  .etag .in { left: 0; right: 0; top: 30px; text-align: center; font-size: 50px; }`;
  const tag = (n, s, e) => `
      tl.fromTo("#e-tag${n}", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${s});
      tl.to("#e-tag${n}", { opacity: 0, duration: 0.25 }, ${e});`;
  const show = (id, t, d = 0.01) => `tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${d} }, ${t});`;
  const hide = (id, t, d = 0.01) => `tl.to("#${id}", { opacity: 0, duration: ${d} }, ${t});`;
  const wipe = (id, t) => `tl.fromTo("#${id}", { x: 1920 }, { x: -3800, duration: 1.1, ease: "power1.inOut" }, ${t});`;
  const js = `
      tl.set(["#e-a-cam", "#e-b-cam", "#e-c-cam", "#e-d-cam", "#e-e-cam", "#e-f-cam", "#e-f-pcam", "#e-g-cam"], { transformOrigin: "0 0" }, 0);
      tl.set(["#e-wipe1", "#e-wipe2"], { x: 1920 }, 0);
      // A — wide steppe under the title
      tl.fromTo("#e-a-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.86, 960, 560, 1200, 700))}, duration: ${r3(B.s + 0.2)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#e-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 0.9);
      tl.to("#e-title", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${titleOut});
      tl.fromTo("#e-strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(B.s - 0.35)});
      // A -> B wash wipe; B — the herds on the pasture (thesis)
      ${wipe("e-wipe1", r3(B.s - 0.55))}
      ${hide("e-a", B.s)} ${show("e-b", B.s)}
      tl.fromTo("#e-b-cam", ${J(cam(1.15, 960, 600, 760, 980))}, { ...${J(cam(1.15, 960, 600, 1060, 980))}, duration: ${r3(B.e - B.s + 0.3)}, ease: "sine.inOut" }, ${B.s});
${tag(1, r3(B.s + 0.4), r3(B.e - 0.3))}
      // B -> C dissolve; C — the fort across the migration route (argument 1)
      ${show("e-c", r3(C.s - 0.35), 0.35)} ${hide("e-b", C.s)}
      tl.set("#e-c-cam", { scale: 0.802, x: 0, y: 0 }, ${r3(C.s - 0.35)});
      tl.to("#e-c-cam", { ...${J(cam(1.02, 960, 600, 1250, 900))}, duration: ${r3(C.e - C.s)}, ease: "sine.inOut" }, ${C.s});
${tag(2, r3(C.s + 0.3), r3(C.e - 0.3))}
      // C -> D wash wipe; D — herders who cannot cross the Zhaiyk (argument 2)
      ${wipe("e-wipe2", r3(C.e - 0.55))}
      ${hide("e-c", D.s)} ${show("e-d", D.s)}
      tl.fromTo("#e-d-cam", ${J(cam(0.9, 960, 560, 2900, 1000, 3600))}, { ...${J(cam(0.95, 960, 560, 3060, 1000, 3600))}, duration: ${r3(D.e - D.s)}, ease: "sine.inOut" }, ${D.s});
${tag(3, r3(D.s + 0.4), r3(D.e - 0.3))}
      // D -> E dip through paper; E — a poor camp (conclusion)
      tl.fromTo("#e-dip", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.in" }, ${r3(D.e - 0.3)});
      ${hide("e-d", E.s)} ${show("e-e", E.s)}
      tl.to("#e-dip", { opacity: 0, duration: 0.45, ease: "power1.out" }, ${E.s});
      tl.fromTo("#e-e-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.92, 960, 600, 1200, 900))}, duration: ${r3(E.e - E.s + 0.4)}, ease: "sine.inOut" }, ${E.s});
${tag(4, r3(E.s + 0.4), 58.7)}
      // E -> F soft dissolve; F — a child's palm full of steppe grass
      ${show("e-f", r3(Fh.s - 0.3), 0.6)}
      tl.fromTo("#e-f-cam", { scale: 0.802, x: 0, y: 0 }, { scale: 0.84, x: -40, y: -20, duration: ${r3(Fh.e - Fh.s + 0.5)}, ease: "sine.inOut" }, ${r3(Fh.s - 0.3)});
      tl.fromTo("#e-f-pcam", { scale: 0.8, x: 0, y: 40 }, { scale: 0.86, x: -60, y: -10, duration: ${r3(Fh.e - Fh.s + 0.1)}, ease: "sine.inOut" }, ${r3(Fh.s - 0.3)});
      // G — out of the palm into the wide steppe
      ${show("e-g", r3(Fh.e - 0.2), 0.9)}
      tl.to("#e-f-pcam", { scale: 1.6, x: -820, y: 520, duration: 1.1, ease: "power2.in" }, ${r3(Fh.e - 0.2)});
      tl.fromTo("#e-g-cam", ${J(cam(1.25, 960, 640, 1200, 980))}, { scale: 0.802, x: 0, y: 0, duration: 4.4, ease: "power2.out" }, ${r3(Fh.e - 0.2)});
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
      <img id="wipe-a" class="clip wipe" data-layout-allow-overflow src="assets/art/wash_wipe.png" alt="" data-start="52.45" data-duration="1.2" data-track-index="2" />
      <img id="wipe-b" class="clip wipe" data-layout-allow-overflow src="assets/art/wash_wipe.png" alt="" data-start="119.45" data-duration="1.2" data-track-index="2" />
      <img id="paper" class="clip" data-layout-allow-occlusion src="assets/art/paper_overlay.jpg" alt="" data-start="0" data-duration="180" data-track-index="3" style="position:absolute; left:0; top:0; width:1920px; height:1080px; mix-blend-mode:multiply; z-index:3; pointer-events:none;" />
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="180" data-track-index="4" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:4;"></div>
${vo}
${bed()}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      tl.fromTo("#wipe-a", { x: 1920 }, { x: -3800, duration: 1.15, ease: "power1.inOut" }, 52.45);
      tl.fromTo("#wipe-b", { x: 1920 }, { x: -3800, duration: 1.15, ease: "power1.inOut" }, 119.45);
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
