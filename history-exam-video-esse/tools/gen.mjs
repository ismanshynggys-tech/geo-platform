// Scaffold generator: writes compositions/film.html, compositions/captions.html and index.html
// from the narration timings. Usage: node tools/gen.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const T = JSON.parse(readFileSync(join(ROOT, "assets/voice/timings.json"), "utf8")).film;
const FONTS = readFileSync(join(ROOT, "assets/fonts/fonts.css"), "utf8").trim();
const DUR = T.duration;

const r3 = (n) => Math.round(n * 1000) / 1000;
const at = (id) => T.chunks.find((c) => c.id === id).start;
const end = (id) => T.chunks.find((c) => c.id === id).end;
// camera: put art point (ax, ay) at frame point (fx, fy) at scale s, never showing an edge
const clampX = (x, s, W) => Math.min(0, Math.max(1920 - W * s, x));
const clampY = (y, s, H) => Math.min(0, Math.max(1080 - H * s, y));
const cam = (s, fx, fy, ax, ay, W = 2400, H = 1350) => ({ scale: s, x: r3(clampX(fx - ax * s, s, W)), y: r3(clampY(fy - ay * s, s, H)) });
const J = (o) => JSON.stringify(o);

// shot boundaries, all driven by the words
const S1 = 2.6; // watchtower → the line of forts (argument 1 opens)
const S2 = r3(at("e2b") - 0.3); // fort on the rich riverside meadow
const S3 = r3(at("e2c") - 0.3); // the caravan is turned off its old route
const WIPE = r3(end("e2c") + 0.02); // wash wipe between the arguments
const S4 = r3(WIPE + 0.55); // the guarded Zhaiyk crossing (argument 2)
const S5 = r3(at("e3b") - 0.35); // the riders of the uprising
const OUT = r3(DUR - 1.2);
const TRACE = r3(at("e2a") + 3.1); // "…шептер салу…": the fort line is traced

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

const img = (id, file, w, h) => `<img class="lay" id="${id}" src="assets/art/${file}" alt="" style="width:${w}px; height:${h}px;" />`;

