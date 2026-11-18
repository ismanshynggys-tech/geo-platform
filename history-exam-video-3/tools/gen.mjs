// Scaffold generator: writes compositions/*.html and index.html from the narration timings.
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
  essay: { start: 120, dur: 60, vo: 0.6 },
};
const WIPES = [36.45, 96.45, 119.45];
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
  const html = `
    <div class="cam" id="intro-cam">${img("intro-aerial", "in3_aerial.jpg", 2400, 2100)}</div>
    <svg class="lay" id="intro-lark" width="1920" height="1080" viewBox="0 0 1920 1080" style="overflow:visible;">
      <g id="intro-bird" transform="translate(760,500)">
        <ellipse cx="0" cy="0" rx="26" ry="9" fill="#5a4a3a" />
        <circle cx="26" cy="-4" r="8" fill="#5a4a3a" />
        <path d="M33,-4 L44,-2 L33,0 Z" fill="#3a2e24" />
        <path d="M-22,0 L-44,-8 L-42,6 Z" fill="#5a4a3a" />
        <g id="intro-wing1"><path d="M-6,-4 C-10,-40 -40,-58 -70,-52 C-40,-34 -24,-18 6,-2 Z" fill="#6e5a46" /></g>
        <g id="intro-wing2"><path d="M4,-4 C8,-44 30,-62 58,-60 C34,-40 22,-20 14,-2 Z" fill="#7a6650" /></g>
      </g>
    </svg>
    <div class="card" id="intro-title" style="left:900px; top:210px; width:880px; height:420px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:64px; top:60px; width:760px;">
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:104px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:84px; line-height:1.1; color:#7a3d26; margin-top:4px;"><span class="iw">3-нұсқа</span></div>
      </div>
    </div>`;
  const W = 2400, H = 2100;
  const c0 = { scale: 0.802, x: 0, y: 0 }, c1 = cam(0.95, 960, 640, 960, 1380, W, H), c2 = cam(1.4, 960, 620, 900, 1720, W, H);
  const js = `
      tl.set("#intro-cam", { transformOrigin: "0 0", ...${J(c0)} }, 0);
      tl.set(["#intro-wing1", "#intro-wing2"], { transformOrigin: "0px 0px" }, 0);
      // fly with the lark over the river and the old caravan route, then sink along the route
      tl.to("#intro-cam", { ...${J(c1)}, duration: 3.6, ease: "power1.inOut" }, 0.2);
      tl.to("#intro-cam", { ...${J(c2)}, duration: 1.2, ease: "power2.in" }, 3.8);
      tl.fromTo("#intro-bird", { attr: { transform: "translate(620,560)" } }, { attr: { transform: "translate(980,470)" }, duration: 4.4, ease: "sine.inOut" }, 0);
      tl.fromTo(["#intro-wing1", "#intro-wing2"], { scaleY: 1 }, { scaleY: -0.4, duration: 0.11, ease: "sine.inOut", repeat: 13, yoyo: true }, 0);
      tl.fromTo(["#intro-wing1", "#intro-wing2"], { scaleY: 1 }, { scaleY: -0.4, duration: 0.11, ease: "sine.inOut", repeat: 9, yoyo: true, immediateRender: false }, 2.6);
      tl.to("#intro-lark", { opacity: 0, duration: 0.4 }, 4.4);
      tl.fromTo("#intro-title", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0.3);
      tl.fromTo("#intro-title .iw", { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.12 }, 0.45);
      tl.to("#intro-title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, 3.7);`;
  return scene("intro", "", html, js);
}

