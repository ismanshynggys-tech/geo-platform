/* География QUIZ: 7–11-сынып тесттері, оқушы / мұғалім / әкімші жүйесімен.
 *
 * Барлық аккаунт, тест және тіркелген нәтиже осы беттің ішіндегі #gq-state JSON-да тұрады. Әкімші (claude.ai-дағы иесі не
 * өңдеу құқығы бар адам) өзгерткенде бет өзінің жаңа нұсқасын жариялайды (artifact capability); data/ және img/ файлдары
 * өзгермейді. Оқушы нәтижесі бақылау қосындысы бар қысқа кодқа айналады (GQ-…), мұғалім оны панельге қояды. Өңдеу құқығы
 * жоқ мұғалімнің өзгерістері GT-… кодына жиналады, әкімші оны енгізеді.
 * Құпия сөздер бетте тек PBKDF2 хэш түрінде тексеріледі; әкімші көруі үшін олардың RSA-OAEP шифрланған көшірмесі бар, ал
 * жабық кілт әкімшінің құпия сөзімен (PBKDF2 → AES-GCM) шифрланған. Бұл — сабақты ұйымдастыруға арналған тосқауыл:
 * сілтемесі бар адам беттің файлдарын бәрібір жүктей алады.
 */
(() => {
'use strict';
const INDEX = /*__INDEX__*/[];
const GRADES = /*__GRADES__*/[];
const TEMPLATE = /*__TEMPLATE__*/'';
const PLATFORM_URL = /*__URL__*/'';
const SKELETON = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>';
const EMBED = window.GEO_DATA || null;
const NQ = 40;
const COMPO = [['S', 'бір жауапты'], ['C', 'мәтінмен жұмыс'], ['P', 'сәйкестендіру'], ['M', 'көп жауапты']];

const $ = id => document.getElementById(id);
const app = $('app'), layer = $('layer'), topEl = $('top'), saveEl = $('savebar');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LETTERS = ['a', 'b', 'c', 'd', 'e', 'f'];
const TYPE = { s: 'Бір дұрыс жауап', c: 'Мәтінмен жұмыс', p: 'Сәйкестендіру', m: 'Бірнеше дұрыс жауап' };
const kk = (a, b) => String(a).localeCompare(String(b), 'kk');

// ------------------------------------------------------------ уақыт: Астана (UTC+5); сағат сервердің уақытына теңестіріледі
const TZ = 5 * 3600e3;
let clockOff = 0;
try { fetch(location.href.split('#')[0], { method: 'HEAD', cache: 'no-store' }).then(r => { const d = Date.parse(r.headers.get('date') || ''); if (d && Math.abs(d - Date.now()) > 120000) clockOff = d - Date.now(); }).catch(() => {}); } catch (e) {}
const now = () => Date.now() + clockOff;
const p2 = n => String(n).padStart(2, '0');
const astana = ts => { const d = new Date(ts + TZ); return `${p2(d.getUTCDate())}.${p2(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}, ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`; };
const toInput = ts => new Date(ts + TZ).toISOString().slice(0, 16);
const fromInput = v => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(v || ''); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - TZ : NaN; };
const fmt = ms => { ms = Math.max(0, ms); let s = Math.ceil(ms / 1000); const m = Math.floor(s / 60); s %= 60; return p2(m) + ':' + p2(s); };
const mmss = s => `${Math.floor(s / 60)}:${p2(s % 60)}`;

// ------------------------------------------------------------ сақтау орындары (құрылғыда)
const mkStore = get => ({
  get(k, d = null) { try { const v = get().getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { get().setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { get().removeItem(k); } catch (e) {} },
});
const LS = mkStore(() => localStorage), SS = mkStore(() => sessionStorage);

// ------------------------------------------------------------ криптография
const enc = new TextEncoder(), dec = new TextDecoder();
const subtle = (window.crypto || {}).subtle;
const toB64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64url = bytes => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = s => fromB64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz', PWCH = 'abcdefghjkmnpqrstuvwxyz23456789';
const newId = () => Array.from(rnd(6), b => B36[b % 36]).join('');
const genPass = (n = 6) => Array.from(rnd(n), b => PWCH[b % PWCH.length]).join('');
const newSalt = () => toB64(rnd(12));
const rndSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] >>> 1) || 1;
async function sha256hex(t) { const b = await subtle.digest('SHA-256', enc.encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function pwHash(pw, salt) {
  const key = await subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return toB64(await subtle.deriveBits({ name: 'PBKDF2', salt: fromB64(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
}
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ------------------------------------------------------------ күй (беттің ішінде)
let ST = { v: 1, rev: 0, saved: 0, admin: null, vault: null, students: [], teachers: [], tests: [], results: [] };
try { const j = JSON.parse(($('gq-state') || {}).textContent || '{}'); if (j && j.v === 1) ST = Object.assign(ST, j); } catch (e) {}
for (const k of ['students', 'teachers', 'tests', 'results']) if (!Array.isArray(ST[k])) ST[k] = [];
let savedJSON = JSON.stringify(ST);
const isDirty = () => JSON.stringify(ST) !== savedJSON;

const studentById = id => ST.students.find(s => s.id === id);
const teacherById = id => ST.teachers.find(t => t.id === id);
const testById = id => ST.tests.find(t => t.id === id);
// мұғалімге сынып толығымен (t.classes) не жеке оқушы (t.studs) бекітіледі; сыныпқа кейін қосылған оқушы да кіреді
const linked = (t, s) => !!s && ((t.classes || []).includes(s.cls || '—') || (t.studs || []).includes(s.id));
const studsOf = t => ST.students.filter(s => linked(t, s));
const teachersOf = sid => { const s = studentById(sid); return ST.teachers.filter(t => linked(t, s)); };
const allLogins = () => new Set([...ST.students, ...ST.teachers, ...(ST.admin ? [ST.admin] : [])].map(a => a.login));
const LOGIN_OK = /^[a-z0-9][a-z0-9._-]{2,31}$/;
function checkLogin(l, self) {
  if (/[а-яёәғқңөұүһі]/.test(l)) return 'Логинді латын әріптерімен жазыңыз.';
  if (!LOGIN_OK.test(l)) return 'Логин 3–32 таңба болсын: латын әріптері, сандар, нүкте, сызықша.';
  if ([...ST.students, ...ST.teachers, ...(ST.admin ? [ST.admin] : [])].some(a => a !== self && a.login === l)) return `«${l}» логині бос емес, басқасын жазыңыз.`;
  return '';
}
const checkPass = p => p.length < 6 ? 'Құпия сөз кемінде 6 таңба болсын.' : /\s/.test(p) ? 'Құпия сөзде бос орын болмасын.' : p.length > 40 ? 'Құпия сөз 40 таңбадан аспасын.' : '';
const classes = list => [...new Set(list.map(s => s.cls || '—'))].sort(kk);
const byClsName = (a, b) => kk(a.cls || '', b.cls || '') || kk(a.name, b.name);
// тізімде үш сөзді аттар «Тегі Аты Әкесінің аты», екі сөзділер «Аты Тегі» түрінде
const firstName = s => { const p = s.name.split(/\s+/).filter(Boolean); return (p.length > 2 ? p[1] : p[0]) || ''; };

// ------------------------------------------------------------ тақырыптар
const TOPICS = [];
INDEX.forEach((sec, si) => sec.topics.forEach((t, ti) => TOPICS.push(Object.assign({}, t, { g: sec.g, si, ti, sec: sec.sec, ord: TOPICS.length }))));
const TMAP = new Map(TOPICS.map(t => [t.id, t]));
const gradeOf = id => GRADES.find(G => G.g === String(id).split('-')[0]) || GRADES[0];
const stripN = title => { const m = /^§\s*\d+(?:\s*[–-]\s*\d+)?\.\s*/.exec(title); return m ? title.slice(m[0].length) : title; };
const tLabel = id => { const t = TMAP.get(id); return t ? `${t.g}-сын. §${t.n}` : id; };
function topicsSummary(ids) {
  const by = {};
  ids.map(id => TMAP.get(id)).filter(Boolean).sort((a, b) => a.ord - b.ord).forEach(t => { (by[t.g] = by[t.g] || []).push('§' + t.n); });
  return Object.keys(by).sort().map(g => `${g}-сынып: ${by[g].join(', ')}`).join('; ');
}
const cache = {};
function loadSection(si) {
  if (cache[si]) return cache[si];
  if (EMBED) return (cache[si] = Promise.resolve(EMBED[si]));
  return (cache[si] = fetch(INDEX[si].file).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete cache[si]; throw e; }));
}
// 9–11-сынып суреттері img/<сынып>/p*.json жинақтарында (base64 webp): тақырып ашылғанда керек жинақтар жүктеліп,
// әр суретке src (data: URL) қойылады. 7–8-сынып суреттерінде src бірден бар.
const packs = {};
const loadPack = f => packs[f] || (packs[f] = fetch(f).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).catch(e => { delete packs[f]; throw e; }));
async function withPics(topic) {
  if (topic._pics) return topic;
  const imgs = [];
  topic.v.forEach(V => { V.items.forEach(it => { if (it.img && it.img.pk) imgs.push(it.img); }); (V.ctx || []).forEach(c => { if (c && c.img && c.img.pk) imgs.push(c.img); }); });
  const need = [...new Set(imgs.map(x => x.pk))], got = await Promise.all(need.map(loadPack)), P = {};
  need.forEach((f, i) => { P[f] = got[i]; });
  imgs.forEach(x => { if (!x.src) { const b = P[x.pk][x.k]; if (!b) throw new Error('сурет табылмады'); x.src = 'data:image/webp;base64,' + b; } });
  topic._pics = true;
  return topic;
}
// pics=false: суреттер керек емес (статистика, алдын ала тексеру), жинақтар жүктелмейді
async function loadTopic(id, pics = true) { const t = TMAP.get(id); if (!t) throw new Error('тақырып табылмады'); const T = (await loadSection(t.si))[t.ti]; return pics ? withPics(T) : T; }

// ------------------------------------------------------------ аралас тест: таңдалған тақырыптардан 40 сұрақ (25+5+5+5)
// Әр тақырыптан бір нұсқа алынады (бір нұсқаның сұрақтары бір-біріне жауап ашпайтындай тексерілген), сұрақтар тақырыптарға
// кезекпен бөлінеді. Бәрі seed-ке тәуелді: бір seed пен бір тақырыптар тізімі әр құрылғыда бірдей тест береді.
function prng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuf = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kindOf = it => it.t === 'p' ? 'P' : it.t === 'm' ? 'M' : (it.c !== null && it.c !== undefined) ? 'C' : 'S';
// Аралас тест құрамы тек тақырыптар тізіміне тәуелді: 7–8 нұсқаларында 25+5+5+5, 9–11 нұсқаларында 28+3+4+5.
// Мәтінмен жұмыс бір тақырыптың мәтінінен алынады (ең қысқа мәтін блогына дейін), жетпеген сұрақ бір жауаптылармен толады.
function layoutOf(ids) {
  const T = (ids || []).map(id => TMAP.get(id)).filter(t => t && t.k);
  if (!T.length) return { S: 25, C: 5, P: 5, M: 5 };
  const C = Math.min(...T.map(t => t.k[1])), P = Math.min(5, T.reduce((a, t) => a + t.k[2], 0)), M = Math.min(5, T.reduce((a, t) => a + t.k[3], 0));
  return { S: NQ - C - P - M, C, P, M };
}
const kindRanges = ids => { const L = layoutOf(ids), a = L.S, b = a + L.C, c = b + L.P; return [['Бір жауапты', 0, a], ['Мәтінмен жұмыс', a, b], ['Сәйкестендіру', b, c], ['Көп жауапты', c, NQ]]; };
async function buildMixed(topics, seed, pics = true) {
  const ids = [...new Set(topics)].filter(id => TMAP.has(id)).sort((a, b) => TMAP.get(a).ord - TMAP.get(b).ord);
  if (!ids.length) throw new Error('тақырып таңдалмаған');
  const r = prng(seed >>> 0);
  const T = [];
  for (const id of ids) {
    const topic = await loadTopic(id, pics);
    const vi = Math.floor(r() * topic.v.length), V = topic.v[vi];
    const pools = { S: [], C: [], P: [], M: [] };
    V.items.forEach((it, i) => pools[kindOf(it)].push(i));
    for (const k of ['S', 'P', 'M']) pools[k] = shuf(pools[k], r);
    T.push({ id, V, vi, pools });
  }
  const order = shuf(T.map((_, i) => i), r);
  const isImg = x => !!T[x.ti].V.items[x.ix].img;
  // кітаптағыдай: алдымен суретсіз, соңында суретті сұрақтар; әр топтың ішінде тақырып реті
  const cmp = (a, b) => (isImg(a) - isImg(b)) || (T[a.ti].id === T[b.ti].id ? a.ix - b.ix : TMAP.get(T[a.ti].id).ord - TMAP.get(T[b.ti].id).ord);
  const pick = (k, n, off) => {
    const out = [], ptr = T.map(() => 0);
    for (let i = 0, miss = 0; out.length < n && miss < T.length; i++) {
      const ti = order[(i + off) % T.length], t = T[ti];
      if (ptr[ti] < t.pools[k].length) { out.push({ ti, ix: t.pools[k][ptr[ti]++] }); miss = 0; } else miss++;
    }
    return out;
  };
  // 25 бір жауапты сұрақ тақырыптарға кезекпен бөлінеді (әр тақырып қамтылады), содан кейін суретті сұрақтар саны
  // таңдалған нұсқалардағы орташа санға (көбіне 4) келтіріледі: ауыстыру тек сол тақырыптың ішінде жасалады
  const L = layoutOf(ids);
  const S = pick('S', L.S, 0);
  const nI = Math.round(T.reduce((a, t) => a + t.V.items.filter(it => kindOf(it) === 'S' && it.img).length, 0) / T.length);
  const used = new Set(S.map(x => x.ti + ':' + x.ix));
  let cnt = S.filter(isImg).length;
  for (const x of shuf(S, r)) {
    if (cnt === nI) break;
    const want = cnt < nI;
    if (isImg(x) === want) continue;
    const alt = T[x.ti].pools.S.find(ix => !used.has(x.ti + ':' + ix) && !!T[x.ti].V.items[ix].img === want);
    if (alt === undefined) continue;
    used.delete(x.ti + ':' + x.ix); used.add(x.ti + ':' + alt); x.ix = alt; cnt += want ? 1 : -1;
  }
  S.sort(cmp);
  const P = pick('P', L.P, L.S).sort(cmp), M = pick('M', L.M, L.S + L.P).sort(cmp);
  const cti = order[Math.floor(r() * T.length)], cT = T[cti];
  const copy = (x, c) => Object.assign({}, T[x.ti].V.items[x.ix], { tp: T[x.ti].id, c });
  const items = [...S.map(x => copy(x, null)), ...cT.pools.C.slice(0, L.C).map(ix => copy({ ti: cti, ix }, 0)), ...P.map(x => copy(x, null)), ...M.map(x => copy(x, null))];
  if (items.length !== NQ) throw new Error('сұрақ саны ' + items.length);
  const cIdx = cT.V.items[cT.pools.C[0]].c;
  return { items, ctx: [cT.V.ctx[cIdx]], ctxTopic: cT.id, picked: T.map(t => ({ id: t.id, vi: t.vi })) };
}
const seedFor = (test, sid) => test.per ? ((test.seed ^ fnv(sid || '')) >>> 0) || 1 : test.seed;
const defTitle = ids => ids.length === 1 ? (TMAP.get(ids[0]) || {}).title || 'Тест' : `Аралас тест (${ids.length} тақырып)`;

// ------------------------------------------------------------ аккаунт, сеанс
let ME = null;          // {k:'a'} | {k:'t', t} | {k:'s', st}
const uid = () => !ME ? 'x' : ME.k === 'a' ? 'a' : ME.k === 't' ? 't:' + ME.t.id : 's:' + ME.st.id;
const UK = k => `gq:${uid()}:${k}`;
function restore() {
  const a = SS.get('gq-auth'); if (!a) return;
  if (a.k === 'a' && ST.admin && (a.owner || a.h === ST.admin.hash.slice(0, 12))) ME = { k: 'a', owner: !!a.owner };
  if (a.k === 't') { const t = teacherById(a.id); if (t && !t.blocked && t.hash.slice(0, 12) === a.h) ME = { k: 't', t }; }
  if (a.k === 's') { const s = studentById(a.id); if (s && !s.blocked && s.hash.slice(0, 12) === a.h) ME = { k: 's', st: s }; }
  if (!ME) SS.del('gq-auth');
}
function logout() {
  ME = null; VAULT.key = null; VAULT.pw.clear(); clearInterval(tick);
  for (const k of ['gq-auth', 'gq-vk', 'gq-newcreds', 'gq-view']) SS.del(k);
  newCreds = []; S.A = null; S.view = 'login'; route();
}

// ------------------------------------------------------------ құпия сөздер сейфі (әкімші ғана ашады)
const VAULT = { key: null, pub: null, pw: new Map() };
async function aesFrom(pass, salt, it) {
  const base = await subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt: fromB64(salt), iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function vaultUse(pk8) { VAULT.key = await subtle.importKey('pkcs8', pk8, { name: 'RSA-OAEP', hash: 'SHA-256' }, true, ['decrypt']); await vaultFill(); }
async function vaultUnlock(pass) {
  const v = ST.vault, aes = await aesFrom(pass, v.salt, v.it);
  const pk8 = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(v.iv) }, aes, fromB64(v.priv));
  await vaultUse(pk8); SS.set('gq-vk', toB64(pk8));
}
async function vaultLock(pass, privKey) {
  const salt = toB64(rnd(16)), iv = rnd(12), aes = await aesFrom(pass, salt, 200000);
  const pk8 = await subtle.exportKey('pkcs8', privKey);
  Object.assign(ST.vault, { priv: toB64(await subtle.encrypt({ name: 'AES-GCM', iv }, aes, pk8)), iv: toB64(iv), salt, it: 200000 });
}
async function vaultCreate(pass) {
  const kp = await subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  ST.vault = { pub: toB64(await subtle.exportKey('spki', kp.publicKey)) };
  await vaultLock(pass, kp.privateKey);
  VAULT.key = kp.privateKey; VAULT.pub = kp.publicKey; VAULT.pw.clear();
  for (const a of [...ST.students, ...ST.teachers]) delete a.enc;
  SS.set('gq-vk', toB64(await subtle.exportKey('pkcs8', kp.privateKey)));
}
async function vaultEnc(pw) {
  if (!ST.vault) return undefined;
  if (!VAULT.pub) VAULT.pub = await subtle.importKey('spki', fromB64(ST.vault.pub), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  return toB64(await subtle.encrypt({ name: 'RSA-OAEP' }, VAULT.pub, enc.encode(pw)));
}
async function vaultFill() {
  VAULT.pw.clear(); if (!VAULT.key) return;
  await Promise.all([...ST.students, ...ST.teachers].filter(a => a.enc).map(async a => {
    try { VAULT.pw.set(a.id, dec.decode(await subtle.decrypt({ name: 'RSA-OAEP' }, VAULT.key, fromB64(a.enc)))); } catch (e) {}
  }));
}
async function setPass(acc, pw) {
  acc.salt = newSalt(); acc.hash = await pwHash(pw, acc.salt);
  const e = await vaultEnc(pw); if (e) acc.enc = e; else delete acc.enc;
  if (VAULT.key) VAULT.pw.set(acc.id, pw);
}
const pwOf = a => VAULT.key ? (VAULT.pw.get(a.id) || '') : '';

// ------------------------------------------------------------ claude.ai мүмкіндіктері: иесі, жариялау, файл сақтау
let artifactNS = null, isOwner = false, canPublish = false, downloads = null;
const capReady = (async () => {
  if (!(window.claude && typeof window.claude.use === 'function')) return;
  const to = () => new Promise(r => setTimeout(() => r(null), 8000));
  const use = n => Promise.race([window.claude.use(n).catch(() => null), to()]);
  try {
    const [u, a, d] = await Promise.all([use('user'), use('artifact'), use('downloads')]);
    artifactNS = a || null; downloads = d || null;
    if (u) { isOwner = !!(await u.isOwner().catch(() => false)); canPublish = !!artifactNS && (isOwner || !!(await u.canEdit().catch(() => false))); }
  } catch (e) {}
})();

// ------------------------------------------------------------ мұғалімнің жарияланбаған өзгерістері (өңдеу құқығы жоқ мұғалім)
// Әр әрекет құрылғыда сақталады да, бет жаңарғанда қайта қолданылады; «Әкімшіге код» осы тізімнен жасалады.
const opsKey = () => ME && ME.k === 't' ? `gq:t:${ME.t.id}:ops` : null;
let OPS = [];
function loadOps() {
  if (!opsKey()) { OPS = []; return; }
  OPS = LS.get(opsKey(), []);
  OPS = OPS.filter(o => o.op === 'test+' ? !testById(o.test.id) : o.op === 'test-' ? !!testById(o.id) : o.op === 'res+' ? !ST.results.some(r => r.k === o.k) : false);
  for (const o of OPS) applyOp(o);
  savedJSON = JSON.stringify(ST);   // қайта қолданылған өзгерістер «сақталмаған» деп саналмайды: олар кодта
  LS.set(opsKey(), OPS);
}
function applyOp(o) {
  if (o.op === 'test+' && !testById(o.test.id)) ST.tests.push(o.test);
  if (o.op === 'test-') ST.tests = ST.tests.filter(t => t.id !== o.id);
  if (o.op === 'res+' && o.row && !ST.results.some(r => r.k === o.k)) ST.results.push(o.row);
}
function recordOp(o) { if (ME && ME.k === 't' && !canPublish) { OPS.push(o); LS.set(opsKey(), OPS); } }

// ------------------------------------------------------------ сақтау: беттің жаңа нұсқасын жариялау
let saving = false, saveMsg = '', saveTimer = null, saveNotice = '';
const canSave = () => !!ME && (ME.k === 'a' || ME.k === 't') && canPublish;
function changed() {
  if (ME && ME.k === 't' && !canPublish) { savedJSON = JSON.stringify(ST); renderSaveBar(); return; }
  renderSaveBar();
  if (canSave()) { clearTimeout(saveTimer); saveTimer = setTimeout(saveState, 700); }
}
async function saveState() {
  clearTimeout(saveTimer);
  if (saving || !isDirty()) return;
  if (!artifactNS || !canPublish) { saveMsg = 'Сақтау мүмкін емес: платформаны claude.ai-да өз аккаунтыңызбен ашыңыз.'; renderSaveBar(); return; }
  const next = Object.assign({}, ST, { rev: (ST.rev || 0) + 1, saved: now() });
  const json = JSON.stringify(next).replace(/</g, '\\u003c');
  const html = SKELETON + TEMPLATE.replace('%%STATE%%', () => json) + '</body></html>';
  saving = true; saveMsg = 'Сақталып жатыр…'; renderSaveBar();
  SS.set('gq-saving', { rev: next.rev, draft: next });
  SS.set('gq-view', viewMemo());
  try {
    await artifactNS.publish(html);
    saveMsg = 'Сақталды. Бет жаңарып жатыр…'; renderSaveBar();
  } catch (err) {
    saving = false; SS.del('gq-saving');
    const c = err && err.code;
    if (c === 'conflict') saveMsg = 'Басқа нұсқа жарияланған екен, бет жаңарады. Өзгеріс сақталмаса, қайталаңыз.';
    else if (c === 'not_writer' || c === 'not_granted' || c === 'capability_disabled' || c === 'not_declared') { canPublish = false; saveMsg = 'Бұл көріністе сақтау мүмкін емес: платформаны claude.ai-да өз аккаунтыңызбен ашыңыз.'; }
    else if (c === 'too_large') saveMsg = 'Деректер тым көп. Ескі тесттердің бір бөлігін өшіріп, қайта сақтаңыз.';
    else if (c === 'rate_limited') saveMsg = 'Тым жиі сақталды. Бір минуттан кейін «Сақтау» басыңыз.';
    else saveMsg = 'Сақтау сәтсіз аяқталды. Біраздан соң «Сақтау» басыңыз.';
    renderSaveBar();
  }
}
(() => {   // сақтаудан кейінгі жүктеу
  const s = SS.get('gq-saving'); if (!s) return;
  SS.del('gq-saving');
  if ((ST.rev || 0) >= s.rev) saveNotice = 'Өзгерістер сақталды.';
  else { ST = s.draft; ST.rev = JSON.parse(savedJSON).rev; saveNotice = 'Соңғы сақтау орындалмады: өзгерістер қалпына келтірілді, «Сақтау» батырмасын басыңыз.'; }
})();
window.addEventListener('beforeunload', e => { if (canSave() && isDirty() && !saving) { e.preventDefault(); e.returnValue = ''; } });
function renderSaveBar() {
  if (!ME || ME.k === 's') { saveEl.innerHTML = ''; return; }
  if (ME.k === 't' && !canPublish) {
    saveEl.innerHTML = OPS.length ? `<div class="savebar"><div class="top-in"><span><b>${OPS.length} өзгеріс</b> әкімшіге жіберілмеген.</span><button class="btn btn-primary btn-sm" type="button" data-sb="code">Әкімшіге код</button></div></div>` : '';
  } else {
    const d = isDirty();
    saveEl.innerHTML = d || saving || saveMsg ? `<div class="savebar"><div class="top-in"><span>${esc(saveMsg || 'Сақталмаған өзгерістер бар.')}</span>${!saving && d ? '<button class="btn btn-primary btn-sm" type="button" data-sb="save">Сақтау</button>' : ''}</div></div>` : '';
  }
  const b = saveEl.querySelector('[data-sb]');
  if (b) b.onclick = () => b.dataset.sb === 'save' ? saveState() : showTeacherCode();
}
// мұғалімнен әкімшіге: GT-<base64url JSON>-<бақылау>
async function teacherCodeText() {
  const payload = b64url(enc.encode(JSON.stringify({ t: ME.t.id, ops: OPS })));
  return `GT-${payload}-${(await sha256hex(payload + '|' + ME.t.salt)).slice(0, 6)}`;
}
async function showTeacherCode() {
  const code = await teacherCodeText();
  openModal(`<h3>Әкімшіге жіберілетін код</h3><p class="sub">Сіз жасаған тесттер мен енгізген нәтижелер осы кодта. Оны көшіріп, әкімшіге жіберіңіз: әкімші енгізіп сақтағанда барлығына көрінеді. Оған дейін тест кодын оқушыларға тікелей беруге болады.</p>
    <div class="codebox"><code>${esc(code.length > 400 ? code.slice(0, 400) + '…' : code)}</code></div>
    <div class="row"><button class="btn btn-primary" type="button" data-m="copy">Көшіру</button><button class="btn" type="button" data-m="share">Жіберу</button><button class="btn btn-ghost" type="button" data-m="close">Жабу</button></div>`, (act, btn) => {
    if (act === 'copy') copyText(code, btn);
    if (act === 'share') shareText(`География QUIZ: ${ME.t.name} мұғалімнің өзгерістері\n${code}`, btn);
  });
}

// ------------------------------------------------------------ көмекші: көшіру, бөлісу, CSV, терезе
async function copyText(t, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
  }
  if (btn) { const o = btn.textContent; btn.textContent = ok ? 'Көшірілді ✓' : 'Қолмен көшіріңіз'; setTimeout(() => { btn.textContent = o; }, 1800); }
  return ok;
}
async function shareText(t, btn) {
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  copyText(t, btn);
}
function csvOf(head, rows) { return '﻿' + [head, ...rows].map(r => r.map(x => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(';')).join('\n'); }
async function saveCSV(name, csv, btn) {
  if (downloads) { try { await downloads.save({ filename: name, data: new Blob([csv], { type: 'text/csv' }) }); return; } catch (e) { if (e && /declin|cancel|denied/i.test(String(e.code || e.message || ''))) return; } }
  copyText(csv, btn);
}
let modalFn = null;
function openModal(html, onAct, wide) {
  layer.innerHTML = `<div class="overlay" data-ov="1"><div class="modal${wide ? ' wide-m' : ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  modalFn = onAct || null;
  const f = layer.querySelector('input,textarea,select'); if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() { layer.innerHTML = ''; modalFn = null; }
layer.addEventListener('click', e => {
  if (e.target.dataset && e.target.dataset.ov) { closeModal(); return; }
  const b = e.target.closest('[data-m]'); if (!b) return;
  const act = b.dataset.m;
  if (act === 'close') { closeModal(); return; }
  if (modalFn) modalFn(act, b, layer.querySelector('.modal'));
});

// ------------------------------------------------------------ күй, маршрут
const S = { view: 'login', A: null, W: null, tab: 'bad', filter: '', grade: LS.get('gq:grade', null) || (GRADES[0] || {}).g, admTab: 'students', bf: { cls: '', tid: '', per: 'all' }, admCls: '', sel: new Set(), pickG: (GRADES[0] || {}).g, bmode: null, loginRole: /^#(mugalim|teacher)/.test(location.hash) ? 't' : /^#(akimshi|admin)/.test(location.hash) ? 'a' : 's' };
const viewMemo = () => ({ view: ['admin', 'teacher', 'home', 'bank', 'builder', 'board'].includes(S.view) ? S.view : null, bf: S.bf, admTab: S.admTab, admCls: S.admCls, sel: [...S.sel], pickG: S.pickG, bmode: S.bmode });
function homeView() { return !ME ? 'login' : ME.k === 'a' ? 'admin' : ME.k === 't' ? 'teacher' : 'home'; }
function route() {
  renderTop(); renderSaveBar();
  if (!ME) return renderLogin();
  switch (S.view) {
    case 'admin': return ME.k === 'a' ? renderAdmin() : go(homeView());
    case 'teacher': return ME.k === 't' ? renderTeacher() : go(homeView());
    case 'builder': return renderBuilder();
    case 'board': return ME.k === 's' ? go(homeView()) : renderBoard();
    case 'bank': return renderBank();
    case 'home': return ME.k === 's' ? renderStudent() : go(homeView());
    default: return go(homeView());
  }
}
function go(v) { S.view = v; clearInterval(tick); if (v !== 'quiz' && v !== 'result' && v !== 'work') S.A = null; route(); window.scrollTo(0, 0); }
function renderTop() {
  if (!ME || ['quiz', 'work'].includes(S.view)) { topEl.innerHTML = ''; return; }
  const who = ME.k === 'a' ? ['Әкімші', ME.owner ? 'claude.ai иесі' : 'панель'] : ME.k === 't' ? [ME.t.name, 'мұғалім'] : [ME.st.name, `${ME.st.cls || ''} · оқушы`];
  const nav = ME.k === 's' ? '' : `<button class="btn btn-sm btn-ghost" type="button" data-top="${S.view === 'bank' ? 'panel' : 'bank'}">${S.view === 'bank' ? 'Панель' : 'Тесттер банкі'}</button>`;
  topEl.innerHTML = `<header class="top"><div class="top-in"><span class="brand"><i aria-hidden="true"></i>География QUIZ</span>${nav}<span class="who"><b>${esc(who[0])}</b><small>${esc(who[1])}</small></span><button class="btn btn-sm" type="button" data-top="out">Шығу</button></div></header>`;
  topEl.querySelectorAll('[data-top]').forEach(b => b.onclick = () => { const a = b.dataset.top; if (a === 'out') logout(); else go(a === 'bank' ? 'bank' : homeView()); });
}

// ------------------------------------------------------------ кіру беті
const RU_KEYS = 'йцукенгшщзхъфывапролджэячсмитьбюё', EN_KEYS = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`";
const fromRu = v => v.replace(/[а-яё]/g, c => EN_KEYS[RU_KEYS.indexOf(c)] || c);
const cleanCred = v => String(v || '').replace(/^[\s"'«“(]+|[\s"'»”).,;:]+$/g, '');
const variants = (v, lower) => { const a = cleanCred(v), b = a.toLowerCase(); return [...new Set([v, a, ...(lower ? [b, fromRu(b)] : [])])].filter(Boolean); };
async function findAcc(list, u, pw) {
  for (const lu of variants(u, true)) {
    const acc = list.find(x => x.login === lu.toLowerCase()); if (!acc) continue;
    for (const p of variants(pw, true)) if ((await pwHash(p, acc.salt)) === acc.hash) return acc;
    return null;
  }
  return null;
}
const LOGIN_TXT = { s: ['Оқушы кіруі', 'Мұғалімің берген логин мен құпия сөзді енгіз.'], t: ['Мұғалім кіруі', 'Әкімші берген логин мен құпия сөз.'], a: ['Әкімші кіруі', 'Әкімшінің логині мен құпия сөзі.'] };
let fails = 0, lockUntil = 0;
function renderLogin() {
  S.view = 'login';
  const r = S.loginRole, [title, sub] = LOGIN_TXT[r];
  app.innerHTML = `<section class="login"><div class="lcard">
    <span class="brand"><i aria-hidden="true"></i>География QUIZ</span>
    ${r === 'a' ? '' : `<div class="segc" role="group" aria-label="Кім кіреді"><button type="button" data-lr="s" aria-pressed="${r === 's'}">Оқушы</button><button type="button" data-lr="t" aria-pressed="${r === 't'}">Мұғалім</button></div>`}
    <h1>${title}</h1><p class="sub">${sub}</p>
    <form id="lg" autocomplete="on" novalidate>
      <div style="display:grid;gap:12px">
      <label class="field">Логин<input id="lg-u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" required></label>
      <label class="field">Құпия сөз<input id="lg-p" name="password" type="password" autocomplete="current-password" autocapitalize="none" required></label>
      <div class="err" id="lg-err" role="alert"></div>
      <button class="btn btn-primary btn-block" type="submit" id="lg-go">Кіру</button></div>
    </form>
    ${isOwner && r === 'a' ? '<button class="btn btn-block" type="button" id="lg-owner">claude.ai иесі ретінде кіру</button>' : ''}
    <button class="linkbtn" type="button" id="lg-mode">${r === 'a' ? '← Оқушы не мұғалім ретінде кіру' : 'Әкімші ретінде кіру'}</button>
    <p class="fine">Құпия сөз ұмытылса, мұғаліміңе не әкімшіге хабарлас. Логин мен құпия сөз латын әріптерімен жазылады.</p>
  </div></section>`;
  app.querySelectorAll('[data-lr]').forEach(b => b.onclick = () => { S.loginRole = b.dataset.lr; renderLogin(); });
  $('lg-mode').onclick = () => { S.loginRole = r === 'a' ? 's' : 'a'; renderLogin(); };
  if ($('lg-owner')) $('lg-owner').onclick = async () => {
    await capReady; if (!isOwner) return;
    ME = { k: 'a', owner: true }; SS.set('gq-auth', { k: 'a', owner: true }); afterAuth();
  };
  $('lg').onsubmit = async e => {
    e.preventDefault();
    const err = $('lg-err');
    if (Date.now() < lockUntil) { err.textContent = `Тым көп қате әрекет. ${Math.ceil((lockUntil - Date.now()) / 1000)} секундтан кейін қайталаңыз.`; return; }
    const uRaw = $('lg-u').value, pw = $('lg-p').value;
    if (!uRaw.trim() || !pw) { err.textContent = 'Логин мен құпия сөзді енгізіңіз.'; return; }
    $('lg-go').disabled = true; $('lg-go').textContent = 'Тексерілуде…'; err.textContent = '';
    try {
      if (!subtle) throw new Error('no crypto');
      if (r === 'a') {
        const a = ST.admin && await findAcc([ST.admin], uRaw, pw);
        if (a) {
          ME = { k: 'a' }; SS.set('gq-auth', { k: 'a', h: a.hash.slice(0, 12) });
          if (ST.vault) { for (const p of variants(pw, true)) { try { await vaultUnlock(p); break; } catch (e2) {} } }
          return afterAuth();
        }
      } else {
        const list = r === 't' ? ST.teachers : ST.students;
        const acc = await findAcc(list, uRaw, pw);
        if (acc) {
          if (acc.blocked) { err.textContent = 'Бұл логин уақытша жабылған. Әкімшіге хабарласыңыз.'; return; }
          ME = r === 't' ? { k: 't', t: acc } : { k: 's', st: acc };
          SS.set('gq-auth', { k: r, id: acc.id, h: acc.hash.slice(0, 12) });
          return afterAuth();
        }
      }
      fails++; $('lg-p').value = '';
      const u = cleanCred(uRaw).toLowerCase(), cyr = /[а-яёәіңғүұқөһ]/i.test(uRaw + pw);
      const other = r !== 'a' && !cyr && (r === 's' ? ST.teachers : ST.students).some(x => x.login === u);
      const hint = cyr ? ' Логин мен құпия сөз латын әріптерімен жазылады: пернетақтаны EN тіліне ауыстырыңыз.' : other ? ` Бұл — ${r === 's' ? 'мұғалім' : 'оқушы'} логині: жоғарыдан «${r === 's' ? 'Мұғалім' : 'Оқушы'}» таңдаңыз.` : '';
      if (fails >= 5) { fails = 0; lockUntil = Date.now() + 30000; err.textContent = 'Тым көп қате әрекет. 30 секундтан кейін қайталаңыз.'; }
      else err.textContent = 'Логин немесе құпия сөз қате.' + hint;
    } catch (ex) { err.textContent = 'Бұл браузерде кіру мүмкін болмады. Басқа браузерден (Chrome, Safari) ашып көріңіз.'; }
    finally { const b = $('lg-go'); if (b) { b.disabled = false; b.textContent = 'Кіру'; } }
  };
}
function afterAuth() {
  fails = 0; loadOps();
  if (location.hash && /^#(mugalim|teacher|akimshi|admin)$/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  const att = LS.get(UK('att'), null);
  if (att && att.src) return startQuiz(att.src, att);   // уақыты өтсе, бірден аяқталып нәтиже шығады
  go(homeView());
}

// ------------------------------------------------------------ сұрақтарды салу (тест, нәтиже, қатемен жұмыс)
function emptyAns(it) { return it.t === 'm' ? [] : it.t === 'p' ? [null, null] : null; }
function answered(it, a) { if (it.t === 'm') return !!a && a.length > 0; if (it.t === 'p') return !!a && (a[0] !== null || a[1] !== null); return a !== null && a !== undefined; }
function correct(it, a) {
  if (it.t === 's') return a === it.a[0];
  if (it.t === 'm') { if (!a || a.length !== it.a.length) return false; const x = a.slice().sort(), y = it.a.slice().sort(); return x.every((v, i) => v === y[i]); }
  return !!a && a[0] === it.a[0] && a[1] === it.a[1];
}
const statusOf = (it, a) => !answered(it, a) ? 'skip' : correct(it, a) ? 'ok' : 'bad';
function shuffled(n) { const a = [...Array(n).keys()]; for (let j = n - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [a[j], a[r]] = [a[r], a[j]]; } return a; }
function picture(img) {
  if (!img) return '';
  return `<figure><button type="button" class="picbtn" data-act="zoom" data-src="${esc(img.src)}" aria-label="Суретті үлкейту"><img class="pic" src="${esc(img.src)}" width="${img.w}" height="${img.h}" loading="lazy" alt="Сұраққа берілген сурет"></button></figure>`;
}
function ctxBlock(V, it) {
  if (it.c === null || it.c === undefined) return '';
  const c = V.ctx[it.c], nums = V.items.map((x, i) => x.c === it.c ? i + 1 : 0).filter(Boolean);
  const which = nums.length > 1 ? `${nums[0]}–${nums[nums.length - 1]}-сұрақтарға` : `${nums[0]}-сұраққа`;
  return `<div class="ctx"><div class="eyebrow">Мәтінді оқып, ${which} жауап беріңіз</div>${c.text.map(p => `<p>${esc(p)}</p>`).join('')}${picture(c.img)}</div>`;
}
function optionsHTML(it, sel, o) {
  const perm = o.perm || it.o.map((_, i) => i), multi = it.t === 'm';
  return `<ol class="opts${multi ? ' multi' : ''}">` + perm.map((oi, pos) => {
    const chosen = multi ? (sel || []).indexOf(oi) >= 0 : sel === oi, right = it.a.indexOf(oi) >= 0;
    const cls = o.reveal ? (right ? 'is-right' : chosen ? 'is-wrong' : '') : (chosen ? 'is-chosen' : '');
    const mk = o.reveal ? (right ? '<span class="mk" aria-label="дұрыс">✓</span>' : chosen ? '<span class="mk" aria-label="қате">✗</span>' : '') : '';
    return `<li><button type="button" class="opt ${cls}" data-act="pick" data-o="${oi}" aria-pressed="${chosen}"${o.lock ? ' disabled' : ''}><span class="let">${LETTERS[pos]}</span><span class="txt">${esc(it.o[oi])}</span>${mk}</button></li>`;
  }).join('') + '</ol>';
}
function matchHTML(it, sel, o) {
  const perm = o.perm || [0, 1, 2, 3]; sel = sel || [null, null];
  let h = '<div class="match"><ol class="mright">' + perm.map((ri, pos) => `<li><span class="let">${LETTERS[pos]}</span><span>${esc(it.r[ri])}</span></li>`).join('') + '</ol>';
  h += it.l.map((L, li) => {
    const cur = sel[li], ok = cur === it.a[li];
    return `<div class="mrow ${o.reveal ? (ok ? 'is-right' : 'is-wrong') : ''}"><div class="mleft"><span class="num">${li + 1}</span><span>${esc(L)}</span></div><div class="seg" role="group" aria-label="${li + 1}-тармаққа сәйкес жауап">` + perm.map((ri, pos) => {
      const chosen = cur === ri, right = o.reveal && it.a[li] === ri;
      const cls = o.reveal ? (right ? 'is-right' : chosen ? 'is-wrong' : '') : (chosen ? 'is-chosen' : '');
      return `<button type="button" class="segb ${cls}" data-act="mpick" data-l="${li}" data-r="${ri}" aria-pressed="${chosen}"${o.lock ? ' disabled' : ''}>${LETTERS[pos]}</button>`;
    }).join('') + '</div></div>';
  }).join('');
  if (o.reveal) h += '<div class="key">Дұрыс жауап: ' + it.l.map((_, li) => `<b>${li + 1} – ${LETTERS[perm.indexOf(it.a[li])]}</b>`).join(', ') + '</div>';
  return h + '</div>';
}
function questionHTML(V, it, n, sel, o) {
  const kind = it.t === 's' && it.c !== null && it.c !== undefined ? 'c' : it.t;
  const tp = it.tp && o.showTopic ? `<span class="pill acc">${esc(tLabel(it.tp))}</span>` : '';
  const head = `<div class="qhead"><span class="qnum">${n}-сұрақ</span><span class="qtype">${TYPE[kind]}</span>${tp}${o.badge || ''}</div>`;
  const hint = it.t === 'm' ? '<p class="hint">Дұрыс жауаптың бәрін белгілеңіз (екеу немесе үшеу).</p>' : it.t === 'p' ? '<p class="hint">Әр тармаққа тізімнен сәйкес әріпті таңдаңыз.</p>' : '';
  const body = it.t === 'p' ? matchHTML(it, sel, o) : optionsHTML(it, sel, o);
  return head + ctxBlock(V, it) + `<p class="qtext">${esc(it.q)}</p>` + hint + picture(it.img) + body;
}

// ------------------------------------------------------------ тест: бастау, жауап, аяқтау
// src: {k:'v', id, vi} — кітаптың нұсқасы; {k:'mix', topics, seed, mins, title, tid?, preview?} — аралас тест
let tick = null;
const saveAttempt = () => { const A = S.A; if (A && !A.done) LS.set(UK('att'), { src: A.src, ans: A.ans, idx: A.idx, deadline: A.deadline, start: A.start }); };
async function startQuiz(src, saved) {
  if (!['quiz', 'result', 'work', 'login'].includes(S.view)) S.prevView = S.view;
  S.view = 'quiz'; renderTop();
  app.innerHTML = '<div class="wrap"><p class="loading">Сұрақтар жүктелуде…</p></div>';
  try {
    let V, title, sub;
    if (src.k === 'v') {
      const T = await loadTopic(src.id); V = T.v[src.vi]; title = T.title; sub = `${gradeOf(src.id).name} · ${src.vi + 1}-нұсқа`;
    } else {
      V = await buildMixed(src.topics, src.seed); title = src.title || defTitle(src.topics);
      sub = src.preview ? 'Алдын ала қарау' : src.tid ? 'Тапсырма' : 'Аралас жаттығу';
    }
    const t0 = now(), dur = (src.mins || 25) * 60000;
    S.A = { src, V, title, sub, idx: saved ? saved.idx : 0, ans: saved ? saved.ans : V.items.map(emptyAns), start: saved ? saved.start : t0, deadline: saved ? saved.deadline : t0 + dur, done: false };
    saveAttempt();
    if (S.A.deadline <= now()) return finish(true);
    renderQuiz(true);
    clearInterval(tick); tick = setInterval(onTick, 250);
  } catch (e) {
    app.innerHTML = `<div class="wrap"><p class="empty">Сұрақтар жүктелмеді (${esc(e.message)}). Интернетті тексеріп, қайталаңыз.</p><p class="row" style="justify-content:center"><button class="btn" data-act="home">Артқа</button></p></div>`;
  }
}
function onTick() {
  const A = S.A; if (!A || A.done || S.view !== 'quiz') return;
  const left = A.deadline - now(), el = $('timer');
  if (el) { el.textContent = fmt(left); el.className = 'timer' + (left <= 60000 ? ' crit' : left <= 300000 ? ' warn' : ''); }
  if (left <= 0) finish(true);
}
function renderQuiz(scrollTop) {
  const A = S.A, it = A.V.items[A.idx], n = A.idx + 1, left = A.deadline - now();
  const done = A.ans.filter((a, i) => answered(A.V.items[i], a)).length;
  app.innerHTML = `<header class="qbar"><div class="qbar-in"><div class="ttl"><div class="eyebrow">${esc(A.sub)} · жауап берілді ${done}/${NQ}</div><div>${esc(A.title)}</div></div>
      <div id="timer" class="timer${left <= 60000 ? ' crit' : left <= 300000 ? ' warn' : ''}" role="timer" aria-label="Қалған уақыт">${fmt(left)}</div>
      <button class="btn btn-primary finish" data-act="ask-finish">Аяқтау</button></div>
      <div class="scale" aria-hidden="true">${A.V.items.map((x, i) => `<i class="${answered(x, A.ans[i]) ? 'on' : ''}${i === A.idx ? ' cur' : ''}"></i>`).join('')}</div></header>
    <div class="wrap"><section class="qcard" aria-label="${n}-сұрақ">${questionHTML(A.V, it, n, A.ans[A.idx], {})}</section>
      <nav class="qnav"><button class="btn" data-act="prev"${A.idx === 0 ? ' disabled' : ''}>← Алдыңғы</button>${A.idx === NQ - 1 ? '<button class="btn btn-primary" data-act="ask-finish">Аяқтау</button>' : '<button class="btn btn-primary" data-act="next">Келесі →</button>'}</nav>
      <section class="palette"><div class="eyebrow">Сұрақтар</div><div class="grid">${A.V.items.map((x, i) => `<button class="cell${answered(x, A.ans[i]) ? ' done' : ''}${i === A.idx ? ' cur' : ''}" data-act="go" data-i="${i}" aria-label="${i + 1}-сұрақ">${i + 1}</button>`).join('')}</div></section></div>`;
  if (scrollTop) window.scrollTo(0, 0);
}
function pick(o) {
  const A = S.A, it = A.V.items[A.idx];
  if (it.t === 's') A.ans[A.idx] = A.ans[A.idx] === o ? null : o;
  else { const a = A.ans[A.idx].slice(), k = a.indexOf(o); if (k >= 0) a.splice(k, 1); else a.push(o); A.ans[A.idx] = a; }
  saveAttempt(); renderQuiz(false);
}
function mpick(l, r) { const A = S.A, a = A.ans[A.idx].slice(); a[l] = a[l] === r ? null : r; A.ans[A.idx] = a; saveAttempt(); renderQuiz(false); }
function askFinish() {
  const A = S.A, skip = A.ans.filter((a, i) => !answered(A.V.items[i], a)).length;
  openModal(`<h3>Тестті аяқтайсыз ба?</h3><p class="sub">${skip ? `Жауап берілмеген сұрақ: <b>${skip}</b>. Олар қате саналады.` : 'Барлық сұраққа жауап бердіңіз.'} Уақыт ${fmt(A.deadline - now())} қалды.</p>
    <div class="row"><button class="btn btn-primary" data-m="finish">Аяқтау</button><button class="btn" data-m="close">Жалғастыру</button></div>`, act => { if (act === 'finish') finish(false); });
}
const maskOf = status => { let h = ''; for (let i = 0; i < NQ; i += 4) { let v = 0; for (let j = 0; j < 4; j++) if (status[i + j] === 'ok') v |= 8 >> j; h += v.toString(16); } return h; };
const unmask = m => { const out = []; for (let i = 0; i < m.length; i++) { const v = parseInt(m[i], 16); for (let j = 0; j < 4; j++) out.push(!!(v & (8 >> j))); } return out.slice(0, NQ); };
// нәтиже коды: GQ-<оқушы>.<тест>.<ұпай>.<секунд>.<уақыт>.<маска>-<бақылау>
async function makeCode(st, r) {
  const payload = [st.id, r.tid, r.sc.toString(36), r.d.toString(36), Math.floor(r.ts / 1000).toString(36), r.m].join('.');
  return `GQ-${payload}-${(await sha256hex(payload + '|' + st.salt)).slice(0, 6)}`;
}
async function finish(timeout) {
  const A = S.A; if (!A || A.done) return;
  clearInterval(tick); closeModal();
  A.done = true; A.timeout = !!timeout; A.end = Math.min(now(), A.deadline);
  A.status = A.V.items.map((it, i) => statusOf(it, A.ans[i]));
  A.score = A.status.filter(s => s === 'ok').length;
  LS.del(UK('att'));
  if (A.src.k === 'v') {
    const st = LS.get(UK('stats'), {}), key = A.src.id + ':' + A.src.vi, prev = st[key];
    st[key] = { best: Math.max(prev ? prev.best : 0, A.score), last: A.score, at: now() }; LS.set(UK('stats'), st);
  }
  if (A.src.tid && ME && ME.k === 's') {
    const r = { tid: A.src.tid, sc: A.score, d: Math.round((A.end - A.start) / 1000), ts: A.end, m: maskOf(A.status) };
    try { r.code = await makeCode(ME.st, r); } catch (e) { r.code = ''; }
    const res = LS.get(UK('res'), {}); if (!res[r.tid]) { res[r.tid] = r; LS.set(UK('res'), res); }
    A.code = res[r.tid].code; A.codeRow = res[r.tid];
  }
  S.tab = A.score === NQ ? 'all' : 'bad';
  renderResult();
}
function codeBoxHTML(r, title) {
  if (!r || !r.code) return '';
  return `<div class="codebox"><h3>Нәтиже коды</h3><p class="sub" style="color:var(--ink)">Кодты көшіріп, мұғаліміңе жібер. Мұғалім оны енгізгенде нәтижең тіркеледі.</p>
    <code>${esc(r.code)}</code><div class="row"><button class="btn btn-primary" type="button" data-act="code-copy" data-code="${esc(r.code)}">Көшіру</button><button class="btn" type="button" data-act="code-share" data-code="${esc(r.code)}" data-title="${esc(title || '')}" data-sc="${r.sc}">Мұғалімге жіберу</button></div>
    <p class="fine">${esc(astana(r.ts))} · Астана уақыты · ${mmss(r.d)}</p></div>`;
}
function renderResult() {
  S.view = 'result'; renderTop();
  const A = S.A, sc = A.score, bad = A.status.filter(s => s === 'bad').length, skip = A.status.filter(s => s === 'skip').length, wrong = bad + skip;
  const assigned = !!A.src.tid, mix = A.src.k === 'mix';
  let h = `<div class="wrap"><div class="eyebrow">${esc(A.title)} · ${esc(A.sub)}</div><h1 style="font-size:clamp(22px,5vw,30px);margin:6px 0 16px">Нәтиже</h1>
    <section class="score"><div class="big">${sc}<small>/${NQ}</small></div><div><div class="muted" style="margin-bottom:8px">${Math.round(sc / NQ * 100)}% · жұмсалған уақыт ${fmt(A.end - A.start)}</div>
    <div class="stats"><div class="stat ok"><b>${sc}</b><span>дұрыс</span></div><div class="stat bad"><b>${bad}</b><span>қате</span></div><div class="stat"><b>${skip}</b><span>жауапсыз</span></div></div></div></section>
    ${A.timeout ? `<div class="note">${A.src.mins || 25} минут бітті. Тест автоматты түрде аяқталды.</div>` : ''}
    ${assigned ? `<div style="margin-top:14px">${codeBoxHTML(A.codeRow, A.title)}</div>` : ''}
    <div class="actions">${wrong ? `<button class="btn btn-primary" data-act="work">Қатемен жұмыс (${wrong})</button>` : '<span class="badge ok" style="align-self:center">Барлық жауап дұрыс!</span>'}
    ${assigned ? '' : `<button class="btn" data-act="retry">${mix ? 'Тестті қайта тапсыру' : 'Нұсқаны қайта тапсыру'}</button>`}<button class="btn btn-ghost" data-act="home">${ME && ME.k === 's' ? 'Басты бетке' : 'Артқа'}</button></div>
    ${mix ? topicBreakdownHTML(A.V.items, A.status.map(s => s === 'ok')) : ''}
    <section class="palette"><div class="eyebrow">Жауап парағы: жасыл – дұрыс, қызыл – қате, сұр – жауапсыз</div><div class="grid">${A.status.map((s, i) => `<button class="cell ${s}" data-act="jump" data-i="${i}" aria-label="${i + 1}-сұрақ: ${s === 'ok' ? 'дұрыс' : s === 'bad' ? 'қате' : 'жауапсыз'}">${i + 1}</button>`).join('')}</div></section>
    <div class="tabs" role="tablist"><button class="tab" role="tab" data-act="tab" data-tab="bad" aria-selected="${S.tab === 'bad'}">Қателер (${wrong})</button><button class="tab" role="tab" data-act="tab" data-tab="all" aria-selected="${S.tab === 'all'}">Барлық сұрақтар (${NQ})</button></div><div class="rlist">`;
  let shown = 0;
  A.V.items.forEach((it, i) => {
    const s = A.status[i]; if (S.tab === 'bad' && s === 'ok') return; shown++;
    const badge = `<span class="badge ${s}">${s === 'ok' ? 'Дұрыс' : s === 'bad' ? 'Қате' : 'Жауап берілмеген'}</span>`;
    h += `<section class="qcard" id="r${i}">${questionHTML(A.V, it, i + 1, A.ans[i], { reveal: true, lock: true, badge, showTopic: mix })}</section>`;
  });
  if (!shown) h += '<p class="empty">Қате жоқ – керемет нәтиже!</p>';
  app.innerHTML = h + '</div></div>';
  window.scrollTo(0, 0);
}
function topicBreakdownHTML(items, okArr) {
  const by = new Map();
  items.forEach((it, i) => { const k = it.tp || '?'; const x = by.get(k) || { n: 0, ok: 0 }; x.n++; if (okArr[i]) x.ok++; by.set(k, x); });
  if (by.size < 2) return '';
  return `<div class="box" style="margin-top:4px"><h3>Тақырыптар бойынша</h3><div class="tw"><table class="tbl"><tbody>${[...by.entries()].sort((a, b) => (TMAP.get(a[0]) || {}).ord - (TMAP.get(b[0]) || {}).ord).map(([id, x]) => {
    const t = TMAP.get(id), p = Math.round(x.ok / x.n * 100);
    return `<tr><td><b>${esc(tLabel(id))}</b> ${t ? esc(stripN(t.title)) : ''}</td><td class="n">${x.ok}/${x.n}</td><td style="width:30%"><div class="bar"><i style="width:${p}%"></i></div></td></tr>`;
  }).join('')}</tbody></table></div></div>`;
}
// қатемен жұмыс
function startWork() { const A = S.A, queue = []; A.status.forEach((s, i) => { if (s !== 'ok') queue.push(i); }); S.W = { queue, total: queue.length, fixed: 0, tries: 0, cur: null }; nextWork(); }
function nextWork() {
  const W = S.W; if (!W.queue.length) return renderWorkDone();
  const i = W.queue.shift(), it = S.A.V.items[i];
  W.cur = { i, sel: emptyAns(it), checked: false, ok: false, perm: shuffled(it.t === 'p' ? 4 : it.o.length) };
  renderWork(true);
}
function renderWork(scrollTop) {
  S.view = 'work'; renderTop();
  const A = S.A, W = S.W, c = W.cur, it = A.V.items[c.i];
  app.innerHTML = `<div class="wrap"><div class="wbar"><div><div class="eyebrow">Қатемен жұмыс · ${esc(A.title)}</div><div style="font-weight:600;margin-top:4px">Түзетілді: ${W.fixed} / ${W.total} · қалды ${W.total - W.fixed}</div></div>
    <button class="btn btn-ghost" data-act="work-stop">Нәтижеге оралу</button></div><div class="meter"><i style="width:${Math.round(W.fixed / W.total * 100)}%"></i></div>
    <section class="qcard">${questionHTML(A.V, it, c.i + 1, c.sel, { perm: c.perm, reveal: c.checked, lock: c.checked })}
    ${c.checked ? `<div class="feedback ${c.ok ? 'ok' : 'bad'}">${c.ok ? 'Дұрыс! Бұл сұрақ түзетілді.' : 'Қате. Дұрыс жауап жасылмен белгіленді. Бұл сұрақ кейін қайта беріледі.'}</div>` : ''}
    <div class="row">${c.checked ? `<button class="btn btn-primary" data-act="work-next">${W.queue.length ? 'Келесі →' : 'Аяқтау'}</button>` : `<button class="btn btn-primary" data-act="work-check"${answered(it, c.sel) ? '' : ' disabled'}>Тексеру</button>`}</div></section></div>`;
  if (scrollTop) window.scrollTo(0, 0);
}
function workPick(o) { const c = S.W.cur, it = S.A.V.items[c.i]; if (c.checked) return; if (it.t === 's') c.sel = c.sel === o ? null : o; else { const a = c.sel.slice(), k = a.indexOf(o); if (k >= 0) a.splice(k, 1); else a.push(o); c.sel = a; } renderWork(false); }
function workMpick(l, r) { const c = S.W.cur; if (c.checked) return; const a = c.sel.slice(); a[l] = a[l] === r ? null : r; c.sel = a; renderWork(false); }
function workCheck() { const W = S.W, c = W.cur, it = S.A.V.items[c.i]; c.checked = true; c.ok = correct(it, c.sel); W.tries++; if (c.ok) W.fixed++; else W.queue.push(c.i); renderWork(false); }
function renderWorkDone() {
  const A = S.A, W = S.W;
  if (A.src.k === 'v') { const st = LS.get(UK('stats'), {}), key = A.src.id + ':' + A.src.vi; if (st[key]) { st[key].worked = now(); LS.set(UK('stats'), st); } }
  app.innerHTML = `<div class="wrap"><section class="qcard done-card"><div class="eyebrow">Қатемен жұмыс аяқталды</div><h2 style="font-size:24px">Барлық қате түзетілді</h2>
    <p class="muted" style="margin:0;max-width:46ch">${W.total} сұрақты ${W.tries} әрекетпен дұрыс орындадыңыз.</p>
    <div class="row" style="justify-content:center">${A.src.tid ? '' : '<button class="btn btn-primary" data-act="retry">Қайта тапсыру</button>'}<button class="btn" data-act="work-stop">Нәтижеге оралу</button><button class="btn btn-ghost" data-act="home">Басты бетке</button></div></section></div>`;
  window.scrollTo(0, 0);
}

// ------------------------------------------------------------ оқушы: тапсырмалар, тест коды, жаттығу
function myTests(st) {
  const xs = LS.get(UK('xt'), []);
  const list = ST.tests.filter(t => (t.sids || []).includes(st.id));
  for (const x of xs) if (!list.some(t => t.id === x.id)) list.push(x);
  return list;
}
function myResult(st, tid) {
  const loc = LS.get(UK('res'), {})[tid];
  if (loc) return loc;
  const r = ST.results.find(x => x.sid === st.id && x.tid === tid);
  return r ? { tid, sc: r.sc, d: r.d, ts: r.ts, m: r.m, code: r.k, reg: true } : null;
}
function testState(t, r) {
  const n = now();
  if (r) return { k: 'done', pill: `<span class="pill ok">Орындалды · ${r.sc}/${NQ}</span>` };
  if (t.start && n < t.start) return { k: 'wait', pill: `<span class="pill">${esc(astana(t.start))} ашылады</span>` };
  if (t.due && n > t.due) return { k: 'late', pill: '<span class="pill bad">Мерзімі өтті</span>' };
  return { k: 'open', pill: `<span class="pill warn">Орындалмаған${t.due ? ' · ' + esc(astana(t.due)) + ' дейін' : ''}</span>` };
}
function renderStudent() {
  S.view = 'home';
  const st = ME.st, tests = myTests(st).map(t => ({ t, r: myResult(st, t.id) })).map(x => Object.assign(x, { s: testState(x.t, x.r) }));
  const rank = { open: 0, wait: 1, done: 2, late: 3 };
  tests.sort((a, b) => rank[a.s.k] - rank[b.s.k] || (a.t.due || 0) - (b.t.due || 0));
  const att = LS.get(UK('att'), null);
  let h = `<div class="wrap"><section class="hello"><div class="eyebrow">${esc(st.cls || '')} · оқушы</div><h1>Сәлем, ${esc(firstName(st))}!</h1></section>
    ${att && att.deadline > now() ? `<div class="resume"><div><strong>Аяқталмаған тест:</strong> ${esc(att.src.title || defTitle(att.src.topics || [att.src.id]))} · қалған уақыт ${fmt(att.deadline - now())}</div><div class="row"><button class="btn btn-primary" data-act="resume">Жалғастыру</button></div></div>` : ''}
    <div class="box"><h2>Тапсырмалар</h2>
    ${tests.length ? `<div class="tasks">${tests.map(({ t, r, s }) => `<article class="task${s.k === 'open' ? ' on' : ''}"><h3>${esc(t.title)}</h3>
      <div class="meta">${s.pill} · ${t.mins || 25} мин · ${NQ} сұрақ${t.byName ? ' · ' + esc(t.byName) : ''}</div>
      <div class="tps">${esc(topicsSummary(t.topics))}</div>
      ${s.k === 'open' ? `<div class="row"><button class="btn btn-primary" data-act="take" data-tid="${esc(t.id)}">Бастау</button></div>` : ''}
      ${s.k === 'done' && r.code ? `<details class="more"><summary>Нәтиже коды</summary>${codeBoxHTML(r, t.title)}</details>` : ''}
    </article>`).join('')}</div>` : '<p class="sub">Әзірге тапсырма жоқ. Мұғалім тест бергенде осында шығады.</p>'}
    <details class="more"><summary>Мұғалім тест кодын берді ме?</summary><div style="display:grid;gap:8px;margin-top:8px"><label class="field">Тест коды<input id="tq-in" autocapitalize="none" spellcheck="false" placeholder="TQ-…"></label><div class="err" id="tq-err"></div><button class="btn" type="button" data-act="tq">Тестті ашу</button></div></details>
    </div>
    ${studentBoardHTML()}
    <div class="box"><h2>Аралас жаттығу</h2><p class="sub">Бірнеше тақырыпты белгілеп, өзіңе 40 сұрақтық аралас тест жаса: бір жауапты, мәтінмен жұмыс, сәйкестендіру және көп жауапты сұрақтар.</p>
      <div class="row"><button class="btn btn-primary" type="button" data-act="builder-practice">Тақырыптарды таңдау</button></div></div>
    <h2 style="font-size:17px;margin:22px 0 10px">Тақырыптар бойынша жаттығу</h2></div>`.replace('<div class="wrap">', '<div class="wrap" style="padding-bottom:0">');
  app.innerHTML = h + bankHTML(true);
  bindBank();
}
async function takeTest(t) {
  if (!ME || ME.k !== 's') return;
  if (myResult(ME.st, t.id)) return route();
  const s = testState(t, null); if (s.k !== 'open') return route();
  openModal(`<h3>${esc(t.title)}</h3><p class="sub">${NQ} сұрақ · ${t.mins || 25} минут. Тест бір рет тапсырылады: бастаған соң уақыт тоқтамайды. Аяқтағанда нәтиже коды шығады, оны мұғаліміңе жібересің.</p>
    <div class="row"><button class="btn btn-primary" data-m="go">Бастау</button><button class="btn" data-m="close">Кейінірек</button></div>`, act => {
    if (act !== 'go') return; closeModal();
    startQuiz({ k: 'mix', topics: t.topics, seed: seedFor(t, ME.st.id), mins: t.mins || 25, title: t.title, tid: t.id });
  });
}
// тест коды: TQ-<base64url JSON>; мұғалім әкімші сақтағанша оқушыларға тікелей береді
const tqCode = t => 'TQ-' + b64url(enc.encode(JSON.stringify({ i: t.id, n: t.title, t: t.topics, s: t.seed, m: t.mins, p: t.per ? 1 : 0, a: t.start || 0, b: t.due || 0, y: t.byName || '' })));
function parseTQ(text) {
  const m = /TQ-([A-Za-z0-9_-]+)/.exec(text || ''); if (!m) return null;
  try {
    const o = JSON.parse(dec.decode(unb64url(m[1])));
    const topics = (o.t || []).filter(id => TMAP.has(id));
    if (!/^[a-z0-9]{6}$/.test(o.i) || !topics.length || !(o.s > 0)) return null;
    return { id: o.i, title: String(o.n || defTitle(topics)).slice(0, 120), topics, seed: o.s >>> 0, mins: Math.min(180, Math.max(5, +o.m || 25)), per: !!o.p, start: +o.a || 0, due: +o.b || 0, byName: String(o.y || '').slice(0, 80) };
  } catch (e) { return null; }
}

// ------------------------------------------------------------ тесттер банкі (кітап нұсқалары)
function scoreClass(x) { return x >= 34 ? 'good' : x >= 26 ? 'mid' : 'low'; }
function bankHTML(inline) {
  const st = LS.get(UK('stats'), {}), q = S.filter.trim().toLowerCase();
  const G = GRADES.find(x => x.g === S.grade) || GRADES[0];
  const secs = INDEX.filter(x => x.g === G.g);
  let h = `<div class="wrap" style="padding-top:${inline ? 0 : 20}px">${inline ? '' : `<section class="hello"><div class="eyebrow">Кітап нұсқалары</div><h1>Тесттер банкі</h1><p class="sub">Әр тақырыптың 3 нұсқасы, әрқайсысы 40 сұрақ, 25 минут.</p></section>`}
    <div class="grades" role="group" aria-label="Сынып" style="margin-bottom:10px">${GRADES.map(x => { const n = TOPICS.filter(t => t.g === x.g).length; return `<button class="grade" data-act="grade" data-g="${esc(x.g)}" aria-pressed="${x.g === G.g}"><b>${esc(x.name)}</b><small>${n} тақырып</small></button>`; }).join('')}</div>
    <div class="eyebrow">${esc(G.name)} · ${esc(G.book)}</div>
    <input id="search" class="search" type="search" aria-label="Тақырыпты іздеу" placeholder="Іздеу: нөмірі не атауы" value="${esc(S.filter)}"><div id="banklist">`;
  let any = false;
  secs.forEach(sec => {
    const list = sec.topics.filter(t => !q || t.title.toLowerCase().includes(q) || t.n === q); if (!list.length) return; any = true;
    h += `<section class="sec"><h2>${esc(sec.sec)}</h2><div class="topics">${list.map(t => `<div class="topic"><div class="name"><span class="num">§${esc(t.n)}</span>${esc(stripN(t.title))}</div><div class="vars">${[0, 1, 2].map(vi => {
      const r = st[t.id + ':' + vi];
      return `<button class="var" data-act="start" data-id="${esc(t.id)}" data-vi="${vi}"><b>${vi + 1}-нұсқа</b>${r ? `<small class="${scoreClass(r.best)}">ең жақсы ${r.best}/${NQ}</small>` : '<small>өтілмеген</small>'}</button>`;
    }).join('')}</div></div>`).join('')}</div></section>`;
  });
  if (!any) h += `<p class="empty">«${esc(S.filter)}» бойынша тақырып табылмады.</p>`;
  return h + '</div></div>';
}
function bindBank() {
  const inp = $('search'); if (!inp) return;
  inp.oninput = () => { S.filter = inp.value; const pos = inp.selectionStart; route(); const n = $('search'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } };
}
function renderBank() { S.view = 'bank'; app.innerHTML = bankHTML(false); bindBank(); }

// ------------------------------------------------------------ аралас тест құрастырғышы (мұғалім, әкімші, оқушы жаттығуы)
function topicPickerHTML() {
  const g = S.pickG;
  return `<div class="grades" role="group" aria-label="Сынып">${GRADES.map(G => `<button class="grade" type="button" data-pg="${esc(G.g)}" aria-pressed="${G.g === g}"><b>${esc(G.name)}</b><small data-gc="${esc(G.g)}">${TOPICS.filter(t => t.g === G.g && S.sel.has(t.id)).length} таңдалды</small></button>`).join('')}</div>
    <input class="search" id="tp-q" type="search" aria-label="Тақырыпты іздеу" placeholder="Іздеу: нөмірі не атауы" style="margin:4px 0 0">
    <div class="pick" id="tp-list">${INDEX.map((s, si) => ({ s, si })).filter(x => x.s.g === g).map(({ s, si }) => {
      const n = s.topics.filter(t => S.sel.has(t.id)).length;
      return `<details data-si="${si}"${n ? ' open' : ''}><summary><input type="checkbox" data-allsec="${si}" aria-label="Бөлімнің барлық тақырыбы"${n === s.topics.length ? ' checked' : ''}><span class="sn">${esc(s.sec)}</span><span class="cnt${n ? ' on' : ''}" data-sc="${si}">${n}/${s.topics.length}</span></summary><div class="checks">
        ${s.topics.map(t => `<label class="check" data-tq="${esc((t.n + ' §' + t.n + ' ' + t.title).toLowerCase())}"><input type="checkbox" data-tp="${esc(t.id)}"${S.sel.has(t.id) ? ' checked' : ''}><span><b>§${esc(t.n)}</b> ${esc(stripN(t.title))}</span></label>`).join('')}</div></details>`;
    }).join('')}</div>`;
}
function selSummaryHTML() {
  const ids = [...S.sel].filter(id => TMAP.has(id)).sort((a, b) => TMAP.get(a).ord - TMAP.get(b).ord), k = ids.length;
  if (!k) return '<p class="sub">Тақырып таңдалмаған. Төменнен бір не бірнеше тақырыпты белгілеңіз.</p>';
  const L = layoutOf(ids);
  const per = k === 1 ? 'Тест осы тақырыптың бір нұсқасынан құралады.' : `Сұрақтар ${k} тақырыпқа кезекпен бөлінеді (әр тақырыптан шамамен ${Math.max(1, Math.round((NQ - L.C) / k))} сұрақ); мәтінмен жұмыстың ${L.C} сұрағы бір тақырыптың мәтінінен алынады.`;
  return `<div class="chips">${ids.slice(0, 40).map(id => `<button class="chip" type="button" data-unsel="${esc(id)}" aria-label="${esc(tLabel(id))} алып тастау">${esc(tLabel(id))} ✕</button>`).join('')}${k > 40 ? `<span class="chip static">+${k - 40}</span>` : ''}</div>
    <p class="dist">${k} тақырып таңдалды. ${per}</p><div class="row"><button class="linkbtn danger" type="button" data-clearsel="1">Таңдауды тазалау</button></div>`;
}
const compoHTML = ids => { const L = layoutOf(ids); return `<div class="compo">${COMPO.map(([k, l]) => `<div><b>${L[k]}</b><span>${l}</span></div>`).join('')}</div><p class="fine">Бір жауаптылардың ішінде кітаптағыдай суретті (карта, сызба) сұрақтар бар. 7–8-сынып тақырыптарында 25+5+5+5, 9–11-сыныпта 28+3+4+5.</p>`; };
function studentPickHTML(pool, cur, curCls) {
  const cc = new Set(curCls || []), sel = new Set([...(cur || []), ...pool.filter(s => cc.has(s.cls || '—')).map(s => s.id)]);
  if (!pool.length) return '<p class="sub">Сізге әлі оқушы бекітілмеген. Әкімшіге хабарласыңыз.</p>';
  return `<div class="pick" id="sp-list">${classes(pool).map(c => { const list = pool.filter(s => (s.cls || '—') === c).sort(byClsName), n = list.filter(s => sel.has(s.id)).length;
    return `<details${n ? ' open' : ''}><summary><input type="checkbox" data-allcls="${esc(c)}" aria-label="${esc(c)} сыныбының бәрі"${n === list.length ? ' checked' : ''}><span class="sn">${esc(c)}</span><span class="cnt${n ? ' on' : ''}" data-cc="${esc(c)}">${n}/${list.length}</span></summary><div class="checks">
      ${list.map(s => `<label class="check"><input type="checkbox" name="sp" value="${s.id}" data-c="${esc(c)}"${sel.has(s.id) ? ' checked' : ''}><span>${esc(s.name)}</span></label>`).join('')}</div></details>`; }).join('')}</div>`;
}
function readStudentPick(root) {
  const classes = [], studs = [];
  root.querySelectorAll('[data-allcls]').forEach(a => {
    const boxes = [...root.querySelectorAll(`input[name=sp][data-c="${CSS.escape(a.dataset.allcls)}"]`)];
    if (boxes.length && boxes.every(b => b.checked)) classes.push(a.dataset.allcls); else boxes.forEach(b => { if (b.checked) studs.push(b.value); });
  });
  return { classes, studs };
}
function bindStudentPick(root) {
  const upd = c => {
    const boxes = [...root.querySelectorAll(`input[name=sp][data-c="${CSS.escape(c)}"]`)], n = boxes.filter(b => b.checked).length;
    const cnt = root.querySelector(`[data-cc="${CSS.escape(c)}"]`); if (cnt) { cnt.textContent = `${n}/${boxes.length}`; cnt.classList.toggle('on', n > 0); }
    const all = root.querySelector(`[data-allcls="${CSS.escape(c)}"]`); if (all) { all.checked = n === boxes.length; all.indeterminate = n > 0 && n < boxes.length; }
  };
  root.querySelectorAll('[data-allcls]').forEach(a => a.onchange = () => { root.querySelectorAll(`input[name=sp][data-c="${CSS.escape(a.dataset.allcls)}"]`).forEach(i => { i.checked = a.checked; }); upd(a.dataset.allcls); });
  root.querySelectorAll('input[name=sp]').forEach(i => i.onchange = () => upd(i.dataset.c));
  root.querySelectorAll('[data-allcls]').forEach(a => upd(a.dataset.allcls));
}
function renderBuilder() {
  S.view = 'builder';
  const practice = S.bmode === 'practice';
  const pool = ME.k === 'a' ? ST.students : ME.k === 't' ? studsOf(ME.t) : [];
  const t0 = now(), due = fromInput(toInput(t0 + 7 * 864e5).slice(0, 11) + '23:59');
  app.innerHTML = `<div class="wrap"><section class="hello"><div class="eyebrow">${practice ? 'Жаттығу' : 'Тапсырма'}</div><h1>Аралас тест жасау</h1>
      <p class="sub">Тақырыптарды белгілеңіз: тест пішімі өзгермейді — ${NQ} сұрақ.</p></section>
    <div class="box"><h3>Тест құрамы</h3><div id="compo">${compoHTML([...S.sel])}</div><div id="sel-sum">${selSummaryHTML()}</div></div>
    <div class="box"><h3>1. Тақырыптар</h3><div id="tp-wrap">${topicPickerHTML()}</div></div>
    ${practice ? `<div class="box"><div class="row"><button class="btn btn-primary" type="button" id="b-go">Жаттығуды бастау (25 мин)</button><button class="btn btn-ghost" type="button" id="b-back">Артқа</button></div><div class="err" id="b-err"></div></div>` : `
    <div class="box"><h3>2. Баптаулар</h3>
      <label class="field">Тест атауы<input id="b-title" maxlength="120" placeholder="Мысалы: 1-тоқсан, қорытынды тест"></label>
      <div class="fgrid">
        <label class="field">Уақыты<select id="b-mins">${[20, 25, 30, 40, 45, 60, 80].map(m => `<option value="${m}"${m === 25 ? ' selected' : ''}>${m} минут</option>`).join('')}</select></label>
        <label class="field">Ашылады (Астана уақыты)<input type="datetime-local" id="b-start" value="${toInput(t0)}"></label>
        <label class="field">Жабылады (Астана уақыты)<input type="datetime-local" id="b-due" value="${toInput(due)}"></label>
      </div>
      <label class="check" style="padding-left:0"><input type="checkbox" id="b-per" checked><span>Әр оқушыға жеке нұсқа (сұрақтар әр оқушыда әртүрлі, бірақ құрамы бірдей)</span></label>
    </div>
    <div class="box"><h3>3. Оқушылар</h3>${studentPickHTML(pool, [])}</div>
    <div class="box"><div class="err" id="b-err"></div><div class="row"><button class="btn btn-primary" type="button" id="b-save">Тестті беру</button><button class="btn" type="button" id="b-prev">Алдын ала қарау</button><button class="btn btn-ghost" type="button" id="b-back">Бас тарту</button></div></div>`}
  </div>`;
  bindPicker();
  if (!practice) bindStudentPick(app);
  $('b-back').onclick = () => go(homeView());
  if (practice) {
    $('b-go').onclick = () => {
      const ids = [...S.sel].filter(id => TMAP.has(id)); if (!ids.length) { $('b-err').textContent = 'Кемінде бір тақырыпты белгілеңіз.'; return; }
      startQuiz({ k: 'mix', topics: ids, seed: rndSeed(), mins: 25, title: defTitle(ids) });
    };
    return;
  }
  const spec = () => {
    const ids = [...S.sel].filter(id => TMAP.has(id)).sort((a, b) => TMAP.get(a).ord - TMAP.get(b).ord);
    return { ids, title: $('b-title').value.trim().slice(0, 120) || defTitle(ids), mins: +$('b-mins').value || 25, start: fromInput($('b-start').value), due: fromInput($('b-due').value), per: $('b-per').checked, sids: [...app.querySelectorAll('input[name=sp]:checked')].map(i => i.value) };
  };
  $('b-prev').onclick = () => {
    const s = spec(); if (!s.ids.length) { $('b-err').textContent = 'Кемінде бір тақырыпты белгілеңіз.'; return; }
    startQuiz({ k: 'mix', topics: s.ids, seed: rndSeed(), mins: s.mins, title: s.title, preview: true });
  };
  $('b-save').onclick = async () => {
    const s = spec(), err = $('b-err');
    if (!s.ids.length) { err.textContent = 'Кемінде бір тақырыпты белгілеңіз.'; return; }
    if (!s.sids.length) { err.textContent = 'Кемінде бір оқушыны белгілеңіз.'; return; }
    if (!(s.start < s.due)) { err.textContent = 'Жабылу уақыты ашылу уақытынан кейін болуы керек.'; return; }
    const test = { id: newId(), title: s.title, topics: s.ids, seed: rndSeed(), mins: s.mins, per: s.per, sids: s.sids, start: s.start, due: s.due, by: ME.k === 't' ? ME.t.id : 'admin', byName: ME.k === 't' ? ME.t.name : 'Әкімші', created: now() };
    $('b-save').disabled = true;
    try { await buildMixed(test.topics, test.seed, false); } catch (e) { err.textContent = 'Тест құралмады: ' + e.message; $('b-save').disabled = false; return; }
    ST.tests.push(test); recordOp({ op: 'test+', test });
    S.sel.clear(); S.justMade = test.id;
    go(homeView()); changed();
    if (!canSave()) showTQ(test);
  };
}
function bindPicker() {
  const wrap = $('tp-wrap');
  const refresh = () => {
    INDEX.forEach((s, si) => {
      const n = s.topics.filter(t => S.sel.has(t.id)).length;
      const c = wrap.querySelector(`[data-sc="${si}"]`); if (c) { c.textContent = `${n}/${s.topics.length}`; c.classList.toggle('on', n > 0); }
      const a = wrap.querySelector(`[data-allsec="${si}"]`); if (a) { a.checked = n === s.topics.length; a.indeterminate = n > 0 && n < s.topics.length; }
    });
    GRADES.forEach(G => { const e = wrap.querySelector(`[data-gc="${G.g}"]`); if (e) e.textContent = `${TOPICS.filter(t => t.g === G.g && S.sel.has(t.id)).length} таңдалды`; });
    wrap.querySelectorAll('[data-tp]').forEach(i => { i.checked = S.sel.has(i.dataset.tp); });
    $('sel-sum').innerHTML = selSummaryHTML(); bindSum();
    const cp = $('compo'); if (cp) cp.innerHTML = compoHTML([...S.sel].filter(id => TMAP.has(id)));
  };
  const bindSum = () => {
    $('sel-sum').querySelectorAll('[data-unsel]').forEach(b => b.onclick = () => { S.sel.delete(b.dataset.unsel); refresh(); });
    const c = $('sel-sum').querySelector('[data-clearsel]'); if (c) c.onclick = () => { S.sel.clear(); refresh(); };
  };
  const bind = () => {
    wrap.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { S.pickG = b.dataset.pg; wrap.innerHTML = topicPickerHTML(); bind(); refresh(); });
    wrap.querySelectorAll('[data-tp]').forEach(i => i.onchange = () => { if (i.checked) S.sel.add(i.dataset.tp); else S.sel.delete(i.dataset.tp); refresh(); });
    wrap.querySelectorAll('[data-allsec]').forEach(a => a.onchange = () => { INDEX[+a.dataset.allsec].topics.forEach(t => { if (a.checked) S.sel.add(t.id); else S.sel.delete(t.id); }); refresh(); });
    const q = $('tp-q');
    q.oninput = () => {
      const v = q.value.trim().toLowerCase();
      wrap.querySelectorAll('#tp-list details').forEach(d => {
        let any = false;
        d.querySelectorAll('[data-tq]').forEach(l => { const hit = !v || l.dataset.tq.includes(v); l.hidden = !hit; if (hit) any = true; });
        d.hidden = !any; if (v && any) d.open = true;
      });
    };
  };
  bind(); refresh();
}

// ------------------------------------------------------------ нәтиже кодтарын тексеру (GQ- оқушыдан, GT- мұғалімнен)
const GQ_RE = /GQ-[a-z0-9]+\.[a-z0-9]+\.[a-z0-9]+\.[a-z0-9]+\.[a-z0-9]+\.[0-9a-f]{10}-[0-9a-f]{6}/g;
const GQ_ONE = new RegExp('^' + GQ_RE.source + '$');
async function parseResult(k, seen) {
  const m = /^GQ-(.+)-([0-9a-f]{6})$/.exec(k), f = m[1].split('.');
  if (f.length !== 6) return { k, err: 'Пішімі қате' };
  const st = studentById(f[0]); if (!st) return { k, err: 'Оқушы табылмады' };
  if ((await sha256hex(m[1] + '|' + st.salt)).slice(0, 6) !== m[2]) return { k, err: 'Код өзгертілген' };
  if (seen.has(k)) return { k, err: 'Бұрын енгізілген' };
  if (ME.k === 't' && !linked(ME.t, st)) return { k, err: 'Сізге бекітілмеген оқушы' };
  const n = x => parseInt(x, 36) || 0;
  const row = { k, sid: st.id, tid: f[1], sc: n(f[2]), d: n(f[3]), ts: n(f[4]) * 1000, m: f[5] };
  if (row.sc > NQ || unmask(row.m).filter(Boolean).length !== row.sc) return { k, err: 'Сандары сәйкес емес' };
  return { k, row, st, test: testById(row.tid) };
}
async function parseCodes(text) {
  const out = [], seen = new Set(ST.results.map(r => r.k));
  for (const k of new Set(text.match(GQ_RE) || [])) { const r = await parseResult(k, seen); if (r.row) seen.add(k); out.push(r); }
  if (ME.k === 'a') for (const k of new Set(text.match(/GT-[A-Za-z0-9_-]+-[0-9a-f]{6}/g) || [])) {
    const m = /^GT-([A-Za-z0-9_-]+)-([0-9a-f]{6})$/.exec(k);
    let pkg = null; try { pkg = JSON.parse(dec.decode(unb64url(m[1]))); } catch (e) {}
    const t = pkg && teacherById(pkg.t);
    if (!t) { out.push({ k, err: 'Мұғалім табылмады' }); continue; }
    if ((await sha256hex(m[1] + '|' + t.salt)).slice(0, 6) !== m[2]) { out.push({ k, err: 'Код өзгертілген' }); continue; }
    const ops = Array.isArray(pkg.ops) ? pkg.ops : [], res = [], tests = [], dels = [];
    const mine = new Set(studsOf(t).map(s => s.id));
    for (const o of ops) {
      if (o.op === 'test+' && o.test && /^[a-z0-9]{6}$/.test(o.test.id) && !testById(o.test.id)) {
        const x = o.test, topics = (x.topics || []).filter(id => TMAP.has(id)), sids = (x.sids || []).filter(id => mine.has(id));
        if (topics.length && sids.length && x.seed > 0) tests.push({ id: x.id, title: String(x.title || defTitle(topics)).slice(0, 120), topics, seed: x.seed >>> 0, mins: Math.min(180, Math.max(5, +x.mins || 25)), per: !!x.per, sids, start: +x.start || 0, due: +x.due || 0, by: t.id, byName: t.name, created: +x.created || now() });
      }
      if (o.op === 'test-' && testById(o.id) && testById(o.id).by === t.id) dels.push(o.id);
      if (o.op === 'res+' && typeof o.k === 'string' && GQ_ONE.test(o.k)) { const r = await parseResult(o.k, seen); if (r.row && mine.has(r.row.sid)) { res.push(r.row); seen.add(o.k); } }
    }
    out.push({ k, pkg: { t, tests, dels, res, summary: `${tests.length} жаңа тест${dels.length ? `, ${dels.length} өшірілген` : ''}, ${res.length} нәтиже` } });
  }
  return out;
}
function codeInputHTML() {
  return `<div class="box"><h3>Нәтиже кодтарын енгізу</h3><p class="sub">Оқушылар жіберген кодтарды осында қойыңыз: бірнешеуін бірге, хабарламаның мәтінімен қоса қоюға болады.${ME.k === 'a' ? ' Мұғалімдер жіберген «GT-» кодтары да осында енгізіледі.' : ''}</p>
    <label class="field">Кодтар<textarea id="rc-in" rows="4" placeholder="GQ-…" autocapitalize="none" spellcheck="false"></textarea></label>
    <div class="row"><button class="btn btn-primary" type="button" id="rc-check">Тексеру</button></div><div id="rc-out"></div></div>`;
}
function bindCodeInput() {
  $('rc-check').onclick = async () => {
    const items = await parseCodes($('rc-in').value), good = items.filter(x => x.row || x.pkg);
    $('rc-out').innerHTML = items.length ? `<div class="tw"><table class="tbl cards"><thead><tr><th>Кімнен</th><th>Мазмұны</th><th>Тексеру</th></tr></thead><tbody>${items.map(x => x.row
      ? `<tr><td data-l="Оқушы"><b>${esc(x.st.name)}</b> <span class="muted">${esc(x.st.cls || '')}</span></td><td data-l="Тест">${esc(x.test ? x.test.title : 'белгісіз тест ' + x.row.tid)} · <b>${x.row.sc}/${NQ}</b> · ${mmss(x.row.d)} · ${esc(astana(x.row.ts))}</td><td><span class="pill ok">Дұрыс</span></td></tr>`
      : x.pkg ? `<tr><td data-l="Мұғалім"><b>${esc(x.pkg.t.name)}</b></td><td data-l="Мазмұны">${esc(x.pkg.summary)}</td><td><span class="pill ok">Дұрыс</span></td></tr>`
      : `<tr><td colspan="2"><code>${esc(x.k.slice(0, 36))}…</code></td><td><span class="pill bad">${esc(x.err)}</span></td></tr>`).join('')}</tbody></table></div>
      ${good.length ? `<div class="row" style="margin-top:10px"><button class="btn btn-primary" type="button" id="rc-add">${good.length} кодты енгізу</button></div>` : ''}` : '<p class="sub">Код табылмады.</p>';
    const add = $('rc-add'); if (add) add.onclick = () => {
      for (const x of good) {
        if (x.row && !ST.results.some(r => r.k === x.k)) { ST.results.push(x.row); recordOp({ op: 'res+', k: x.k, row: x.row }); }
        if (x.pkg) {
          for (const t of x.pkg.tests) if (!testById(t.id)) ST.tests.push(t);
          ST.tests = ST.tests.filter(t => !x.pkg.dels.includes(t.id));
          for (const r of x.pkg.res) if (!ST.results.some(y => y.k === r.k)) ST.results.push(r);
        }
      }
      $('rc-in').value = '';
      route(); changed();
    };
  };
}

// ------------------------------------------------------------ тесттер тізімі және нәтижелер (мұғалім, әкімші)
const resultsOf = tid => ST.results.filter(r => r.tid === tid);
const scCls = sc => sc >= 34 ? 'sc-good' : sc >= 26 ? 'sc-mid' : 'sc-low';
function testsListHTML(list) {
  if (!list.length) return '<p class="sub">Әзірге тест жоқ. «Аралас тест жасау» батырмасын басыңыз.</p>';
  return `<div class="tasks">${list.slice().sort((a, b) => (b.created || 0) - (a.created || 0)).map(t => {
    const rs = resultsOf(t.id), done = new Set(rs.map(r => r.sid)), nS = (t.sids || []).length;
    const avg = rs.length ? (rs.reduce((a, r) => a + r.sc, 0) / rs.length).toFixed(1) : '—';
    const n = now(), state = t.start && n < t.start ? '<span class="pill">Ашылмаған</span>' : t.due && n > t.due ? '<span class="pill">Жабылған</span>' : '<span class="pill warn">Жүріп жатыр</span>';
    return `<article class="task${S.justMade === t.id ? ' on' : ''}"><h3>${esc(t.title)}</h3>
      <div class="meta">${state} <span class="pill ${done.size === nS && nS ? 'ok' : ''}">${done.size}/${nS} орындады</span> · орташа ${avg} · ${t.mins || 25} мин${ME.k === 'a' ? ' · ' + esc(t.byName || '') : ''}</div>
      <div class="meta">${t.start ? esc(astana(t.start)) : ''} — ${t.due ? esc(astana(t.due)) : ''}${t.per ? ' · әр оқушыға жеке нұсқа' : ''}</div>
      <div class="tps">${esc(topicsSummary(t.topics))}</div>
      <div class="row"><button class="btn btn-sm btn-primary" type="button" data-tt="res" data-id="${t.id}">Нәтижелер</button><button class="btn btn-sm" type="button" data-tt="code" data-id="${t.id}">Тест коды</button><button class="btn btn-sm" type="button" data-tt="prev" data-id="${t.id}">Қарап шығу</button>${ME.k === 'a' || t.by === (ME.t || {}).id ? `<button class="linkbtn danger" type="button" data-tt="del" data-id="${t.id}">Өшіру</button>` : ''}</div>
    </article>`;
  }).join('')}</div>`;
}
function bindTestsList() {
  app.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => {
    const t = testById(b.dataset.id); if (!t) return;
    const a = b.dataset.tt;
    if (a === 'prev') return startQuiz({ k: 'mix', topics: t.topics, seed: t.seed, mins: t.mins, title: t.title, preview: true });
    if (a === 'code') return showTQ(t);
    if (a === 'del') {
      if (!confirm(`«${t.title}» тесті өшірілсін бе? Енгізілген нәтижелер сақталады.`)) return;
      ST.tests = ST.tests.filter(x => x !== t); recordOp({ op: 'test-', id: t.id }); route(); changed(); return;
    }
    if (a === 'res') return showTestResults(t);
  });
}
function showTQ(t) {
  const code = tqCode(t);
  openModal(`<h3>Тест коды</h3><p class="sub">Тест оқушылардың «Тапсырмалар» тізімінде өзі шығады${ME.k === 't' && !canPublish ? ' (әкімші сіздің «Әкімшіге код» дегеніңізді енгізгеннен кейін)' : ''}. Тізімде көрінбесе, оқушы осы кодты «Мұғалім тест кодын берді ме?» жолына қояды.</p>
    <div class="codebox"><code>${esc(code)}</code></div><div class="row"><button class="btn btn-primary" data-m="copy">Көшіру</button><button class="btn" data-m="share">Жіберу</button><button class="btn btn-ghost" data-m="close">Жабу</button></div>`,
    (act, btn) => { if (act === 'copy') copyText(code, btn); if (act === 'share') shareText(`География QUIZ: «${t.title}» тесті. Сайт: ${PLATFORM_URL}\nТест коды: ${code}`, btn); });
}
async function showTestResults(t) {
  const rows = (t.sids || []).map(studentById).filter(Boolean).sort(byClsName).map(s => ({ s, r: ST.results.filter(r => r.sid === s.id && r.tid === t.id).sort((a, b) => b.sc - a.sc)[0] }));
  const done = rows.filter(x => x.r);
  // тақырыптар бойынша: әр оқушының тесті қайта құрылып, маскадағы дұрыс жауаптар тақырыптарға бөлінеді
  const by = new Map();
  for (const { s, r } of done) {
    try {
      const V = await buildMixed(t.topics, seedFor(t, s.id), false), ok = unmask(r.m);
      V.items.forEach((it, i) => { const x = by.get(it.tp) || { n: 0, ok: 0 }; x.n++; if (ok[i]) x.ok++; by.set(it.tp, x); });
    } catch (e) {}
  }
  const csv = () => csvOf(['Сынып', 'Оқушы', 'Ұпай', 'Пайыз', 'Уақыты', 'Тапсырған кезі'], rows.map(({ s, r }) => [s.cls, s.name, r ? r.sc : '', r ? Math.round(r.sc / NQ * 100) + '%' : '', r ? mmss(r.d) : '', r ? astana(r.ts) : 'орындамаған']));
  openModal(`<h3>${esc(t.title)}</h3><p class="sub">${done.length}/${rows.length} оқушы орындады${done.length ? ` · орташа ${(done.reduce((a, x) => a + x.r.sc, 0) / done.length).toFixed(1)}/${NQ}` : ''}</p>
    ${by.size > 1 ? `<div><div class="eyebrow" style="margin-bottom:6px">Тақырыптар бойынша (барлық оқушы)</div><div class="tw"><table class="tbl"><tbody>${[...by.entries()].sort((a, b) => TMAP.get(a[0]).ord - TMAP.get(b[0]).ord).map(([id, x]) => { const p = Math.round(x.ok / x.n * 100); return `<tr><td>${esc(tLabel(id))} <span class="muted">${esc(stripN(TMAP.get(id).title))}</span></td><td class="n">${p}%</td><td style="width:28%"><div class="bar"><i style="width:${p}%"></i></div></td></tr>`; }).join('')}</tbody></table></div></div>` : ''}
    <div class="tw"><table class="tbl"><thead><tr><th>Оқушы</th><th>Ұпай</th><th>Уақыты</th></tr></thead><tbody>${rows.map(({ s, r }) => `<tr><td><b>${esc(s.name)}</b> <span class="muted">${esc(s.cls || '')}</span></td><td class="n">${r ? `<span class="${scCls(r.sc)}">${r.sc}/${NQ}</span>` : '<span class="pill">орындамаған</span>'}</td><td class="n">${r ? `${mmss(r.d)}<br><span class="muted">${esc(astana(r.ts))}</span>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <div class="row"><button class="btn btn-primary" data-m="csv">CSV жүктеу</button><button class="btn btn-ghost" data-m="close">Жабу</button></div>`,
    (act, btn) => { if (act === 'csv') saveCSV(`natizhe-${t.id}.csv`, csv(), btn); }, true);
}
function studentsTableHTML(list) {
  if (!list.length) return '<p class="sub">Оқушы жоқ.</p>';
  let h = '<div class="tw"><table class="tbl cards"><thead><tr><th>Оқушы</th><th>Тест</th><th>Орташа</th><th>Соңғы</th></tr></thead><tbody>', cur = null;
  for (const s of list.slice().sort(byClsName)) {
    if ((s.cls || '—') !== cur) { cur = s.cls || '—'; h += `<tr class="cls"><td colspan="4">${esc(cur)}</td></tr>`; }
    const as = ST.tests.filter(t => (t.sids || []).includes(s.id)), rs = ST.results.filter(r => r.sid === s.id), last = rs.reduce((a, x) => !a || x.ts > a.ts ? x : a, null);
    h += `<tr><td data-l="Оқушы"><b>${esc(s.name)}</b></td><td data-l="Орындады" class="n">${new Set(rs.map(r => r.tid)).size}/${as.length}</td><td data-l="Орташа" class="n">${rs.length ? (rs.reduce((a, r) => a + r.sc, 0) / rs.length).toFixed(1) : '—'}</td><td data-l="Соңғы" class="n">${last ? `${last.sc}/${NQ} · ${esc(astana(last.ts))}` : '—'}</td></tr>`;
  }
  return h + '</tbody></table></div>';
}

// ------------------------------------------------------------ көшбасшылар тақтасы және статистикалық талдау
// Барлық есеп осы бетте, тіркелген нәтижелерден автоматты жасалады (сыртқы қызметсіз).
const grade5 = sc => sc >= 34 ? 5 : sc >= 26 ? 4 : sc >= 16 ? 3 : 2;            // 85% · 65% · 40%
const GRADE_TXT = { 5: '85–100%', 4: '65–84%', 3: '40–64%', 2: '0–39%' };
const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
const fx = x => (Math.round(x * 10) / 10).toFixed(1);
const meanOf = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const medianOf = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const sdOf = a => { if (a.length < 2) return 0; const m = meanOf(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
// «Тегі Аты Әкесінің аты» → «Аты Т.»; екі сөзді аттар тізімде «Аты Тегі» түрінде жазылған → «Аты Т.»
const shortName = s => { const p = s.name.split(/\s+/).filter(Boolean); return p.length > 2 ? `${p[1]} ${p[0][0]}.` : p.length === 2 ? `${p[0]} ${p[1][0]}.` : s.name; };
const boardForStudents = () => !(ST.opts && ST.opts.board === 'off');
const TOPIC_CACHE = new Map();
let boardToken = 0;

function boardScope() {
  if (ME.k === 'a') return { studs: ST.students, tests: ST.tests };
  if (ME.k === 't') { const studs = studsOf(ME.t), ids = new Set(studs.map(s => s.id)); return { studs, tests: ST.tests.filter(x => x.by === ME.t.id || (x.sids || []).some(id => ids.has(id))) }; }
  const studs = ST.students.filter(s => (s.cls || '—') === (ME.st.cls || '—')), ids = new Set(studs.map(s => s.id));
  return { studs, tests: ST.tests.filter(x => (x.sids || []).some(id => ids.has(id))) };
}
function boardData(F) {
  const sc = boardScope(), studs = sc.studs.filter(s => !F.cls || (s.cls || '—') === F.cls), ids = new Set(studs.map(s => s.id));
  const tests = sc.tests.filter(t => !F.tid || t.id === F.tid), from = F.per === 'all' ? 0 : now() - (+F.per) * 864e5;
  const best = new Map();   // бір оқушы, бір тест: ең жақсы нәтиже
  for (const r of ST.results) {
    if (!ids.has(r.sid) || (F.tid && r.tid !== F.tid) || r.ts < from) continue;
    const k = r.sid + '|' + r.tid, o = best.get(k); if (!o || r.sc > o.sc) best.set(k, r);
  }
  const res = [...best.values()], per = new Map(studs.map(s => [s.id, { s, rs: [] }]));
  res.forEach(r => per.get(r.sid).rs.push(r));
  const rows = [...per.values()].map(x => {
    x.rs.sort((a, b) => a.ts - b.ts); x.n = x.rs.length;
    x.avg = x.n ? meanOf(x.rs.map(r => r.sc)) : null; x.best = x.n ? Math.max(...x.rs.map(r => r.sc)) : null;
    x.dur = x.rs.reduce((a, r) => a + (r.d || 0), 0); x.delta = x.n > 1 ? x.rs[x.n - 1].sc - x.rs[0].sc : null;
    x.assigned = tests.filter(t => (t.sids || []).includes(x.s.id)).length; return x;
  });
  const ranked = rows.filter(x => x.n).sort((a, b) => b.avg - a.avg || b.n - a.n || a.dur - b.dur || kk(a.s.name, b.s.name));
  ranked.forEach((x, i) => { const p = ranked[i - 1]; x.rank = p && fx(p.avg) === fx(x.avg) && p.n === x.n ? p.rank : i + 1; });
  return { studs, tests, res, rows, ranked, missing: rows.filter(x => !x.n && x.assigned) };
}
function filtersHTML(F, D0) {
  const cls = classes(boardScope().studs), tests = boardScope().tests.slice().sort((a, b) => (b.created || 0) - (a.created || 0));
  return `<div class="filters" role="group" aria-label="Сүзгілер">
    ${ME.k !== 's' && cls.length > 1 ? `<label class="field">Сынып<select data-bf="cls"><option value="">Барлық сынып</option>${cls.map(c => `<option value="${esc(c)}"${c === F.cls ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}
    <label class="field">Тест<select data-bf="tid"><option value="">Барлық тест</option>${tests.map(t => `<option value="${esc(t.id)}"${t.id === F.tid ? ' selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
    <label class="field">Кезең<select data-bf="per">${[['all', 'Барлық уақыт'], ['30', 'Соңғы 30 күн'], ['7', 'Соңғы 7 күн']].map(([v, l]) => `<option value="${v}"${v === F.per ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>`;
}
function lbRowHTML(x, opt) {
  const me = ME.k === 's' && x.s.id === ME.st.id, name = opt.short && !me ? shortName(x.s) : x.s.name;
  const tr = x.delta === null ? '' : x.delta > 0 ? ` · <span class="up">▲ +${x.delta}</span>` : x.delta < 0 ? ` · <span class="down">▼ ${x.delta}</span>` : ' · <span class="muted">= 0</span>';
  return `<li class="lb-row${x.rank <= 3 ? ' top' : ''}${me ? ' me' : ''}"><span class="rk" aria-label="${x.rank}-орын">${x.rank}</span>
    <div class="lb-n"><b>${esc(name)}${me ? ' (сен)' : ''}</b><small>${opt.cls ? esc(x.s.cls || '') + ' · ' : ''}${x.n}${x.assigned ? '/' + x.assigned : ''} тест${tr}</small></div>
    <div class="lb-s"><b>${fx(x.avg)}</b><small>${pc(x.avg, NQ)}% · «${grade5(x.avg)}»</small></div></li>`;
}
function leaderboardHTML(D, opt) {
  if (!D.ranked.length) return '<p class="sub">Әзірге тіркелген нәтиже жоқ. Мұғалім нәтиже кодтарын енгізгенде тақта толады.</p>';
  let list = D.ranked;
  if (opt.limit && list.length > opt.limit) { const mine = ME.k === 's' ? list.find(x => x.s.id === ME.st.id) : null; list = list.slice(0, opt.limit); if (mine && !list.includes(mine)) list = list.concat([null, mine]); }
  const row = x => x ? lbRowHTML(x, opt) : '<li class="lb-gap" aria-hidden="true">⋯</li>';
  if (opt.fold && list.length > opt.fold + 3) return `<ol class="lb">${list.slice(0, opt.fold).map(row).join('')}</ol><details class="more"><summary>Толық тізім · тағы ${list.length - opt.fold} оқушы</summary><ol class="lb" start="${opt.fold + 1}">${list.slice(opt.fold).map(row).join('')}</ol></details>`;
  return `<ol class="lb">${list.map(row).join('')}</ol>`;
}
const meterRow = (label, p, fig, sub) => `<div class="mt-row"><div class="mt-l">${label}${sub ? `<small>${sub}</small>` : ''}</div><div class="mt-b" role="img" aria-label="${p}%"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div><div class="mt-f">${fig}</div></div>`;
function histHTML(scores) {
  const bins = Array.from({ length: 8 }, (_, i) => ({ a: i * 5, b: i === 7 ? 40 : i * 5 + 4, n: 0 }));
  scores.forEach(s => { bins[Math.min(7, Math.floor(s / 5))].n++; });
  const max = Math.max(1, ...bins.map(b => b.n)), m = meanOf(scores);
  return `<div class="hist" role="img" aria-label="Ұпайлардың таралуы: ${bins.map(b => `${b.a}–${b.b} балл: ${b.n}`).join('; ')}">
    <div class="hist-plot"><div class="hist-ref" style="left:${(m / NQ * 100).toFixed(1)}%"><span${m / NQ > 0.6 ? ' style="left:auto;right:4px"' : ''}>орташа ${fx(m)}</span></div>
    ${bins.map(b => `<div class="hcol" tabindex="0" data-tip="${b.a}–${b.b} балл: ${b.n} жұмыс"><span class="hv">${b.n || ''}</span><i style="height:${(b.n / max * 100).toFixed(1)}%"></i></div>`).join('')}</div>
    <div class="hist-x">${bins.map(b => `<span>${b.a}–${b.b}</span>`).join('')}</div></div>`;
}
function conclusionsHTML(D, st) {
  const out = [], n = st.scores.length; if (!n) return '';
  const m = meanOf(st.scores), g = grade5(m);
  out.push(`Орташа нәтиже <b>${fx(m)}/${NQ}</b> (${pc(m, NQ)}%) — «${g}» деңгейі. Үлгерім <b>${st.usp}%</b>, сапа <b>${st.qual}%</b>.`);
  if (n >= 5) { const s = sdOf(st.scores); out.push(s >= 8 ? `Нәтижелер біркелкі емес (стандарт ауытқу ${fx(s)} балл): оқушылар арасындағы деңгей айырмашылығы үлкен, топпен саралап жұмыс істеген жөн.` : s <= 4 ? `Нәтижелер біркелкі (стандарт ауытқу ${fx(s)} балл).` : `Нәтижелердің шашырауы орташа (стандарт ауытқу ${fx(s)} балл).`); }
  if (st.cls.length > 1) { const a = st.cls[0], b = st.cls[st.cls.length - 1]; out.push(`Ең жоғары орташа — <b>${esc(a.c)}</b> (${a.p}%), ең төмені — <b>${esc(b.c)}</b> (${b.p}%)${a.p - b.p >= 15 ? `: айырмашылық ${a.p - b.p} пайыздық тармақ` : ''}.`); }
  const ks = st.kinds.slice().sort((a, b) => a.p - b.p); if (ks.length) out.push(`Ең әлсіз бөлім — <b>${ks[0].l}</b> (${ks[0].p}%), ең жақсысы — <b>${ks[ks.length - 1].l}</b> (${ks[ks.length - 1].p}%).`);
  const imp = D.rows.filter(x => x.delta > 0).sort((a, b) => b.delta - a.delta); if (imp.length) out.push(`${imp.length} оқушының нәтижесі өсті; ең көп өскен — <b>${esc(imp[0].s.name)}</b> (+${imp[0].delta} балл).`);
  const low = D.ranked.filter(x => x.avg < 16); if (low.length) out.push(`${low.length} оқушының орташасы 40%-дан төмен («2»): қосымша жұмыс қажет.`);
  if (D.missing.length) out.push(`${D.missing.length} оқушы берілген тесттерді әлі орындамаған.`);
  if (st.rush) out.push(`${st.rush} жұмыс тым тез орындалған (уақыттың төрттен бірінен аз) және ұпайы төмен — жауаптар кездейсоқ белгіленген болуы мүмкін.`);
  out.push('<span id="bd-concl-topic"></span>');
  return `<ul class="concl">${out.map(x => `<li>${x}</li>`).join('')}</ul>`;
}
function boardStats(D) {
  const scores = D.res.map(r => r.sc), gr = { 5: 0, 4: 0, 3: 0, 2: 0 }; scores.forEach(s => gr[grade5(s)]++);
  const n = scores.length, usp = pc(n - gr[2], n), qual = pc(gr[5] + gr[4], n);
  // әр нәтиженің тест құрамы өз тақырыптарынан есептеледі (7–8 және 9–11 тақырыптарында бөлім шекаралары әртүрлі)
  const acc = kindRanges([]).map(([l]) => ({ l, ok: 0, all: 0 }));
  D.res.forEach(r => { const t = testById(r.tid), u = unmask(r.m); kindRanges(t ? t.topics : []).forEach(([, a, b], k) => { for (let i = a; i < b; i++) { acc[k].all++; if (u[i]) acc[k].ok++; } }); });
  const kinds = acc.filter(x => x.all).map(x => ({ l: x.l, p: pc(x.ok, x.all), q: Math.round(x.all / n) }));
  const byCls = classes(D.studs).map(c => { const ids = new Set(D.studs.filter(s => (s.cls || '—') === c).map(s => s.id)), sc = D.res.filter(r => ids.has(r.sid)).map(r => r.sc); return { c, n: sc.length, k: ids.size, p: pc(meanOf(sc), NQ), md: medianOf(sc), u: pc(sc.filter(s => s >= 16).length, sc.length), q: pc(sc.filter(s => s >= 26).length, sc.length) }; }).filter(x => x.n).sort((a, b) => b.p - a.p);
  const rush = D.res.filter(r => { const t = testById(r.tid); return t && r.d < (t.mins || 25) * 15 && r.sc < 16; }).length;
  return { scores, gr, usp, qual, kinds, cls: byCls, rush, part: D.rows.filter(x => x.n).length };
}
function boardFullHTML() {
  const sc0 = boardScope(); if (S.bf.cls && !classes(sc0.studs).includes(S.bf.cls)) S.bf.cls = ''; if (S.bf.tid && !sc0.tests.some(t => t.id === S.bf.tid)) S.bf.tid = '';
  const F = S.bf, D = boardData(F), st = boardStats(D), n = st.scores.length;
  const head = filtersHTML(F);
  if (!n) return head + `<div class="box"><h2>Көшбасшылар</h2>${leaderboardHTML(D, { cls: true })}</div>`;
  const imp = D.rows.filter(x => x.delta > 0).sort((a, b) => b.delta - a.delta).slice(0, 5);
  return head + `
    <div class="box"><h2>Автоматты талдау</h2>${conclusionsHTML(D, st)}</div>
    <div class="kpis kpis8">
      <div class="kpi"><b>${n}</b><span>жұмыс</span></div><div class="kpi"><b>${st.part}/${D.studs.length}</b><span>оқушы қатысты</span></div>
      <div class="kpi"><b>${fx(meanOf(st.scores))}</b><span>орташа балл</span></div><div class="kpi"><b>${fx(medianOf(st.scores))}</b><span>медиана</span></div>
      <div class="kpi"><b>${fx(sdOf(st.scores))}</b><span>стандарт ауытқу</span></div><div class="kpi"><b>${Math.min(...st.scores)}–${Math.max(...st.scores)}</b><span>ең төмен – ең жоғары</span></div>
      <div class="kpi"><b>${st.usp}%</b><span>үлгерім («3»–«5»)</span></div><div class="kpi"><b>${st.qual}%</b><span>сапа («4»–«5»)</span></div></div>
    <div class="box"><h2>Көшбасшылар · ${D.ranked.length}</h2><p class="sub">Орын орташа ұпаймен анықталады; тең болса — тест саны көбі, сосын жылдамырағы жоғары.</p>${leaderboardHTML(D, { cls: !F.cls, fold: 15 })}
      <div class="row"><button class="btn btn-sm" type="button" id="bd-csv">CSV жүктеу</button></div></div>
    <div class="box"><h3>Ұпайлардың таралуы</h3><p class="sub">${n} жұмыс, ${NQ} балдық шкала бойынша.</p>${histHTML(st.scores)}</div>
    <div class="box"><h3>Бағалар</h3><p class="sub">Пайыздан бағаға аудару: «5» — 85%-дан, «4» — 65%-дан, «3» — 40%-дан.</p><div class="meters">${[5, 4, 3, 2].map(g => meterRow(`«${g}» <span class="muted">${GRADE_TXT[g]}</span>`, pc(st.gr[g], n), `${st.gr[g]} · ${pc(st.gr[g], n)}%`)).join('')}</div></div>
    ${st.cls.length > 1 ? `<div class="box"><h3>Сыныптарды салыстыру</h3><p class="sub">Орташа пайыз; астында — жұмыс саны, медиана, үлгерім мен сапа.</p><div class="meters">${st.cls.map(c => meterRow(`<b>${esc(c.c)}</b>`, c.p, c.p + '%', `${c.n} жұмыс · медиана ${fx(c.md)} · үлгерім ${c.u}% · сапа ${c.q}%`)).join('')}</div></div>` : ''}
    <div class="box"><h3>Тапсырма түрлері бойынша</h3><p class="sub">Әр бөлімдегі дұрыс жауап үлесі.</p><div class="meters">${st.kinds.map(k => meterRow(`${k.l} <span class="muted">${k.q} сұрақ</span>`, k.p, k.p + '%')).join('')}</div></div>
    <div class="box"><h3>Тақырыптар бойынша</h3><div id="bd-topics"><p class="sub">Есептелуде…</p></div></div>
    ${imp.length ? `<div class="box"><h3>Ең көп өскендер</h3><p class="sub">Алғашқы және соңғы тест арасындағы айырма.</p><div class="meters">${imp.map(x => meterRow(`<b>${esc(x.s.name)}</b> <span class="muted">${esc(x.s.cls || '')}</span>`, pc(x.rs[x.n - 1].sc, NQ), `<span class="up">▲ +${x.delta}</span>`, `${x.rs[0].sc} → ${x.rs[x.n - 1].sc} балл`)).join('')}</div></div>` : ''}
    ${D.missing.length ? `<div class="box"><h3>Тапсырмаған оқушылар · ${D.missing.length}</h3><p class="sub">${D.missing.map(x => esc(x.s.name) + (F.cls ? '' : ` <span class="muted">${esc(x.s.cls || '')}</span>`)).join(', ')}</p></div>` : ''}`;
}
async function fillTopics(D, token) {
  const by = new Map();
  for (const r of D.res) {
    let arr = TOPIC_CACHE.get(r.k);
    if (!arr) { const t = testById(r.tid); if (!t) continue; try { const V = await buildMixed(t.topics, seedFor(t, r.sid), false), ok = unmask(r.m); arr = V.items.map((it, i) => [it.tp, ok[i]]); TOPIC_CACHE.set(r.k, arr); } catch (e) { continue; } }
    arr.forEach(([tp, ok]) => { const x = by.get(tp) || { n: 0, ok: 0 }; x.n++; if (ok) x.ok++; by.set(tp, x); });
  }
  const el = $('bd-topics'); if (!el || token !== boardToken) return;
  const list = [...by.entries()].map(([id, x]) => ({ id, p: pc(x.ok, x.n), n: x.n })).sort((a, b) => a.p - b.p || TMAP.get(a.id).ord - TMAP.get(b.id).ord);
  if (!list.length) { el.innerHTML = '<p class="sub">Тақырыптық талдау үшін тест табылмады.</p>'; return; }
  const row = x => meterRow(`<b>${esc(tLabel(x.id))}</b> ${esc(stripN((TMAP.get(x.id) || {}).title || ''))}`, x.p, x.p + '%', `${x.n} жауап`);
  el.innerHTML = `<p class="sub">Ең төмен нәтижелі тақырыптар жоғарыда: оларды қайталау керек.</p><div class="meters">${list.slice(0, 6).map(row).join('')}</div>
    ${list.length > 6 ? `<details class="more"><summary>Барлық тақырып · ${list.length}</summary><div class="meters">${list.slice(6).map(row).join('')}</div></details>` : ''}`;
  const c = $('bd-concl-topic'); if (c && list.length > 1 && list[0].p < 60) c.parentNode.innerHTML = `Ең қиын тақырып — <b>${esc(tLabel(list[0].id))}</b> ${esc(stripN((TMAP.get(list[0].id) || {}).title || ''))} (${list[0].p}%): оны сабақта қайталаған жөн.`;
  else if (c) c.parentNode.remove();
}
function bindBoard() {
  app.querySelectorAll('[data-bf]').forEach(s => s.onchange = () => { S.bf[s.dataset.bf] = s.value; route(); });
  const csv = $('bd-csv'); if (csv) csv.onclick = () => { const D = boardData(S.bf); saveCSV('reiting.csv', csvOf(['Орын', 'Оқушы', 'Сынып', 'Тест саны', 'Орташа ұпай', 'Пайыз', 'Баға', 'Ең жақсы', 'Өсім'], D.ranked.map(x => [x.rank, x.s.name, x.s.cls, x.n, fx(x.avg), pc(x.avg, NQ) + '%', grade5(x.avg), x.best, x.delta ?? ''])), csv); };
  if ($('bd-topics')) { const tok = ++boardToken; fillTopics(boardData(S.bf), tok); }
}
function renderBoard() {
  S.view = 'board';
  app.innerHTML = `<div class="wrap wide"><section class="hello"><div class="eyebrow">${ME.k === 't' ? esc(ME.t.name) : 'Әкімші'}</div><h1>Көшбасшылар тақтасы</h1>
    <p class="sub">Рейтинг пен статистика тіркелген нәтижелерден өзі есептеледі. Жаңа нәтиже кодтарын енгізгенде жаңарады.</p>
    <div class="row"><button class="btn btn-sm btn-ghost" type="button" data-act="home">← Панельге</button></div></section>${boardFullHTML()}</div>`;
  bindBoard();
}
// оқушы беті: өз сыныбының тақтасы
function studentBoardHTML() {
  if (!boardForStudents()) return '';
  const D = boardData({ cls: '', tid: '', per: 'all' }), mine = D.ranked.find(x => x.s.id === ME.st.id);
  const cm = D.res.length ? meanOf(D.res.map(r => r.sc)) : null;
  return `<div class="box"><h2>${esc(ME.st.cls || '')} сыныбының көшбасшылары</h2>
    ${mine ? `<p class="sub">Сенің орның: <b>${mine.rank}</b> / ${D.ranked.length} · орташаң <b>${fx(mine.avg)}</b>/${NQ}${cm !== null ? ` · сынып орташасы ${fx(cm)}` : ''}</p>` : D.ranked.length ? '<p class="sub">Тапсырманы орындасаң, сен де осы тізімге кіресің.</p>' : ''}
    ${leaderboardHTML(D, { short: true, limit: 10 })}</div>`;
}

// ------------------------------------------------------------ мұғалім беті
function renderTeacher() {
  S.view = 'teacher';
  const t = ME.t, studs = studsOf(t), mine = ST.tests.filter(x => x.by === t.id || (x.sids || []).some(id => linked(t, studentById(id))));
  const sids = new Set(studs.map(s => s.id)), res = ST.results.filter(r => sids.has(r.sid));
  app.innerHTML = `<div class="wrap wide"><section class="hello"><div class="eyebrow">Мұғалім</div><h1>${esc(t.name)}</h1>
      <p class="sub">${studs.length} оқушы · ${mine.length} тест · ${res.length} тіркелген нәтиже. ${canPublish ? 'Өзгерістер бірден сақталады.' : 'Жасаған тестіңізді оқушыларға «Тест коды» арқылы бірден беруге болады; барлығына көрінуі үшін «Әкімшіге код» жібересіз.'}</p></section>
    ${saveNotice ? `<div class="notice ${/орындалмады/.test(saveNotice) ? 'bad' : 'ok'}" style="margin-bottom:14px">${esc(saveNotice)}</div>` : ''}
    <div class="box"><h2>Аралас тест</h2><p class="sub">Бірнеше тақырыпты белгілеп, өз оқушыларыңызға ${NQ} сұрақтық тест беріңіз: бір жауапты, мәтінмен жұмыс, сәйкестендіру және көп жауапты сұрақтар.</p>
      <div class="row"><button class="btn btn-primary" type="button" data-act="builder">Аралас тест жасау</button></div></div>
    <div class="box"><h2>Көшбасшылар тақтасы</h2><p class="sub">Оқушыларыңыздың рейтингі және нәтижелердің автоматты статистикалық талдауы: орташа, медиана, үлгерім, сапа, сыныптар мен тақырыптар бойынша.${res.length ? '' : ' Нәтиже кодтарын енгізгенде толады.'}</p>
      <div class="row"><button class="btn btn-primary" type="button" data-act="board">Тақтаны ашу</button></div></div>
    <div class="box"><h2>Тесттерім · ${mine.length}</h2>${testsListHTML(mine)}</div>
    ${codeInputHTML()}
    <div class="box"><h2>Оқушыларым · ${studs.length}</h2>${studs.length ? studentsTableHTML(studs) : '<p class="sub">Сізге әлі оқушы бекітілмеген. Әкімшіге хабарласыңыз.</p>'}</div>
  </div>`;
  saveNotice = '';
  bindTestsList(); bindCodeInput();
}

// ------------------------------------------------------------ әкімші панелі
const translit = s => s.toLowerCase().replace(/[а-яёәғқңөұүһі]/g, c => ({ а: 'a', ә: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'h', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', і: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia' }[c] ?? '')).replace(/[^a-z0-9]+/g, '');
function makeLogin(name, suffix = '') {
  const parts = name.trim().split(/\s+/), used = allLogins();
  let base = translit(parts[0] || 'user') || 'user';
  if (parts[1]) base += '.' + (translit(parts[1])[0] || '');
  base = base.slice(0, 16);
  let l; do { l = base + String(10 + Math.floor(Math.random() * 90)) + suffix; } while (used.has(l));
  return l;
}
let newCreds = SS.get('gq-newcreds', []);
function addCreds(rows) { const ids = new Set(rows.map(r => r.id).filter(Boolean)); newCreds = rows.concat(newCreds.filter(c => !c.id || !ids.has(c.id))); SS.set('gq-newcreds', newCreds); }
const credRow = (role, a) => ({ role, name: a.name, cls: a.cls || '', login: a.login, pw: pwOf(a) });
const allCredRows = () => [...ST.teachers.slice().sort((a, b) => kk(a.name, b.name)).map(a => credRow('Мұғалім', a)), ...ST.students.slice().sort(byClsName).map(a => credRow('Оқушы', a))];
const credsCSV = rows => csvOf(['Кім', 'Аты-жөні', 'Сынып', 'Логин', 'Құпия сөз'], rows.map(c => [c.role, c.name, c.cls, c.login, c.pw]));
function printCreds(rows) {
  const w = window.open('', '_blank');
  if (!w) { alert('Басып шығару терезесі ашылмады. «CSV жүктеу» батырмасын қолданыңыз.'); return; }
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Логиндер</title><style>body{font:14px system-ui,sans-serif;margin:16px}.c{display:inline-block;width:46%;margin:0 2% 12px 0;padding:10px 12px;border:1px dashed #888;border-radius:8px;vertical-align:top;overflow-wrap:anywhere;break-inside:avoid}code{font-size:15px}</style>
    ${rows.filter(c => c.pw).map(c => `<div class="c"><b>${esc(c.name)}</b> ${esc(c.cls || '')}<br>География QUIZ · ${esc(c.role.toLowerCase())}<br>${esc(PLATFORM_URL + (c.role === 'Мұғалім' ? '#mugalim' : ''))}<br>Логин: <code>${esc(c.login)}</code><br>Құпия сөз: <code>${esc(c.pw)}</code></div>`).join('')}`);
  w.document.close(); w.focus(); w.print();
}
function credsBoxHTML() {
  if (!newCreds.length) return '';
  return `<div class="box" style="border-color:var(--accent)"><h3>Жаңа логиндер мен құпия сөздер · ${newCreds.length}</h3>
    ${isDirty() || saving ? '<div class="notice">Сақталғаннан кейін бұл логиндер жұмыс істейді.</div>' : ''}
    <div class="tw"><table class="tbl cards"><thead><tr><th>Кім</th><th>Аты-жөні</th><th>Логин</th><th>Құпия сөз</th></tr></thead><tbody>${newCreds.map(c => `<tr><td data-l="Кім">${esc(c.role)}${c.cls ? ' · ' + esc(c.cls) : ''}</td><td data-l="Аты-жөні"><b>${esc(c.name)}</b></td><td data-l="Логин"><code>${esc(c.login)}</code></td><td data-l="Құпия сөз"><code>${esc(c.pw)}</code></td></tr>`).join('')}</tbody></table></div>
    <div class="row"><button class="btn btn-sm btn-primary" type="button" data-cr="copy">Көшіру</button><button class="btn btn-sm" type="button" data-cr="csv">CSV</button><button class="btn btn-sm" type="button" data-cr="print">Басып шығару</button><button class="linkbtn" type="button" data-cr="hide">Жасыру</button></div></div>`;
}
function bindCreds() {
  app.querySelectorAll('[data-cr]').forEach(b => b.onclick = () => {
    const a = b.dataset.cr;
    if (a === 'copy') copyText(newCreds.map(c => `${c.role}: ${c.name}${c.cls ? ' (' + c.cls + ')' : ''} — логин ${c.login}, құпия сөз ${c.pw}`).join('\n'), b);
    if (a === 'csv') saveCSV('geo-quiz-loginder.csv', credsCSV(newCreds), b);
    if (a === 'print') printCreds(newCreds);
    if (a === 'hide') { newCreds = []; SS.del('gq-newcreds'); route(); }
  });
}
const ADM_TABS = [['students', 'Оқушылар'], ['teachers', 'Мұғалімдер'], ['tests', 'Тесттер'], ['results', 'Нәтижелер'], ['board', 'Рейтинг'], ['logins', 'Логиндер'], ['settings', 'Баптаулар']];
function renderAdmin() {
  S.view = 'admin';
  const body = { students: admStudentsHTML, teachers: admTeachersHTML, tests: () => `<div class="box"><h2>Аралас тест</h2><p class="sub">Тақырыптарды белгілеп, кез келген оқушыларға ${NQ} сұрақтық тест беріңіз.</p><div class="row"><button class="btn btn-primary" type="button" data-act="builder">Аралас тест жасау</button></div></div><div class="box"><h2>Барлық тест · ${ST.tests.length}</h2>${testsListHTML(ST.tests)}</div>`, results: admResultsHTML, board: boardFullHTML, logins: admLoginsHTML, settings: admSettingsHTML }[S.admTab]();
  app.innerHTML = `<div class="wrap wide"><section class="hello"><div class="eyebrow">География QUIZ</div><h1>Әкімші панелі</h1>
      <p class="sub">${canPublish ? 'Әр өзгеріс бірден сақталады (бет жаңарады).' : '<b>Бұл көріністе сақтау мүмкін емес:</b> өзгерістерді сақтау үшін платформаны claude.ai-да өз аккаунтыңызбен ашыңыз.'}</p></section>
    ${saveNotice ? `<div class="notice ${/орындалмады/.test(saveNotice) ? 'bad' : 'ok'}" style="margin-bottom:14px">${esc(saveNotice)}</div>` : ''}
    <div class="kpis"><div class="kpi"><b>${ST.students.length}</b><span>оқушы, ${classes(ST.students).length} сынып</span></div><div class="kpi"><b>${ST.teachers.length}</b><span>мұғалім</span></div><div class="kpi"><b>${ST.tests.length}</b><span>тест</span></div><div class="kpi"><b>${ST.results.length}</b><span>нәтиже</span></div></div>
    ${credsBoxHTML()}
    <nav class="atabs" aria-label="Әкімші бөлімдері">${ADM_TABS.map(([k, l]) => `<button type="button" data-tab="${k}" aria-pressed="${k === S.admTab}">${l}</button>`).join('')}</nav>
    ${body}</div>`;
  saveNotice = '';
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.admTab = b.dataset.tab; route(); });
  bindCreds();
  ({ students: bindAdmStudents, teachers: bindAdmTeachers, tests: bindTestsList, results: bindCodeInput, board: bindBoard, logins: bindAdmLogins, settings: bindAdmSettings })[S.admTab]();
}
// --- оқушылар
function admStudentsHTML() {
  const cls = classes(ST.students), f = S.admCls;
  let rows = '', cur = null;
  for (const s of ST.students.filter(s => !f || (s.cls || '—') === f).sort(byClsName)) {
    if ((s.cls || '—') !== cur) { cur = s.cls || '—'; rows += `<tr class="cls" data-row-cls="${esc(cur)}"><td colspan="4">${esc(cur)} · ${ST.students.filter(x => (x.cls || '—') === cur).length} оқушы</td></tr>`; }
    const ts = teachersOf(s.id).map(t => t.name).join(', '), rs = ST.results.filter(r => r.sid === s.id), pw = pwOf(s);
    rows += `<tr data-nm="${esc(s.name.toLowerCase() + ' ' + s.login)}"><td data-l="Оқушы"><b>${esc(s.name)}</b>${s.blocked ? ' <span class="pill bad">Жабық</span>' : ''}</td>
      <td data-l="Логин"><code>${esc(s.login)}</code>${pw ? ` <code>${esc(pw)}</code>` : ''}</td><td data-l="Мұғалімі">${ts ? esc(ts) : '<span class="muted">бекітілмеген</span>'}${rs.length ? `<br><span class="muted">${rs.length} нәтиже</span>` : ''}</td>
      <td class="acts"><button class="linkbtn" type="button" data-sact="edit" data-id="${s.id}">Өзгерту</button><button class="linkbtn" type="button" data-sact="reset" data-id="${s.id}">Жаңа құпия сөз</button><button class="linkbtn danger" type="button" data-sact="del" data-id="${s.id}">Өшіру</button></td></tr>`;
  }
  return `<div class="box"><div class="chips" role="group" aria-label="Сынып">${['', ...cls].map(c => `<button class="chip" type="button" data-fcls="${esc(c)}" aria-pressed="${c === f}">${c ? esc(c) : 'Барлығы'}</button>`).join('')}</div>
      <input class="search" id="st-q" type="search" aria-label="Оқушыны іздеу" placeholder="Аты не логині" style="margin:0">
      ${!VAULT.key && ST.vault ? '<p class="fine">Құпия сөздерді көру үшін «Логиндер» бөлімінде сейфті ашыңыз.</p>' : ''}
      <div class="tw"><table class="tbl cards"><thead><tr><th>Оқушы</th><th>Логин${VAULT.key ? ' · құпия сөз' : ''}</th><th>Мұғалімі</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="4" class="muted">Оқушы жоқ.</td></tr>'}</tbody></table></div></div>
    <div class="box"><h3>Оқушы қосу</h3><p class="sub">Әр жолға бір оқушы: «Тегі Аты Әкесінің аты». Логин мен құпия сөз өзі жасалады.</p>
      <label class="field">Сынып<input id="sa-cls" list="sa-cls-l" placeholder="мысалы, 10В" maxlength="20"><datalist id="sa-cls-l">${cls.map(c => `<option value="${esc(c)}">`).join('')}</datalist></label>
      <label class="field">Аты-жөні<textarea id="sa-names" rows="4" placeholder="Әлиев Арман Серікұлы"></textarea></label>
      <div class="err" id="sa-err"></div><div class="row"><button class="btn btn-primary" type="button" id="sa-add">Логин ашу</button></div></div>`;
}
function bindAdmStudents() {
  app.querySelectorAll('[data-fcls]').forEach(b => b.onclick = () => { S.admCls = b.dataset.fcls; route(); });
  $('st-q').oninput = e => { const q = e.target.value.trim().toLowerCase(); app.querySelectorAll('tr[data-nm]').forEach(r => { r.hidden = !!q && !r.dataset.nm.includes(q); }); app.querySelectorAll('tr[data-row-cls]').forEach(r => { r.hidden = !!q; }); };
  $('sa-add').onclick = async () => {
    const cls = $('sa-cls').value.trim(), names = $('sa-names').value.split('\n').map(x => x.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean);
    if (!cls) { $('sa-err').textContent = 'Сыныпты жазыңыз.'; return; }
    if (!names.length) { $('sa-err').textContent = 'Кемінде бір оқушының атын жазыңыз.'; return; }
    $('sa-add').disabled = true; $('sa-add').textContent = 'Жасалып жатыр…';
    const add = [];
    for (const n of names) { const acc = { id: newId(), name: n, cls, login: makeLogin(n), created: now() }, pw = genPass(6); await setPass(acc, pw); ST.students.push(acc); add.push({ id: acc.id, role: 'Оқушы', name: n, cls, login: acc.login, pw }); }
    addCreds(add); S.admCls = cls; route(); changed();
  };
  app.querySelectorAll('[data-sact]').forEach(b => b.onclick = async () => {
    const s = studentById(b.dataset.id); if (!s) return;
    const a = b.dataset.sact;
    if (a === 'reset') { if (!confirm(`${s.name} үшін жаңа құпия сөз жасалсын ба?`)) return; const pw = genPass(6); await setPass(s, pw); addCreds([{ id: s.id, role: 'Оқушы', name: s.name, cls: s.cls, login: s.login, pw }]); route(); changed(); }
    if (a === 'del') { if (!confirm(`${s.name} өшірілсін бе? Оның нәтижелері де өшеді.`)) return; ST.students = ST.students.filter(x => x !== s); ST.results = ST.results.filter(r => r.sid !== s.id); ST.teachers.forEach(t => { t.studs = (t.studs || []).filter(id => id !== s.id); }); ST.tests.forEach(t => { t.sids = (t.sids || []).filter(id => id !== s.id); }); route(); changed(); }
    if (a === 'edit') openModal(`<h3>Оқушыны өзгерту</h3><label class="field">Аты-жөні<input name="n" value="${esc(s.name)}" maxlength="80"></label><label class="field">Сынып<input name="c" value="${esc(s.cls || '')}" maxlength="20"></label>
      <label class="check" style="padding-left:0"><input type="checkbox" name="b"${s.blocked ? ' checked' : ''}><span>Кіруді уақытша жабу</span></label>
      <div class="row"><button class="btn btn-primary" data-m="ok">Сақтау</button><button class="btn" data-m="close">Бас тарту</button></div>`, (act, btn, m) => {
      if (act !== 'ok') return;
      const n = m.querySelector('[name=n]').value.trim(), c = m.querySelector('[name=c]').value.trim();
      if (n) s.name = n; s.cls = c; s.blocked = m.querySelector('[name=b]').checked; closeModal(); route(); changed();
    });
  });
}
// --- мұғалімдер
function admTeachersHTML() {
  return `<div class="box"><h2>Мұғалімдер · ${ST.teachers.length}</h2>${ST.teachers.length ? `<div class="tw"><table class="tbl cards"><thead><tr><th>Мұғалім</th><th>Логин</th><th>Оқушылары</th><th></th></tr></thead><tbody>${ST.teachers.slice().sort((a, b) => kk(a.name, b.name)).map(t => {
      const ss = studsOf(t), tc = new Set(t.classes || []), byCls = classes(ss).map(c => `${tc.has(c) ? '<b>' + esc(c) + '</b>' : esc(c)}: ${ss.filter(s => (s.cls || '—') === c).length}`).join(', '), pw = pwOf(t);
      return `<tr><td data-l="Мұғалім"><b>${esc(t.name)}</b>${t.blocked ? ' <span class="pill bad">Жабық</span>' : ''}<br><span class="muted">${ST.tests.filter(x => x.by === t.id).length} тест</span></td><td data-l="Логин"><code>${esc(t.login)}</code>${pw ? ` <code>${esc(pw)}</code>` : ''}</td>
        <td data-l="Оқушылары">${ss.length ? `<b>${ss.length}</b> · ${byCls}` : '<span class="muted">бекітілмеген</span>'}</td>
        <td class="acts"><button class="btn btn-sm btn-primary" type="button" data-tact="studs" data-id="${t.id}">Оқушыларын бекіту</button><button class="linkbtn" type="button" data-tact="edit" data-id="${t.id}">Өзгерту</button><button class="linkbtn" type="button" data-tact="reset" data-id="${t.id}">Жаңа құпия сөз</button><button class="linkbtn danger" type="button" data-tact="del" data-id="${t.id}">Өшіру</button></td></tr>`;
    }).join('')}</tbody></table></div>` : '<p class="sub">Әзірге мұғалім жоқ. Төмендегі формамен мұғалімге логин ашыңыз.</p>'}</div>
    <div class="box" id="te-form"><h3>Мұғалімге логин ашу</h3><p class="sub">Логин мен құпия сөзді өзіңіз жазыңыз немесе бос қалдырыңыз: бос болса, өзі жасалады. Мұғалім тек өзіне бекітілген оқушыларға тест береді.</p>
      <label class="field">Аты-жөні<input id="te-name" maxlength="80" placeholder="Қасымова Әлия Серікқызы" autocomplete="off"></label>
      <div class="fgrid"><label class="field">Логин<input id="te-login" maxlength="32" placeholder="бос болса, өзі жасалады" autocapitalize="none" autocomplete="off" spellcheck="false"></label>
        <label class="field">Құпия сөз<input id="te-pw" maxlength="40" placeholder="бос болса, өзі жасалады" autocapitalize="none" autocomplete="new-password" spellcheck="false"></label></div>
      ${ST.students.length ? `<details class="more" id="te-pick"><summary>Оқушыларын бірден бекіту <span class="muted">(кейін де болады)</span></summary>${studentPickHTML(ST.students, [])}</details>` : ''}
      <div class="err" id="te-err"></div>
      <div class="row"><button class="btn btn-primary" type="button" id="te-add">Логин ашу</button></div></div>`;
}
function bindAdmTeachers() {
  const pick = $('te-pick'); if (pick) bindStudentPick(pick);
  $('te-add').onclick = async () => {
    const err = $('te-err'), name = $('te-name').value.replace(/\s+/g, ' ').trim(), l0 = $('te-login').value.trim().toLowerCase(), p0 = $('te-pw').value.trim();
    if (!name) { err.textContent = 'Мұғалімнің аты-жөнін жазыңыз.'; $('te-name').focus(); return; }
    const e1 = l0 ? checkLogin(l0) : ''; if (e1) { err.textContent = e1; $('te-login').focus(); return; }
    const e2 = p0 ? checkPass(p0) : ''; if (e2) { err.textContent = e2; $('te-pw').focus(); return; }
    $('te-add').disabled = true; $('te-add').textContent = 'Жасалып жатыр…';
    const { classes: tcls, studs } = pick ? readStudentPick(pick) : { classes: [], studs: [] };
    const t = { id: newId(), name, login: l0 || makeLogin(name, '-m'), classes: tcls, studs, created: now() }, pw = p0 || genPass(8);
    await setPass(t, pw); ST.teachers.push(t);
    addCreds([{ id: t.id, role: 'Мұғалім', name, cls: '', login: t.login, pw }]); route(); changed();
  };
  app.querySelectorAll('[data-tact]').forEach(b => b.onclick = async () => {
    const t = teacherById(b.dataset.id); if (!t) return;
    const a = b.dataset.tact;
    if (a === 'studs') {
      openModal(`<h3>${esc(t.name)}: оқушылары</h3><p class="sub">Сынып жолындағы белгі сыныпты түгел тіркейді: ол сыныпқа кейін қосылған оқушы да мұғалімге өзі бекітіледі. Жеке оқушыларды да белгілеуге болады.</p>${studentPickHTML(ST.students, t.studs || [], t.classes || [])}
        <div class="row" style="position:sticky;bottom:-22px;background:var(--surface);padding:10px 0"><button class="btn btn-primary" data-m="ok">Бекіту</button><button class="btn" data-m="close">Бас тарту</button></div>`, (act, btn, m) => {
        if (act !== 'ok') return;
        const r = readStudentPick(m); t.classes = r.classes; t.studs = r.studs; closeModal(); route(); changed();
      }, true);
      bindStudentPick(layer);
    }
    if (a === 'reset') { if (!confirm(`${t.name} үшін жаңа құпия сөз жасалсын ба?`)) return; const pw = genPass(8); await setPass(t, pw); addCreds([{ id: t.id, role: 'Мұғалім', name: t.name, cls: '', login: t.login, pw }]); route(); changed(); }
    if (a === 'del') { if (!confirm(`${t.name} өшірілсін бе? Оның берген тесттері мен нәтижелер сақталады.`)) return; ST.teachers = ST.teachers.filter(x => x !== t); route(); changed(); }
    if (a === 'edit') openModal(`<h3>Мұғалімді өзгерту</h3><label class="field">Аты-жөні<input name="n" value="${esc(t.name)}" maxlength="80"></label>
      <label class="field">Логин<input name="l" value="${esc(t.login)}" maxlength="32" autocapitalize="none" autocomplete="off" spellcheck="false"></label>
      <label class="field">Жаңа құпия сөз<input name="p" maxlength="40" placeholder="өзгертпесеңіз, бос қалдырыңыз" autocapitalize="none" autocomplete="new-password" spellcheck="false"></label>
      <label class="check" style="padding-left:0"><input type="checkbox" name="b"${t.blocked ? ' checked' : ''}><span>Кіруді уақытша жабу</span></label>
      <div class="err" data-err></div>
      <div class="row"><button class="btn btn-primary" data-m="ok">Сақтау</button><button class="btn" data-m="close">Бас тарту</button></div>`, async (act, btn, m) => {
      if (act !== 'ok') return;
      const er = m.querySelector('[data-err]'), n = m.querySelector('[name=n]').value.replace(/\s+/g, ' ').trim(), l = m.querySelector('[name=l]').value.trim().toLowerCase(), p = m.querySelector('[name=p]').value.trim();
      const e = (l !== t.login ? checkLogin(l, t) : '') || (p ? checkPass(p) : ''); if (e) { er.textContent = e; return; }
      btn.disabled = true;
      const credsChanged = l !== t.login || !!p;
      if (n) t.name = n; t.login = l; t.blocked = m.querySelector('[name=b]').checked;
      if (p) await setPass(t, p);
      if (credsChanged) { const pw = p || pwOf(t); if (pw) addCreds([{ id: t.id, role: 'Мұғалім', name: t.name, cls: '', login: t.login, pw }]); }
      ST.tests.forEach(x => { if (x.by === t.id) x.byName = t.name; }); closeModal(); route(); changed();
    });
  });
}
// --- нәтижелер
function admResultsHTML() {
  const last = ST.results.slice().sort((a, b) => b.ts - a.ts).slice(0, 60);
  return codeInputHTML() + `<div class="box"><h2>Соңғы нәтижелер</h2>${last.length ? `<div class="tw"><table class="tbl cards"><thead><tr><th>Оқушы</th><th>Тест</th><th>Ұпай</th><th>Уақыты</th></tr></thead><tbody>${last.map(r => { const s = studentById(r.sid), t = testById(r.tid);
    return `<tr><td data-l="Оқушы"><b>${esc(s ? s.name : '—')}</b> <span class="muted">${esc(s ? s.cls : '')}</span></td><td data-l="Тест">${esc(t ? t.title : r.tid)}</td><td data-l="Ұпай" class="n"><span class="${scCls(r.sc)}">${r.sc}/${NQ}</span></td><td data-l="Уақыты" class="n">${esc(astana(r.ts))}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="sub">Әзірге нәтиже жоқ.</p>'}</div>
    <div class="box"><h2>Оқушылар бойынша</h2>${studentsTableHTML(ST.students)}</div>`;
}
// --- логиндер (сейф)
function admLoginsHTML() {
  const links = `<div class="box"><h3>Сілтемелер</h3><p class="sub">Сайттың сілтемесі біреу; кіру бетінде «Оқушы» не «Мұғалім» таңдалады. Сайтты claude.ai-дағы «Share» арқылы сілтемесі бар адамдарға ашыңыз.</p>
    ${[['Оқушыларға', ''], ['Мұғалімдерге', '#mugalim']].map(([l, h]) => `<div class="row"><b style="min-width:110px">${l}</b><code>${esc(PLATFORM_URL + h)}</code><button class="btn btn-sm" type="button" data-copylink="${esc(PLATFORM_URL + h)}">Көшіру</button></div>`).join('')}</div>`;
  if (!ST.vault) return `<div class="box"><h3>Құпия сөздер сейфі</h3><p class="sub">Сейф жоқ. «Баптаулар» бөлімінде әкімші құпия сөзін орнатқанда сейф жасалады.</p></div>` + links;
  if (!VAULT.key) return `<div class="box"><h3>Құпия сөздер сейфі</h3><p class="sub">Логиндердің құпия сөздері шифрланып сақталған. Көру үшін әкімшінің құпия сөзін енгізіңіз.</p>
    <label class="field">Әкімші құпия сөзі<input type="password" id="vk-p" autocomplete="current-password"></label><div class="err" id="vk-err"></div><div class="row"><button class="btn btn-primary" type="button" id="vk-open">Сейфті ашу</button></div></div>` + links;
  const rows = allCredRows();
  return `<div class="box"><h3>Барлық логин мен құпия сөз · ${rows.length}</h3><p class="sub">Карточкаларды басып шығарып, оқушыларға таратуға болады.</p>
    <div class="row"><button class="btn btn-primary btn-sm" type="button" id="vk-csv">CSV жүктеу</button><button class="btn btn-sm" type="button" id="vk-print">Басып шығару</button><button class="btn btn-sm" type="button" id="vk-copy">Көшіру</button></div>
    <div class="tw"><table class="tbl cards"><thead><tr><th>Аты-жөні</th><th>Логин</th><th>Құпия сөз</th></tr></thead><tbody>${rows.map(c => `<tr><td data-l="${esc(c.role)}"><b>${esc(c.name)}</b> <span class="muted">${esc(c.cls || c.role)}</span></td><td data-l="Логин"><code>${esc(c.login)}</code></td><td data-l="Құпия сөз">${c.pw ? `<code>${esc(c.pw)}</code>` : '<span class="muted">сейфте жоқ</span>'}</td></tr>`).join('')}</tbody></table></div></div>` + links;
}
function bindAdmLogins() {
  app.querySelectorAll('[data-copylink]').forEach(b => b.onclick = () => copyText(b.dataset.copylink, b));
  if ($('vk-open')) $('vk-open').onclick = async () => { $('vk-open').disabled = true; try { await vaultUnlock($('vk-p').value); route(); } catch (e) { $('vk-err').textContent = 'Құпия сөз қате.'; $('vk-open').disabled = false; } };
  if ($('vk-csv')) $('vk-csv').onclick = e => saveCSV('geo-quiz-barlyq-loginder.csv', credsCSV(allCredRows()), e.target);
  if ($('vk-print')) $('vk-print').onclick = () => printCreds(allCredRows());
  if ($('vk-copy')) $('vk-copy').onclick = e => copyText(allCredRows().map(c => `${c.name} (${c.cls || c.role}) — ${c.login} / ${c.pw}`).join('\n'), e.target);
}
// --- баптаулар: әкімші логині мен құпия сөзі
function admSettingsHTML() {
  const locked = ST.vault && !VAULT.key;
  return `<div class="box"><h3>Оқушыларға көрінетін рейтинг</h3><p class="sub">Қосулы болса, оқушы өз сыныбының алғашқы 10 көшбасшысын (аты мен тегінің бас әрпі) және өз орнын көреді. Толық статистиканы тек мұғалім мен әкімші көреді.</p>
    <label class="check" style="padding-left:0"><input type="checkbox" id="opt-board"${boardForStudents() ? ' checked' : ''}><span>Оқушыларға сынып рейтингін көрсету</span></label></div>
    <div class="box"><h3>Әкімші логині мен құпия сөзі</h3>
    <p class="sub">Қазіргі логин: <code>${esc(ST.admin ? ST.admin.login : '—')}</code>. Құпия сөз құпия сөздер сейфін де ашады.</p>
    ${locked ? `<div class="notice">Сейф жабық (claude.ai иесі ретінде құпия сөзсіз кірдіңіз). Қазіргі құпия сөзді білсеңіз, «Логиндер» бөлімінде сейфті ашып, содан кейін өзгертіңіз. Ұмытсаңыз, жаңа құпия сөз орнатқанда сейф тазаланады: логиндер жұмыс істей береді, тек олардың құпия сөздерін қайта көру мүмкін болмайды (керегінде «Жаңа құпия сөз» жасайсыз).</div>` : ''}
    <div class="fgrid"><label class="field">Жаңа логин<input id="ad-l" value="${esc(ST.admin ? ST.admin.login : 'admin')}" autocapitalize="none" spellcheck="false" maxlength="30"></label>
      <label class="field">Жаңа құпия сөз (кемінде 8 таңба)<input id="ad-p1" type="password" autocomplete="new-password"></label>
      <label class="field">Қайталаңыз<input id="ad-p2" type="password" autocomplete="new-password"></label></div>
    <div class="err" id="ad-err"></div><div class="row"><button class="btn btn-primary" type="button" id="ad-save">${locked ? 'Орнату (сейф тазаланады)' : 'Өзгерту'}</button></div></div>`;
}
function bindAdmSettings() {
  $('opt-board').onchange = e => { ST.opts = Object.assign({}, ST.opts, { board: e.target.checked ? 'class' : 'off' }); changed(); };
  $('ad-save').onclick = async () => {
    const l = cleanCred($('ad-l').value).toLowerCase(), a = $('ad-p1').value, b = $('ad-p2').value, err = $('ad-err');
    if (!/^[a-z0-9._-]{3,30}$/.test(l)) { err.textContent = 'Логин латын әріптері мен сандардан тұрсын (3–30 таңба).'; return; }
    if ([...ST.students, ...ST.teachers].some(x => x.login === l)) { err.textContent = 'Бұл логин бос емес.'; return; }
    if (a.length < 8) { err.textContent = 'Құпия сөз кемінде 8 таңба болсын.'; return; }
    if (a !== b) { err.textContent = 'Құпия сөздер сәйкес емес.'; return; }
    if (ST.vault && !VAULT.key && !confirm('Сейф тазаланады: сақталған құпия сөздерді қайта көру мүмкін болмайды. Жалғастыру керек пе?')) return;
    $('ad-save').disabled = true;
    const adm = ST.admin || (ST.admin = {}); adm.login = l; adm.salt = newSalt(); adm.hash = await pwHash(a, adm.salt);
    if (ST.vault && VAULT.key) await vaultLock(a, VAULT.key); else await vaultCreate(a);
    if (!ME.owner) SS.set('gq-auth', { k: 'a', h: adm.hash.slice(0, 12) });
    saveNotice = 'Әкімші логині мен құпия сөзі жаңартылды.'; route(); changed();
  };
}

// ------------------------------------------------------------ оқиғалар (тест пен банк)
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act;
  switch (act) {
    case 'start': startQuiz({ k: 'v', id: t.dataset.id, vi: +t.dataset.vi }); break;
    case 'grade': S.grade = t.dataset.g; S.filter = ''; LS.set('gq:grade', S.grade); route(); break;
    case 'resume': { const att = LS.get(UK('att'), null); if (att) startQuiz(att.src, att); break; }
    case 'take': { const x = myTests(ME.st).find(y => y.id === t.dataset.tid); if (x) takeTest(x); break; }
    case 'tq': {
      const x = parseTQ($('tq-in').value); if (!x) { $('tq-err').textContent = 'Код танылмады. Мұғалім жіберген кодты толық көшіріп қойыңыз.'; break; }
      const xs = LS.get(UK('xt'), []); if (!xs.some(y => y.id === x.id) && !ST.tests.some(y => y.id === x.id)) { xs.push(x); LS.set(UK('xt'), xs); }
      const tt = ST.tests.find(y => y.id === x.id) || x;
      if (myResult(ME.st, tt.id)) { route(); break; }
      const s = testState(tt, null); if (s.k !== 'open') { route(); break; }
      takeTest(tt); break;
    }
    case 'builder': S.bmode = 'assign'; S.sel.clear(); go('builder'); break;
    case 'board': go('board'); break;
    case 'builder-practice': S.bmode = 'practice'; S.sel.clear(); go('builder'); break;
    case 'pick': if (S.view === 'work') workPick(+t.dataset.o); else if (S.view === 'quiz') pick(+t.dataset.o); break;
    case 'mpick': if (S.view === 'work') workMpick(+t.dataset.l, +t.dataset.r); else if (S.view === 'quiz') mpick(+t.dataset.l, +t.dataset.r); break;
    case 'prev': if (S.A.idx > 0) { S.A.idx--; saveAttempt(); renderQuiz(true); } break;
    case 'next': if (S.A.idx < NQ - 1) { S.A.idx++; saveAttempt(); renderQuiz(true); } break;
    case 'go': S.A.idx = +t.dataset.i; saveAttempt(); renderQuiz(true); break;
    case 'ask-finish': askFinish(); break;
    case 'tab': S.tab = t.dataset.tab; renderResult(); break;
    case 'jump': { const i = +t.dataset.i; if (S.tab === 'bad' && S.A.status[i] === 'ok') { S.tab = 'all'; renderResult(); } const el = $('r' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'work': startWork(); break;
    case 'work-check': workCheck(); break;
    case 'work-next': nextWork(); break;
    case 'work-stop': renderResult(); break;
    case 'retry': { const src = S.A.src; startQuiz(src.k === 'mix' && !src.tid && !src.preview ? Object.assign({}, src, { seed: rndSeed() }) : src); break; }
    case 'home': clearInterval(tick); S.A = null; go(ME && ME.k === 's' ? 'home' : S.prevView || homeView()); break;
    case 'code-copy': copyText(t.dataset.code, t); break;
    case 'code-share': shareText(`${ME && ME.st ? ME.st.name + ' (' + (ME.st.cls || '') + ')' : ''}, «${t.dataset.title}»: ${t.dataset.sc}/${NQ}\nНәтиже коды: ${t.dataset.code}`, t); break;
    case 'zoom': layer.innerHTML = `<div class="overlay zoom" data-ov="1" role="dialog" aria-label="Үлкейтілген сурет"><img src="${esc(t.dataset.src)}" alt="Үлкейтілген сурет" data-ov="1"></div>`; break;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && layer.innerHTML) { closeModal(); return; }
  if (S.view !== 'quiz' || layer.innerHTML || /input|textarea|select/i.test(e.target.tagName || '')) return;
  if (e.key === 'ArrowRight' && S.A.idx < NQ - 1) { S.A.idx++; saveAttempt(); renderQuiz(true); }
  if (e.key === 'ArrowLeft' && S.A.idx > 0) { S.A.idx--; saveAttempt(); renderQuiz(true); }
});
window.addEventListener('beforeunload', saveAttempt);
document.addEventListener('visibilitychange', () => { if (!document.hidden) onTick(); });

// ------------------------------------------------------------ бастау
restore();
if (ME) {
  loadOps();
  const m = SS.get('gq-view', null); SS.del('gq-view');
  if (m) { if (m.admTab) S.admTab = m.admTab; if (m.admCls !== undefined) S.admCls = m.admCls; if (m.pickG) S.pickG = m.pickG; if (m.bmode) S.bmode = m.bmode; if (m.bf) S.bf = Object.assign({ cls: '', tid: '', per: 'all' }, m.bf); S.sel = new Set(m.sel || []); if (m.view) S.view = m.view; }
  const vk = SS.get('gq-vk', null);
  if (ME.k === 'a' && vk && ST.vault) vaultUse(fromB64(vk)).then(() => { if (S.view === 'admin') route(); }).catch(() => SS.del('gq-vk'));
  const att = LS.get(UK('att'), null);
  if (att && att.src) startQuiz(att.src, att);
  else go(S.view && S.view !== 'login' ? S.view : homeView());
} else route();
capReady.then(() => {
  if (ME && ME.owner && !isOwner) return logout();
  if (!ME) { if (S.view === 'login' && S.loginRole === 'a') renderLogin(); return; }
  renderSaveBar();
  if (['admin', 'teacher'].includes(S.view)) route();
});
})();