// ===================== FILM =====================
function film() {
  const html = `
    <div class="fill shot" id="sh0">
      <div class="cam" id="sh0-cam">${img("sh0-plate", "e_steppe.jpg", 2400, 1350)}${img("sh0-fg", "e_steppe_fg.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="sh1" style="opacity:0;">
      <div class="cam" id="sh1-cam">
        ${img("sh1-plate", "t13_plate.jpg", 2400, 1350)}
        <svg class="lay" width="2400" height="1350" viewBox="0 0 2400 1350"><path id="sh1-line" d="M0,628 C430,628 820,650 1320,692 C1600,716 1800,746 1900,762" pathLength="1" stroke="#e3a14a" stroke-width="40" fill="none" stroke-linecap="round" stroke-dasharray="1 1.1" stroke-dashoffset="1.02" opacity="0" /></svg>
        ${img("sh1-tower", "t13_tower.png", 2400, 1350)}
      </div>
    </div>
    <div class="fill shot" id="sh2" style="opacity:0;">
      <div class="cam" id="sh2-cam">${img("sh2-plate", "pano_plate.jpg", 3600, 1350)}${img("sh2-mid", "pano_mid.png", 3600, 1350)}${img("sh2-herd", "e_herders.png", 3600, 1350)}${img("sh2-fg", "pano_fg.png", 3600, 1350)}</div>
    </div>
    <div class="fill shot" id="sh3" style="opacity:0;">
      <div class="cam" id="sh3-cam">
        ${img("sh3-plate", "s13_plate.jpg", 2400, 1350)}
        <div class="lay" id="sh3-cw" style="width:2400px; height:1350px;">${img("sh3-car", "s13_caravan.png", 2400, 1350)}</div>
      </div>
    </div>
    <div class="fill shot" id="sh4" style="opacity:0;">
      <div class="cam" id="sh4-cam">${img("sh4-plate", "s2_plate.jpg", 2400, 1350)}${img("sh4-herd", "s2_herd.png", 2400, 1350)}</div>
      <div class="cam" id="sh4-fcam">${img("sh4-fg", "s2_fg.png", 2400, 1350)}</div>
    </div>
    <div class="fill shot" id="sh5" style="opacity:0;">
      <div class="cam" id="sh5-cam">${img("sh5-plate", "ink_riders.jpg", 2400, 1350)}</div>
    </div>
    <img class="lay" data-layout-allow-overflow id="wipe" src="assets/art/wash_wipe.png" alt="" style="width:3800px; height:1350px; top:-135px;" />
    <div class="card" id="title" style="left:900px; top:210px; width:880px; height:420px;">
      <img class="bg" src="assets/art/card_title.png" alt="" />
      <div class="in" style="left:64px; top:60px; width:760px;">
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:104px; line-height:1; color:#2e2a3b;"><span class="iw">Қазақстан</span> <span class="iw">тарихы</span></div>
        <div style="font-family:'CaveatKZ'; font-weight:700; font-size:76px; line-height:1.1; color:#7a3d26; margin-top:10px;"><span class="iw">Эссе</span> <span class="iw">·</span> <span class="iw">дәлелдер</span></div>
      </div>
    </div>
    <div class="card" id="strip" style="left:190px; top:100px; width:1200px; height:150px;">
      <img class="bg" src="assets/art/card_strip.png" alt="" />
      <div class="in" style="left:46px; top:34px; width:1100px; font-weight:700; font-size:29px; line-height:1.25;"><span style="font-family:'CaveatKZ'; font-size:38px; color:#7a3d26;">Эссе</span> · Жер мәселесі неліктен ұлт-азаттық күрестің басты себептерінің бірі болды?</div>
    </div>
    <div class="card etag" id="tag1" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">1-дәлел</div></div>
    <div class="card etag" id="tag2" style="left:1410px; top:102px;"><img class="bg" src="assets/art/card_tag.png" alt="" /><div class="in tag">2-дәлел</div></div>
    <div class="fill" id="endpaper" data-layout-allow-occlusion style="background:#efe4cc; opacity:0;"></div>`;
  const css = `
  .etag { width: 300px; height: 118px; opacity: 0; }
  .etag .in { left: 0; right: 0; top: 30px; text-align: center; font-size: 50px; }
  #strip { opacity: 0; }`;
  const xfade = (from, to, t, d = 0.45) => `
      tl.fromTo("#${to}", { opacity: 0 }, { opacity: 1, duration: ${d}, ease: "sine.inOut" }, ${r3(t)});
      tl.to("#${from}", { opacity: 0, duration: 0.01 }, ${r3(t + d)});`;
  const tag = (n, s, e) => `
      tl.fromTo("#tag${n}", { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.4, ease: "expo.out" }, ${r3(s)});
      tl.to("#tag${n}", { opacity: 0, duration: 0.25 }, ${r3(e)});`;
  const js = `
      tl.set([".cam", "#sh3-cw"], { transformOrigin: "0 0" }, 0);
      tl.set("#wipe", { x: 1920 }, 0);
      // 0 — the steppe, the title
      tl.fromTo("#sh0-cam", ${J(cam(0.82, 960, 600, 1200, 760))}, { ...${J(cam(0.88, 960, 600, 1200, 760))}, duration: ${r3(S1 + 0.5)}, ease: "sine.inOut" }, 0);
      tl.fromTo("#title", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "expo.out" }, 0.25);
      tl.fromTo("#title .iw", { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.1 }, 0.4);
      tl.to("#title", { opacity: 0, filter: "blur(6px)", duration: 0.25, ease: "power2.in" }, ${r3(S1 - 0.2)});
      // 1 — argument 1 opens on one watchtower and pulls back along the chain of forts
${xfade("sh0", "sh1", S1)}
      tl.set("#sh1-cam", ${J(cam(2.3, 960, 620, 1975, 560))}, 0);
      tl.to("#sh1-cam", { scale: 0.802, x: 0, y: 0, duration: 3.8, ease: "power2.inOut" }, ${r3(S1 + 0.1)});
      tl.to("#sh1-cam", { ...${J(cam(0.86, 600, 560, 760, 700))}, duration: ${r3(S2 - S1 - 3.4)}, ease: "sine.inOut" }, ${r3(S1 + 3.9)});
      tl.set("#sh1-line", { opacity: 0.6 }, ${TRACE});
      tl.fromTo("#sh1-line", { attr: { "stroke-dashoffset": 1.02 } }, { attr: { "stroke-dashoffset": 0 }, duration: 1.3, ease: "power2.inOut" }, ${TRACE});
      tl.fromTo("#strip", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" }, ${r3(S1 + 0.15)});
${tag(1, S1 + 0.3, WIPE + 0.2)}
      // 2 — "шұрайлы қоныстарды иеленді": the fort stands on the green bank of the river
${xfade("sh1", "sh2", S2)}
      tl.fromTo("#sh2-cam", ${J(cam(0.9, 760, 600, 1000, 820, 3600))}, { ...${J(cam(0.95, 960, 600, 1300, 820, 3600))}, duration: ${r3(S3 - S2 + 0.5)}, ease: "sine.inOut" }, ${S2});
      // 3 — "кедергі келтірді": the caravan and its herd are turned off the old route at the line
${xfade("sh2", "sh3", S3, 0.4)}
      tl.fromTo("#sh3-cam", ${J(cam(0.86, 960, 640, 1100, 1000))}, { ...${J(cam(0.9, 960, 640, 1150, 960))}, duration: ${r3(S4 - S3)}, ease: "sine.inOut" }, ${S3});
      tl.set("#sh3-cw", { transformOrigin: "700px 1200px" }, 0);
      tl.fromTo("#sh3-cw", { x: 240, y: -40, scale: 0.98 }, { x: 560, y: -120, scale: 0.92, duration: 1.7, ease: "sine.out" }, ${S3});
      tl.to("#sh3-cw", { x: 650, y: -300, scale: 0.72, duration: ${r3(S4 - S3 - 1.7)}, ease: "sine.inOut" }, ${r3(S3 + 1.7)});
      tl.fromTo("#sh3-car", { y: 0 }, { y: -6, duration: 0.3, ease: "sine.inOut", repeat: 15, yoyo: true }, ${S3});
      // wash wipe → argument 2
      tl.fromTo("#wipe", { x: 1920 }, { x: -3800, duration: 1.1, ease: "power1.inOut" }, ${WIPE});
      tl.to("#sh3", { opacity: 0, duration: 0.01 }, ${S4});
      tl.set("#sh4", { opacity: 1 }, ${S4});
${tag(2, S4 + 0.35, OUT - 0.3)}
      // 4 — the guarded Zhaiyk crossing; the herd is crowded onto the bare bank
      tl.fromTo("#sh4-cam", ${J(cam(0.9, 960, 560, 1500, 860))}, { ...${J(cam(1.0, 960, 640, 1300, 1080))}, duration: ${r3(S5 - S4 + 0.5)}, ease: "sine.inOut" }, ${S4});
      tl.fromTo("#sh4-fcam", { scale: 0.9, x: -60, y: -60 }, { scale: 0.98, x: -380, y: -110, duration: ${r3(S5 - S4 + 0.5)}, ease: "sine.inOut" }, ${S4});
      // 5 — "Сырым Датұлы бастаған көтеріліс": the riders
${xfade("sh4", "sh5", S5, 0.5)}
      tl.fromTo("#sh5-cam", { scale: 0.802, x: 0, y: 0 }, { ...${J(cam(0.93, 900, 700, 960, 1010))}, duration: ${r3(DUR - S5)}, ease: "sine.inOut" }, ${S5});
      tl.to("#strip", { opacity: 0, duration: 0.4 }, ${r3(OUT - 0.3)});
      tl.fromTo("#endpaper", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.in" }, ${r3(DUR - 0.95)});`;
  return scene("film", css, html, js);
}