// ===================== TEST 1 =====================
function t1() {
  const tA = at("t1", "t1_a");
  const c0 = cam(2.3, 960, 560, 1975, 640), c1 = { scale: 0.802, x: 0, y: 0 }, c2 = cam(0.86, 600, 560, 760, 700);
  const html = `
    <div class="cam" id="t1-cam">
      ${img("t1-plate", "t13_plate.jpg", 2400, 1350)}
      <svg class="lay" width="2400" height="1350" viewBox="0 0 2400 1350"><path id="t1-line" d="M0,628 C430,628 820,650 1320,692 C1600,716 1800,746 1900,762" pathLength="1" stroke="#e3a14a" stroke-width="40" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" /></svg>
      ${img("t1-tower", "t13_tower.png", 2400, 1350)}
    </div>
${testCard("t1", "1-тест", "XVIII ғасырда Ресей қазақ даласына ықпалын қандай жолмен күшейтті?", ["Әскери бекіністер мен шептер салу", "Қазақ жеріндегі барлық бекіністерді жою", "Қазақ хандарының дербестігін толық сақтау", "Шекаралық бақылауды тоқтату"], 0)}
    <div class="fill" id="t1-paper" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set("#t1-cam", { transformOrigin: "0 0", ...${J(c0)} }, 0);
      // pulling away from one watchtower opens the chain of forts along the river
      tl.to("#t1-cam", { ...${J(c1)}, duration: 4.6, ease: "power2.inOut" }, 0.15);
      tl.to("#t1-cam", { ...${J(c2)}, duration: 10.4, ease: "sine.inOut" }, 4.8);
      // the answer: the line of forts is traced in ink
      tl.set("#t1-line", { opacity: 0.6 }, ${tA});
      tl.fromTo("#t1-line", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.2, ease: "power2.inOut" }, ${tA});
${testCardJs("t1", 2.0, tA, 14.7)}
      tl.fromTo("#t1-paper", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.in" }, 15.45);`;
  return scene("t1", "", html, js);
}

// timeline strip used by test 2 and the essay
const TIMELINE = (p, { left, top, width, y1 = null, y2 = null, mark = "1786", markAt = 0.5 }) => `
    <div class="card" id="${p}-tl" style="left:${left}px; top:${top}px; width:${width}px; height:210px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <svg class="lay" width="${width}" height="210" viewBox="0 0 ${width} 210" style="overflow:visible;">
        <path id="${p}-tll" d="M60,150 L${width - 60},150" pathLength="1" stroke="#3b3430" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" />
        <path d="M60,134 L60,166 M${width - 60},134 L${width - 60},166" stroke="#3b3430" stroke-width="5" stroke-linecap="round" />
        <g id="${p}-mk" opacity="0"><path d="M${60 + (width - 120) * markAt},150 L${60 + (width - 120) * markAt},98" stroke="#2f6b98" stroke-width="6" stroke-linecap="round" /><circle cx="${60 + (width - 120) * markAt}" cy="150" r="12" fill="#2f6b98" /></g>
      </svg>
      ${y1 ? `<div class="tly" style="left:10px; top:162px;">${y1}</div>` : ""}
      ${y2 ? `<div class="tly" style="left:${width - 110}px; top:162px;">${y2}</div>` : ""}
      <div class="tlm" id="${p}-mt" style="left:${60 + (width - 120) * markAt - 90}px; top:12px;">${mark}</div>
    </div>`;
const TL_CSS = `
  .tly { position: absolute; width: 100px; text-align: center; font-family: 'CaveatKZ'; font-weight: 700; font-size: 40px; color: #3b3430; }
  .tlm { position: absolute; width: 180px; text-align: center; font-family: 'CaveatKZ'; font-weight: 700; font-size: 74px; line-height: 1; color: #2f6b98; opacity: 0; }`;

