/* Ohr des Trainers (Schritt 6)
   - Türsteher (Silero VAD) im Handy: merkt, wann du sprichst. Nur diese Stücke werden verschriftet.
   - Ohr mit Netz: Whisper über Groq (gratis, dein eigener Schlüssel, bleibt nur auf dem Handy).
   - Ohr ohne Netz: kleines Whisper im Handy (einmal laden).
   - Solange der Trainer spricht, hört das Ohr nicht zu.
   - Zahlen werden mit festen Regeln aus dem Text geholt (keine KI). Braucht stimme.js. */
(() => {
const CDN = 'https://cdn.jsdelivr.net/npm/';
const VAD_URL = CDN + '@ricky0123/vad-web@0.0.31/dist/silero_vad_v5.onnx';
const TF_URL = CDN + '@huggingface/transformers@4.3.2/dist/transformers.min.js';
const HANDY_MODELL = 'onnx-community/whisper-base';
const GROQ = 'https://api.groq.com/openai/v1/';
const PROMPT = 'Training im Fitnessstudio. Bankdrücken, Kniebeuge, Latzug, Rudern am Kabel, Schulterdrücken, Kreuzheben, Beinpresse, Beinbeuger, Bizepscurls, Trizeps, Seitheben, Face Pulls, Hip Thrust, Plank. 12 Wiederholungen, 80 Kilo, Satz 3, leicht, mittel, schwer, Pause.';

/* ---------- Schlüssel im Gedächtnis (nur auf diesem Handy) ---------- */
function db() {
  return new Promise((ok, err) => {
    const r = indexedDB.open('fitness-gedaechtnis', 1);
    r.onupgradeneeded = () => { const d = r.result;
      d.createObjectStore('eintraege', {keyPath: 'id'}).createIndex('fach', 'fach');
      d.createObjectStore('verlauf', {keyPath: 'vid', autoIncrement: true});
      d.createObjectStore('meta', {keyPath: 'k'}); };
    r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error);
  });
}
async function meta(k, v) {
  const d = await db();
  if (v === undefined) return new Promise(ok => { const q = d.transaction('meta').objectStore('meta').get(k); q.onsuccess = () => ok(q.result ? q.result.v : undefined); q.onerror = () => ok(undefined); });
  return new Promise((ok, err) => { const t = d.transaction('meta', 'readwrite'); t.objectStore('meta').put({k, v}); t.oncomplete = ok; t.onerror = () => err(t.error); });
}
let schluesselCache;
async function schluessel(neu) {
  if (neu === undefined) { if (schluesselCache === undefined) schluesselCache = (await meta('groq-schluessel')) || ''; return schluesselCache; }
  schluesselCache = String(neu || '').trim(); await meta('groq-schluessel', schluesselCache); return schluesselCache;
}
async function pruefeSchluessel(k) {
  const r = await fetch(GROQ + 'models', {headers: {Authorization: 'Bearer ' + k}});
  if (r.status === 401) return {ok: false, grund: 'Schlüssel ungültig'};
  if (!r.ok) return {ok: false, grund: 'Groq antwortet mit Fehler ' + r.status};
  const j = await r.json();
  return {ok: true, whisper: !!(j.data || []).find(m => m.id === 'whisper-large-v3-turbo')};
}

/* ---------- Ton in WAV verpacken ---------- */
function wav(f32) {
  const v = new DataView(new ArrayBuffer(44 + f32.length * 2)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); v.setUint32(4, 36 + f32.length * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, f32.length * 2, true);
  for (let i = 0; i < f32.length; i++) { const x = Math.max(-1, Math.min(1, f32[i])); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
  return new Blob([v.buffer], {type: 'audio/wav'});
}

/* ---------- Whisper: Groq oder Handy ---------- */
const HALLU = /^(untertitel|vielen dank( für(s| das) zuschauen)?|danke( schön)?|tschüss|bis zum nächsten mal|copyright|swr|zdf|amara|\.+|\s*)[.!]?$/i;
async function groq(audio) {
  const k = await schluessel(); if (!k) throw new Error('kein Schlüssel');
  const fd = new FormData();
  fd.append('file', wav(audio), 'satz.wav'); fd.append('model', 'whisper-large-v3-turbo'); fd.append('language', 'de');
  fd.append('temperature', '0'); fd.append('response_format', 'json'); fd.append('prompt', PROMPT);
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), 10000);
  try {
    const r = await fetch(GROQ + 'audio/transcriptions', {method: 'POST', headers: {Authorization: 'Bearer ' + k}, body: fd, signal: ab.signal});
    if (r.status === 401) { const e = new Error('Groq-Schlüssel ungültig'); e.fest = true; throw e; }
    if (r.status === 429) throw new Error('Groq-Tageskontingent erreicht');
    if (!r.ok) throw new Error('Groq-Fehler ' + r.status);
    return (await r.json()).text || '';
  } finally { clearTimeout(t); }
}
let asr = null, asrLaedt = null;
function handyGeladen() { try { return localStorage.getItem('ohr-handy') === '1'; } catch (e) { return false; } }
function ladeHandy(fortschritt) {
  return asrLaedt ||= (async () => {
    const T = await import(TF_URL);
    T.env.allowLocalModels = false; T.env.useBrowserCache = true;
    const dateien = {};
    asr = await T.pipeline('automatic-speech-recognition', HANDY_MODELL, {dtype: 'q8', device: 'wasm',
      progress_callback: p => { if (p.status === 'progress' && p.total) { dateien[p.file] = [p.loaded, p.total]; let l = 0, t = 0; for (const [a, b] of Object.values(dateien)) { l += a; t += b; } fortschritt && fortschritt(l, t); } }});
    try { localStorage.setItem('ohr-handy', '1'); } catch (e) {}
    return asr;
  })().catch(e => { asrLaedt = null; throw e; });
}
async function handy(audio) {
  if (!asr) { if (!handyGeladen() && !navigator.onLine) throw new Error('Handy-Ohr noch nicht geladen'); await ladeHandy(); }
  const out = await asr(audio, {language: 'german', task: 'transcribe'});
  return out.text || '';
}
async function verschrifte(audio, opt = {}) {
  const t0 = performance.now(); let text, quelle, hinweis = '';
  const k = await schluessel();
  if (!opt.nurHandy && k && navigator.onLine) {
    try { text = await groq(audio); quelle = 'Groq'; }
    catch (e) { if (e.fest || !(asr || handyGeladen())) throw e; hinweis = e.message + ' → Handy-Ohr'; }
  }
  if (text === undefined) { text = await handy(audio); quelle = 'Handy'; }
  text = text.trim();
  return {text: HALLU.test(text) ? '' : text, roh: text, quelle, hinweis, ms: Math.round(performance.now() - t0), sek: +(audio.length / 16000).toFixed(1)};
}

