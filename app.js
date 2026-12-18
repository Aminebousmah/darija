'use strict';
{
/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const view = $('#view');
const fmt = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const P = {
  play: 'M8 5v14l11-7z', pause: 'M6 5h4v14H6zm8 0h4v14h-4z',
  mic: 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z',
  rec: 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  back: 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4L10.8 12z',
  prev: 'M6 6h2v12H6zm3.5 6 8.5 6V6z', skip: 'M6 18l8.5-6L6 6zm10-12v12h2V6z',
  rew: 'M11 18V6l-8.5 6zm.5-6 8.5 6V6z', fwd: 'M4 18l8.5-6L4 6zm9-12v12l8.5-6z',
  head: 'M12 3a9 9 0 0 0-9 9v7a2 2 0 0 0 2 2h3v-8H5v-1a7 7 0 0 1 14 0v1h-3v8h3a2 2 0 0 0 2-2v-7a9 9 0 0 0-9-9z',
  loop: 'M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z',
  book: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm1 3v6l2.5-1.5L12 11V5z',
  search: 'M10 4a6 6 0 1 0 3.7 10.7l5.3 5.3 1.4-1.4-5.3-5.3A6 6 0 0 0 10 4zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  gear: 'M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7 7 0 0 0-1.7-1L15 3h-4l-.4 2.6a7 7 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7 7 0 0 0 1.7 1L11 21h4l.4-2.6a7 7 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z',
  star: 'M12 17.3 18.2 21l-1.6-7L22 9.2l-7.2-.6L12 2 9.2 8.6 2 9.2 7.4 14 5.8 21z',
  down: 'M11 4h2v9.2l3.6-3.6L18 11l-6 6-6-6 1.4-1.4L11 13.2zM5 19h14v2H5z',
  share: 'M12 2 8 6l1.4 1.4L11 5.8V15h2V5.8l1.6 1.6L16 6zM5 10h3v2H6v8h12v-8h-2v-2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1z',
  dots: 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  chat: 'M4 4h16v12H7l-3 3z', bulb: 'M9 21h6v-2H9zm3-19a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
function toast(msg, ms = 2600) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), ms);
}