// ===================== TEST 2 =====================
function t2() {
  const tA = at("t2", "t2_a");
  const W = 2880, H = 1620;
  const k0 = cam(0.74, 400, 600, 810, 900, W, H), k1 = cam(0.8, 420, 640, 810, 960, W, H);
  const html = `
    <div class="fill" id="t2-in" style="opacity:0;">
      <div class="cam" id="t2-cam">
        ${img("t2-plate", "t23_plate.jpg", W, H)}
        ${img("t2-seat", "t23_seat.png", W, H)}
        ${img("t2-khan", "t23_khan.png", W, H)}
        <div class="lay" id="t2-lw" style="width:${W}px; height:${H}px;">${img("t2-left", "t23_left.png", W, H)}</div>
        <div class="lay" id="t2-rw" style="width:${W}px; height:${H}px;">${img("t2-right", "t23_right.png", W, H)}</div>
      </div>
    </div>
    <div class="fill" id="t2-paper" data-layout-allow-occlusion style="background:#f3e9d4;"></div>
${TIMELINE("t2", { left: 120, top: 120, width: 640, mark: "1786", markAt: 0.55 })}
${testCard("t2", "2-тест", "1786 жылы Кіші жүздің қай ханы биліктен шеттетілді?", ["Абылай хан", "Әбілқайыр хан", "Есім хан", "Нұралы хан"], 3)}`;
  const js = `
      tl.set("#t2-cam", { transformOrigin: "0 0", ...${J(k0)} }, 0);
      // 1786 on the timeline
      tl.fromTo("#t2-tl", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, 0.15);
      tl.fromTo("#t2-tll", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.7, ease: "power2.out" }, 0.3);
      tl.to("#t2-mk", { opacity: 1, duration: 0.2 }, 0.95);
      tl.fromTo("#t2-mt", { opacity: 0, y: 14, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.35, ease: "expo.out" }, 1.0);
      // the orda: the khan on his place of honour
      tl.fromTo("#t2-in", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.4);
      tl.to("#t2-paper", { opacity: 0, duration: 0.5 }, 1.4);
      tl.to("#t2-cam", { ...${J(k1)}, duration: 14, ease: "sine.inOut" }, 1.4);
      tl.set(["#t2-lw"], { x: -1000 }, 0);
      tl.set(["#t2-rw"], { x: 1300 }, 0);
      // the answer: the tör empties and the aul gathers in council
      tl.to("#t2-khan", { opacity: 0, filter: "blur(6px)", duration: 0.8, ease: "power2.in" }, ${tA});
      tl.to("#t2-lw", { x: 0, duration: 2.6, ease: "power2.out" }, ${r3(tA + 0.5)});
      tl.fromTo("#t2-left", { y: 0 }, { y: -8, duration: 0.26, ease: "sine.inOut", repeat: 9, yoyo: true }, ${r3(tA + 0.5)});
      tl.to("#t2-rw", { x: 0, duration: 2.8, ease: "power2.out" }, ${r3(tA + 0.8)});
      tl.fromTo("#t2-right", { y: 0 }, { y: -8, duration: 0.28, ease: "sine.inOut", repeat: 9, yoyo: true }, ${r3(tA + 0.8)});
${testCardJs("t2", 1.6, tA, 14.7)}
      tl.to("#t2-tl", { opacity: 0, duration: 0.3 }, 14.7);`;
  return scene("t2", TL_CSS, html, js);
}

// ===================== TEST 3 =====================
function t3() {
  const tA = at("t3", "t3_a");
  const take = r3(tA - 1.2);
  const html = `
    <div class="cam" id="t3-cam">
      ${img("t3-plate", "orda_plate.jpg", 2400, 1350)}
      ${img("t3-mid", "orda_mid.png", 2400, 1350)}
      <div class="lay" id="t3-rw" style="width:2400px; height:1350px;">
        ${img("t3-back", "t33_dom_back.png", 2400, 1350)}
        ${img("t3-rider", "t33_rider.png", 2400, 1350)}
        ${img("t3-held", "t33_dom_hand.png", 2400, 1350, " opacity:0;")}
      </div>
      ${img("t3-fg", "orda_fg.png", 2400, 1350)}
    </div>
    <div class="fill" id="t3-tint" data-layout-allow-occlusion style="background: radial-gradient(ellipse 80% 75% at 45% 50%, rgba(176,122,58,0.10), rgba(96,64,32,0.38)); mix-blend-mode: multiply;"></div>
${testCard("t3", "3-тест", "Берілген тұлғалардың қайсысы XVIII ғасырда өмір сүрген жырау?", ["Ыбырай Алтынсарин", "Ақтамберді Сарыұлы", "Ахмет Байтұрсынұлы", "Сәкен Сейфуллин"], 1)}`;
  const js = `
      tl.set("#t3-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#t3-cam", ${J(cam(1.0, 460, 560, 900, 980))}, { ...${J(cam(1.12, 460, 600, 900, 1000))}, duration: 16, ease: "sine.inOut" }, 0);
      // the zhyrau rides into the aul and reins in
      tl.fromTo("#t3-rw", { x: -900 }, { x: 0, duration: 3.6, ease: "power2.out" }, 0);
      tl.fromTo("#t3-rider", { y: 0 }, { y: -8, duration: 0.24, ease: "sine.inOut", repeat: 13, yoyo: true }, 0);
      tl.fromTo("#t3-back", { y: 0 }, { y: -8, duration: 0.24, ease: "sine.inOut", repeat: 13, yoyo: true }, 0);
      // with the rein hand he takes up his dombra
      tl.to("#t3-back", { opacity: 0, x: 60, y: -30, duration: 0.45, ease: "power2.in" }, ${take});
      tl.fromTo("#t3-held", { opacity: 0, x: -60, y: -20 }, { opacity: 1, x: 0, y: 0, duration: 0.5, ease: "power2.out" }, ${r3(take + 0.25)});
${testCardJs("t3", 1.2, tA, 14.6)}`;
  return scene("t3", "", html, js);
}

