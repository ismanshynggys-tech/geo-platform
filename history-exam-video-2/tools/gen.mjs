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
  t2: { start: 21, dur: 16, vo: 1.1 },
  t3: { start: 37, dur: 16, vo: 1.4 },
  s1: { start: 53, dur: 22, vo: 1.3 },
  s2: { start: 75, dur: 22, vo: 1.4 },
  s3: { start: 97, dur: 23, vo: 1.4 },
  essay: { start: 120, dur: 60, vo: 1.0 },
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
    <div class="fill" id="intro-yurt">
      <div class="cam" id="intro-ycam">
        ${img("intro-yplate", "in_plate.jpg", 2880, 1620)}
        ${img("intro-child", "in_child.png", 2880, 1620)}
        ${img("intro-hand", "in_hand.png", 2880, 1620)}
      </div>
    </div>
    <div class="fill" id="intro-close" style="opacity:0;">
      <div class="cam" id="intro-ccam">${img("intro-cplate", "t3_close.jpg", 2400, 1350)}</div>
    </div>
    <div class="fill" id="intro-steppe" style="opacity:0;">
      <div class="cam" id="intro-scam">
        ${img("intro-splate", "e_steppe.jpg", 2400, 1350)}
        <div class="lay" id="intro-cw" style="width:2400px; height:1350px;">${img("intro-caravan", "in_caravan.png", 2400, 1350)}</div>
        ${img("intro-sfg", "e_steppe_fg.png", 2400, 1350)}
      </div>
    </div>
    <svg class="lay" id="intro-strings" width="1920" height="1080" viewBox="0 0 1920 1080" style="opacity:0;">
      <line x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="5" />
      <line id="intro-v1" x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="4" opacity="0.5" />
      <line id="intro-v2" x1="-20" y1="516" x2="1940" y2="516" stroke="#efe8d6" stroke-width="4" opacity="0.5" />
    </svg>
    <div class="card" id="intro-title" style="left:900px; top:230px; width:880px; height:420px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:64px; top:60px; width:760px;">
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:104px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:84px; line-height:1.1; color:#7a3d26; margin-top:4px;"><span class="iw">2-нұсқа</span></div>
      </div>
    </div>`;
  const y0 = cam(1.0, 640, 600, 560, 900, 2880, 1620), y1 = cam(1.12, 640, 600, 540, 1000, 2880, 1620);
  const s0 = cam(0.86, 960, 516, 1200, 700), s1 = cam(0.86, 960, 516, 1240, 700), s2 = cam(1.5, 960, 600, 1250, 930);
  const js = `
      tl.set(["#intro-ycam", "#intro-ccam", "#intro-scam"], { transformOrigin: "0 0" }, 0);
      tl.set("#intro-ycam", ${J(y0)}, 0);
      tl.set("#intro-ccam", { scale: 0.802, x: 0, y: 0 }, 0);
      tl.set("#intro-scam", ${J(s0)}, 0);
      // the child plucks the string
      tl.to("#intro-ycam", { ...${J(y1)}, duration: 2.0, ease: "sine.inOut" }, 0);
      tl.fromTo("#intro-hand", { y: 0 }, { y: 14, duration: 0.12, ease: "power2.in", yoyo: true, repeat: 1 }, 0.42);
      tl.fromTo("#intro-title", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0.3);
      tl.fromTo("#intro-title .iw", { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.12 }, 0.45);
      // the note rings: close on the string
      tl.fromTo("#intro-close", { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power1.inOut" }, 1.75);
      tl.fromTo("#intro-strings", { opacity: 0 }, { opacity: 1, duration: 0.35 }, 1.75);
      tl.fromTo("#intro-v1", { attr: { y1: 524, y2: 524 } }, { attr: { y1: 516, y2: 516 }, duration: 1.6, ease: "power2.out" }, 1.8);
      tl.fromTo("#intro-v2", { attr: { y1: 508, y2: 508 } }, { attr: { y1: 516, y2: 516 }, duration: 1.6, ease: "power2.out" }, 1.8);
      // the string becomes the horizon of the steppe and the envoys' caravan
      tl.fromTo("#intro-steppe", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, 2.7);
      tl.to("#intro-strings", { opacity: 0, duration: 0.6 }, 2.9);
      tl.to("#intro-close", { opacity: 0, duration: 0.3 }, 3.25);
      tl.to("#intro-scam", { ...${J(s1)}, duration: 1.6, ease: "sine.inOut" }, 2.7);
      tl.fromTo("#intro-cw", { x: -40 }, { x: 60, duration: 2.3, ease: "none" }, 2.7);
      tl.fromTo("#intro-caravan", { y: 0 }, { y: -5, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 7 }, 2.7);
      tl.to("#intro-title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, 3.9);
      tl.to("#intro-scam", { ...${J(s2)}, duration: 0.7, ease: "power3.in" }, 4.3);`;
  return scene("intro", "", html, js);
}

// ===================== TEST 1 =====================
function t1() {
  const tA = at("t1", "t1_a");
  const c0 = cam(0.86, 960, 560, 1250, 820), c1 = cam(1.12, 480, 620, 1100, 1000), c2 = cam(1.16, 480, 620, 1100, 1000);
  const html = `
    <div class="cam" id="t1-cam">
      ${img("t1-plate", "orda_plate.jpg", 2400, 1350)}
      ${img("t1-mid", "orda_mid.png", 2400, 1350)}
      ${img("t1-env", "t1_envoys.png", 2400, 1350)}
      ${img("t1-fg", "orda_fg.png", 2400, 1350)}
    </div>
    <div id="t1-letter" style="position:absolute; left:110px; top:110px; width:620px; height:340px;">
      <img class="bg" src="assets/art/card_sentence.png" alt="" style="position:absolute; inset:0; width:100%; height:100%;" />
      <div id="t1-flap" style="position:absolute; left:26px; top:26px; right:26px; height:146px; background:#efe3c6; border-bottom:2px solid #cdbf9f; transform-origin:50% 100%;"></div>
      <div id="t1-seal" style="position:absolute; left:276px; top:136px; width:68px; height:68px; border-radius:50%; background:#9b2c25; box-shadow:inset 0 0 0 8px #c2463a;"></div>
      <div id="t1-text" style="position:absolute; left:50px; top:58px; width:520px; text-align:center; opacity:0;">
        <div style="font-weight:700; font-size:30px; color:#5a4a3a;">Елшілік басшысы</div>
        <div id="t1-name" style="font-family:'CaveatKZ'; font-weight:700; font-size:96px; line-height:1.1; color:#2f6b98; clip-path: inset(0% 100% 0% 0%);">А. Тевкелев</div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:40px; color:#7a3d26;">1731</div>
      </div>
    </div>
${testCard("t1", "1-тест", "Әбілқайыр ханға жіберілген Ресей елшілігін кім басқарды?", ["И. Кириллов", "В. Татищев", "А. Тевкелев", "О. Игельстром"], 2)}
    <div class="fill" id="t1-in" data-layout-allow-occlusion style="background:#f6d9a0;"></div>
    <div class="fill" id="t1-paper" data-layout-allow-occlusion style="background:#f3e9d4; opacity:0;"></div>`;
  const js = `
      tl.set("#t1-cam", { transformOrigin: "0 0", ...${J(c0)} }, 0);
      tl.fromTo("#t1-in", { opacity: 0.85 }, { opacity: 0, duration: 0.45, ease: "power2.out" }, 0);
      // the envoys come in; the camera settles on their leader
      tl.to("#t1-cam", { ...${J(c1)}, duration: 4.2, ease: "power2.inOut" }, 0.2);
      tl.to("#t1-cam", { ...${J(c2)}, duration: 10.4, ease: "sine.inOut" }, 4.4);
      // the folded letter
      tl.fromTo("#t1-letter", { opacity: 0, y: 30, rotation: -3, filter: "blur(8px)" }, { opacity: 1, y: 0, rotation: -2, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 1.6);
      // the answer: the letter opens and the leader's name is written
      tl.to("#t1-seal", { scale: 0.6, opacity: 0, duration: 0.25, ease: "power2.in" }, ${tA});
      tl.to("#t1-flap", { scaleY: 0, opacity: 0.2, duration: 0.45, ease: "power2.inOut" }, ${r3(tA + 0.05)});
      tl.fromTo("#t1-text", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${r3(tA + 0.15)});
      tl.fromTo("#t1-name", { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power1.out" }, ${r3(tA + 0.2)});
${testCardJs("t1", 0.5, tA, 14.7)}
      // into the paper of the letter
      tl.to("#t1-letter", { scale: 4.4, x: 560, y: 380, duration: 0.9, ease: "power3.in" }, 15.05);
      tl.fromTo("#t1-paper", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.in" }, 15.65);`;
  return scene("t1", "", html, js);
}

// ===================== TEST 2 =====================
function t2() {
  const tA = at("t2", "t2_a");
  const css = `
  .lbl { position: absolute; font-family: 'CaveatKZ'; font-weight: 700; color: #3b3430; white-space: nowrap; }`;
  const html = `
    <div class="cam" id="t2-cam">
      ${img("t2-map", "t2_map.jpg", 2400, 1350)}
      ${img("t2-warm", "t2_warm.png", 2400, 1350, " opacity:0;")}
    </div>
    <div class="fill" id="t2-reveal" data-layout-allow-occlusion style="background:#f3e9d4;"></div>
    <div class="lbl" id="t2-l1" style="left:440px; top:250px; font-size:52px;">Жайық</div>
    <div class="lbl" id="t2-l2" style="left:70px; top:840px; font-size:46px;">Каспий теңізі</div>
    <div class="lbl" id="t2-l3" style="left:690px; top:770px; font-size:40px;">Арал</div>
    <div class="lbl" id="t2-l4" style="left:470px; top:420px; font-size:78px; color:#a5481e;">Кіші жүз</div>
${testCard("t2", "2-тест", "Сырым Датұлы бастаған көтеріліс негізінен қай жүздің аумағында өтті?", ["Ұлы жүз", "Кіші жүз", "Орта жүз", "Үш жүздің барлығында бірдей"], 1)}
    <div class="fill" id="t2-paper" data-layout-allow-occlusion style="background:#f3e9d4;"></div>`;
  const js = `
      tl.set("#t2-cam", { transformOrigin: "0 0", scale: 0.85, x: 0, y: -40 }, 0);
      tl.fromTo("#t2-paper", { opacity: 1 }, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0);
      tl.fromTo("#t2-reveal", { xPercent: 0 }, { xPercent: 102, duration: 1.3, ease: "power2.inOut" }, 0.15);
      tl.to("#t2-cam", { scale: 0.9, x: -40, y: -60, duration: 15.5, ease: "sine.inOut" }, 0.4);
      tl.fromTo(["#t2-l1", "#t2-l2", "#t2-l3"], { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3, stagger: 0.25 }, 1.1);
      // the answer: warm colour over the Kishi zhuz settlements on the Zhaiyk
      tl.to("#t2-warm", { opacity: 1, duration: 0.8, ease: "power1.out" }, ${tA});
      tl.fromTo("#t2-l4", { opacity: 0, scale: 0.9, filter: "blur(8px)" }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "expo.out" }, ${r3(tA + 0.15)});
${testCardJs("t2", 0.7, tA, 14.6)}`;
  return scene("t2", css, html, js);
}

// ===================== TEST 3 =====================
function t3() {
  const tA = at("t3", "t3_a");
  const html = `
    <div class="cam" id="t3-cam">
      ${img("t3-plate", "t3h_plate.jpg", 2400, 1350)}
      <div class="lay" id="t3-lw" style="width:2400px; height:1350px;">${img("t3-left", "t3h_left.png", 2400, 1350)}</div>
      <div class="lay" id="t3-rw" style="width:2400px; height:1350px;">${img("t3-right", "t3h_right.png", 2400, 1350)}</div>
      <div class="lay" id="t3-zw" style="width:2400px; height:1350px;">${img("t3-zh", "t3h_zhyrau.png", 2400, 1350)}</div>
      ${img("t3-fg", "t3h_fg.png", 2400, 1350)}
    </div>
${testCard("t3", "3-тест", "XVIII ғасырдағы жыраулар поэзиясының негізгі идеяларының бірі қандай?", ["Зауыт өндірісін дамыту", "Теміржол құрылысын жеделдету", "Қалалық басқаруды өзгерту", "Ел бірлігі мен жерді қорғау"], 3)}`;
  const js = `
      tl.set("#t3-cam", { transformOrigin: "0 0", scale: 0.802, x: 0, y: 0 }, 0);
      tl.to("#t3-cam", { ...${J(cam(0.88, 560, 600, 600, 900))}, duration: 15.5, ease: "sine.inOut" }, 0.5);
      // riders from two sides come up the hill and stop to listen
      tl.fromTo("#t3-lw", { x: -620 }, { x: 0, duration: 3.0, ease: "power2.out" }, 0.2);
      tl.fromTo("#t3-left", { y: 0 }, { y: -7, duration: 0.25, ease: "sine.inOut", repeat: 9, yoyo: true }, 0.2);
      tl.fromTo("#t3-rw", { x: 700 }, { x: 0, duration: 3.2, ease: "power2.out" }, 0.45);
      tl.fromTo("#t3-right", { y: 0 }, { y: -7, duration: 0.27, ease: "sine.inOut", repeat: 9, yoyo: true }, 0.45);
      tl.set("#t3-zw", { transformOrigin: "570px 1060px" }, 0);
      tl.fromTo("#t3-zw", { rotation: -0.7 }, { rotation: 0.7, duration: 1.1, ease: "sine.inOut", repeat: 13, yoyo: true }, 0);
${testCardJs("t3", 1.2, tA, 14.6)}`;
  return scene("t3", "", html, js);
}

// ===================== SENTENCES =====================
function s1() {
  const tA = at("s1", "s1_a");
  const cut = 10.6, mount = 12.6;
  const k0 = { scale: 0.85, x: 0, y: 0 }, k1 = cam(0.92, 1000, 560, 1170, 700, 2880, 1620);
  const o0 = cam(0.9, 900, 640, 1000, 1000), o1 = cam(0.95, 900, 640, 1100, 1000);
  const html = `
    <div class="fill" id="s1-in">
      <div class="cam" id="s1-icam">${img("s1-iplate", "s1_plate.jpg", 2880, 1620)}${img("s1-council", "s1_council.png", 2880, 1620)}</div>
    </div>
    <div class="fill" id="s1-out" style="opacity:0;">
      <div class="cam" id="s1-ocam">
        ${img("s1-oplate", "orda_plate.jpg", 2400, 1350)}
        ${img("s1-omid", "orda_mid.png", 2400, 1350)}
        <div class="lay" id="s1-mount" style="width:2400px; height:1350px;">
          ${img("s1-horse", "s1_horse.png", 2400, 1350)}
          ${img("s1-ride", "s1_ride.png", 2400, 1350, " opacity:0;")}
        </div>
        ${img("s1-stand", "s1_stand.png", 2400, 1350)}
        ${img("s1-ofg", "orda_fg.png", 2400, 1350)}
      </div>
    </div>
${sentenceCard("s1", "1-сөйлем", "Әбілқайыр ханның Ресеймен жақындасу арқылы көздеген мақсаттарының бірі —", "сыртқы жауларға қарсы қолдау тауып, елдің қауіпсіздігін қамтамасыз ету және өзінің хандық билігін нығайту.", "")}`;
  const js = `
      tl.set(["#s1-icam", "#s1-ocam"], { transformOrigin: "0 0" }, 0);
      tl.set("#s1-icam", ${J(k0)}, 0);
      tl.set("#s1-ocam", ${J(o0)}, 0);
      // the khan takes counsel
      tl.to("#s1-icam", { ...${J(k1)}, duration: ${cut}, ease: "sine.inOut" }, 0);
      // outside: the envoy mounts and rides off
      tl.fromTo("#s1-out", { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.inOut" }, ${r3(cut - 0.3)});
      tl.to("#s1-in", { opacity: 0, duration: 0.3 }, ${r3(cut + 0.3)});
      tl.to("#s1-ocam", { ...${J(o1)}, duration: ${r3(22 - cut)}, ease: "sine.inOut" }, ${cut});
      tl.to("#s1-stand", { y: -70, x: 40, opacity: 0, duration: 0.45, ease: "power2.in" }, ${mount});
      tl.fromTo("#s1-ride", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${r3(mount + 0.2)});
      tl.fromTo("#s1-mount", { x: 0 }, { x: 1700, duration: 6.0, ease: "power2.in" }, ${r3(mount + 2.0)});
      tl.fromTo("#s1-horse", { y: 0 }, { y: -10, duration: 0.22, ease: "sine.inOut", repeat: 25, yoyo: true }, ${r3(mount + 2.0)});
      tl.fromTo("#s1-ride", { y: 0 }, { y: -10, duration: 0.22, ease: "sine.inOut", repeat: 25, yoyo: true, immediateRender: false }, ${r3(mount + 2.0)});
${sentenceCardJs("s1", 0.8, tA, 21.2)}`;
  return scene("s1", "", html, js);
}
function s2() {
  const tA = at("s2", "s2_a");
  const p0 = cam(0.86, 960, 560, 1300, 900), p1 = cam(1.0, 960, 640, 1300, 1080);
  const html = `
    <div class="cam" id="s2-cam">
      ${img("s2-plate", "s2_plate.jpg", 2400, 1350)}
      ${img("s2-herd", "s2_herd.png", 2400, 1350)}
    </div>
    <div class="cam" id="s2-fcam">${img("s2-fg", "s2_fg.png", 2400, 1350)}</div>
${sentenceCard("s2", "2-сөйлем", "Патша үкіметінің қазақтардың Жайықтан өтуіне қойған шектеулері", "жайылым тапшылығын күшейтіп, мал шаруашылығына зиян келтірді және халық наразылығын туғызды.", "")}`;
  const js = `
      tl.set(["#s2-cam", "#s2-fcam"], { transformOrigin: "0 0" }, 0);
      tl.fromTo("#s2-cam", ${J(p0)}, { ...${J(p1)}, duration: 21, ease: "sine.inOut" }, 0);
      tl.fromTo("#s2-fcam", { scale: 0.86, x: -40, y: -40 }, { scale: 0.95, x: -420, y: -90, duration: 21, ease: "sine.inOut" }, 0);
${sentenceCardJs("s2", 0.8, tA, 20.9)}`;
  return scene("s2", "", html, js);
}
function s3() {
  const tA = at("s3", "s3_a");
  const cut = 11.4;
  const html = `
    <div class="fill" id="s3-a">
      <div class="cam" id="s3-acam">
        ${img("s3-aplate", "orda_plate.jpg", 2400, 1350)}
        ${img("s3-amid", "orda_mid.png", 2400, 1350)}
        <div class="lay" id="s3-rw" style="width:2400px; height:1350px;">${img("s3-riders", "s3_riders.png", 2400, 1350)}</div>
      </div>
      <div class="cam" id="s3-ycam">${img("s3-young", "s3_young.png", 2400, 1350)}</div>
    </div>
    <div class="fill" id="s3-b" style="opacity:0;">
      <div class="cam" id="s3-bcam">
        ${img("s3-bplate", "s3_plate.jpg", 2400, 1350)}
        <div class="lay" id="s3-zw" style="width:2400px; height:1350px;">${img("s3-old", "s3_zhyrau.png", 2400, 1350)}</div>
        ${img("s3-youths", "s3_youths.png", 2400, 1350)}
      </div>
    </div>
    <div class="fill" id="s3-years" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>
    <div id="s3-yt" style="position:absolute; left:0; right:0; top:500px; text-align:center; font-family:'CaveatKZ'; font-weight:700; font-size:88px; color:#7a3d26; opacity:0;">жылдар өтті…</div>
${sentenceCard("s3", "3-сөйлем", "Жырауларды тарихи оқиғалардың куәгері деп атауға болады, себебі", "олар өздері өмір сүрген кезеңдегі оқиғаларды, елдің жағдайын және батырлардың ерлігін шығармаларында бейнеледі.", "")}`;
  const js = `
      tl.set(["#s3-acam", "#s3-ycam", "#s3-bcam"], { transformOrigin: "0 0" }, 0);
      // the riders come home while the young zhyrau watches
      tl.fromTo("#s3-acam", ${J(cam(0.9, 960, 560, 1300, 900))}, { ...${J(cam(1.0, 960, 560, 1250, 920))}, duration: ${cut}, ease: "sine.inOut" }, 0);
      tl.fromTo("#s3-ycam", { scale: 0.86, x: 0, y: 0 }, { scale: 0.9, x: -40, y: -10, duration: ${cut}, ease: "sine.inOut" }, 0);
      tl.set("#s3-rw", { transformOrigin: "1300px 920px" }, 0);
      tl.fromTo("#s3-rw", { scale: 0.75, x: 260, y: -30 }, { scale: 1.12, x: -120, y: 30, duration: ${cut}, ease: "none" }, 0);
      tl.fromTo("#s3-riders", { y: 0 }, { y: -6, duration: 0.24, ease: "sine.inOut", repeat: 45, yoyo: true }, 0);
      // years pass
      tl.fromTo("#s3-years", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.in" }, ${r3(cut - 0.5)});
      tl.fromTo("#s3-yt", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.3 }, ${r3(cut - 0.2)});
      tl.set("#s3-a", { opacity: 0 }, ${r3(cut + 0.1)});
      tl.set("#s3-b", { opacity: 1 }, ${r3(cut + 0.1)});
      tl.to("#s3-yt", { opacity: 0, filter: "blur(6px)", duration: 0.25 }, ${r3(cut + 1.0)});
      tl.to("#s3-years", { opacity: 0, duration: 0.6, ease: "power1.out" }, ${r3(cut + 1.1)});
      tl.fromTo("#s3-bcam", ${J(cam(0.9, 960, 640, 1200, 1050))}, { ...${J(cam(0.96, 960, 660, 1200, 1080))}, duration: ${r3(23 - cut)}, ease: "sine.inOut" }, ${cut});
      tl.set("#s3-zw", { transformOrigin: "1200px 1130px" }, 0);
      tl.fromTo("#s3-zw", { rotation: -0.7 }, { rotation: 0.7, duration: 1.1, ease: "sine.inOut", repeat: 9, yoyo: true }, ${cut});
${sentenceCardJs("s3", 0.8, tA, 22.0)}`;
  return scene("s3", "", html, js);
}

// ===================== ESSAY =====================
function essay() {
  const S = (id) => at("essay", id);
  const bS = r3(S("e1a") - 0.5), cS = r3(S("e2a") - 0.35), dS = r3(S("e3a") - 0.45), eS = r3(S("e4a") - 0.35), fS = r3(S("e4b") - 0.25);
  const titleOut = r3(end("essay", "e_title") + 0.25);
  const html = `
    <div class="fill shot" id="e-a">
      <div class="cam" id="e-a-cam">${img("e-a-plate", "t3h_plate.jpg", 2400, 1350)}${img("e-a-l", "t3h_left.png", 2400, 1350)}${img("e-a-r", "t3h_right.png", 2400, 1350)}${img("e-a-z", "t3h_zhyrau.png", 2400, 1350)}${img("e-a-fg", "t3h_fg.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-c" style="opacity:0;">
      <div class="cam" id="e-c-cam">${img("e-c-plate", "t3_plate.jpg", 2880, 1620)}${img("e-c-figs", "t3_figs.png", 2880, 1620)}</div>
    </div>
    <div class="fill shot" id="e-d" style="opacity:0;">
      <div class="cam" id="e-d-cam">${img("e-d-plate", "e_aq_plate.jpg", 2400, 1350)}${img("e-d-figs", "e_aq_figs.png", 2400, 1350)}</div>
      <div class="fill" id="e-d-glow" style="background: radial-gradient(ellipse 34% 30% at 50% 82%, rgba(255,178,74,0.35), rgba(255,178,74,0) 70%);"></div>
    </div>
    <div class="fill shot" id="e-e" style="opacity:0;">
      <div class="cam" id="e-e-cam">${img("e-e-plate", "ink_riders.jpg", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="e-f" style="opacity:0;">
      <div class="cam" id="e-f-cam">${img("e-f-plate", "in_plate.jpg", 2880, 1620)}${img("e-f-child", "in_child.png", 2880, 1620)}${img("e-f-hand", "in_hand.png", 2880, 1620)}</div>
    </div>
    <img class="lay" data-layout-allow-overflow id="e-wipe1" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <img class="lay" data-layout-allow-overflow id="e-wipe2" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="fill" id="e-dip" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>
    <div class="card" id="e-title" style="left:220px; top:250px; width:1480px; height:330px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:80px; top:56px; width:1320px;">
        <div class="tag">Эссе</div>
        <p style="font-weight:800; font-size:56px; line-height:1.22; margin:14px 0 0;">«Жыраулар шығармалары халықтың рухын қалай көтерді?»</p>
      </div>
    </div>
    <div class="card" id="e-strip" style="left:190px; top:100px; width:1200px; height:118px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:30px; line-height:1.25; white-space:nowrap;"><span style="font-family:'CaveatKZ'; font-size:40px; color:#7a3d26;">Эссе</span> · Жыраулар шығармалары халықтың рухын қалай көтерді?</div>
    </div>
    <div class="card etag" id="e-tag1" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Тезис</div></div>
    <div class="card etag" id="e-tag2" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="e-tag3" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="card etag" id="e-tag4" style="left:1410px; top:100px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">Қорытынды</div></div>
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
      tl.set(["#e-a-cam", "#e-c-cam", "#e-d-cam", "#e-e-cam", "#e-f-cam"], { transformOrigin: "0 0" }, 0);
      tl.set(["#e-wipe1", "#e-wipe2"], { x: 1920 }, 0);
      // A+B — riders from two sides listen together: title, then the thesis
      tl.fromTo("#e-a-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.95, 760, 600, 640, 960))}, duration: ${cS}, ease: "sine.inOut" }, 0);
      tl.fromTo("#e-title", { opacity: 0, y: 24, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.6, ease: "expo.out" }, 0.8);
      tl.to("#e-title", { opacity: 0, filter: "blur(6px)", duration: 0.3, ease: "power2.in" }, ${titleOut});
      tl.fromTo("#e-strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(titleOut + 0.3)});
${tag(1, r3(bS + 0.2), r3(cS - 0.3))}
      // C — Bukhar counsels Abylai (argument 1)
      ${wipe("e-wipe1", r3(cS - 0.55))}
      ${hide("e-a", cS)} ${show("e-c", cS)}
      tl.fromTo("#e-c-cam", ${J(cam(0.75, 560, 560, 860, 640, 2880, 1620))}, { ...${J(cam(0.86, 660, 520, 860, 600, 2880, 1620))}, duration: ${r3(dS - cS + 0.2)}, ease: "sine.inOut" }, ${cS});
${tag(2, r3(cS + 0.3), r3(dS - 0.3))}
      // D — Aqtamberdi's tolgau and the young man (argument 2)
      ${show("e-d", r3(dS - 0.4), 0.5)} ${hide("e-c", r3(dS + 0.1))}
      tl.fromTo("#e-d-cam", ${J(cam(0.85, 960, 600, 1200, 900))}, { ...${J(cam(0.95, 960, 640, 1200, 980))}, duration: ${r3(eS - dS + 0.4)}, ease: "sine.inOut" }, ${r3(dS - 0.4)});
      tl.fromTo("#e-d-glow", { opacity: 0.6 }, { opacity: 1, duration: 0.18, ease: "sine.inOut", repeat: ${Math.floor((eS - dS) / 0.18)}, yoyo: true }, ${dS});
${tag(3, r3(dS + 0.3), r3(eS - 0.3))}
      // E — the batyrs the zhyraus sang (conclusion)
      ${wipe("e-wipe2", r3(eS - 0.55))}
      ${hide("e-d", eS)} ${show("e-e", eS)}
      tl.fromTo("#e-e-cam", { scale: 0.85, x: 0, y: -40 }, { scale: 0.85, x: -120, y: -40, duration: ${r3(fS - eS + 0.6)}, ease: "none" }, ${eS});
${tag(4, r3(eS + 0.3), 58.7)}
      // F — the child from the opening plays the tune himself
      ${show("e-f", r3(fS - 0.3), 0.6)}
      tl.fromTo("#e-f-cam", ${J(cam(1.0, 760, 620, 560, 900, 2880, 1620))}, { ...${J(cam(1.12, 760, 640, 560, 960, 2880, 1620))}, duration: ${r3(60 - fS + 0.3)}, ease: "sine.inOut" }, ${r3(fS - 0.3)});
      tl.fromTo("#e-f-hand", { y: 0 }, { y: 12, duration: 0.2, ease: "sine.inOut", repeat: ${Math.floor((59 - fS) / 0.2)}, yoyo: true }, ${r3(fS + 0.4)});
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