/* ---------- Zahlen aus dem Gesagten holen (feste Regeln) ---------- */
const EW = {null: 0, ein: 1, eins: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19};
const ZW = {zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90};
function wortZahl(w) {
  w = w.toLowerCase();
  if (w in EW) return EW[w]; if (w in ZW) return ZW[w];
  let n = 0;
  const h = w.match(/^(.*?)hundert(.*)$/);
  if (h) { const a = h[1] ? wortZahl(h[1]) : 1; if (a === null) return null; n = a * 100; w = h[2]; if (!w) return n; }
  if (w in EW) return n + EW[w]; if (w in ZW) return n + ZW[w];
  const u = w.match(/^(.+?)und(.+)$/);
  if (u && u[1] in EW && u[2] in ZW) return n + EW[u[1]] + ZW[u[2]];
  return null;
}
function zahlen(text) {
  const t = String(text).replace(/[A-Za-zÄÖÜäöüß]+/g, w => { const n = wortZahl(w); return n === null ? w : String(n); }).replace(/(\d),(\d)/g, '$1.$2');
  const r = {};
  let m = t.match(/(\d+)\s*(?:Wiederholung\w*|Wdh\w*|Reps?\b|mal\b)/i); if (m) r.wdh = +m[1];
  m = t.match(/(\d+(?:\.\d+)?)\s*(?:kg\b|Kilo\w*)/i); if (m) r.kg = +m[1];
  m = t.match(/Satz\s*(?:Nummer\s*)?(\d+)/i); if (m) r.satz = +m[1];
  if (/schmerz|tut weh|zieht\b|stechen/i.test(t)) r.schmerz = true;
  if (/\b(schwer|hart|anstrengend|limit|nichts mehr)/i.test(t)) r.gefuehl = 'schwer';
  else if (/\b(mittel|okay|ok|ging so|passt)/i.test(t)) r.gefuehl = 'mittel';
  else if (/\b(leicht|locker|einfach)/i.test(t)) r.gefuehl = 'leicht';
  if (r.wdh !== undefined && r.wdh > 50) r.frage = (r.wdh % 10 === 0 && r.wdh / 10 >= 1 && r.wdh / 10 <= 50) ? `Du hast ${r.wdh} Wiederholungen gesagt. Meinst du ${r.wdh / 10}?` : `${r.wdh} Wiederholungen? Wie viele waren es genau?`;
  else if (r.kg !== undefined && r.kg > 400) r.frage = `${r.kg} Kilo? Wie viel war es genau?`;
  return r;
}

