/* Gehirn des Trainers (Schritt 7)
   - Gespräch: Google Gemini (Gratis-Stufe) über deinen Vermittler bei Cloudflare, Reserve: Groq (gpt-oss).
   - Internetsuche: Groq-Browsersuche liefert Fakten mit Quelle; das Gespräch formuliert daraus die Antwort.
   - Zahlen-Wächter für Antworten: Jede Zahl muss in den Daten, im Rechner-Ergebnis, in den gefundenen Quellen
     oder in deinen Worten stehen. Sonst wird einmal neu gefragt, danach werden nur diese Sätze gestrichen.
   Die Schlüssel liegen als Geheimnisse im Vermittler (GROQ_KEY, GEMINI_KEY), nie im Handy. */
(() => {
const VERMITTLER = 'https://fitness-vermittler.23061986mail.workers.dev';
const GEHIRNE = [
  {name: 'gemini', weg: '/gemini/chat/completions', modell: 'gemini-3.8-flash', extra: {reasoning_effort: 'low'}, zeit: 9000},
  {name: 'groq', weg: '/groq/chat/completions', modell: 'openai/gpt-oss-120b', extra: {reasoning_effort: 'low'}},
  {name: 'groq', weg: '/groq/chat/completions', modell: 'openai/gpt-oss-20b', extra: {reasoning_effort: 'low'}},
  {name: 'groq', weg: '/groq/chat/completions', modell: 'qwen/qwen3.8-27b', extra: {reasoning_effort: 'none'}}
];
// Ist ein Gehirn überlastet (z. B. Gemini gratis: "high demand"), wird es 3 Minuten übersprungen.
// Meldet Groq "Kontingent erreicht" (429), wird nur dieses Modell kurz übersprungen (Wartezeit laut Groq, 20–60 Sek.).
const gesperrt = {};
function gehirne() {
  let l = GEHIRNE.filter(g => !(gesperrt[g.modell] > Date.now()));
  if (!l.length) l = GEHIRNE.slice(1);
  try { const m = localStorage.getItem('gehirn-modell'); if (m) { const i = l.findIndex(g => g.modell === m); if (i > 0) l = [l[i], ...l.filter((_, j) => j !== i)]; } } catch (e) {}
  return l;
}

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
  }).replace(/(\d)\.(\d{3})(?![\d,.])/g, '$1$2').replace(/(\d),(\d)/g, '$1.$2');
}
function zahlenIn(text, mitArtikel = true) {
  return (ziffern(text, mitArtikel).match(/\d+(?:\.\d+)?/g) || []).map(Number);
}

/* ---------- Anfrage an ein Sprachmodell ---------- */
async function frage(messages, opt = {}) {
  let letzter = null;
  const liste = opt._nur ? [opt._nur] : gehirne();
  for (const g of liste) {
    const body = {model: g.modell, messages, temperature: 0.6, max_tokens: 800, ...g.extra};
    if (opt.tools) { body.tools = opt.tools; body.tool_choice = 'auto'; }
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), g.zeit || 15000), t0 = performance.now();
    try {
      const r = await fetch(VERMITTLER + g.weg, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal: ab.signal});
      if (r.status === 429 && !opt._nochmal) { const w = parseFloat(r.headers.get('retry-after') || '2'); if (w <= 4) { clearTimeout(t); await new Promise(ok => setTimeout(ok, w * 1000 + 200)); const r2 = await frage(messages, {...opt, _nochmal: true, _nur: g}).catch(e => null); if (r2) return r2; } }
      if (r.status === 429 && g.name === 'groq') { const w = parseFloat(r.headers.get('retry-after') || '30'); gesperrt[g.modell] = Date.now() + Math.min(60, Math.max(20, w || 30)) * 1000; }
      if (!r.ok && (r.status === 503 || r.status === 429 || r.status >= 500) && g.name === 'gemini') gesperrt[g.modell] = Date.now() + 180000;
      if (!r.ok) { let m = ''; try { const j = await r.json(); const e = Array.isArray(j) ? j[0] && j[0].error : j.error; m = e && (e.message || e); } catch (e) {} letzter = new Error(`${g.name}: ${r.status === 429 ? 'Kontingent gerade erreicht' : 'Fehler ' + r.status}${m ? ' – ' + String(m).slice(0, 120) : ''}`); continue; }
      const j = await r.json(), msg = j.choices && j.choices[0] && j.choices[0].message;
      if (!msg || (!msg.content && !(msg.tool_calls && msg.tool_calls.length))) { letzter = new Error(g.name + ': leere Antwort'); continue; }
      return {msg, modell: g.modell, ms: Math.round(performance.now() - t0)};
    } catch (e) {
      if (e.name === 'AbortError' && g.name === 'gemini') gesperrt[g.modell] = Date.now() + 180000;
      letzter = e.name === 'AbortError' ? new Error(g.name + ': antwortet nicht (Zeit abgelaufen)') : new Error(navigator.onLine ? 'Vermittler nicht erreichbar' : 'Kein Netz');
      letzter.netz = !navigator.onLine || e.name !== 'AbortError';
      if (!navigator.onLine) break;
    } finally { clearTimeout(t); }
  }
  throw letzter || new Error('Gehirn nicht erreichbar');
}