// ===================== CAPTIONS =====================
function captions() {
  const groups = T.chunks.map((c) => ({ id: c.id, text: c.sub, s: r3(c.start - 0.05), d: r3(c.end - c.start + 0.25) }));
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

// ===================== ROOT =====================
function root() {
  const cues = JSON.parse(readFileSync(join(ROOT, "assets/audio/cues.json"), "utf8"));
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
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1920" data-height="1080">
      <div id="film" class="clip" data-composition-id="film" data-composition-src="compositions/film.html" data-start="0" data-duration="${DUR}" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080" style="z-index:1;"></div>
      <img id="paper" class="clip" data-layout-allow-occlusion src="assets/art/paper_overlay.jpg" alt="" data-start="0" data-duration="${DUR}" data-track-index="3" style="position:absolute; left:0; top:0; width:1920px; height:1080px; mix-blend-mode:multiply; z-index:3; pointer-events:none;" />
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${DUR}" data-track-index="4" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:4;"></div>
      <audio id="vo" class="clip" src="assets/voice/vo_film.wav" data-start="0" data-duration="${DUR}" data-track-index="10" data-volume="1"></audio>
      <audio id="music" class="clip" src="assets/audio/music_dombra.wav" data-start="0" data-duration="${DUR}" data-track-index="11" data-volume="1"></audio>
      <audio id="wind" class="clip" src="assets/audio/amb_wind.wav" data-start="0" data-duration="${DUR}" data-track-index="12" data-volume="1"></audio>
      <audio id="river" class="clip" src="assets/audio/amb_river.wav" data-start="0" data-duration="${DUR}" data-track-index="13" data-volume="1"></audio>
      <audio id="hooves" class="clip" src="assets/audio/amb_hooves.wav" data-start="0" data-duration="${DUR}" data-track-index="14" data-volume="1"></audio>
${cues.swish.map((t, i) => `      <audio id="swish-${i + 1}" class="clip" src="assets/audio/sfx_swish_a.wav" data-start="${r3(t)}" data-duration="0.9" data-track-index="15" data-volume="0.7"></audio>`).join("\n")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}

writeFileSync(join(ROOT, "compositions", "film.html"), film());
writeFileSync(join(ROOT, "compositions", "captions.html"), captions());
writeFileSync(join(ROOT, "index.html"), root());
console.log("wrote film, captions, index.html", { S1, S2, S3, WIPE, S4, S5, DUR });
