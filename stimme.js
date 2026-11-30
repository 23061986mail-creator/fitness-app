/* Stimme des Trainers (Schritt 5)
   - Piper-Stimmen laufen direkt im Handy (einmal laden, danach offline).
   - Die iPhone-Stimme ist das Sicherheitsnetz: springt ein, wenn Piper streikt.
   - Zahlen werden vorher fest in Worte umgewandelt (keine KI, kein Raten).
   Nutzung später im Trainer:  await Stimme.sprich('Satz 2 von 4: 12 Wiederholungen, 80 kg.'); */
(() => {
const CDN = 'https://cdn.jsdelivr.net/npm/';
const ORT_DIR = CDN + 'onnxruntime-web@1.18.0/dist/';
const PH = CDN + '@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const HF = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/';
const CACHE = 'trainer-stimmen';

const STIMMEN = [
  {id: 'thorsten', art: 'piper', name: 'Thorsten', info: 'Männlich, klar und ruhig. Gute Mischung aus Klang und Tempo.', mb: 63, pfad: 'thorsten/medium/de_DE-thorsten-medium.onnx'},
  {id: 'thorsten-hd', art: 'piper', name: 'Thorsten HD', info: 'Gleiche Stimme in höherer Qualität. Größer und etwas langsamer.', mb: 109, pfad: 'thorsten/high/de_DE-thorsten-high.onnx'},
  {id: 'kerstin', art: 'piper', name: 'Kerstin', info: 'Weiblich, freundlich. Etwas einfachere Qualität.', mb: 63, pfad: 'kerstin/low/de_DE-kerstin-low.onnx'},
  {id: 'iphone', art: 'iphone', name: 'iPhone-Stimme', info: 'Schon im Handy eingebaut. Lädt nichts, immer da. Sicherheitsnetz für alle anderen.', mb: 0}
];
const BASIS = {'ort-js': ORT_DIR + 'ort.wasm.min.js', 'ort-wasm': ORT_DIR + 'ort-wasm-simd.wasm', 'ph-js': PH + '.js', 'ph-wasm': PH + '.wasm', 'ph-data': PH + '.data'};
const BASIS_MB = 30;

/* ---------- Zahlen in Worte (feste Regeln) ---------- */
const E = ['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];
const Z = ['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
function wort(n) {
  if (n < 20) return E[n];
  if (n < 100) { const e = n % 10; return (e ? (e === 1 ? 'ein' : E[e]) + 'und' : '') + Z[Math.floor(n / 10)]; }
  if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; return (h === 1 ? 'ein' : E[h]) + 'hundert' + (r ? wort(r) : ''); }
  if (n < 1e6) { const t = Math.floor(n / 1000), r = n % 1000; return (t === 1 ? 'ein' : wort(t)) + 'tausend' + (r ? wort(r) : ''); }
  return String(n);
}
const WEIBLICH = /^(Wiederholung|Minute|Sekunde|Übung|Pause|Runde|Woche|Stunde|Portion|Faust|Handfläche|Kilokalorie)/;
const EINHEIT = {kg: 'Kilo', km: 'Kilometer', kcal: 'Kilokalorien', cm: 'Zentimeter', g: 'Gramm', '%': 'Prozent', 'Wdh': 'Wiederholungen', 'Sek': 'Sekunden', 'Min': 'Minuten', 'bpm': 'Schläge pro Minute'};
/* ---------- Aussprache-Liste: Wörter, die die Stimme falsch sagt, in andere Schreibweise ---------- */
// Nur fürs Vorlesen; im Text auf dem Bildschirm bleibt das richtige Wort. Eigene Einträge auf der Seite „Stimme“.
const AUSSPRACHE_STANDARD = {Brust: 'Bruhst'};
function ausspracheListe() {
  let eigen = {}; try { eigen = JSON.parse(localStorage.getItem('aussprache') || '{}') || {}; } catch (e) {}
  return {...AUSSPRACHE_STANDARD, ...eigen};
}
function ausspracheSetzen(wort, ersatz) {
  let eigen = {}; try { eigen = JSON.parse(localStorage.getItem('aussprache') || '{}') || {}; } catch (e) {}
  wort = String(wort || '').trim(); if (!wort) return;
  if (ersatz === null) { if (wort in AUSSPRACHE_STANDARD) eigen[wort] = wort; else delete eigen[wort]; }
  else eigen[wort] = String(ersatz).trim() || wort;
  try { localStorage.setItem('aussprache', JSON.stringify(eigen)); } catch (e) {}
}
function aussprache(t) {
  for (const [w, e] of Object.entries(ausspracheListe())) {
    if (!w || w === e) continue;
    const esc = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + esc, 'gi'), (m, vor) => vor + e);
  }
  return t;
}
function normalisiere(t) {
  t = aussprache(String(t || ''));
  t = t.replace(/\b(\d{1,3})\.(\d{3})\b/g, '$1$2');                                   // 2.480 -> 2480
  t = t.replace(/(\d)\s*(kg|km|kcal|cm|g|%|Wdh|Sek|Min|bpm)\.?(?![A-Za-zÄÖÜäöüß])/g, (m, d, u) => d + ' ' + EINHEIT[u]);
  t = t.replace(/(\d+(?:,\d+)?)\s*[–—-]\s*(\d+(?:,\d+)?)/g, '$1 bis $2');           // 8–12 -> 8 bis 12
  t = t.replace(/(\d+)\s*[×x]\s*(\d+)/g, '$1 mal $2');                                // 3 × 12 -> 3 mal 12
  t = t.replace(/(\d+)\.(\d+)/g, '$1,$2');                                             // 2.5 -> 2,5
  t = t.replace(/\d+(?:,\d+)?/g, (m, pos, all) => {
    const [g, k] = m.split(',');
    const n = parseInt(g, 10);
    let w = wort(n);
    if (k) w += ' Komma ' + [...k].map(c => E[+c]).join(' ');
    else if (n === 1) { const nach = all.slice(pos + m.length).match(/^\s+([A-Za-zÄÖÜäöüß]+)/); if (nach && nach[1] !== 'Komma' && nach[1] !== 'bis' && nach[1] !== 'mal') w = WEIBLICH.test(nach[1]) ? 'eine' : 'ein'; }
    return w;
  });
  return t.replace(/\s+/g, ' ').trim();
}

/* ---------- Speicher: Dateien einmal laden, dann offline ---------- */
async function imSpeicher(url) { if (!window.caches) return false; try { return !!(await (await caches.open(CACHE)).match(url)); } catch (e) { return false; } }
async function datei(url, fortschritt) {
  const c = window.caches ? await caches.open(CACHE).catch(() => null) : null;
  const hit = c && await c.match(url);
  if (hit) return hit.arrayBuffer();
  if (!navigator.onLine) throw new Error('Ohne Netz noch nicht geladen');
  const r = await fetch(url);
  if (!r.ok) throw new Error('Download fehlgeschlagen (' + r.status + ')');
  const total = +(r.headers.get('Content-Length') || 0), teile = []; let geladen = 0;
  const rd = r.body && r.body.getReader();
  if (rd) { for (;;) { const {done, value} = await rd.read(); if (done) break; teile.push(value); geladen += value.length; fortschritt && fortschritt(geladen, total); } }
  const blob = rd ? new Blob(teile) : await r.blob();
  if (c) await c.put(url, new Response(blob, {headers: {'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream'}}));
  return blob.arrayBuffer();
}
async function skript(url, name) {
  if (window[name]) return;
  const code = new TextDecoder().decode(await datei(url));
  await new Promise((ok, err) => { const s = document.createElement('script'); s.src = URL.createObjectURL(new Blob([code], {type: 'text/javascript'})); s.onload = ok; s.onerror = () => err(new Error('Skript ' + name + ' lädt nicht')); document.head.appendChild(s); });
}

/* ---------- Ton abspielen (Kopfhörer, auch bei Stumm-Schalter) ---------- */
let ctx = null, quellen = [];
function ton() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'play-and-record') navigator.audioSession.type = 'playback'; } catch (e) {}
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume();
  return ctx;
}

