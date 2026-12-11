// QUIZ сайтының бастапқы күйін жасайды: оқушы мен мұғалім аккаунттары, әкімші, құпия сөздер сейфі.
// Хэштеу мен шифрлау браузердегі app/app.js-пен дәл бірдей (WebCrypto: PBKDF2-SHA256, RSA-OAEP, AES-GCM).
//
// Қолданылуы: node geography-quiz/tools/make_state.mjs roster.json out_dir ["Мұғалімнің аты"]
//   roster.json  – [{"name": "Тегі Аты Әкесінің аты", "cls": "10В"}, ...]
//   out_dir/state.json        – build.py --state үшін
//   out_dir/loginder.csv      – барлық логин мен құпия сөз (Excel ашады; таратуға)
//   out_dir/admin.txt         – әкімшінің логині мен құпия сөзі
// Оқушылардың аты-жөні мен құпия сөздері репозиторийге салынбайды.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { webcrypto as crypto } from 'node:crypto';

const subtle = crypto.subtle, enc = new TextEncoder();
const toB64 = b => Buffer.from(b instanceof ArrayBuffer ? new Uint8Array(b) : b).toString('base64');
const fromB64 = s => new Uint8Array(Buffer.from(s, 'base64'));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const B36 = '0123456789abcdefghijklmnopqrstuvwxyz', PWCH = 'abcdefghjkmnpqrstuvwxyz23456789';
const newId = () => Array.from(rnd(6), b => B36[b % 36]).join('');
const genPass = n => Array.from(rnd(n), b => PWCH[b % PWCH.length]).join('');
const newSalt = () => toB64(rnd(12));
const T = { а: 'a', ә: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'i', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ұ: 'u', ү: 'u', ф: 'f', х: 'h', һ: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', і: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia' };
const translit = s => s.toLowerCase().replace(/[а-яёәғқңөұүһі]/g, c => T[c] ?? '').replace(/[^a-z0-9]+/g, '');
const used = new Set(['admin']);
function makeLogin(name, suffix = '') {
  const parts = name.trim().split(/\s+/);
  let base = translit(parts[0] || 'user') || 'user';
  if (parts[1]) base += '.' + (translit(parts[1])[0] || '');
  base = base.slice(0, 16);
  let l; do { l = base + String(10 + (rnd(1)[0] % 90)) + suffix; } while (used.has(l));
  used.add(l); return l;
}
async function pwHash(pw, salt) {
  const key = await subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return toB64(await subtle.deriveBits({ name: 'PBKDF2', salt: fromB64(salt), iterations: 120000, hash: 'SHA-256' }, key, 256));
}
async function aesFrom(pass, salt, it) {
  const base = await subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt: fromB64(salt), iterations: it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

// Мұғалімдерді әкімші өзі ашады; аты берілсе ғана бір мұғалім бірден жасалады.
const [rosterPath, outDir, teacherName = ''] = process.argv.slice(2);
if (!rosterPath || !outDir) { console.error('node make_state.mjs roster.json out_dir ["Мұғалімнің аты"]'); process.exit(2); }
const roster = JSON.parse(readFileSync(rosterPath, 'utf8'));
mkdirSync(outDir, { recursive: true });

const kp = await subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
const vEnc = async pw => toB64(await subtle.encrypt({ name: 'RSA-OAEP' }, kp.publicKey, enc.encode(pw)));
const adminPw = genPass(10);
const vsalt = toB64(rnd(16)), iv = rnd(12), aes = await aesFrom(adminPw, vsalt, 200000);
const vault = { pub: toB64(await subtle.exportKey('spki', kp.publicKey)), priv: toB64(await subtle.encrypt({ name: 'AES-GCM', iv }, aes, await subtle.exportKey('pkcs8', kp.privateKey))), iv: toB64(iv), salt: vsalt, it: 200000 };
const admin = { login: 'admin', salt: newSalt() };
admin.hash = await pwHash(adminPw, admin.salt);

const creds = [], students = [], ts = Date.now();
for (const r of roster) {
  const pw = genPass(6), a = { id: newId(), name: r.name.trim(), cls: r.cls.trim(), login: makeLogin(r.name), salt: newSalt(), created: ts };
  a.hash = await pwHash(pw, a.salt); a.enc = await vEnc(pw);
  students.push(a); creds.push(['Оқушы', a.name, a.cls, a.login, pw]);
}
const teachers = [];
if (teacherName) {
  const pw = genPass(8), t = { id: newId(), name: teacherName, login: makeLogin(teacherName, '-m'), salt: newSalt(), studs: students.map(s => s.id), created: ts };
  t.hash = await pwHash(pw, t.salt); t.enc = await vEnc(pw);
  teachers.push(t); creds.unshift(['Мұғалім', t.name, '', t.login, pw]);
}
const state = { v: 1, rev: 0, saved: ts, admin, vault, students, teachers, tests: [], results: [] };
writeFileSync(`${outDir}/state.json`, JSON.stringify(state));
const q = x => `"${String(x).replace(/"/g, '""')}"`;
writeFileSync(`${outDir}/loginder.csv`, '﻿' + [['Кім', 'Аты-жөні', 'Сынып', 'Логин', 'Құпия сөз'], ...creds].map(r => r.map(q).join(';')).join('\r\n') + '\r\n');
writeFileSync(`${outDir}/admin.txt`, `Әкімші логині: admin\nӘкімші құпия сөзі: ${adminPw}\n`);
console.log(`${students.length} оқушы, ${teachers.length} мұғалім -> ${outDir}`);