// ===================== SENTENCES =====================
function s1() {
  const tA = at("s1", "s1_a");
  const html = `
    <div class="cam" id="s1-cam">
      ${img("s1-plate", "s13_plate.jpg", 2400, 1350)}
      <div class="lay" id="s1-cw" style="width:2400px; height:1350px;">${img("s1-car", "s13_caravan.png", 2400, 1350)}</div>
    </div>
${sentenceCard("s1", "1-сөйлем", "Әскери шептердің кеңеюі қазақтардың дәстүрлі шаруашылығына әсер етті, өйткені", "жайылымдық жерлері мен маусымдық көшу жолдары тарылып, мал жаю мүмкіндігі азайды.", "")}`;
  const js = `
      tl.set("#s1-cam", { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s1-cam", ${J(cam(0.86, 960, 640, 1100, 1000))}, { ...${J(cam(0.92, 960, 640, 1150, 950))}, duration: 22, ease: "sine.inOut" }, 0);
      tl.set("#s1-cw", { transformOrigin: "700px 1200px" }, 0);
      // along the old track toward the line of forts...
      tl.fromTo("#s1-cw", { x: -200, y: 30, scale: 1 }, { x: 560, y: -120, scale: 0.92, duration: 9.5, ease: "sine.inOut" }, 0.2);
      // ...then aside onto the detour, away from the line
      tl.to("#s1-cw", { x: 680, y: -400, scale: 0.6, duration: 10, ease: "sine.inOut" }, 9.7);
      tl.fromTo("#s1-car", { y: 0 }, { y: -6, duration: 0.3, ease: "sine.inOut", repeat: 63, yoyo: true }, 0.2);
${sentenceCardJs("s1", 0.7, tA, 21.2)}`;
  return scene("s1", "", html, js);
}
function s2() {
  const tA = at("s2", "s2_a");
  const cut = 4.0, palm = r3(tA + 3.0);
  const css = `
  .sl { position: absolute; font-family: 'CaveatKZ'; font-weight: 700; font-size: 64px; color: #6b4a2a; opacity: 0; }`;
  const html = `
    <div class="fill" id="s2-a">
      <div class="cam" id="s2-acam">${img("s2-aplate", "s23_plate.jpg", 2880, 1620)}${img("s2-council", "s23_council.png", 2880, 1620)}</div>
    </div>
    <div class="fill" id="s2-b" style="opacity:0;">
      <div class="cam" id="s2-bcam">
        ${img("s2-sand", "s23_sand.jpg", 2400, 1350)}
        <svg class="lay" width="2400" height="1350" viewBox="0 0 2400 1350">
          <path id="s2-pasture" d="M760,560 C900,520 1180,540 1320,600 C1400,780 1380,1000 1300,1180 C1100,1230 900,1220 760,1180 C700,980 720,760 760,560 Z" fill="#e3a14a" opacity="0" />
          <path id="s2-edil" d="M760,470 C660,640 820,780 700,960 C620,1080 720,1180 650,1300" pathLength="1" stroke="#6b4a2a" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" />
          <path id="s2-zhaiyk" d="M1330,470 C1420,620 1290,760 1380,930 C1450,1060 1340,1180 1400,1300" pathLength="1" stroke="#6b4a2a" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" />
        </svg>
        <div class="sl" id="s2-l1" style="left:480px; top:640px;">Еділ</div>
        <div class="sl" id="s2-l2" style="left:1460px; top:640px;">Жайық</div>
        <div class="lay" id="s2-pw" style="width:2400px; height:1350px;">${img("s2-palm", "s23_palm.png", 2400, 1350)}</div>
      </div>
    </div>
${sentenceCard("s2", "2-сөйлем", "Сырым Датұлы бастаған көтеріліске қатысушылардың негізгі талаптарының бірі —", "тартып алынған жайылымдарды қайтару және Жайық пен Еділ арасындағы қоныстарды пайдалануға мүмкіндік алу.", "")}`;
  const js = `
      tl.set(["#s2-acam", "#s2-bcam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s2-acam", ${J(cam(0.82, 960, 700, 1440, 1240, 2880, 1620))}, { ...${J(cam(0.95, 960, 720, 1440, 1300, 2880, 1620))}, duration: ${r3(cut + 0.6)}, ease: "sine.inOut" }, 0);
      // down to the sand: the herder draws the Edil and the Zhaiyk
      tl.fromTo("#s2-b", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, ${cut});
      tl.to("#s2-a", { opacity: 0, duration: 0.3 }, ${r3(cut + 0.6)});
      tl.fromTo("#s2-bcam", ${J(cam(0.86, 960, 680, 1040, 860))}, { ...${J(cam(0.92, 960, 700, 1040, 880))}, duration: ${r3(22 - cut)}, ease: "sine.inOut" }, ${cut});
      tl.set("#s2-edil", { opacity: 1 }, ${r3(cut + 0.4)});
      tl.fromTo("#s2-edil", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.4, ease: "power1.inOut" }, ${r3(cut + 0.4)});
      tl.fromTo("#s2-l1", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${r3(cut + 1.6)});
      tl.set("#s2-zhaiyk", { opacity: 1 }, ${r3(cut + 1.9)});
      tl.fromTo("#s2-zhaiyk", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.4, ease: "power1.inOut" }, ${r3(cut + 1.9)});
      tl.fromTo("#s2-l2", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${r3(cut + 3.1)});
      // his palm shows the pasture between the two rivers
      tl.fromTo("#s2-pw", { y: -760 }, { y: 0, duration: 1.0, ease: "power2.out" }, ${palm});
      tl.fromTo("#s2-pasture", { opacity: 0 }, { opacity: 0.38, duration: 0.8, ease: "power1.out" }, ${r3(palm + 0.6)});
      tl.to("#s2-pw", { y: -40, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: 3 }, ${r3(palm + 1.2)});
${sentenceCardJs("s2", 0.7, tA, 21.2)}`;
  return scene("s2", css, html, js);
}
function s3() {
  const tA = at("s3", "s3_a");
  const cut = 8.6;
  const html = `
    <div class="fill" id="s3-a">
      <div class="cam" id="s3-acam">${img("s3-aplate", "e_aq_plate.jpg", 2400, 1350)}${img("s3-afigs", "e_aq_figs.png", 2400, 1350)}${img("s3-ay2", "s33_youth2.png", 2400, 1350)}</div>
      <div class="fill" id="s3-glow" style="background: radial-gradient(ellipse 34% 30% at 50% 84%, rgba(255,178,74,0.35), rgba(255,178,74,0) 70%);"></div>
    </div>
    <div class="fill" id="s3-b" style="opacity:0;">
      <div class="cam" id="s3-bcam">
        ${img("s3-bplate", "s33_plate.jpg", 2400, 1350)}
        <div class="lay" id="s3-pw" style="width:2400px; height:1350px;">${img("s3-pair", "s33_pair.png", 2400, 1350)}</div>
      </div>
    </div>
${sentenceCard("s3", "3-сөйлем", "Ақтамберді жыраудың шығармаларында", "ерлік, батырлық, ел бірлігі және туған жерді қорғау", "дәріптелді.")}`;
  const js = `
      tl.set(["#s3-acam", "#s3-bcam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s3-acam", ${J(cam(0.86, 960, 640, 1200, 980))}, { ...${J(cam(0.95, 960, 660, 1250, 1020))}, duration: ${r3(cut + 0.6)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#s3-glow", { opacity: 0.6 }, { opacity: 1, duration: 0.18, ease: "sine.inOut", repeat: ${Math.floor(cut / 0.18)}, yoyo: true }, 0);
      // the two young men ride home side by side
      tl.fromTo("#s3-b", { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.inOut" }, ${cut});
      tl.to("#s3-a", { opacity: 0, duration: 0.3 }, ${r3(cut + 0.7)});
      tl.fromTo("#s3-bcam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.9, 960, 640, 1300, 900))}, duration: ${r3(23 - cut)}, ease: "sine.inOut" }, ${cut});
      tl.set("#s3-pw", { transformOrigin: "800px 1150px" }, 0);
      tl.fromTo("#s3-pw", { x: -420, scale: 1.05 }, { x: 760, scale: 0.72, duration: ${r3(23 - cut)}, ease: "none" }, ${cut});
      tl.fromTo("#s3-pair", { y: 0 }, { y: -8, duration: 0.22, ease: "sine.inOut", repeat: ${Math.floor((23 - cut) / 0.22)}, yoyo: true }, ${cut});
${sentenceCardJs("s3", 0.8, tA, 22.0)}`;
  return scene("s3", "", html, js);
}