/* ---------- Piper ---------- */
let basis = null, aktiv = {id: null, sess: null, cfg: null};
let ortBereit = null;
function ladeOrt(fp) {   // Rechenmotor fürs Handy, auch vom Ohr (Schritt 6) genutzt
  return ortBereit ||= (async () => {
    await skript(BASIS['ort-js'], 'ort');
    const ow = await datei(BASIS['ort-wasm'], fp);
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
    ort.env.wasm.wasmPaths = {'ort-wasm-simd.wasm': URL.createObjectURL(new Blob([ow], {type: 'application/wasm'}))};
    return ort;
  })().catch(e => { ortBereit = null; throw e; });
}
async function ladeBasis(fortschritt) {
  if (basis) return basis;
  let summe = {};
  const fp = k => (l, t) => { summe[k] = [l, t]; let L = 0; for (const v of Object.values(summe)) L += v[0]; fortschritt && fortschritt(L, BASIS_MB * 1048576); };
  await skript(BASIS['ph-js'], 'createPiperPhonemize');
  const [, pw, pd] = await Promise.all([ladeOrt(fp('a')), datei(BASIS['ph-wasm'], fp('b')), datei(BASIS['ph-data'], fp('c'))]);
  basis = {pw, pd};
  return basis;
}
async function ladePiper(st, fortschritt) {
  if (aktiv.id === st.id) return aktiv;
  await ladeBasis(fortschritt && ((l) => fortschritt(l, (BASIS_MB + st.mb) * 1048576)));
  const cfg = JSON.parse(new TextDecoder().decode(await datei(HF + st.pfad + '.json')));
  const modell = await datei(HF + st.pfad, fortschritt && ((l) => fortschritt(BASIS_MB * 1048576 + l, (BASIS_MB + st.mb) * 1048576)));
  if (aktiv.sess) { try { await aktiv.sess.release(); } catch (e) {} }
  aktiv = {id: null, sess: null, cfg: null};
  const sess = await ort.InferenceSession.create(modell, {executionProviders: ['wasm']});
  aktiv = {id: st.id, sess, cfg};
  return aktiv;
}
function lautschrift(text, sprache) {
  return new Promise(async (ok, err) => {
    const zeit = setTimeout(() => err(new Error('Lautschrift hängt')), 15000);
    try {
      const m = await createPiperPhonemize({
        print: d => { try { const j = JSON.parse(d); clearTimeout(zeit); ok(j.phoneme_ids); } catch (e) {} },
        printErr: d => console.warn('[Lautschrift]', d),
        wasmBinary: basis.pw,
        getPreloadedPackage: () => basis.pd.slice(0),
        locateFile: u => u
      });
      m.callMain(['-l', sprache, '--input', JSON.stringify([{text}]), '--espeak_data', '/espeak-ng-data']);
    } catch (e) { clearTimeout(zeit); err(e); }
  });
}
async function piperSatz(text, tempo) {
  const {sess, cfg} = aktiv, inf = cfg.inference || {};
  const ids = await lautschrift(text, (cfg.espeak && cfg.espeak.voice) || 'de');
  const feeds = {
    input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]),
    scales: new ort.Tensor('float32', Float32Array.from([inf.noise_scale ?? 0.667, (inf.length_scale ?? 1) / (tempo || 1), inf.noise_w ?? 0.8]), [3])
  };
  if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]), [1]);
  const out = await sess.run(feeds);
  return out.output.data;
}
const saetze = t => (t.match(/[^.!?…]+[.!?…]*/g) || [t]).map(s => s.trim()).filter(Boolean);