/* ---------- Rechnungen direkt in der Antwort ----------
   Das Gehirn schreibt z. B. "Dir fehlen noch [[145 - 90]] g, also etwa [[(145 - 90) / 30]] Shakes."
   Die App rechnet exakt und setzt das Ergebnis ein. So braucht eine Rechnung keine extra Anfrage. */
// Schreibt das Gehirn hinter die Klammer selbst ein Ergebnis ("[[55/30]] = 1.833"), wird das gestrichen.
const RECHNUNG = /\[\[\s*(?:rechne\w*\s*:?\s*)?([^\]]{1,120}?)\s*\]\](?:\s*(?:=|≈)\s*\d+(?:[.,]\d+)?(?:\.\.\.|…)?)?/gi;
function rechneEin(text) {
  const ergebnisse = [], operanden = [], fehler = [];
  const neu = String(text || '').replace(RECHNUNG, (m, a) => {
    const x = window.Rechenkern ? Rechenkern.rechne(a) : null;
    if (x === null) { fehler.push(a); return a; }
    ergebnisse.push(x); operanden.push(...zahlenIn(a));
    return String(x).replace('.', ',');
  });
  return {text: neu, ergebnisse, operanden, fehler};
}

/* ---------- Zahlen-Wächter für Antworten ---------- */
// Kleine ganze Zahlen bis 10 (z. B. "3 Mahlzeiten") sind erlaubt; alles andere braucht eine Quelle.
function fremdeZahlen(text, erlaubt) {
  const gerundet = new Set(); erlaubt.forEach(n => { gerundet.add(Math.round(n)); gerundet.add(Math.round(n * 10) / 10); });
  return zahlenIn(text, false).filter(n => !erlaubt.has(n) && !gerundet.has(n) && !(Number.isInteger(n) && n <= 10));
}
function ohneFremdeSaetze(text, erlaubt) {
  return String(text).split(/(?<=[.!?])\s+/).filter(x => !fremdeZahlen(x, erlaubt).length).join(' ').trim();
}
// Antwort holen; enthält sie Zahlen ohne Quelle: einmal neu fragen, sonst nur diese Sätze streichen.
async function antwort(messages, erlaubt, opt = {}) {
  let r = await window.Gehirn.frage(messages, opt);
  if (r.msg.tool_calls && r.msg.tool_calls.length) return {...r, wächter: null};
  const roh = (r.msg.content || '').trim();
  // Rechnungen einsetzen; Zahlen in der Rechnung selbst brauchen eine Quelle, das Ergebnis ist exakt gerechnet.
  const pruefen = t => { const x = rechneEin(t), ok = new Set(erlaubt); x.ergebnisse.forEach(n => ok.add(n));
    const fremd = [...fremdeZahlen(x.text, ok), ...fremdeZahlen(x.operanden.join(' '), erlaubt)];
    return {text: x.text, ok, fremd: [...new Set(fremd)], fehler: x.fehler, gerechnet: x.ergebnisse.length}; };
  let p = pruefen(roh), text = p.text, fremd = p.fremd, wächter = p.gerechnet ? `${p.gerechnet} ${p.gerechnet === 1 ? 'Rechnung' : 'Rechnungen'} von der App gerechnet` : null;
  if (fremd.length || p.fehler.length) {
    wächter = (wächter ? wächter + '; ' : '') + (fremd.length ? 'Zahl ohne Quelle: ' + fremd.join(', ') : 'Rechnung ungültig: ' + p.fehler.join(', '));
    const r2 = await window.Gehirn.frage([...messages, {role: 'assistant', content: roh}, {role: 'user', content: `[System] ${fremd.length ? `Die Zahl(en) ${fremd.join(', ')} stehen weder in den Daten noch in den Quellen noch in Kenans Worten.` : `Diese Rechnung kann die App nicht lesen: ${p.fehler.join(', ')}.`} Rechenergebnisse schreibst du als Rechnung in doppelten eckigen Klammern, nur mit Zahlen aus den Daten, z. B. [[(145 - 90) / 30]]; die App setzt das Ergebnis ein. Fehlt dir eine Angabe von Kenan, gib eine Faustregel aus seinen Daten und frag nach. Bleib konkret bei Kenans Frage. Antworte jetzt neu.`}], opt.tools ? {tools: opt.tools} : {});
    if (r2.msg.tool_calls && r2.msg.tool_calls.length) return {...r2, ms: r.ms + r2.ms, wächter: wächter + ' → Auftrag statt Antwort'};
    const p2 = pruefen((r2.msg.content || '').trim());
    if (p2.text && !p2.fremd.length && !p2.fehler.length) { text = p2.text; wächter += ' → neu formuliert'; }
    else { text = ohneFremdeSaetze(p2.text || text, p2.text ? p2.ok : p.ok).replace(/\[\[|\]\]/g, '') || 'Da bin ich mir bei den Zahlen gerade nicht sicher. Frag mich gern noch einmal genauer.'; wächter += ' → Satz gestrichen'; }
    r = {...r2, ms: r.ms + r2.ms};
  }
  return {...r, text, wächter};
}

