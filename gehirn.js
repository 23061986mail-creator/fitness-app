/* Gehirn des Trainers (Schritt 7)
   - Großes Sprachmodell bei Groq, angefragt über deinen Vermittler bei Cloudflare (Schlüssel liegt dort).
   - Fällt ein Modell aus, springt das zweite ein.
   - Zahlen-Wächter für Antworten: Jede Zahl, die der Trainer sagen will, muss in den Daten stehen
     oder von dir gesagt worden sein. Sonst wird neu gefragt bzw. der Satz gestrichen. */
(() => {
const VERMITTLER = 'https://fitness-vermittler.23061986mail.workers.dev';
const MODELLE = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
function modelle() { try { const m = localStorage.getItem('gehirn-modell'); if (m) return [m, ...MODELLE.filter(x => x !== m)]; } catch (e) {} return MODELLE; }

/* ---------- Zahlwörter in Ziffern (feste Regeln) ---------- */
const EW = {null: 0, eins: 1, ein: 1, eine: 1, einen: 1, einer: 1, einem: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19};
const ZW = {zwanzig: 20, dreißig: 30, vierzig: 40, fünfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90};
const ORD = {erste: 1, ersten: 1, zweite: 2, zweiten: 2, dritte: 3, dritten: 3, vierte: 4, vierten: 4, fünfte: 5, fünften: 5, sechste: 6, sechsten: 6, siebte: 7, siebten: 7, achte: 8, achten: 8, neunte: 9, neunten: 9, zehnte: 10, zehnten: 10, letzte: null};
const ARTIKEL = new Set(['ein', 'eine', 'einen', 'einer', 'einem']);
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
// mitArtikel=false: "ein/eine" bleiben Wörter (in Trainer-Antworten sind sie meist Artikel)
function ziffern(text, mitArtikel = true) {
  return String(text || '').replace(/[A-Za-zÄÖÜäöüß]+/g, w => {
    const k = w.toLowerCase();
    if (!mitArtikel && ARTIKEL.has(k)) return w;
    if (k in ORD && ORD[k] !== null) return String(ORD[k]);
    const n = wortZahl(w); return n === null ? w : String(n);
  }).replace(/(\d),(\d)/g, '$1.$2');
}
function zahlenIn(text, mitArtikel = true) {
  return (ziffern(text, mitArtikel).match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

/* ---------- Anfrage an das Sprachmodell ---------- */
async function frage(messages, opt = {}) {
  let letzter = null;
  for (const modell of (opt._nur ? [opt._nur] : modelle())) {
    const body = {model: modell, messages, temperature: 0.5, max_tokens: 900};
    if (opt.tools) { body.tools = opt.tools; body.tool_choice = opt.toolChoice || 'auto'; }
    if (modell.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low';
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), 12000), t0 = performance.now();
    try {
      const r = await fetch(VERMITTLER + '/groq/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: ab.signal});
      if (r.status === 429 && !opt._nochmal) { const w = parseFloat(r.headers.get('retry-after') || '2'); if (w <= 4) { clearTimeout(t); await new Promise(ok => setTimeout(ok, w * 1000 + 200)); const r2 = await frage(messages, {...opt, _nochmal: true, _nur: modell}).catch(e => null); if (r2) return r2; } }
      if (!r.ok) { let m = ''; try { const j = await r.json(); m = j.error && (j.error.message || j.error); } catch (e) {} letzter = new Error((r.status === 429 ? 'Groq-Kontingent gerade erreicht' : 'Groq-Fehler ' + r.status) + (m ? ': ' + m : '')); continue; }
      const j = await r.json(), msg = j.choices && j.choices[0] && j.choices[0].message;
      if (!msg) { letzter = new Error('Leere Antwort'); continue; }
      return {msg, modell, ms: Math.round(performance.now() - t0)};
    } catch (e) {
      letzter = e.name === 'AbortError' ? new Error('Gehirn antwortet nicht (Zeit abgelaufen)') : new Error(navigator.onLine ? 'Vermittler nicht erreichbar' : 'Kein Netz');
      letzter.netz = true;
      if (!navigator.onLine) break;
    } finally { clearTimeout(t); }
  }
  throw letzter || new Error('Gehirn nicht erreichbar');
}

/* ---------- Zahlen-Wächter für Antworten ---------- */
function fremdeZahlen(text, erlaubt) {
  return zahlenIn(text, false).filter(n => !erlaubt.has(n));
}
function ohneFremdeSaetze(text, erlaubt) {
  const s = String(text).split(/(?<=[.!?])\s+/).filter(x => !fremdeZahlen(x, erlaubt).length);
  return s.join(' ').trim();
}
// Antwort holen; enthält sie Zahlen ohne Quelle: einmal neu fragen, sonst diese Sätze streichen.
async function antwort(messages, erlaubt, opt = {}) {
  let r = await window.Gehirn.frage(messages, opt);
  if (r.msg.tool_calls && r.msg.tool_calls.length) return {...r, wächter: null};
  let text = (r.msg.content || '').trim(), fremd = fremdeZahlen(text, erlaubt), wächter = null;
  if (fremd.length) {
    wächter = 'Zahl ohne Quelle: ' + fremd.join(', ');
    const r2 = await window.Gehirn.frage([...messages, {role: 'assistant', content: text}, {role: 'user', content: `[System] Die Zahl(en) ${fremd.join(', ')} stehen nicht in den Daten und wurden nicht von Kenan gesagt. Formuliere deine Antwort ohne diese Zahlen neu.`}], {...opt, tools: undefined});
    const t2 = (r2.msg.content || '').trim();
    if (!fremdeZahlen(t2, erlaubt).length) { text = t2; wächter += ' → neu formuliert'; }
    else { text = ohneFremdeSaetze(t2, erlaubt) || 'Alles klar.'; wächter += ' → Satz gestrichen'; }
    r = {...r2, ms: r.ms + r2.ms};
  }
  return {...r, text, wächter};
}
/* ---------- Im Internet nachschlagen (Groq-Browsersuche von gpt-oss-120b) ----------
   Zahlen in der Antwort müssen in den gefundenen Seiten stehen, sonst werden diese Sätze gestrichen. */
async function recherche(frage, hintergrund) {
  const t0 = performance.now(), ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000);
  try {
    const r = await fetch(VERMITTLER + '/groq/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: ab.signal, body: JSON.stringify({
      model: 'openai/gpt-oss-120b', reasoning_effort: 'low', max_tokens: 1500, temperature: 0.3, tools: [{type: 'browser_search'}],
      messages: [{role: 'system', content: 'Du bist ein Fitness- und Ernährungstrainer. Suche im Internet nach verlässlichen Quellen (Fachgesellschaften, Behörden, Studien-Übersichten). Antworte auf Deutsch in höchstens 2 kurzen Sätzen, die vorgelesen werden: keine Listen, keine Klammern, keine Links, keine Formeln oder Einheitenkürzel wie kg-1 (sag z. B. "Gramm pro Kilo Körpergewicht"), Zahlen als Ziffern. Stelle keine Diagnosen. Beende die Antwort mit "Quelle: " und dem Namen der Organisation oder Website.' + (hintergrund ? '\nHintergrund zu Kenan: ' + hintergrund : '')}, {role: 'user', content: frage}]})});
    if (!r.ok) throw new Error(r.status === 429 ? 'Groq-Kontingent gerade erreicht' : 'Suche nicht möglich (' + r.status + ')');
    const m = (await r.json()).choices[0].message;
    const gefunden = (m.executed_tools || []).map(x => x.output || '').join(' ');
    let text = String(m.content || '').replace(/【[^】]*】/g, '').replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
    const erlaubt = new Set([0, 1, 2, ...zahlenIn(gefunden), ...zahlenIn(frage)]);
    let wächter = null;
    if (fremdeZahlen(text, erlaubt).length) { wächter = 'Zahl nicht in den Quellen: ' + fremdeZahlen(text, erlaubt).join(', ') + ' → Satz gestrichen'; text = ohneFremdeSaetze(text, erlaubt); }
    if (!text) text = 'Dazu habe ich gerade keine verlässliche Antwort gefunden.';
    return {text, wächter, gesucht: !!gefunden, ms: Math.round(performance.now() - t0)};
  } catch (e) { if (e.name === 'AbortError') throw new Error('Suche dauert zu lange'); throw e; }
  finally { clearTimeout(t); }
}
async function status() {
  try { const r = await fetch(VERMITTLER + '/status', {cache: 'no-store'}); const j = await r.json(); return !!(j.ok && j.groq); } catch (e) { return false; }
}

window.Gehirn = {frage, antwort, recherche, status, ziffern, zahlenIn, fremdeZahlen, MODELLE};
})();