/* ---------- iPhone-Stimme ---------- */
function iphoneStimmen() { return ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^de/i.test(v.lang)) : []; }
function besteIphone(name) {
  const l = iphoneStimmen(); if (!l.length) return null;
  return l.find(v => v.name === name) || l.find(v => /premium|erweitert|enhanced/i.test(v.name)) || l.find(v => /anna/i.test(v.name)) || l[0];
}
function iphoneSprich(text, tempo, name) {
  return new Promise((ok, err) => {
    if (!('speechSynthesis' in window)) return err(new Error('Keine eingebaute Stimme'));
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), v = besteIphone(name);
    u.lang = 'de-DE'; if (v) u.voice = v; u.rate = Math.max(0.5, Math.min(1.6, tempo || 1));
    u.onend = () => ok(); u.onerror = e => (e.error === 'interrupted' || e.error === 'canceled') ? ok() : err(new Error(e.error));
    speechSynthesis.speak(u);
  });
}

/* ---------- Wahl merken (gleiches Gedächtnis wie Schritt 3) ---------- */
function db() {
  return new Promise((ok, err) => {
    if (!window.indexedDB) return err(new Error('kein IndexedDB'));
    const r = indexedDB.open('fitness-gedaechtnis', 1);
    r.onupgradeneeded = () => { const d = r.result;
      d.createObjectStore('eintraege', {keyPath: 'id'}).createIndex('fach', 'fach');
      d.createObjectStore('verlauf', {keyPath: 'vid', autoIncrement: true});
      d.createObjectStore('meta', {keyPath: 'k'}); };
    r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error);
  });
}
const STANDARD = {id: 'thorsten', tempo: 1, iphoneName: ''};
async function wahl(neu) {
  try {
    const d = await db();
    if (neu === undefined) return await new Promise(ok => { const q = d.transaction('meta').objectStore('meta').get('stimme'); q.onsuccess = () => ok({...STANDARD, ...(q.result ? q.result.v : {})}); q.onerror = () => ok({...STANDARD}); });
    const v = {...(await wahl()), ...neu, geaendert: new Date().toISOString()};
    await new Promise((ok, err) => { const t = d.transaction('meta', 'readwrite'); t.objectStore('meta').put({k: 'stimme', v}); t.oncomplete = ok; t.onerror = () => err(t.error); });
    return v;
  } catch (e) { return {...STANDARD, ...(neu || {})}; }
}