/* ---------- Im Internet nachschlagen (Groq-Browsersuche) → Fakten für das Gespräch ----------
   Zahlen in den Fakten müssen in den gefundenen Seiten stehen, sonst werden diese Sätze gestrichen. */
async function recherche(frage, hintergrund) {
  const t0 = performance.now(), ab = new AbortController(), t = setTimeout(() => ab.abort(), 25000);
  try {
    const r = await fetch(VERMITTLER + '/groq/chat/completions', {method: 'POST', headers: {'Content-Type': 'application/json'}, signal: ab.signal, body: JSON.stringify({
      model: 'openai/gpt-oss-120b', reasoning_effort: 'low', max_tokens: 1500, temperature: 0.2, tools: [{type: 'browser_search'}],
      messages: [{role: 'system', content: 'Du recherchierst für einen Personal Trainer. Suche im Internet nach verlässlichen Quellen (Fachgesellschaften, Behörden, Übersichtsarbeiten). Gib auf Deutsch 3 bis 6 sachliche Sätze mit den wichtigsten Fakten und Zahlen genau so, wie sie in den Quellen stehen, und nenne bei jedem Fakt die Quelle mit Namen. Keine Links, keine Klammer-Codes. Keine Diagnosen.' + (hintergrund ? '\nHintergrund: ' + hintergrund : '')}, {role: 'user', content: frage}]})});
    if (!r.ok) throw new Error(r.status === 429 ? 'Suche: Kontingent gerade erreicht' : 'Suche nicht möglich (' + r.status + ')');
    const m = (await r.json()).choices[0].message;
    const gefunden = (m.executed_tools || []).map(x => x.output || '').join(' ');
    let text = String(m.content || '').replace(/【[^】]*】/g, '').replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
    const erlaubt = new Set([...zahlenIn(gefunden), ...zahlenIn(frage)]);
    let wächter = null;
    if (gefunden && fremdeZahlen(text, erlaubt).length) { wächter = 'Zahl nicht in den Quellen: ' + fremdeZahlen(text, erlaubt).join(', ') + ' → dieser Fakt gestrichen'; text = ohneFremdeSaetze(text, erlaubt); }
    return {text: text || 'Keine verlässlichen Fakten gefunden.', wächter, gesucht: !!gefunden, ms: Math.round(performance.now() - t0)};
  } catch (e) { if (e.name === 'AbortError') throw new Error('Suche dauert zu lange'); throw e; }
  finally { clearTimeout(t); }
}
async function status() {
  try { const r = await fetch(VERMITTLER + '/status', {cache: 'no-store'}); const j = await r.json(); return {ok: !!(j.ok && j.groq), groq: !!j.groq, gemini: !!j.gemini}; } catch (e) { return {ok: false}; }
}

window.Gehirn = {gesperrt, frage, antwort, recherche, status, ziffern, zahlenIn, fremdeZahlen, rechneEin, GEHIRNE};
})();