// ===================== ESSAY =====================
function essay() {
  const S = (id) => at("essay", id);
  const bS = r3(S("e2a") - 0.35), cS = r3(S("e3b") - 0.3), dS = r3(S("e4a") - 0.35);
  const mark = r3(S("e3a") + 1.4);
  const titleOut = r3(end("essay", "e_title") + 0.25);
  const W2 = 2880, H2 = 1620;
  const html = `
    <div class="fill shot" id="e-a">
      <div class="cam" id="e-a-cam">${img("e-a-plate", "pano_plate.jpg", 3600, 1350)}${img("e-a-mid", "pano_mid.png", 3600, 1350)}${img("e-a-herd", "e_herders.png", 3600, 1350)}${img("e-a-fg", "pano_fg.png", 3600, 1350)}</div>
    </div>
    <div class="fill shot" id="e-b" style="opacity:0;">
      <div class="cam" id="e-b-cam">${img("e-b-plate", "ink_riders.jpg", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-c" style="opacity:0;">
      <div class="cam" id="e-c-cam">${img("e-c-plate", "t23_plate.jpg", W2, H2)}${img("e-c-seat", "t23_seat.png", W2, H2)}${img("e-c-khan", "t23_khan.png", W2, H2)}</div>
    </div>
    <div class="fill shot" id="e-d" style="opacity:0;">
      <div class="cam" id="e-d-cam">${img("e-d-plate", "t23_plate.jpg", W2, H2)}${img("e-d-seat", "t23_seat.png", W2, H2)}${img("e-d-left", "t23_left.png", W2, H2)}${img("e-d-right", "t23_right.png", W2, H2)}</div>
    </div>
${TIMELINE("e", { left: 260, top: 330, width: 1400, y1: "1783", y2: "1797", mark: "1786", markAt: 3 / 14 }).replace('id="e-tl" style="', 'id="e-tl" style="opacity:0; ')}
    <img class="lay" data-layout-allow-overflow id="e-wipe1" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <img class="lay" data-layout-allow-overflow id="e-wipe2" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="card" id="e-title" style="left:220px; top:250px; width:1480px; height:330px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:80px; top:56px; width:1320px;">
        <div class="tag">Эссе</div>
        <p style="font-weight:800; font-size:56px; line-height:1.22; margin:14px 0 0;">«Сырым Датұлы бастаған көтерілістің тарихи маңызы неде?»</p>
      </div>
    </div>
    <div class="card" id="e-strip" style="left:190px; top:100px; width:1200px; height:118px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:30px; line-height:1.25; white-space:nowrap;"><span style="font-family:'CaveatKZ'; font-size:40px; color:#7a3d26;">Эссе</span> · Сырым Датұлы бастаған көтерілістің тарихи маңызы неде?</div>
    </div>
    <div class="card etag" id="e-tag1" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Тезис</div></div>
    <div class="card etag" id="e-tag2" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="e-tag3" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="card etag" id="e-tag4" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Қорытынды</div></div>
    <div class="fill" id="e-end" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>`;
  const css = `${TL_CSS}
  .etag { width: 300px; height: 118px; opacity: 0; }
  .etag .in { left: 0; right: 0; top: 30px; text-align: center; font-size: 50px; }`;
  const tag = (n, s, e) => `
      tl.fromTo("#e-tag${n}", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${s});
      tl.to("#e-tag${n}", { opacity: 0, duration: 0.25 }, ${e});`;
  const show = (id, t, d = 0.01) => `tl.fromTo("#${id}", { opacity: 0 }, { opacity: 1, duration: ${d} }, ${t});`;
  const hide = (id, t, d = 0.01) => `tl.to("#${id}", { opacity: 0, duration: ${d} }, ${t});`;
  const wipe = (id, t) => `tl.fromTo("#${id}", { x: 1920 }, { x: -3800, duration: 1.1, ease: "power1.inOut" }, ${t});`;
  const js = `
      tl.set(["#e-a-cam", "#e-b-cam", "#e-c-cam", "#e-d-cam"], { transformOrigin: "0 0" }, 0);
      tl.set(["#e-wipe1", "#e-wipe2"], { x: 1920 }, 0);
      // A — herders on the bank of the Zhaiyk: title, then the thesis
      tl.fromTo("#e-a-cam", ${J(cam(0.86, 960, 560, 2950, 1000, 3600))}, { ...${J(cam(0.95, 960, 560, 3060, 1010, 3600))}, duration: ${r3(bS + 0.2)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#e-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 0.6);
      tl.to("#e-title", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${titleOut});
      tl.fromTo("#e-strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(titleOut + 0.3)});
${tag(1, r3(S("e1a") - 0.2), r3(bS - 0.3))}
      // B — 1783–1797 on the timeline; 1786 opens over it
      ${wipe("e-wipe1", r3(bS - 0.55))}
      ${hide("e-a", bS)} ${show("e-b", bS)}
      tl.fromTo("#e-b-cam", { scale: 0.802, x: 0, y: 0 }, { scale: 0.86, x: -90, y: -50, duration: ${r3(cS - bS + 0.2)}, ease: "sine.inOut" }, ${bS});
      tl.fromTo("#e-tl", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(bS + 0.2)});
      tl.fromTo("#e-tll", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.0, ease: "power2.out" }, ${r3(bS + 0.4)});
${tag(2, r3(bS + 0.3), r3(S("e3a") - 0.3))}
${tag(3, r3(S("e3a") - 0.1), r3(dS - 0.3))}
      tl.to("#e-mk", { opacity: 1, duration: 0.2 }, ${mark});
      tl.fromTo("#e-mt", { opacity: 0, y: 14, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.4, ease: "expo.out" }, ${r3(mark + 0.05)});
      // C — Nurali removed: the khan's place stands empty
      tl.to("#e-tl", { opacity: 0, duration: 0.3 }, ${r3(cS - 0.1)});
      ${show("e-c", r3(cS - 0.3), 0.5)} ${hide("e-b", r3(cS + 0.2))}
      tl.fromTo("#e-c-cam", ${J(cam(0.8, 960, 600, 810, 1000, W2, H2))}, { ...${J(cam(0.88, 960, 620, 810, 1040, W2, H2))}, duration: ${r3(dS - cS + 0.3)}, ease: "sine.inOut" }, ${r3(cS - 0.3)});
      tl.to("#e-c-khan", { opacity: 0, filter: "blur(6px)", duration: 1.0, ease: "power2.in" }, ${r3(cS + 0.6)});
      // D — the people gathered in council (conclusion)
      ${wipe("e-wipe2", r3(dS - 0.55))}
      ${hide("e-c", dS)} ${show("e-d", dS)}
      tl.fromTo("#e-d-cam", ${J(cam(0.72, 960, 620, 900, 1000, W2, H2))}, { ...${J(cam(0.8, 960, 640, 900, 1040, W2, H2))}, duration: ${r3(60 - dS)}, ease: "sine.inOut" }, ${dS});
${tag(4, r3(dS + 0.3), 58.7)}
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