/* ---------- Mikrofon + Türsteher ---------- */
const WORKLET = `class R extends AudioWorkletProcessor{constructor(){super();this.r=sampleRate/16000;this.p=0;this.a=0;this.c=0;this.b=new Float32Array(512);this.n=0}
process(i){const x=i[0]&&i[0][0];if(!x)return true;for(let k=0;k<x.length;k++){this.a+=x[k];this.c++;this.p+=1;if(this.p>=this.r){this.p-=this.r;this.b[this.n++]=this.a/this.c;this.a=0;this.c=0;if(this.n===512){this.port.postMessage(this.b.slice(0));this.n=0}}}return true}}
registerProcessor('ohr-r',R);`;
let mic = null, vad = null, kette = Promise.resolve(), pause = false, cb = {}, wakeLock = null;
let zustand = {spricht: false, seg: [], ring: [], sprechFrames: 0, stille: 0, ruhigBis: 0};
const NEU = () => ({spricht: false, seg: [], ring: [], sprechFrames: 0, stille: 0, ruhigBis: zustand.ruhigBis});
async function ladeVad() {
  if (vad) return vad;
  const ort = await Stimme.ladeOrt();
  const sess = await ort.InferenceSession.create(await Stimme.datei(VAD_URL), {executionProviders: ['wasm']});
  vad = {sess, state: new Float32Array(256), sr: new ort.Tensor('int64', BigInt64Array.from([16000n]), [])};
  return vad;
}
async function vadProb(f) {
  const r = await vad.sess.run({input: new ort.Tensor('float32', f, [1, 512]), state: new ort.Tensor('float32', vad.state, [2, 1, 128]), sr: vad.sr});
  vad.state = r.stateN.data.slice(0);
  return r.output.data[0];
}
async function frame(f) {
  let e = 0; for (const x of f) e += x * x; cb.pegel && cb.pegel(Math.sqrt(e / f.length));
  const ruhig = pause || (window.Stimme && Stimme.spricht()) || performance.now() < zustand.ruhigBis;
  if (ruhig) { if (zustand.spricht || zustand.ring.length) { zustand = NEU(); vad.state.fill(0); } if (window.Stimme && Stimme.spricht()) zustand.ruhigBis = performance.now() + 400; return; }
  const p = await vadProb(f), z = zustand;
  if (!z.spricht) {
    z.ring.push(f); if (z.ring.length > 10) z.ring.shift();
    if (p > 0.5) { z.spricht = true; z.seg = z.ring.slice(); z.sprechFrames = 1; z.stille = 0; cb.status && cb.status('spricht'); }
    return;
  }
  z.seg.push(f);
  if (p > 0.5) { z.sprechFrames++; z.stille = 0; } else if (p < 0.35) z.stille++;
  if (z.stille >= 22 || z.seg.length >= 625) {
    const seg = z.seg, genug = z.sprechFrames >= 8;
    zustand = NEU();
    if (!genug) { cb.status && cb.status('lauscht'); return; }
    const audio = new Float32Array(seg.length * 512); seg.forEach((s, i) => audio.set(s, i * 512));
    cb.status && cb.status('versteht');
    verschrifte(audio, {nurHandy: cb.nurHandy && cb.nurHandy()}).then(r => { cb.text && cb.text({...r, zahlen: zahlen(r.text)}); }, err => cb.fehler && cb.fehler(err)).finally(() => cb.status && cb.status('lauscht'));
  }
}
async function wach() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
function sichtbar() { if (mic && document.visibilityState === 'visible') wach(); }
async function start(callbacks = {}) {
  if (mic) return;
  cb = callbacks; zustand = NEU();
  cb.status && cb.status('startet');
  await ladeVad();
  try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {}
  const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1}});
  let ctx; try { ctx = new AudioContext({sampleRate: 16000}); } catch (e) { ctx = new AudioContext(); }
  await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], {type: 'text/javascript'})));
  const src = ctx.createMediaStreamSource(stream), node = new AudioWorkletNode(ctx, 'ohr-r'), still = ctx.createGain();
  still.gain.value = 0; src.connect(node); node.connect(still); still.connect(ctx.destination);
  node.port.onmessage = ev => { kette = kette.then(() => frame(ev.data)).catch(err => console.error('[Ohr]', err)); };
  if (ctx.state !== 'running') await ctx.resume();
  mic = {stream, ctx, node};
  await wach(); document.addEventListener('visibilitychange', sichtbar);
  cb.status && cb.status('lauscht');
}
function stop() {
  if (!mic) return;
  mic.node.port.onmessage = null; mic.stream.getTracks().forEach(t => t.stop()); mic.ctx.close();
  mic = null; zustand = NEU();
  try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {}
  if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  document.removeEventListener('visibilitychange', sichtbar);
  cb.status && cb.status('aus');
}
function pausiere(an) { pause = !!an; if (!an) zustand.ruhigBis = performance.now() + 300; }

window.Ohr = {start, stop, pausiere, laeuft: () => !!mic, schluessel, pruefeSchluessel, verschrifte, zahlen, ladeHandy, handyGeladen, handyBereit: () => !!asr};
})();