/* ---------- Sprechen ---------- */
let lauf = 0;
function stop() { lauf++; quellen.forEach(s => { try { s.stop(); } catch (e) {} }); quellen = []; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
async function sprich(text, opt = {}) {
  const w = await wahl(), id = opt.stimme || w.id, tempo = opt.tempo || w.tempo || 1;
  const st = STIMMEN.find(s => s.id === id) || STIMMEN[0];
  const gesprochen = normalisiere(text), t0 = performance.now();
  stop(); const meinLauf = lauf;
  if (st.art === 'iphone') { await iphoneSprich(gesprochen, tempo, opt.iphoneName ?? w.iphoneName); return {stimme: st.id, text: gesprochen, ersteAntwortMs: Math.round(performance.now() - t0)}; }
  try {
    const a = ton();
    await ladePiper(st, opt.fortschritt);
    const sr = aktiv.cfg.audio.sample_rate; let start = 0, erste = null, ende = Promise.resolve();
    for (const s of saetze(gesprochen)) {
      if (meinLauf !== lauf) break;
      const pcm = await piperSatz(s, tempo);
      if (meinLauf !== lauf) break;
      if (erste === null) erste = Math.round(performance.now() - t0);
      const buf = a.createBuffer(1, pcm.length, sr); buf.copyToChannel(pcm, 0);
      const q = a.createBufferSource(); q.buffer = buf; q.connect(a.destination);
      start = Math.max(start, a.currentTime + 0.05); q.start(start); start += buf.duration + 0.18;
      quellen.push(q); ende = new Promise(ok => q.onended = () => { quellen = quellen.filter(x => x !== q); ok(); });
    }
    await ende;
    return {stimme: st.id, text: gesprochen, ersteAntwortMs: erste};
  } catch (e) {
    console.error('[Stimme] Piper streikt, iPhone-Stimme springt ein:', e);
    if (opt.ohneErsatz) throw e;
    try { await iphoneSprich(gesprochen, tempo, w.iphoneName); } catch (e2) { throw e; }
    return {stimme: 'iphone', ersatz: true, fehler: e.message, text: gesprochen, ersteAntwortMs: Math.round(performance.now() - t0)};
  }
}
async function offlineBereit(id) {
  const st = STIMMEN.find(s => s.id === id); if (!st) return false;
  if (st.art === 'iphone') return true;
  for (const u of [...Object.values(BASIS), HF + st.pfad, HF + st.pfad + '.json']) if (!(await imSpeicher(u))) return false;
  return true;
}

window.Stimme = {STIMMEN, normalisiere, aussprache: {liste: ausspracheListe, setzen: ausspracheSetzen, standard: AUSSPRACHE_STANDARD}, sprich, stop, wahl, offlineBereit, iphoneStimmen, besteIphone, ton, ladeOrt, datei, imSpeicher, spricht: () => quellen.length > 0 || ('speechSynthesis' in window && speechSynthesis.speaking)};
})();