/* ================= state ================= */
const KEY = 'darija.v1';
const DEF = { xp: {}, srs: {}, done: {}, set: { rate: 1, ar: true, auto: true, goal: 60, chain: true, qari: 'warsh', tts: true }, ep: {}, flag: {}, native: {}, lastUnit: null, lastEp: null };
let S;
try { S = Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem(KEY) || '{}')); }
catch { S = JSON.parse(JSON.stringify(DEF)); }
S.set = Object.assign({}, DEF.set, S.set);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* storage full or blocked */ } };
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addXP = n => { const t = today(); S.xp[t] = (S.xp[t] || 0) + n; save(); };
function streak() {
  let n = 0; const d = new Date();
  if (!S.xp[today(d)]) d.setDate(d.getDate() - 1);
  while (S.xp[today(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const done = id => (S.done[id] ||= {});

/* spaced repetition (Leitner boxes, intervals in days) */
const DAY = 864e5, IV = [0, 1, 3, 7, 14, 30, 60, 120];
function seen(k) { if (!S.srs[k]) { S.srs[k] = { b: 0, due: Date.now() + 15 * 6e4 }; save(); } }
function grade(k, ok) {
  const r = S.srs[k] || (S.srs[k] = { b: 0, due: 0 });
  if (ok) { r.b = Math.min(r.b + 1, IV.length - 1); r.due = Date.now() + IV[r.b] * DAY - 2 * 3600e3; }
  else { r.b = Math.max(0, r.b - 2); r.due = Date.now() + 10 * 6e4; }
  save(); updDue();
}
const dueKeys = () => Object.entries(S.srs).filter(([k, r]) => r.due <= Date.now() && KI[k]).sort((a, b) => a[1].due - b[1].due).map(([k]) => k);
function updDue() { const n = C ? dueKeys().length : 0, b = $('#due'); b.hidden = !n; b.textContent = n > 99 ? '99+' : n; }

/* ================= course data ================= */
let C = null; const U = {}, KI = {}, ALL = [];
fetch('data/course.json').then(r => r.json()).then(d => {
  C = d.units;
  for (const u of C) {
    U[u.id] = u;
    for (const it of u.items) { it.u = u; KI[it.k] = it; ALL.push(it); if (it.q) { it.ah = it.a; it.dh = it.d; } }
    if (u.dialogue) for (const l of u.dialogue.lines) { l.u = u; KI[l.k] = l; }
  }
  setQari(); applyVoice(); updDue(); route();
}).catch(() => { view.innerHTML = '<div class="top"><h1>Oups</h1><p>Impossible de charger les leçons. Vérifie ta connexion puis recharge.</p></div>'; });

/* ================= audio ================= */
const A = new Audio(); A.preload = 'auto';
let cur = null, SEQ = 0, lastFile = null;  // lastFile: what was played last (null once a quiz question starts)
const src = f => /^(https?:|native\/)/.test(f) ? f : 'audio/' + f;
/* Darija voice: a native clip imported from the private pack wins; otherwise the synthetic voice, unless switched off */
function applyVoice() {
  for (const it of Object.values(KI)) {
    if (it.q) continue;
    if (it.tts === undefined) it.tts = it.au;
    it.au = S.native[it.k] || (S.set.tts ? it.tts : null);
  }
}
const nativeN = () => Object.keys(S.native).filter(k => KI[k]).length;
async function importPack(file) {
  const buf = await file.arrayBuffer(), dv = new DataView(buf), td = new TextDecoder();
  if (td.decode(new Uint8Array(buf, 0, 4)) !== 'DZPK') throw new Error('format');
  const hl = dv.getUint32(4, true), head = JSON.parse(td.decode(new Uint8Array(buf, 8, hl))), base = 8 + hl;
  const c = await caches.open('darija-native'), map = {};
  for (const { k, f, o, l } of head.clips) {
    const path = 'native/' + f;
    await c.put(new URL(path, location.href).pathname, new Response(buf.slice(base + o, base + o + l), { headers: { 'Content-Type': 'audio/mpeg' } }));
    map[k] = path;
  }
  S.native = map; save(); applyVoice();
  return head.clips.length;
}
/* Quran verses: real reciters streamed from everyayah.com (CORS allowed), cached by the service worker */
const QARI = { warsh: ['warsh/warsh_yassin_al_jazaery_64kbps', 'Warsh — Yassin Al-Jazairi (lecture d’Algérie)'], hafs: ['Alafasy_64kbps', 'Hafs — Mishary Alafasy'] };
const qURL = (q, k = S.set.qari) => `https://everyayah.com/data/${(QARI[k] || QARI.warsh)[0]}/${q}.mp3`;
function setQari() {
  for (const it of ALL) if (it.q) { const w = S.set.qari !== 'hafs'; it.a = (w && it.aw) || it.ah; it.d = (w && it.dw) || it.dh; it.au = qURL(it.q); }
}
function play(file, rate) {
  if (cur) { cur(false); cur = null; }
  if (!file) return Promise.resolve(false);  // no voice for this phrase (synthetic voice switched off)
  lastFile = file;
  return new Promise(res => {
    cur = res;
    A.src = src(file); A.playbackRate = rate || S.set.rate;
    try { A.preservesPitch = true; } catch { /* old browsers */ }
    A.onended = () => { cur = null; res(true); };
    A.onerror = () => { cur = null; res(false); };
    A.play().catch(() => { cur = null; res(false); });
  });
}
function stop() { SEQ++; A.pause(); if (cur) { cur(false); cur = null; } }

/* speech recognition (Chrome/Android: ar-DZ) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let srOff = false; // set when recognition fails (offline, unsupported)
function hear() {
  return new Promise((res, rej) => {
    const r = new SR(); r.lang = 'ar-DZ'; r.maxAlternatives = 5; r.interimResults = false; r.continuous = false;
    let out = null;
    r.onresult = e => { out = [...e.results[0]].map(a => a.transcript); };
    r.onerror = e => rej(e.error);
    r.onend = () => res(out || []);
    try { r.start(); } catch (e) { rej('start'); }
  });
}
const norm = s => String(s).normalize('NFKC').replace(/[ً-ٰٟـ]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/ظ/g, 'ض').replace(/ڨ/g, 'ق')
  .replace(/[^ء-يa-z0-9]/gi, '').toLowerCase();
function lev(a, b) {
  const m = a.length, n = b.length; let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const c = [i];
    for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = c;
  }
  return p[n];
}
const sim = (a, b) => { a = norm(a); b = norm(b); return a && b ? 1 - lev(a, b) / Math.max(a.length, b.length) : 0; };

/* one spoken attempt: {ok, score, heard} or {err} */
async function attempt(it) {
  if (!SR || srOff) return { err: 'nosr' };
  try {
    const alts = await hear();
    if (!alts.length) return { err: 'silence' };
    let best = 0, heard = alts[0];
    for (const a of alts) { const s = sim(a, it.a); if (s > best) { best = s; heard = a; } }
    return { ok: best >= 0.6, score: best, heard };
  } catch (e) {
    if (e === 'not-allowed' || e === 'service-not-allowed') { toast('Autorise le micro pour cette page.'); return { err: 'perm' }; }
    if (e === 'no-speech') return { err: 'silence' };
    srOff = true; toast('Reconnaissance vocale indisponible ici : passe en mode auto-évaluation.');
    return { err: 'nosr' };
  }
}
function verdict(r) {
  if (r.err === 'silence') return ['ko', 'Je n’ai rien entendu. Approche le micro et réessaie.'];
  if (r.score >= 0.8) return ['ok', 'Parfait !'];
  if (r.score >= 0.6) return ['ok', 'Bien ! Encore un peu plus précis.'];
  if (r.score >= 0.4) return ['ko', 'Presque. Écoute le modèle et réessaie.'];
  return ['ko', 'Pas encore. Écoute et réessaie.'];
}

/* record yourself, then hear you and the model back */
async function recordCompare(it, btn) {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { toast('Enregistrement non disponible sur ce navigateur.'); return; }
  let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { toast('Autorise le micro pour t’enregistrer.'); return; }
  stop();
  const mr = new MediaRecorder(st), ch = [];
  mr.ondataavailable = e => ch.push(e.data);
  const fin = new Promise(r => { mr.onstop = r; });
  btn.classList.add('on'); mr.start();
  await wait(Math.max(2500, (it.dur || 2) * 1600 + 1200));
  mr.stop(); await fin; st.getTracks().forEach(t => t.stop()); btn.classList.remove('on');
  const url = URL.createObjectURL(new Blob(ch, { type: mr.mimeType }));
  const me = new Audio(url);
  toast('Toi…', 1500);
  await new Promise(r => { me.onended = r; me.onerror = r; me.play().catch(r); });
  await wait(400); toast('Le modèle…', 1500);
  await play(it.au);
  URL.revokeObjectURL(url);
}

/* ================= episodes / hands-free player ================= */
const E = new Audio(); E.preload = 'metadata';
const PL = { mode: null, id: null, queue: [], qi: 0 };
const silCache = {};
function silence(sec) {
  sec = Math.round(sec * 10) / 10;
  if (silCache[sec]) return silCache[sec];
  const sr = 8000, n = Math.round(sr * sec), buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  return (silCache[sec] = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
}
function media(title) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Darija algérien', album: 'Mode écouteurs',
    artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
  const h = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { /* unsupported action */ } };
  h('play', () => E.play()); h('pause', () => E.pause());
  h('seekbackward', () => { E.currentTime = Math.max(0, E.currentTime - 10); });
  h('seekforward', () => { E.currentTime = Math.min(E.duration || 0, E.currentTime + 10); });
  h('previoustrack', () => stepEp(-1)); h('nexttrack', () => stepEp(1));
}
function playEp(id, resume = true) {
  const u = U[id];
  // recitation lessons have no prebuilt episode: play the verses one by one (French, pause, reciter twice)
  if (!u.episode || !S.set.tts) {  // recitation lessons, or synthetic voice off: phrase by phrase with the voices we have
    S.lastEp = id; save();
    return playQueue(u.items, u.episode ? `${u.title} — voix native` : `${u.title} — verset par verset`);
  }
  stop(); PL.mode = 'ep'; PL.id = id; S.lastEp = id; save();
  E.src = u.episode; E.playbackRate = S.set.epRate || 1;
  const at = resume ? (S.ep[id] || 0) : 0;
  E.onloadedmetadata = () => { if (at && at < (E.duration || 0) - 3) E.currentTime = at; };
  E.onended = () => { S.ep[id] = 0; done(id).ep = true; addXP(15); save(); if (S.set.chain) stepEp(1); else paint(); };
  E.play().catch(() => {});
  media(`Leçon ${u.n} — ${u.title}`);
  paint();
}
function stepEp(d) {
  if (PL.mode !== 'ep') return;
  const i = C.findIndex(u => u.id === PL.id) + d;
  if (C[i]) playEp(C[i].id, false);
}
function playQueue(items, title) {
  stop();
  const q = [];
  for (const it of items.filter(x => x.au)) {
    q.push('audio/' + it.af, silence(Math.max(2.5, (it.dur || 1.5) * 1.3 + 1)), src(it.au), silence(1), src(it.au), silence(Math.max(1.8, (it.dur || 1.5) + 0.8)));
  }
  PL.mode = 'seq'; PL.id = null; PL.queue = q; PL.qi = 0; PL.title = title; PL.items = items;
  E.onloadedmetadata = null;
  const next = () => {
    if (PL.mode !== 'seq') return;
    if (PL.qi >= PL.queue.length) { PL.mode = null; addXP(items.length); paint(); toast('Révision audio terminée. Bravo !'); return; }
    E.src = PL.queue[PL.qi++]; E.playbackRate = 1; E.play().catch(() => {});
    paint();
  };
  E.onended = next; next();
  media(title);
}
let lastSave = 0;
E.addEventListener('timeupdate', () => {
  if (PL.mode === 'ep' && Date.now() - lastSave > 4000) { S.ep[PL.id] = E.currentTime; save(); lastSave = Date.now(); }
  const r = $('#seek'); if (r && PL.mode === 'ep') { r.max = E.duration || 0; r.value = E.currentTime; $('#tcur').textContent = fmt(E.currentTime); $('#tdur').textContent = fmt(E.duration); }
});
E.addEventListener('play', () => paint()); E.addEventListener('pause', () => paint());
function paint() { const b = $('#ppbtn'); if (b) b.innerHTML = ic(E.paused ? 'play' : 'pause'); const t = $('#seqinfo'); if (t && PL.mode === 'seq') t.textContent = `${Math.ceil(PL.qi / 6)}/${PL.items.length} phrases`; }

/* ================= router ================= */
window.addEventListener('hashchange', route);
function route() {
  if (!C) return;
  stop();
  const [r, a, b] = (location.hash.slice(1) || 'home').split('/');
  $$('#nav a').forEach(x => x.classList.toggle('on', x.dataset.r === (r === 'unit' ? 'path' : r === 'today' ? 'home' : ['speak', 'lex', 'grammar', 'settings', 'method', 'install'].includes(r) ? 'more' : r)));
  const V = { home, path, unit: () => unit(a, b), listen: () => listen(a), review, today: session, speak, more, lex, grammar, settings, method, install };
  (V[r] || home)();
  window.scrollTo(0, 0);
}
const top = (h1, p = '', back = '', kicker = '') => `<div class="top"><div class="wrap">${back ? `<a class="back" href="${back}">${ic('back')} Retour</a>` : ''}${kicker ? `<div class="kicker">${kicker}</div>` : ''}<h1>${h1}</h1>${p ? `<p>${p}</p>` : ''}</div></div>`;

/* ================= home ================= */
const TIPS = [
  'Parle à voix haute, même dans la rue avec tes écouteurs : personne ne remarque, et c’est ce qui fait la différence.',
  'Dix minutes chaque jour valent mieux qu’une heure le dimanche. Garde ta série de jours en vie.',
  'Après chaque leçon, envoie un message vocal en darija à un proche algérien. Il te corrigera, et il sera ravi.',
  'Shadowing : lance une phrase et répète-la en même temps que la voix, en copiant la mélodie, pas seulement les mots.',
  'Quand un mot te manque, dis-le en français : les Algériens le font tout le temps. L’important, c’est de continuer à parler.',
  'Regarde des séries algériennes comme « Djemai Family » ou « Achour El Acher » : même sans tout comprendre, ton oreille s’habitue.',
  'Le 3 (ع) et le 7 (ح) viennent de la gorge. Exagère-les au début, ça s’adoucit tout seul ensuite.',
  'Une erreur que tu entends corrigée, tu ne la refais presque plus. Demande aux gens de te corriger.',
];
function home() {
  const next = C.find(u => !(S.done[u.id] || {}).quiz) || C[C.length - 1];
  const xpT = S.xp[today()] || 0, goal = +S.set.goal || 60;
  const learned = Object.keys(S.srs).filter(k => KI[k]).length, due = dueKeys().length;
  const fin = C.filter(u => (S.done[u.id] || {}).quiz >= 70).length;
  const tip = TIPS[new Date().getDate() % TIPS.length];
  view.innerHTML = top('Salam ! Wesh rak ?',
    `Objectif du jour : ${xpT} / ${goal} XP`, '', 'Darija algérien') .replace('</p></div></div>',
    `</p><div class="bar"><i style="width:${Math.min(100, xpT / goal * 100)}%"></i></div>
     <div class="stats"><div class="stat"><b>${streak()}</b><span>jour${streak() > 1 ? 's' : ''} d’affilée</span></div>
     <div class="stat"><b>${learned}</b><span>phrases apprises</span></div>
     <div class="stat"><b>${fin}/${C.length}</b><span>leçons réussies</span></div></div></div></div>`) + `
  <main>
    ${installed() ? '' : `<a class="big inst" href="#install"><div class="ico r">${ic('down')}</div><div><b>Installer l’app sur ton téléphone</b><span>Une icône sur l’écran d’accueil, et ça marche sans réseau</span></div></a>`}
    <a class="big" href="#today"><div class="ico g">${ic('star')}</div><div><b>${(S.sess || {})[today()] ? 'Séance du jour faite ✓ — encore une ?' : 'Séance du jour (10 min)'}</b><span>${Math.min(12, due)} révision${Math.min(12, due) > 1 ? 's' : ''} + ${newItems().length} phrases nouvelles, mélangées</span></div></a>
    <a class="big" href="#unit/${next.id}"><div class="ico">${ic('play')}</div><div><b>Continuer : leçon ${next.n}</b><span>${esc(next.title)}</span></div></a>
    <a class="big" href="#review"><div class="ico r">${ic('loop')}</div><div><b>Révision${due ? ` : ${due} phrase${due > 1 ? 's' : ''} à revoir` : ''}</b><span>Répétition espacée, pour ne rien oublier</span></div></a>
    <a class="big" href="#listen/${S.lastEp || next.id}"><div class="ico d">${ic('head')}</div><div><b>Mode écouteurs</b><span>Leçons audio mains libres, même écran éteint</span></div></a>
    <a class="big" href="#speak"><div class="ico g">${ic('mic')}</div><div><b>Labo de parole</b><span>Dis les phrases à voix haute, l’app t’écoute</span></div></a>
    <div class="tip"><b>Conseil du jour</b><br>${esc(tip)}</div>
  </main>`;
}

/* ================= daily session =================
   Few new phrases at a time (5), mixed with the reviews that are due: each new phrase is
   shown, then asked twice in the quiz (recognition, then production), among the reviews. */
const newItems = (n = 5) => ALL.filter(it => !S.srs[it.k]).slice(0, n);
function session() {
  const fresh = newItems(), due = dueKeys().slice(0, 12).map(k => KI[k]).filter(Boolean);
  view.innerHTML = top('Séance du jour', `${fresh.length} phrase${fresh.length > 1 ? 's' : ''} nouvelle${fresh.length > 1 ? 's' : ''}, puis ${due.length} révision${due.length > 1 ? 's' : ''} mélangées avec.`, '#home') + '<main id="pane"></main>';
  const pane = $('#pane');
  const quiz = () => {
    const items = shuffle(fresh.concat(fresh, due));
    if (!items.length) { pane.innerHTML = '<div class="tip">Tout est à jour, et tu as vu toutes les phrases du cours. Bravo !</div><a class="btn" href="#review">Révision libre</a>'; return; }
    runQuiz(pane, items, {
      n: items.length, types: ['fr2d', 'listen', 'speak', 'build', 'dict'], title: 'Séance', fresh: new Set(fresh.map(it => it.k)),
      onEnd: (pct, box) => {
        (S.sess = S.sess || {})[today()] = true; save();
        box.insertAdjacentHTML('beforeend', `<p class="mute">Demain : les phrases ratées reviennent, et 5 nouvelles arrivent.</p><div class="row"><a class="btn" href="#home">Terminé</a>${fresh[0] ? `<a class="btn alt" href="#unit/${fresh[fresh.length - 1].u.id}/dlg">Voir le dialogue</a>` : ''}</div>`);
      }
    });
  };
  let i = 0;
  const card = () => {
    if (i >= fresh.length) return quiz();
    const it = fresh[i];
    pane.innerHTML = `<div class="step"><span>Nouveau ${i + 1} / ${fresh.length} · leçon ${it.u.n}</span></div>
      <div class="card"><div class="d" style="font-size:28px">${esc(it.d)}</div>${S.set.ar ? `<div class="a ar" style="font-size:22px">${esc(it.a)}</div>` : ''}
      <div class="f">${esc(it.f)}</div>${it.n ? `<div class="n">${esc(it.n)}</div>` : ''}
      <div class="ctrls"><button class="round" id="pl">${ic('play')}</button><button class="round alt" id="sl">0.7×</button></div>
      <p class="small mute">Écoute, puis répète-la deux fois à voix haute.</p></div>
      <div class="row" style="margin-top:14px"><button class="btn" id="nx">${i + 1 < fresh.length ? 'Suivante' : 'C’est parti pour l’exercice'}</button></div>`;
    $('#pl').onclick = () => play(it.au); $('#sl').onclick = () => play(it.au, 0.7); play(it.au);
    $('#nx').onclick = () => { stop(); seen(it.k); i++; card(); };
  };
  card();
}

/* ================= path ================= */
function prog(u) { const n = u.items.filter(it => S.srs[it.k]).length; return n / u.items.length; }
function path() {
  let html = top('Les leçons', `${C.length} leçons, du premier « salam » à la vraie conversation.`), lvl = '';
  html += '<main>';
  for (const u of C) {
    if (u.level !== lvl) { lvl = u.level; html += `<h2>${{ Bases: 'Les bases', A1: 'Niveau A1 : survivre', A2: 'Niveau A2 : se débrouiller', B1: 'Niveau B1 : converser', 'Prière': 'La prière' }[lvl] || lvl}</h2>`; }
    const d = S.done[u.id] || {}, p = prog(u);
    html += `<a class="unit ${d.quiz >= 70 ? 'done' : ''}" href="#unit/${u.id}"><div class="num">${d.quiz >= 70 ? ic('star') : u.n}</div>
      <div class="t"><b>${esc(u.title)}</b><span>${esc(u.goal)}${d.quiz ? ` · quiz ${d.quiz} %` : ''}</span><div class="bar"><i style="width:${p * 100}%"></i></div></div></a>`;
  }
  view.innerHTML = html + '</main>';
}

/* ================= unit ================= */
function unit(id, tab) {
  const u = U[id]; if (!u) return path();
  S.lastUnit = id; save();
  tab = tab || 'learn';
  const tabs = [['learn', 'Apprendre'], ...(u.dialogue ? [['dlg', 'Dialogue']] : []), ['quiz', 'Exercices'], ['rules', 'Règles'], ['audio', 'Audio']];
  view.innerHTML = top(esc(u.title), esc(u.goal), '#path', `Leçon ${u.n} · ${u.level}`) +
    `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-t="${k}" class="${k === tab ? 'on' : ''}">${l}</button>`).join('')}</div><main id="pane"></main>`;
  $$('.tabs button').forEach(b => b.onclick = () => { history.replaceState(null, '', `#unit/${id}/${b.dataset.t}`); stop(); unit(id, b.dataset.t); });
  const pane = $('#pane');
  ({ learn: learnTab, dlg: dlgTab, quiz: quizTab, rules: rulesTab, audio: audioTab }[tab] || learnTab)(u, pane);
}

function learnTab(u, pane, i = 0, list = false, hideD = false) {
  if (list) {
    pane.innerHTML = `<div class="row" style="margin-bottom:8px"><button class="chip" id="tocards">Mode cartes</button><button class="chip" id="all">${ic('play')} Tout écouter</button></div>` +
      u.items.map((it, j) => `<div class="ph"><button class="round sm" data-p="${j}" aria-label="Écouter">${ic('play')}</button><div class="t"><b>${esc(it.d)}</b>${S.set.ar ? `<div class="ar">${esc(it.a)}</div>` : ''}<span>${esc(it.f)}</span></div></div>`).join('');
    $('#tocards').onclick = () => learnTab(u, pane, 0, false);
    $$('[data-p]', pane).forEach(b => b.onclick = () => play(u.items[b.dataset.p].au));
    $('#all').onclick = async () => { const s = ++SEQ; for (const it of u.items) { if (s !== SEQ) return; await play(it.af, 1); if (s !== SEQ) return; await wait(300); await play(it.au); await wait(700); } };
    return;
  }
  if (i >= u.items.length) {
    done(u.id).learn = true; save();
    pane.innerHTML = `<div class="done-box"><b>${u.items.length}</b><p>phrases vues. Maintenant, teste-toi : les exercices fixent la mémoire.</p></div>
      <div class="row"><a class="btn" href="#unit/${u.id}/${u.dialogue ? 'dlg' : 'quiz'}">${u.dialogue ? 'Voir le dialogue' : 'Faire les exercices'}</a></div>
      <div class="row" style="margin-top:10px"><button class="btn alt" id="again">Revoir les cartes</button></div>`;
    $('#again').onclick = () => learnTab(u, pane, 0);
    return;
  }
  const it = u.items[i];
  pane.innerHTML = `<div class="step"><span>Phrase ${i + 1} / ${u.items.length}</span><span><button class="chip ${hideD ? 'on' : ''}" id="hid">Mode défi</button> <button class="chip" id="tolist">Liste</button> <button class="chip ${S.flag[it.k] ? 'on' : ''}" id="fl" title="Signaler une phrase ou une prononciation qui te semble fausse">⚑</button></span></div>
    <div class="card">
      ${hideD ? `<div class="f" style="font-size:22px;font-weight:600">${esc(it.f)}</div><div class="d hide" id="rv" style="margin-top:12px">${esc(it.d)}</div>${S.set.ar ? `<div class="a ar hide">${esc(it.a)}</div>` : ''}`
      : `<div class="d">${esc(it.d)}</div>${S.set.ar ? `<div class="a ar">${esc(it.a)}</div>` : ''}<div class="f">${esc(it.f)}</div>`}
      ${it.n ? `<div class="n">${esc(it.n)}</div>` : ''}
      ${it.au ? (S.native[it.k] ? '<div class="n">🎙 Voix d’un Algérien</div>' : '') : '<div class="n">Pas encore de voix native pour cette phrase</div>'}
    </div>
    <div class="ctrls">
      <span class="lab"><button class="round" id="pl" aria-label="Écouter">${ic('play')}</button>Écouter</span>
      <span class="lab"><button class="round alt" id="sl" aria-label="Écouter lentement">0.7×</button>Lent</span>
      <span class="lab"><button class="round" id="mc" aria-label="Prononcer">${ic('mic')}</button>Prononcer</span>
      <span class="lab"><button class="round rec" id="rc" aria-label="M’enregistrer">${ic('rec')}</button>M’enregistrer</span>
    </div>
    <div class="fb" id="fb"></div>
    <div class="row next"><button class="btn alt" id="pv" ${i ? '' : 'disabled'}>Précédent</button><button class="btn" id="nx">${i + 1 < u.items.length ? 'Suivant' : 'Terminer'}</button></div>`;
  const reveal = () => $$('.hide', pane).forEach(x => x.classList.remove('hide'));
  $$('.hide', pane).forEach(x => x.onclick = () => { reveal(); play(it.au); });
  $('#hid').onclick = () => learnTab(u, pane, i, false, !hideD);
  $('#tolist').onclick = () => learnTab(u, pane, 0, true);
  $('#fl').onclick = e => { if (S.flag[it.k]) delete S.flag[it.k]; else S.flag[it.k] = 1; save(); e.currentTarget.classList.toggle('on', !!S.flag[it.k]); toast(S.flag[it.k] ? 'Phrase signalée. Retrouve la liste dans Réglages.' : 'Signalement retiré.'); };
  $('#pl').onclick = () => { reveal(); play(it.au); };
  $('#sl').onclick = () => { reveal(); play(it.au, 0.7); };
  $('#rc').onclick = e => recordCompare(it, e.currentTarget);
  $('#mc').onclick = async e => {
    const b = e.currentTarget, fb = $('#fb');
    if (!SR || srOff) { fb.className = 'fb'; fb.innerHTML = 'La reconnaissance vocale marche sur Chrome (Android/ordinateur). Utilise « M’enregistrer » pour te comparer au modèle.'; return; }
    stop(); b.classList.add('on'); fb.className = 'fb'; fb.textContent = 'Parle maintenant…';
    const r = await attempt(it); b.classList.remove('on');
    if (r.err) { fb.textContent = r.err === 'silence' ? 'Je n’ai rien entendu, réessaie.' : ''; return; }
    const [c, m] = verdict(r); fb.className = 'fb ' + c;
    fb.innerHTML = `${m}<span class="mute">Entendu : <span class="ar">${esc(r.heard)}</span></span>`;
    if (r.ok) addXP(3);
    reveal(); await wait(300); play(it.au);
  };
  $('#pv').onclick = () => learnTab(u, pane, i - 1, false, hideD);
  $('#nx').onclick = () => { if (!S.srs[it.k]) addXP(2); seen(it.k); learnTab(u, pane, i + 1, false, hideD); };
  if (S.set.auto && !hideD) play(it.au);
}

function dlgTab(u, pane) {
  const d = u.dialogue, w = d.who;
  let showF = true;
  const draw = () => {
    pane.innerHTML = `<h3 style="margin-top:0">${esc(d.title)}</h3>
      <div class="row" style="margin-bottom:10px"><button class="chip" id="all">${ic('play')} Tout écouter</button><button class="chip ${showF ? 'on' : ''}" id="tr">Traduction</button></div>
      <div class="row" style="margin-bottom:6px"><button class="btn" data-role="A">Jouer ${esc(w.A[0])}</button><button class="btn alt" data-role="B">Jouer ${esc(w.B[0])}</button></div>
      <p class="small mute">Jeu de rôle : l’app dit les répliques de l’autre personne, toi tu dis les tiennes à voix haute.</p>
      <div id="bubs">${d.lines.map((l, j) => `<div class="bub ${l.s}" id="b${j}"><div class="who"><span>${esc(w[l.s][0])}</span><button data-p="${j}" aria-label="Écouter">${ic('play')}</button></div>
        <div class="tx"><b>${esc(l.d)}</b>${S.set.ar ? `<div class="ar">${esc(l.a)}</div>` : ''}${showF ? `<span class="f">${esc(l.f)}</span>` : ''}</div></div>`).join('')}</div>
      <div id="turn"></div>`;
    $$('[data-p]', pane).forEach(b => b.onclick = () => play(d.lines[b.dataset.p].au));
    $('#tr').onclick = () => { showF = !showF; stop(); draw(); };
    $('#all').onclick = async () => {
      const s = ++SEQ;
      for (let j = 0; j < d.lines.length; j++) {
        if (s !== SEQ) return; mark(j); await play(d.lines[j].au); if (s !== SEQ) return; await wait(450);
      }
      mark(-1); done(u.id).dlg = true; save();
    };
    $$('[data-role]', pane).forEach(b => b.onclick = () => roleplay(b.dataset.role));
  };
  const mark = j => { $$('.bub', pane).forEach((x, k) => x.classList.toggle('cur', k === j)); const el = $('#b' + j); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  async function roleplay(me) {
    stop(); const s = ++SEQ; let good = 0, mine = 0;
    $$('.bub', pane).forEach((x, j) => { if (d.lines[j].s === me) $('.tx', x).classList.add('hide'); });
    const turn = $('#turn');
    for (let j = 0; j < d.lines.length; j++) {
      if (s !== SEQ) return;
      const l = d.lines[j]; mark(j);
      if (l.s !== me) { await play(l.au); await wait(350); continue; }
      mine++;
      const r = await speakTurn(turn, l, `À toi : « ${l.f} »`);
      if (s !== SEQ) return;
      if (r) good++;
      $('.tx', $('#b' + j)).classList.remove('hide');
      turn.innerHTML = ''; await play(l.au); await wait(400);
    }
    mark(-1); done(u.id).dlg = true; addXP(5 + good * 3);
    turn.innerHTML = `<div class="done-box"><b>${good}/${mine}</b><p>répliques réussies. Rejoue le dialogue jusqu’à le dire sans regarder.</p></div><a class="btn" href="#unit/${u.id}/quiz">Faire les exercices</a>`;
  }
  draw();
}

/* a speaking turn inside a flow: resolves true/false */
function speakTurn(box, it, prompt) {
  return new Promise(res => {
    const self = () => {
      box.innerHTML = `<div class="card" style="margin-top:12px"><div class="f" style="margin:0;font-weight:600">${esc(prompt)}</div><p class="small mute">Dis-le à voix haute, puis vérifie.</p>
        <div class="row"><button class="btn" id="rv">Vérifier</button></div></div>`;
      $('#rv', box).onclick = () => {
        play(it.au);
        box.innerHTML = `<div class="card" style="margin-top:12px"><div class="d" style="font-size:24px">${esc(it.d)}</div><div class="row" style="margin-top:12px"><button class="btn" id="y">Je l’ai dit juste</button><button class="btn alt" id="n">Pas encore</button></div></div>`;
        $('#y', box).onclick = () => res(true); $('#n', box).onclick = () => res(false);
      };
    };
    if (!SR || srOff) return self();
    box.innerHTML = `<div class="card" style="margin-top:12px"><div class="f" style="margin:0;font-weight:600">${esc(prompt)}</div>
      <div class="ctrls"><span class="lab"><button class="round" id="mc">${ic('mic')}</button>Parler</span><span class="lab"><button class="round alt" id="sk">?</button>Je ne sais pas</span></div><div class="fb" id="fb"></div></div>`;
    $('#sk', box).onclick = () => res(false);
    $('#mc', box).onclick = async e => {
      const b = e.currentTarget, fb = $('#fb', box);
      b.classList.add('on'); fb.className = 'fb'; fb.textContent = 'Parle maintenant…';
      const r = await attempt(it); b.classList.remove('on');
      if (r.err === 'nosr') return self();
      if (r.err) { fb.textContent = 'Je n’ai rien entendu, réessaie.'; return; }
      const [c, m] = verdict(r); fb.className = 'fb ' + c; fb.innerHTML = `${m}<span class="mute">Entendu : <span class="ar">${esc(r.heard)}</span></span>`;
      await wait(900); res(r.ok);
    };
  });
}

/* ================= quiz engine ================= */
function words(s) { return s.replace(/[?!.,;:«»…]/g, ' ').split(/\s+/).filter(Boolean); }
/* wrong answers that look like the right one: same lesson, same size (a word among words,
   a sentence among sentences), then the same size from the nearest lessons */
function options(it, field, pool) {
  const size = x => Math.min(words(x.d).length, 4), n = size(it);
  const key = x => x[field].toLowerCase().replace(/[?!.,;:«»…]/g, '').trim();
  const seen = new Set([key(it), it.d.toLowerCase(), it.f.toLowerCase()]), out = [it];
  const ui = C.indexOf(it.u), near = c => Math.abs(C.indexOf(c.u) - ui);
  const others = ALL.filter(c => !pool.includes(c) && !c.q === !it.q).sort((a, b) => near(a) - near(b) || Math.random() - .5);
  const tiers = [
    shuffle(pool.filter(c => size(c) === n)),
    others.filter(c => size(c) === n).slice(0, 30),
    shuffle(pool.filter(c => Math.abs(size(c) - n) === 1)),
    shuffle(pool.slice()), others,
  ];
  for (const c of tiers.flat()) {
    if (out.length >= 4) break;
    if (seen.has(key(c)) || seen.has(c.d.toLowerCase()) || seen.has(c.f.toLowerCase())) continue;
    seen.add(key(c)); seen.add(c.d.toLowerCase()); seen.add(c.f.toLowerCase()); out.push(c);
  }
  return shuffle(out);
}
function makeQs(items, n, types, fresh = new Set()) {
  const src = shuffle(items.slice()); const qs = [];
  for (let i = 0; i < n && src.length; i++) {
    const it = src[i % src.length];
    let ok = types.filter(t => (t !== 'build' || words(it.d).length >= 3) && (it.au || !['listen', 'dict'].includes(t)));
    if (!ok.length) ok = ['fr2d'];
    qs.push({ it, t: ok[i % ok.length] });
  }
  shuffle(qs);
  // phrases just introduced: recognise first (choose the answer), produce afterwards (say it, build it)
  const nth = {};
  for (const q of qs) if (fresh.has(q.it.k)) {
    const c = nth[q.it.k] = (nth[q.it.k] || 0) + 1;
    q.t = c === 1 ? (q.it.au && Math.random() < .5 ? 'listen' : 'fr2d')
      : (words(q.it.d).length >= 3 && Math.random() < .4 ? 'build' : 'speak');
  }
  return qs;
}
function runQuiz(box, items, { n = 12, types = ['listen', 'fr2d', 'speak', 'build', 'dict'], onEnd, title = '', fresh = new Set() } = {}) {
  const qs = makeQs(items, n, types, fresh), base = qs.length; let qi = 0, score = 0;
  const pool = items;
  const next = () => {
    if (qi >= qs.length) return end();
    const q = qs[qi], it = q.it; let answered = false; lastFile = null;
    const head = `<div class="step"><span>${q.again ? 'On revoit une erreur' : `${title || 'Question'} ${qi + 1} / ${base}`}</span><span>${score} ✓</span></div><div class="bar" style="margin-bottom:16px"><i style="width:${Math.min(qi / base, 1) * 100}%"></i></div>`;
    const finish = ok => {
      if (answered) return; answered = true;
      if (!ok && !q.again && qs.length < n * 2) qs.push({ it, t: q.t === 'build' || q.t === 'speak' ? q.t : 'fr2d', again: true });
      if (q.again) { if (ok) addXP(2); }
      else if (ok) { score++; addXP(q.t === 'speak' ? 6 : 4); } else addXP(1);
      grade(it.k, ok);
      $('#cont', box).hidden = false; $('#cont', box).focus();
    };
    const foot = `<div class="fb" id="fb"></div><div class="next"><button class="btn" id="cont" hidden>Continuer</button></div>`;
    const showAns = ok => {
      const fb = $('#fb', box); fb.className = 'fb ' + (ok ? 'ok' : 'ko');
      fb.innerHTML = (ok ? 'Bravo !' : 'Raté. ') + `<span class="mute">${esc(it.d)} = ${esc(it.f)}</span>`;
    };
    if (q.t === 'listen' || q.t === 'dict' || q.t === 'fr2d') {
      const field = q.t === 'listen' ? 'f' : 'd';
      const opts = options(it, field, pool);
      const prompt = q.t === 'fr2d' ? `<div class="qs">Comment on dit :</div><div class="q">${esc(it.f)}</div>`
        : `<div class="qs">${q.t === 'listen' ? 'Écoute. Qu’est-ce que ça veut dire ?' : 'Écoute. Qu’est-ce que tu entends ?'}</div><div class="ctrls"><button class="round" id="pl">${ic('play')}</button><button class="round alt" id="sl">0.7×</button></div>`;
      box.innerHTML = head + prompt + `<div class="opts">${opts.map((o, j) => `<button class="opt" data-o="${j}">${esc(o[field])}</button>`).join('')}</div>` + foot;
      if ($('#pl', box)) { $('#pl', box).onclick = () => play(it.au); $('#sl', box).onclick = () => play(it.au, 0.7); play(it.au); }
      $$('.opt', box).forEach(b => b.onclick = () => {
        if (answered) return;
        const o = opts[b.dataset.o], ok = o === it || o[field].toLowerCase() === it[field].toLowerCase();
        b.classList.add(ok ? 'ok' : 'ko');
        if (!ok) $$('.opt', box).forEach(x => { if (opts[x.dataset.o][field].toLowerCase() === it[field].toLowerCase()) x.classList.add('ok'); });
        showAns(ok); finish(ok);
        if (q.t === 'fr2d') play(it.au);  // listening questions already played it: replay only on demand (▶)
      });
    } else if (q.t === 'build') {
      const target = words(it.d), extra = shuffle(ALL.filter(c => c !== it).flatMap(c => words(c.d)).filter(w => !target.includes(w))).slice(0, 2);
      const bank = shuffle(target.concat(extra).map((w, j) => ({ w, j }))); const ans = [];
      const draw = () => {
        $('#ans', box).innerHTML = ans.map((t, j) => `<button class="tile" data-a="${j}">${esc(t.w)}</button>`).join('');
        $('#bank', box).innerHTML = bank.map((t, j) => ans.includes(t) ? '' : `<button class="tile" data-b="${j}">${esc(t.w)}</button>`).join('');
        $$('[data-a]', box).forEach(b => b.onclick = () => { if (answered) return; ans.splice(+b.dataset.a, 1); draw(); });
        $$('[data-b]', box).forEach(b => b.onclick = () => { if (answered) return; ans.push(bank[+b.dataset.b]); draw(); });
      };
      box.innerHTML = head + `<div class="qs">Remets les mots dans l’ordre :</div><div class="q">${esc(it.f)}</div><div class="tiles ans" id="ans"></div><div class="tiles" id="bank"></div>
        <div class="row" style="margin-top:12px"><button class="btn" id="chk">Vérifier</button></div>` + foot;
      draw();
      $('#chk', box).onclick = () => {
        if (answered) return;
        const ok = ans.map(t => t.w.toLowerCase()).join(' ') === target.map(w => w.toLowerCase()).join(' ');
        showAns(ok); finish(ok); play(it.au); $('#chk', box).hidden = true;
      };
    } else { // speak
      box.innerHTML = head + `<div class="qs">Dis en darija :</div><div class="q">${esc(it.f)}</div><div id="sp"></div>` + foot;
      speakTurn($('#sp', box), it, 'Appuie sur le micro et parle.').then(ok => {
        const heard = lastFile === it.au;  // the self-check already played the model
        $('#sp', box).innerHTML = `<div class="card"><div class="d" style="font-size:26px">${esc(it.d)}</div>${S.set.ar ? `<div class="a ar" style="font-size:20px">${esc(it.a)}</div>` : ''}
          <div class="ctrls"><button class="round sm" id="pl">${ic('play')}</button><button class="round sm rec" id="rc">${ic('rec')}</button></div></div>`;
        $('#pl', box).onclick = () => play(it.au); $('#rc', box).onclick = e => recordCompare(it, e.currentTarget);
        showAns(ok); finish(ok);
        if (!heard) play(it.au);
      });
    }
    $('#cont', box).onclick = () => { stop(); qi++; next(); };
  };
  const end = () => {
    const total = base, pct = Math.round(score / total * 100);
    box.innerHTML = `<div class="done-box"><b>${pct} %</b><p>${score} bonnes réponses sur ${total}. ${pct >= 80 ? 'Excellent, tu maîtrises !' : pct >= 60 ? 'Pas mal ! Encore un tour pour bien fixer.' : 'Refais un tour : la répétition, c’est la clé.'}</p></div>`;
    onEnd && onEnd(pct, box);
  };
  next();
}

function quizTab(u, pane) {
  const d = S.done[u.id] || {};
  pane.innerHTML = `<div class="card"><div class="f" style="margin:0">12 questions mélangées : écoute, traduction, mots à remettre dans l’ordre, et phrases à dire au micro.</div>
    ${d.quiz ? `<p class="mute">Meilleur score : ${d.quiz} %</p>` : ''}</div>
    <div class="row" style="margin-top:14px"><button class="btn" id="go">Commencer</button></div>
    <div class="row" style="margin-top:10px"><button class="btn alt" id="oral">Seulement à l’oral</button></div>`;
  const go = types => runQuiz(pane, u.items, {
    types, onEnd: (pct, box) => {
      const dd = done(u.id); dd.quiz = Math.max(dd.quiz || 0, pct); save();
      const nx = C[C.indexOf(u) + 1];
      box.insertAdjacentHTML('beforeend', `<div class="row"><button class="btn alt" id="re">Recommencer</button>${nx ? `<a class="btn" href="#unit/${nx.id}">Leçon suivante</a>` : ''}</div>`);
      $('#re', box).onclick = () => go(types);
    }
  });
  $('#go').onclick = () => go(undefined);
  $('#oral').onclick = () => go(['speak']);
}

function rulesTab(u, pane) {
  pane.innerHTML = u.tips.map(t => `<div class="tip">${esc(t)}</div>`).join('') +
    `<a class="big" href="#grammar" style="margin-top:16px"><div class="ico">${ic('book')}</div><div><b>Toute la grammaire</b><span>Tableaux de conjugaison, négation, possessifs…</span></div></a>`;
}
function audioTab(u, pane) {
  pane.innerHTML = `<div class="card"><div class="f" style="margin:0">${u.episode ? `Leçon audio de ${fmt(u.episodeDur)} : tu entends le français, tu dis la phrase en darija pendant le silence, puis tu entends la bonne réponse deux fois.` : `Environ ${fmt(u.episodeDur)}, verset par verset : tu entends le sens en français, tu récites pendant le silence, puis le récitant le dit deux fois.`}</div></div>
    <div class="row" style="margin-top:14px"><a class="btn" href="#listen/${u.id}" id="go">${ic('head')} Écouter en mode écouteurs</a></div>`;
  $('#go').onclick = () => { setTimeout(() => playEp(u.id), 50); };
}

/* ================= listen ================= */
function listen(id) {
  const u = U[id] || U[S.lastEp] || C[0];
  const learned = Object.keys(S.srs).filter(k => KI[k]);
  const dueN = dueKeys().length;
  view.innerHTML = top('Mode écouteurs', 'Mets tes écouteurs, lance une leçon, range ton téléphone. Réponds à voix haute pendant les silences.') + `<main>
    <div class="player">
      ${PL.mode === 'seq' ? `<h3>${esc(PL.title)}</h3><div class="mute" id="seqinfo"></div>` : `<div class="mute small">Leçon ${u.n} · ${fmt(u.episodeDur)}</div><h3>${esc(u.title)}</h3>
      <input type="range" id="seek" min="0" max="${u.episodeDur}" step="1" value="${PL.mode === 'ep' && PL.id === u.id ? E.currentTime : (S.ep[u.id] || 0)}" aria-label="Position">
      <div class="tm"><span id="tcur">${fmt(PL.mode === 'ep' && PL.id === u.id ? E.currentTime : S.ep[u.id] || 0)}</span><span id="tdur">${fmt(u.episodeDur)}</span></div>`}
      <div class="ctrls">
        <button class="round alt sm" id="pv" aria-label="Leçon précédente">${ic('prev')}</button>
        <button class="round alt sm" id="rw" aria-label="Reculer de 10 secondes">-10</button>
        <button class="round" id="ppbtn" aria-label="Lecture/pause">${ic(E.paused ? 'play' : 'pause')}</button>
        <button class="round alt sm" id="fw" aria-label="Avancer de 10 secondes">+10</button>
        <button class="round alt sm" id="nx" aria-label="Leçon suivante">${ic('skip')}</button>
      </div>
      <div class="row" style="justify-content:center;margin-top:8px">${[0.8, 1, 1.2].map(r => `<button class="chip ${(S.set.epRate || 1) === r ? 'on' : ''}" data-r="${r}">${r}×</button>`).join('')}
        <button class="chip ${S.set.chain ? 'on' : ''}" id="chain">Enchaîner</button></div>
    </div>
    <a class="big" href="#listen" id="hf"><div class="ico r">${ic('loop')}</div><div><b>Révision mains libres</b><span>${learned.length ? `${Math.min(25, Math.max(dueN, Math.min(learned.length, 25)))} phrases que tu as apprises, en audio` : 'Apprends d’abord quelques phrases dans les leçons'}</span></div></a>
    <h2>Toutes les leçons audio</h2>
    ${C.map(x => `<div class="ph"><button class="round sm ${x.id === u.id ? '' : 'alt'}" data-e="${x.id}" aria-label="Écouter la leçon ${x.n}">${ic('play')}</button><div class="t"><b>${x.n}. ${esc(x.title)}</b><span>${fmt(x.episodeDur)}${(S.done[x.id] || {}).ep ? ' · écoutée' : S.ep[x.id] ? ' · en cours' : ''}</span></div></div>`).join('')}
  </main>`;
  const isCur = () => PL.mode === 'ep' && PL.id === u.id;
  $('#ppbtn').onclick = () => {
    if (PL.mode === 'seq') { E.paused ? E.play() : E.pause(); return; }
    if (!isCur()) return playEp(u.id);
    E.paused ? E.play() : E.pause();
  };
  $('#rw').onclick = () => { if (PL.mode) E.currentTime = Math.max(0, E.currentTime - 10); };
  $('#fw').onclick = () => { if (PL.mode) E.currentTime = Math.min(E.duration || 0, E.currentTime + 10); };
  $('#pv').onclick = () => { const i = C.indexOf(u); if (C[i - 1]) { location.hash = `#listen/${C[i - 1].id}`; setTimeout(() => playEp(C[i - 1].id, false), 30); } };
  $('#nx').onclick = () => { const i = C.indexOf(u); if (C[i + 1]) { location.hash = `#listen/${C[i + 1].id}`; setTimeout(() => playEp(C[i + 1].id, false), 30); } };
  const sk = $('#seek'); if (sk) sk.oninput = () => { if (!isCur()) { S.ep[u.id] = +sk.value; save(); $('#tcur').textContent = fmt(sk.value); return; } E.currentTime = +sk.value; };
  $$('[data-r]').forEach(b => b.onclick = () => { S.set.epRate = +b.dataset.r; save(); if (PL.mode === 'ep') E.playbackRate = S.set.epRate; listen(u.id); });
  $('#chain').onclick = () => { S.set.chain = !S.set.chain; save(); listen(u.id); };
  $$('[data-e]').forEach(b => b.onclick = () => { history.replaceState(null, '', `#listen/${b.dataset.e}`); playEp(b.dataset.e); listen(b.dataset.e); });
  $('#hf').onclick = e => {
    e.preventDefault();
    if (!learned.length) { toast('Commence par une leçon : les phrases apprises viendront ici.'); return; }
    const dk = dueKeys(); const keys = dk.length >= 10 ? dk : shuffle(learned.slice());
    const items = keys.slice(0, 25).map(k => KI[k]).filter(Boolean);
    playQueue(items, 'Révision mains libres'); listen(u.id);
  };
  paint();
}

/* ================= review & speak ================= */
function review() {
  const dk = dueKeys(); const learned = Object.keys(S.srs).filter(k => KI[k]);
  view.innerHTML = top('Révision', dk.length ? `${dk.length} phrase${dk.length > 1 ? 's' : ''} à revoir aujourd’hui.` : 'Tout est à jour. Tu peux quand même t’entraîner.') + '<main id="pane"></main>';
  const pane = $('#pane');
  const run = keys => runQuiz(pane, keys.map(k => KI[k]).filter(Boolean), {
    n: Math.min(20, keys.length), types: ['listen', 'fr2d', 'speak', 'dict'], title: 'Révision',
    onEnd: (pct, box) => box.insertAdjacentHTML('beforeend', `<div class="row"><a class="btn" href="#home">Terminé</a></div>`)
  });
  if (dk.length) {
    pane.innerHTML = `<div class="card"><div class="f" style="margin:0">Les phrases reviennent juste avant que tu les oublies : 1 jour, puis 3, 7, 14, 30 jours…</div></div><div class="row" style="margin-top:14px"><button class="btn" id="go">Réviser ${Math.min(20, dk.length)} phrases</button></div>`;
    $('#go').onclick = () => run(dk.slice(0, 20));
  } else if (learned.length) {
    pane.innerHTML = `<div class="row"><button class="btn" id="go">Révision libre (12 phrases au hasard)</button></div>`;
    $('#go').onclick = () => run(shuffle(learned.slice()).slice(0, 12));
  } else {
    pane.innerHTML = `<div class="tip">Rien à réviser pour l’instant : commence la première leçon, les phrases que tu apprends arriveront ici.</div><a class="btn" href="#unit/${C[0].id}">Commencer la leçon 1</a>`;
  }
}
function speak() {
  const learned = Object.keys(S.srs).filter(k => KI[k]).map(k => KI[k]);
  view.innerHTML = top('Labo de parole', 'Tu lis le français, tu dis la phrase en darija. L’app t’écoute et te corrige.', '#more') + `<main id="pane">
    ${SR ? '' : '<div class="tip">Ton navigateur ne fait pas de reconnaissance vocale : tu t’auto-évalueras. Pour qu’elle marche, utilise Chrome sur Android.</div>'}
    <div class="tip">Astuce : dis la phrase d’un seul souffle, sans t’arrêter entre les mots, comme dans l’audio.</div>
    <label class="set">Source <select id="src"><option value="learned">Mes phrases apprises (${learned.length})</option>${C.map(u => `<option value="${u.id}">Leçon ${u.n} : ${esc(u.title)}</option>`).join('')}</select></label>
    <div class="row" style="margin-top:14px"><button class="btn" id="go">${ic('mic')} C’est parti (10 phrases)</button></div></main>`;
  if (!learned.length) $('#src').value = S.lastUnit || C[0].id;
  $('#go').onclick = () => {
    const v = $('#src').value, items = v === 'learned' ? learned : U[v].items;
    if (!items.length) return toast('Aucune phrase apprise pour l’instant : choisis une leçon.');
    runQuiz($('#pane'), items, { n: 10, types: ['speak'], title: 'Phrase', onEnd: (p, box) => box.insertAdjacentHTML('beforeend', `<div class="row"><button class="btn" onclick="location.reload()">Encore</button></div>`) });
  };
}

/* ================= more, lexicon, grammar, settings, method ================= */
function more() {
  const L = [['speak', 'mic', 'Labo de parole', 'Parle, l’app t’écoute et te note', 'g'], ['lex', 'search', 'Lexique', `Les ${ALL.length} phrases, avec l’audio`, ''],
    ['grammar', 'book', 'Grammaire', 'Conjugaisons, négation, possessifs…', 'd'], ['method', 'bulb', 'Comment devenir fluide', 'Ton plan, et quoi faire après l’app', 'r'], ['settings', 'gear', 'Réglages', 'Vitesse, hors-ligne, sauvegarde', 'd'], ['install', 'down', 'Installer l’app', 'Sur l’écran d’accueil de ton téléphone', 'r']];
  view.innerHTML = top('Plus') + `<main>${L.map(([h, i, t, s, c]) => `<a class="big" href="#${h}"><div class="ico ${c}">${ic(i)}</div><div><b>${t}</b><span>${s}</span></div></a>`).join('')}</main>`;
}
/* ================= install ================= */
let DEFER = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); DEFER = e; if (['', '#home', '#install'].includes(location.hash)) route(); });
window.addEventListener('appinstalled', () => { DEFER = null; route(); });
function install() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const inApp = /FBAN|FBAV|Instagram|Snapchat|Line\/|LinkedInApp|TikTok|musical_ly|GSA\/|; wv\)/.test(ua);
  const samsung = /SamsungBrowser/.test(ua), firefox = /Firefox|FxiOS/.test(ua), iosOther = ios && /CriOS|EdgiOS|FxiOS|OPiOS/.test(ua);
  const url = location.origin + location.pathname;
  const steps = a => `<ol class="steps">${a.map(s => `<li>${s}</li>`).join('')}</ol>`;
  let h;
  if (installed()) h = `<div class="card"><b>C’est bon, l’app est installée.</b><p>Tu l’utilises déjà depuis l’écran d’accueil.</p></div>`;
  else if (inApp) h = `<div class="card"><b>Tu es dans le navigateur d’une autre app</b> (Gmail, Messenger, Instagram…). Il ne permet pas d’installer.</div>
    ${steps([`Copie le lien : <button class="btn sm" id="cp">Copier le lien</button>`, ios ? 'Ouvre <b>Safari</b> et colle le lien dans la barre d’adresse.' : 'Ouvre <b>Chrome</b> et colle le lien dans la barre d’adresse.', 'Reviens sur cette page « Installer l’app ».'])}`;
  else if (DEFER) h = `<p>Ton téléphone propose l’installation directe :</p><button class="btn" id="go">${ic('down')} Installer l’app</button><p class="mute">Puis « Installer » dans la fenêtre qui s’ouvre. L’icône « Darija » apparaît sur ton écran d’accueil.</p>`;
  else if (ios) h = steps([
      iosOther ? `Touche le bouton Partager ${ic('share')} (en haut à droite, à côté de la barre d’adresse).` : `Touche le bouton <b>•••</b> en bas à droite, à côté de la barre d’adresse, puis <b>Partager</b> ${ic('share')}. Sur un iOS plus ancien, le bouton Partager ${ic('share')} est directement en bas au milieu. Si tu ne vois pas les barres, touche le bas de l’écran.`,
      'Fais défiler la liste vers le bas et choisis <b>« Sur l’écran d’accueil »</b>. Si tu ne le vois pas : « Modifier les actions » tout en bas, puis ajoute-le.',
      'Si l’option <b>« Ouvrir en tant qu’app web »</b> s’affiche, laisse-la activée. Puis touche <b>« Ajouter »</b> en haut à droite.',
      'Ouvre l’app depuis l’icône « Darija » sur ton écran d’accueil (pas depuis Safari).']) + (iosOther ? '<p class="mute">Si le bouton n’y est pas, ouvre ce lien dans Safari : ça marche toujours.</p>' : '');
  else if (samsung) h = steps([`Touche le menu ☰ en bas à droite.`, 'Choisis <b>« Ajouter page à »</b>, puis <b>« Écran d’accueil »</b>.', 'Ouvre l’app depuis l’icône « Darija ».']);
  else if (firefox) h = steps([`Touche le menu ${ic('dots')}.`, 'Choisis <b>« Installer »</b> ou <b>« Ajouter à l’écran d’accueil »</b>.', 'Ouvre l’app depuis l’icône « Darija ».']);
  else h = steps([`Dans Chrome, touche le menu ${ic('dots')} en haut à droite.`, 'Choisis <b>« Ajouter à l’écran d’accueil »</b>, puis <b>« Installer »</b> (sur certains téléphones : « Installer l’application »).', 'Confirme. L’icône « Darija » apparaît sur ton écran d’accueil (parfois au bout de quelques secondes).', 'Ouvre l’app depuis cette icône.'])
      + '<p class="mute">Si le menu ne propose rien : mets Chrome à jour, recharge la page, et vérifie que tu n’es pas en navigation privée.</p>';
  view.innerHTML = top('Installer l’app', 'Une icône sur ton écran d’accueil, plein écran, et ça marche sans réseau.', '#more') + `<main class="install">${h}
    <div class="tip"><b>Après l’installation</b><br>Va dans Plus → Réglages → « Tout télécharger » (en Wi-Fi) pour avoir toutes les leçons audio hors-ligne.</div></main>`;
  $('#go')?.addEventListener('click', async () => { DEFER.prompt(); const r = await DEFER.userChoice; DEFER = null; if (r.outcome !== 'accepted') install(); });
  $('#cp')?.addEventListener('click', async e => { try { await navigator.clipboard.writeText(url); e.target.textContent = 'Lien copié ✓'; } catch { prompt('Copie ce lien :', url); } });
}
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function lex() {
  view.innerHTML = top('Lexique', 'Cherche en français, en darija ou en arabe.', '#more') + `<main><input type="search" id="q" placeholder="ex : demain, khouya, واش" aria-label="Rechercher"><div id="res"></div></main>`;
  const draw = () => {
    const q = fold($('#q').value.trim());
    const r = (q ? ALL.filter(it => fold(it.d + ' ' + it.f).includes(q) || it.a.includes($('#q').value.trim())) : ALL).slice(0, 120);
    $('#res').innerHTML = r.map(it => `<div class="ph"><button class="round sm" data-k="${esc(it.k)}" aria-label="Écouter">${ic('play')}</button><div class="t"><b>${esc(it.d)}</b>${S.set.ar ? `<div class="ar">${esc(it.a)}</div>` : ''}<span>${esc(it.f)} · leçon ${it.u.n}</span></div></div>`).join('') || '<p class="mute">Aucun résultat.</p>';
    $$('[data-k]').forEach(b => b.onclick = () => play(KI[b.dataset.k].au));
  };
  $('#q').oninput = draw; draw();
}
const T = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function grammar() {
  const G = [
    ['Les sons', `<p>3 = ع (gorge serrée), 7 = ح (h soufflé fort), 9 = ق (k du fond de la gorge), kh = خ (jota espagnole), gh = غ (r parisien), ch = ش, ou = و.</p>`],
    ['Pronoms personnels', T(['Darija', 'Français'], [['ana', 'je, moi'], ['nta / nti', 'tu (homme / femme)'], ['howa', 'il'], ['hiya', 'elle'], ['7na', 'nous'], ['ntouma', 'vous'], ['houma', 'ils, elles']])],
    ['Être : présent, passé, futur', T(['', 'Présent', 'Passé', 'Futur'], [['ana', 'rani', 'kont', 'nkoun'], ['nta', 'rak', 'kont', 'tkoun'], ['nti', 'raki', 'konti', 'tkouni'], ['howa', 'raho', 'kan', 'ykoun'], ['hiya', 'rahi', 'kanet', 'tkoun'], ['7na', 'rana', 'konna', 'nkounou'], ['ntouma', 'rakom', 'kontou', 'tkounou'], ['houma', 'rahom', 'kanou', 'ykounou']]) + '<p>Pour l’identité, pas de verbe : « ana jazayri ». « rani » sert pour un état ou un lieu : « rani fedar », « rani 3ayan ».</p>'],
    ['Présent des verbes', T(['', 'travailler', 'manger', 'aller'], [['ana', 'nakhdem', 'nakol', 'nro7'], ['nta', 'takhdem', 'takol', 'tro7'], ['nti', 'takhedmi', 'takli', 'tro7i'], ['howa', 'yakhdem', 'yakol', 'yro7'], ['hiya', 'takhdem', 'takol', 'tro7'], ['7na', 'nakhedmou', 'naklou', 'nro7ou'], ['ntouma', 'takhedmou', 'taklou', 'tro7ou'], ['houma', 'yakhedmou', 'yaklou', 'yro7ou']]) + '<p>rani + verbe = en train de : « rani nakhdem » = je suis en train de travailler.</p>'],
    ['Passé des verbes', T(['', 'travailler', 'manger', 'aller'], [['ana', 'khdemt', 'klit', 'ro7t'], ['nta', 'khdemt', 'klit', 'ro7t'], ['nti', 'khdemti', 'kliti', 'ro7ti'], ['howa', 'khdem', 'kla', 'ra7'], ['hiya', 'khedmet', 'klat', 'ra7et'], ['7na', 'khdemna', 'klina', 'ro7na'], ['ntouma', 'khdemtou', 'klitou', 'ro7tou'], ['houma', 'khedmou', 'klaw', 'ra7ou']])],
    ['Futur', '<p>rayah / rayha / rayhin + verbe : « rani rayah nakol » = je vais manger. Ou plus simple : présent + mot de temps : « ghodwa nro7 » = demain j’y vais.</p>'],
    ['Négation', T(['Forme', 'Exemple'], [['ma + verbe + ch', 'manakolch (je ne mange pas), maklitch (je n’ai pas mangé)'], ['machi + nom/adjectif', 'machi ghali (pas cher), machi khouya'], ['makach', 'il n’y a pas'], ['ma + t + verbe + ch', 'matro7ch (ne pars pas)'], ['walou / hatta wa7ed', 'rien / personne']])],
    ['Possessifs', T(['', 'frère', 'maison', 'à moi…'], [['mon', 'khouya', 'dari', 'nta3i'], ['ton', 'khouk', 'darek', 'nta3ek'], ['son (lui)', 'khouh', 'darou', 'nta3ou'], ['son (elle)', 'khouha', 'darha', 'nta3ha'], ['notre', 'khouna', 'darna', 'nta3na'], ['votre', 'khoukoum', 'darkoum', 'nta3koum'], ['leur', 'khouhoum', 'darhoum', 'nta3houm']]) + '<p>nta3 = de, à (appartenance) : « tilifoun nta3 khouya ».</p>'],
    ['Avoir', T(['', 'avoir', 'ne pas avoir'], [['ana', '3andi', 'ma3andich'], ['nta / nti', '3andek', 'ma3andekch'], ['howa', '3andou', 'ma3andouch'], ['hiya', '3andha', 'ma3andhach'], ['7na', '3andna', 'ma3andnach'], ['ntouma', '3andkoum', 'ma3andkoumch'], ['houma', '3andhoum', 'ma3andhoumch']])],
    ['Démonstratifs', T(['Darija', 'Sens'], [['hada', 'celui-ci, ça (masc.)'], ['hadi', 'celle-ci (fém.)'], ['hadou', 'ceux-ci (pluriel)'], ['hadak / hadik / hadouk', 'celui-là / celle-là / ceux-là']])],
    ['Impératif', T(['Homme', 'Femme', 'Groupe', 'Sens'], [['ro7', 'ro7i', 'ro7ou', 'va'], ['chouf', 'choufi', 'choufou', 'regarde'], ['kol', 'kouli', 'koulou', 'mange'], ['ag3ed', 'ag3di', 'ag3dou', 'assieds-toi'], ['arwa7', 'arwa7i', 'arwa7ou', 'viens']])],
    ['Questions', T(['Darija', 'Français'], [['wesh', 'quoi ? / est-ce que'], ['win', 'où'], ['mnin', 'd’où'], ['wektach', 'quand'], ['3lach', 'pourquoi'], ['kifach', 'comment'], ['chkoun', 'qui'], ['ch7al', 'combien'], ['m3amen', 'avec qui'], ['wachmen', 'lequel']])],
    ['Nombres', T(['', '', '', ''], [['1 wa7ed', '2 zouj', '3 tlata', '4 rab3a'], ['5 khamsa', '6 setta', '7 sab3a', '8 tmenya'], ['9 tes3a', '10 3achra', '11 7dach', '12 tnach'], ['20 3echrin', '30 tlatin', '100 mya', '1000 alf']])],
  ];
  view.innerHTML = top('Grammaire', 'Tout ce qu’il faut pour construire tes phrases.', '#more') + `<main>${G.map(([t, h], j) => `<details ${j < 1 ? 'open' : ''}><summary>${t}</summary>${h}</details>`).join('')}</main>`;
}
function method() {
  view.innerHTML = top('Comment devenir fluide', 'Le darija est une langue orale : on l’apprend avec la bouche et les oreilles.', '#more') + `<main>
    <h2>Ta routine (20 min par jour)</h2>
    <div class="tip"><b>Trajet aller (10 min) :</b> une leçon en mode écouteurs. Réponds à voix haute pendant les silences, même à voix basse.</div>
    <div class="tip"><b>Pause (5 min) :</b> la révision du jour. Elle ne prend que quelques minutes, ne la saute jamais.</div>
    <div class="tip"><b>Trajet retour (5 min) :</b> révision mains libres, ou le dialogue de la leçon en jeu de rôle.</div>
    <h2>Le cycle d’une leçon</h2>
    <p>1. Apprendre (cartes, écoute, prononciation) → 2. Dialogue en jeu de rôle → 3. Exercices jusqu’à 80 % → 4. Leçon audio sur le trajet → 5. La révision espacée fait le reste.</p>
    <h2>Au-delà de l’app</h2>
    <div class="tip"><b>Parle avec des vrais gens.</b> Appelle un proche algérien une fois par semaine, ou trouve un partenaire d’échange (Tandem, HelloTalk) : tu l’aides en français, il t’aide en darija.</div>
    <div class="tip"><b>Nourris ton oreille.</b> Séries et sitcoms algériennes (« Djemai Family », « Achour El Acher »), vlogs et humoristes algériens sur YouTube et TikTok, chansons de raï avec les paroles.</div>
    <div class="tip"><b>Pense en darija.</b> Décris ce que tu fais dans ta tête : « rani nro7 l khedma, rani 3ayan, n7ab nechrob 9ahwa ».</div>
    <div class="tip"><b>Fais-toi corriger.</b> La voix de l’app est une voix de synthèse algérienne : très proche, mais pas parfaite. Les natifs restent la référence, surtout pour l’accent de ta région.</div>
  </main>`;
}
function settings() {
  view.innerHTML = top('Réglages', '', '#more') + `<main>
    <label class="set">Vitesse de la voix <select id="rate">${[0.7, 0.85, 1, 1.15].map(r => `<option value="${r}" ${S.set.rate == r ? 'selected' : ''}>${r}×</option>`).join('')}</select></label>
    <label class="set">Afficher l’écriture arabe <input type="checkbox" id="ar" ${S.set.ar ? 'checked' : ''}></label>
    <label class="set">Lecture automatique des cartes <input type="checkbox" id="auto" ${S.set.auto ? 'checked' : ''}></label>
    <label class="set">Objectif quotidien (XP) <input type="number" id="goal" min="10" max="500" step="10" value="${S.set.goal}"></label>
    <h2>Voix</h2>
    <p class="small mute">${nativeN()} phrases ont la voix d’un vrai Algérien (pack importé depuis ton PC, gardé uniquement sur ce téléphone).</p>
    <label class="set">Voix de synthèse pour les autres phrases <input type="checkbox" id="tts" ${S.set.tts ? 'checked' : ''}></label>
    <div class="row"><label class="btn alt" for="pk">Importer le pack de voix</label><input type="file" id="pk" hidden>
      ${nativeN() ? '<button class="btn alt" id="pkx">Retirer</button>' : ''}</div><p id="pks" class="small mute"></p>
    <label class="set">Récitation du Coran <select id="qari">${Object.entries(QARI).map(([k, [, t]]) => `<option value="${k}" ${S.set.qari === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <h2>Hors-ligne</h2>
    <p class="small mute">Télécharge tout l’audio pour réviser dans le métro sans réseau.</p>
    <div class="row"><button class="btn" id="dl">Tout télécharger</button></div><p id="dls" class="small mute"></p>
    <h2>Micro</h2>
    <p class="small mute">${SR ? 'Reconnaissance vocale disponible (arabe algérien). Elle a besoin d’internet.' : 'Pas de reconnaissance vocale sur ce navigateur : utilise Chrome sur Android pour que l’app t’écoute.'}</p>
    ${SR ? '<div class="row"><button class="btn alt" id="mic">Tester le micro</button></div><p id="mics" class="small"></p>' : ''}
    <h2>Phrases signalées</h2>
    <p class="small mute">Touche ⚑ sur une carte quand une phrase ou une prononciation te semble fausse (par exemple après l’avoir montrée à un proche). Copie la liste et envoie-la pour qu’on la corrige.</p>
    <div class="row"><button class="btn alt" id="flc" ${Object.keys(S.flag).length ? '' : 'disabled'}>Copier la liste (${Object.keys(S.flag).length})</button></div>
    <h2>Sauvegarde</h2>
    <p class="small mute">Ta progression est gardée sur ce téléphone. Copie-la pour la transférer ailleurs.</p>
    <div class="row"><button class="btn alt" id="cp">Copier ma progression</button></div>
    <textarea id="imp" placeholder="Colle ici une progression copiée" style="margin-top:10px" aria-label="Progression à importer"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn alt" id="im">Importer</button></div>
    <h2>Recommencer à zéro</h2>
    <div class="row"><button class="btn red" id="rs">Effacer ma progression</button></div>
    <p class="small mute" style="margin-top:24px">Voix : Microsoft Ismael et Amina (arabe algérien, synthèse vocale), Yvette (français). Coran : récitations d’everyayah.com. Contenu basé sur tes cours, enrichi.</p></main>`;
  const set = (k, v) => { S.set[k] = v; save(); };
  $('#rate').onchange = e => set('rate', +e.target.value);
  $('#ar').onchange = e => set('ar', e.target.checked);
  $('#auto').onchange = e => set('auto', e.target.checked);
  $('#goal').onchange = e => set('goal', Math.max(10, +e.target.value || 60));
  $('#tts').onchange = e => { set('tts', e.target.checked); applyVoice(); };
  $('#pk').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    $('#pks').textContent = 'Import en cours…';
    try { const n = await importPack(f); toast(`${n} phrases avec la voix native.`); settings(); }
    catch { $('#pks').textContent = 'Ce fichier n’est pas un pack de voix.'; }
  };
  if ($('#pkx')) $('#pkx').onclick = async () => { await caches.delete('darija-native'); S.native = {}; save(); applyVoice(); settings(); };
  $('#qari').onchange = e => { set('qari', e.target.value); setQari(); toast('Récitation changée.'); };
  $('#flc').onclick = () => navigator.clipboard.writeText(Object.keys(S.flag).map(k => KI[k] ? `${k} | ${KI[k].d} | ${KI[k].a} | ${KI[k].f}` : k).join('\n'))
    .then(() => toast('Liste copiée.'), () => toast('Copie impossible.'));
  $('#dl').onclick = downloadAll;
  cacheStatus();
  if ($('#mic')) $('#mic').onclick = async () => {
    $('#mics').textContent = 'Dis « wesh rak »…';
    const r = await attempt({ a: 'واش راك' });
    $('#mics').textContent = r.err ? (r.err === 'silence' ? 'Rien entendu.' : 'Indisponible.') : `Entendu : ${r.heard} (${Math.round(r.score * 100)} %)`;
  };
  $('#cp').onclick = () => navigator.clipboard.writeText(JSON.stringify(S)).then(() => toast('Progression copiée.'), () => toast('Copie impossible.'));
  $('#im').onclick = () => {
    try { const d = JSON.parse($('#imp').value); if (!d.srs) throw 0; S = Object.assign(JSON.parse(JSON.stringify(DEF)), d); save(); toast('Progression importée.'); updDue(); }
    catch { toast('Ce texte n’est pas une progression valide.'); }
  };
  let armed = false;
  $('#rs').onclick = e => {
    if (!armed) { armed = true; e.target.textContent = 'Appuie encore pour confirmer'; return; }
    S = JSON.parse(JSON.stringify(DEF)); save(); updDue(); toast('Progression effacée.'); location.hash = '#home';
  };
}
async function cacheStatus() {
  const el = $('#dls'); if (!el || !('caches' in window)) return;
  try {
    const files = await (await fetch('data/media.json')).json();
    const c = await caches.open('darija-media'); const have = (await c.keys()).length;
    el.textContent = `${Math.min(have, files.length)} / ${files.length} fichiers audio sur le téléphone.`;
  } catch { /* offline: leave blank */ }
}
async function downloadAll() {
  if (!('caches' in window)) return toast('Ton navigateur ne permet pas le hors-ligne.');
  const b = $('#dl'), el = $('#dls'); b.disabled = true;
  try {
    const files = (await (await fetch('data/media.json')).json()).concat(ALL.filter(it => it.q).map(it => qURL(it.q)));
    const c = await caches.open('darija-media');
    const have = new Set((await c.keys()).map(r => new URL(r.url).pathname.split('/').slice(-2).join('/')));
    const todo = files.filter(f => !have.has(f.split('/').slice(-2).join('/')));
    let n = files.length - todo.length;
    for (let i = 0; i < todo.length; i += 8) {
      await Promise.all(todo.slice(i, i + 8).map(async f => { try { const r = await fetch(f); if (r.ok) await c.put(f, r); } catch { /* retry next time */ } }));
      n = Math.min(files.length, n + 8); if (el) el.textContent = `Téléchargement : ${n} / ${files.length}…`;
    }
    toast('Tout l’audio est sur ton téléphone.'); cacheStatus();
  } catch { toast('Téléchargement interrompu. Réessaie avec du réseau.'); }
  b.disabled = false;
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
