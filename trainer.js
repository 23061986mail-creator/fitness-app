/* Trainer-Ablauf (Schritt 7a)
   Die KI redet und erteilt Aufträge (satz_eintragen, satz_korrigieren, uebung_wechseln).
   Ausgeführt und geprüft wird alles hier, mit festen Regeln:
   - Herkunft: Gewicht und Wiederholungen müssen in deinen letzten Sätzen vorkommen (oder "gleiches Gewicht" wie eben).
   - Plausibel: Wiederholungen 1–50 (Plank bis 600 Sek.), Gewicht 0–400 kg; "120 Wiederholungen" → "Meinst du 12?".
   - Sprung: über 50 % mehr/weniger als dein letzter Satz der Übung → Thorsten fragt nach, erst nach "Ja" wird gespeichert.
   Ohne Netz: fester Ablauf, Zahlen per Regeln aus deinem Satz.
   Braucht: speicher.js, plan.js, gehirn.js (Stimme und Ohr optional). */
(() => {
const G = window.Gedaechtnis, P = window.Plan;
const RIR = {'mehr': 'noch mehr drin', '2': 'etwa 2 drin', '0-1': '0–1 drin'};
const pad = n => String(n).padStart(2, '0');
const heute = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const deDatum = s => s.split('-').reverse().join('.');
const kgText = kg => kg === null || kg === undefined ? 'ohne Gewicht' : String(kg).replace('.', ',') + ' kg';
const JA = /^\s*(ja|jo|jep|jap|yes|genau|stimmt|richtig|korrekt|passt|klar|ja,? (das )?stimmt)\b/i;
const NEIN = /^\s*(nein|nee|ne|nö|falsch|stimmt nicht|quatsch)\b/i;

const S = {tag: 0, idx: 0, letzterId: null, wartet: null, verlauf: [], du: [], verworfen: new Set(), hooks: {}, laeuft: false, kette: Promise.resolve()};
const ex = () => P.DAYS[S.tag].ex[S.idx];
const info = k => P.EX[k] || {n: k};
const hook = (n, ...a) => { try { S.hooks[n] && S.hooks[n](...a); } catch (e) { console.error(e); } };

async function saetze() { return (await G.alle()).filter(e => e.fach === 'satz' && !e.geloescht); }
async function heuteVon(k) { const d = heute(); return (await saetze()).filter(e => e.data.uebung === k && e.data.datum === d).sort((a, b) => a.data.satz - b.data.satz); }
async function letztesMal(k) {
  const d = heute(), alt = (await saetze()).filter(e => e.data.uebung === k && e.data.datum < d);
  if (!alt.length) return null;
  const tag = alt.map(e => e.data.datum).sort().pop();
  return {datum: tag, saetze: alt.filter(e => e.data.datum === tag).sort((a, b) => a.data.satz - b.data.satz)};
}
const satzText = x => `Satz ${x.satz}: ${kgText(x.kg)} × ${x.wdh}${info(x.uebung).sek ? ' Sek' : ''}${x.reserve ? ', ' + RIR[x.reserve] : ''}${x.hilfe_ab ? ', ab Wiederholung ' + x.hilfe_ab + ' mit Hilfe' : ''}${x.schmerz === 'ja' ? ', Schmerz' : ''}${x.notiz ? ', Notiz: ' + x.notiz : ''}`;

/* ---------- Daten für das Gehirn ---------- */
async function kontext() {
  const k = ex(), x = info(k), tag = P.DAYS[S.tag];
  const h = await heuteVon(k), l = await letztesMal(k);
  const profil = (await G.alle()).filter(e => e.fach === 'profil' && !e.geloescht).sort((a, b) => b.geaendert.localeCompare(a.geaendert))[0];
  const alleHeute = (await saetze()).filter(e => e.data.datum === heute());
  const erledigt = tag.ex.map(u => `${info(u).n} (${u}): ${alleHeute.filter(e => e.data.uebung === u).length}/${info(u).sets} Sätze`).join('; ');
  return `Heute ist der ${deDatum(heute())}. Trainingstag: ${tag.n}.
Übungen heute (Stand): ${erledigt}.
AKTUELLE ÜBUNG: ${x.n} (${k}), ${x.sets} Sätze × ${x.reps}${x.sek ? ' (Sekunden)' : ' Wiederholungen'}, Pause ${x.pause}, Steigerung ${x.step}, Zielmuskel ${x.target}. Hinweise: ${x.cues.join(' ')}
Heute bei dieser Übung eingetragen: ${h.length ? h.map(e => satzText(e.data)).join(' | ') : 'noch nichts'}.
Letztes Training dieser Übung: ${l ? deDatum(l.datum) + ': ' + l.saetze.map(e => satzText(e.data)).join(' | ') : 'keine Daten (Startgewicht nicht erfinden, erfragen)'}.
${profil ? 'Profil: ' + Object.entries(profil.data).filter(([, v]) => v !== null && v !== '').map(([a, v]) => a + ' ' + v).join(', ') + '.' : ''}
Feste Regeln: ${P.REGELN}`;
}
const SYSTEM = `Du bist Kenans Personal Trainer im Fitnessstudio und begleitest ihn live über Kopfhörer. Du duzt ihn, sprichst locker, motivierend und klar wie ein echter Trainer am Telefon.
Alles, was du schreibst, wird vorgelesen: antworte kurz (meist 1–2 Sätze, höchstens 40 Wörter), keine Listen, kein Markdown, keine Emojis. Schreib Zahlen als Ziffern.
Goldene Regeln:
- Erfinde nie Zahlen und rechne nicht. Jede Zahl in deiner Antwort muss in den Daten unten stehen oder von Kenan gesagt worden sein. Keine Gewichtsempfehlungen in Kilo, die nicht in den Daten stehen.
- Nennt Kenan Ergebnisse eines Satzes (Gewicht, Wiederholungen, Gefühl, Hilfe), rufe satz_eintragen auf. Übernimm nur Zahlen, die er gesagt hat. Fehlt das Gewicht oder die Wiederholungszahl, frag kurz nach statt zu raten. Sagt er "gleiches Gewicht" o. ä., nimm das Gewicht seines letzten Satzes heute.
- Gefühl: leicht/locker/ging gut → reserve "mehr"; mittel/passt/okay → "2"; schwer/hart/am Limit → "0-1". Ohne Angabe weglassen.
- Hilfe: "die 8. mit Hilfe" / "ab der 8. mit Hilfe" → hilfe_ab 8. "die letzte mit Hilfe" → hilfe_letzte 1, "die letzten 2 mit Hilfe" → hilfe_letzte 2. Ohne Hilfe beide weglassen. Halbe Wiederholungen oder Besonderheiten → notiz.
- Korrigiert er den letzten Satz ("nein, das waren 10", "war 82,5 Kilo"), rufe satz_korrigieren mit nur den geänderten Feldern auf.
- Will er zur nächsten oder einer anderen Übung, rufe uebung_wechseln auf.
- Nach dem Eintragen: kurz bestätigen und 1 passender Coaching-Satz (z. B. Pause, Technik-Hinweis aus den Daten, Steigerung nur nach den festen Regeln).
- Schmerz: sofort Übung stoppen raten, keine Diagnose, bei anhaltenden Beschwerden ärztlich abklären lassen.
- Fragen zu Training und Ernährung beantwortest du fachlich korrekt und knapp. Wenn du etwas nicht sicher weißt, sag das ehrlich.`;
const TOOLS = () => {
  const keys = Object.keys(P.EX);
  const felder = {
    kg: {type: ['number', 'null'], description: 'Gewicht in kg, genau wie gesagt (null bei Körpergewicht)'},
    wdh: {type: 'integer', description: 'Wiederholungen (bei Plank: Sekunden), genau wie gesagt'},
    reserve: {type: 'string', enum: ['mehr', '2', '0-1']},
    hilfe_ab: {type: 'integer', description: 'nur wenn eine Wiederholungsnummer genannt wurde ("die 8. mit Hilfe" → 8)'},
    hilfe_letzte: {type: 'integer', description: 'Anzahl der letzten Wiederholungen mit Hilfe ("die letzte" → 1)'},
    schmerz: {type: 'boolean'},
    notiz: {type: 'string', description: 'Besonderheiten in Kenans Worten, kurz'}
  };
  return [
    {type: 'function', function: {name: 'satz_eintragen', description: 'Einen gerade gemachten Satz ins Trainingstagebuch eintragen.', parameters: {type: 'object', properties: {uebung: {type: 'string', enum: keys, description: 'Kürzel der Übung, sonst die aktuelle'}, ...felder}, required: ['wdh']}}},
    {type: 'function', function: {name: 'satz_korrigieren', description: 'Den zuletzt eingetragenen Satz berichtigen. Nur geänderte Felder angeben.', parameters: {type: 'object', properties: felder}}},
    {type: 'function', function: {name: 'uebung_wechseln', description: 'Zur nächsten oder einer bestimmten Übung wechseln.', parameters: {type: 'object', properties: {uebung: {type: 'string', enum: [...keys, 'naechste']}}, required: ['uebung']}}}
  ];
};
async function erlaubteZahlen() {
  const s = new Set([0, 1, 2]);
  for (const n of Gehirn.zahlenIn(await kontext())) s.add(n);
  for (const t of S.du) for (const n of Gehirn.zahlenIn(t)) s.add(n);
  return s;
}

/* ---------- Prüfen und Speichern ---------- */
function gesagt() { const s = new Set(); S.du.slice(-2).filter(t => !S.verworfen.has(t)).forEach(t => Gehirn.zahlenIn(t).forEach(n => s.add(n))); return s; }
async function pruefe(d, ohneHerkunft) {
  const x = info(d.uebung), max = x.sek ? 600 : 50, g = gesagt();
  const h = (await heuteVon(d.uebung)).filter(e => e.id !== d._id);
  if (!ohneHerkunft) {
    const neu = f => !d._neu || d._neu.includes(f);
    if (neu('wdh') && d.wdh !== undefined && d.wdh !== null && !g.has(d.wdh)) return {frage: `Wie viele ${x.sek ? 'Sekunden' : 'Wiederholungen'} waren es genau?`, grund: `Wiederholungen ${d.wdh} nicht von dir gesagt`};
    const vorher = h.length ? h[h.length - 1].data.kg : undefined;
    if (neu('kg') && d.kg !== null && d.kg !== undefined && !g.has(d.kg) && d.kg !== vorher) return {frage: 'Mit wie viel Kilo?', grund: `Gewicht ${d.kg} nicht von dir gesagt`, fehltKg: true};
  }
  if (!(Number.isInteger(d.wdh) && d.wdh >= 1)) return {frage: `Wie viele ${x.sek ? 'Sekunden' : 'Wiederholungen'} waren es?`, grund: 'Wiederholungen fehlen'};
  if (d.wdh > max) {
    if (d.wdh % 10 === 0 && d.wdh / 10 <= max) return {frage: `Du hast ${d.wdh} gesagt. Meinst du ${d.wdh / 10}?`, ja: {...d, wdh: d.wdh / 10}, grund: 'unrealistische Wiederholungen'};
    return {frage: `${d.wdh}? Wie viele waren es genau?`, grund: 'unrealistische Wiederholungen'};
  }
  if (d.kg === undefined && !x.sek) return {frage: 'Mit wie viel Kilo?', grund: 'Gewicht fehlt', fehltKg: true};
  if (d.kg !== null && d.kg !== undefined && !(d.kg >= 0 && d.kg <= 400)) return {frage: `${d.kg} Kilo? Wie viel war es genau?`, grund: 'Gewicht über 400 kg'};
  if (!d._bestaetigt && d.kg) {
    let ref = h.length ? h[h.length - 1].data.kg : null, wann = 'Eben';
    if (!ref) { const l = await letztesMal(d.uebung); if (l) { const m = l.saetze.filter(e => e.data.kg).pop(); if (m) { ref = m.data.kg; wann = 'Letztes Mal'; } } }
    if (ref && Math.abs(d.kg - ref) / ref > 0.5) return {frage: `${wann} ${kgText(ref).replace(' kg', ' Kilo')}, jetzt ${kgText(d.kg).replace(' kg', ' Kilo')}. Stimmt das?`, ja: {...d, _bestaetigt: true}, grund: `Sprung von ${ref} auf ${d.kg} kg`};
    if (!ref && d.kg > 200) return {frage: `${kgText(d.kg).replace(' kg', ' Kilo')} bei ${x.n}, stimmt das?`, ja: {...d, _bestaetigt: true}, grund: 'sehr hohes Startgewicht'};
  }
  return null;
}
async function speichere(d) {
  const {_id, _bestaetigt, _neu, ...data} = d;
  if (_id) { const e = await G.speichern('satz', data, _id); S.letzterId = e.id; hook('gespeichert', e, true); return e; }
  data.satz = (await heuteVon(data.uebung)).length + 1;
  const e = await G.speichern('satz', data, null, data.notiz || '');
  S.letzterId = e.id;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (x) {}
  hook('gespeichert', e, false); return e;
}
function neuerSatz(a) {
  const k = a.uebung && P.EX[a.uebung] ? a.uebung : ex();
  const d = {datum: heute(), uebung: k, wdh: a.wdh, reserve: a.reserve || '', ziel: '', schmerz: a.schmerz ? 'ja' : 'nein'};
  if (a.kg !== undefined) d.kg = a.kg === null ? null : Number(a.kg);
  if (P.EX[k].sek && d.kg === undefined) d.kg = null;
  if (a.hilfe_ab) d.hilfe_ab = a.hilfe_ab;
  else if (a.hilfe_letzte && Number.isInteger(a.wdh)) { d.hilfe_letzte = a.hilfe_letzte; d.hilfe_ab = Math.max(1, a.wdh - a.hilfe_letzte + 1); }
  if (a.notiz) d.notiz = String(a.notiz).slice(0, 200);
  return d;
}
async function letzterSatz() {
  if (S.letzterId) { const e = await G.hole(S.letzterId); if (e && !e.geloescht) return e; }
  const h = (await saetze()).filter(e => e.data.datum === heute()).sort((a, b) => b.geaendert.localeCompare(a.geaendert));
  return h[0] || null;
}
async function korrigierterSatz(a) {
  const e = await letzterSatz(); if (!e) return null;
  const d = {...e.data, _id: e.id, _neu: Object.keys(a)};
  ['kg', 'wdh', 'reserve', 'hilfe_ab', 'notiz'].forEach(f => { if (a[f] !== undefined) d[f] = f === 'kg' && a[f] !== null ? Number(a[f]) : a[f]; });
  if (a.hilfe_ab) delete d.hilfe_letzte;
  if (a.hilfe_letzte && !a.hilfe_ab) d.hilfe_letzte = a.hilfe_letzte;
  if (d.hilfe_letzte && !a.hilfe_ab && Number.isInteger(d.wdh)) d.hilfe_ab = Math.max(1, d.wdh - d.hilfe_letzte + 1);
  if (a.schmerz !== undefined) d.schmerz = a.schmerz ? 'ja' : 'nein';
  return d;
}

/* ---------- Aufträge der KI ausführen ---------- */
async function wechsle(k) {
  if (k === 'naechste') { if (S.idx < P.DAYS[S.tag].ex.length - 1) S.idx++; else return 'Das war die letzte Übung des Tages.'; }
  else { let t = P.DAYS[S.tag].ex.indexOf(k);
    if (t >= 0) S.idx = t;
    else { const d = P.DAYS.findIndex(x => x.ex.includes(k)); if (d < 0) return 'Unbekannte Übung.'; S.tag = d; S.idx = P.DAYS[d].ex.indexOf(k); } }
  G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()});
  hook('uebung');
  const x = info(ex()), l = await letztesMal(ex());
  return `Gewechselt. Jetzt: ${x.n}, ${x.sets} Sätze × ${x.reps}, Pause ${x.pause}. Hinweise: ${x.cues.join(' ')} Letztes Mal: ${l ? l.saetze.map(e => satzText(e.data)).join(' | ') : 'keine Daten'}.`;
}
async function fuehreAus(name, a) {
  if (name === 'uebung_wechseln') { const t = await wechsle(a.uebung); const x = info(ex()); return {text: t, fest: t.startsWith('Gewechselt') ? `Nächste Übung: ${x.n}, ${x.sets} Sätze mit ${x.reps.replace('–', ' bis ')}${x.sek ? '' : ' Wiederholungen'}.` : t}; }
  const d = name === 'satz_korrigieren' ? await korrigierterSatz(a) : neuerSatz(a);
  if (!d) return {text: 'Es gibt heute noch keinen Satz zum Korrigieren.'};
  const p = await pruefe(d);
  if (p) { S.wartet = {...p, d, text: S.du[S.du.length - 1]}; hook('waechter', p.grund); return {stopp: p.frage}; }
  const e = await speichere(d);
  const rest = info(d.uebung).sets - (await heuteVon(d.uebung)).length;
  return {text: `${d._id ? 'KORRIGIERT (alte Fassung aufgehoben)' : 'GESPEICHERT'}: ${info(d.uebung).n}, ${satzText(e.data)}. ${rest > 0 ? 'Noch ' + rest + ' Sätze bei dieser Übung.' : 'Alle Sätze dieser Übung erledigt.'}`, schmerz: d.schmerz === 'ja'};
}

/* ---------- Ohne Netz: fester Ablauf ---------- */
function regelZahlen(text) {
  const z = window.Ohr ? Ohr.zahlen(text) : {};
  const t = Gehirn.ziffern(text);
  if (z.wdh === undefined) { const m = t.match(/(\d+)\s*(?:stück|x\b|mal\b|sekunden|sek\b)/i); if (m) z.wdh = +m[1]; }
  if (/(die )?letzte\w* (wiederholung )?mit hilfe/i.test(t)) z.hilfe_letzte = 1;
  const m2 = t.match(/(?:ab|die)\s*(\d+)\.?\s*(?:wiederholung\w*)?\s*mit hilfe/i); if (m2) z.hilfe_ab = +m2[1];
  return z;
}
async function ohneNetz(text) {
  if (/(nächste|weiter|andere) übung|^\s*weiter\b/i.test(text)) { await wechsle('naechste'); const x = info(ex()); return `Nächste Übung: ${x.n}, ${x.sets} Sätze, ${x.reps.replace('–', ' bis ')}.`; }
  const z = regelZahlen(text), reserve = {leicht: 'mehr', mittel: '2', schwer: '0-1'}[z.gefuehl];
  const a = {wdh: z.wdh, kg: z.kg, reserve, schmerz: !!z.schmerz, hilfe_ab: z.hilfe_ab, hilfe_letzte: z.hilfe_letzte};
  if (NEIN.test(text) || /korrigier|das waren/i.test(text)) {
    const nur = Gehirn.zahlenIn(text);
    if (a.wdh === undefined && a.kg === undefined && nur.length === 1) { if (nur[0] <= 50) a.wdh = nur[0]; else a.kg = nur[0]; }
    Object.keys(a).forEach(k => (a[k] === undefined || a[k] === false) && delete a[k]);
    if (!Object.keys(a).length) return 'Was soll ich ändern? Sag zum Beispiel: Nein, 10 Wiederholungen.';
    const r = await fuehreAus('satz_korrigieren', a); return r.stopp || 'Korrigiert.';
  }
  if (a.wdh === undefined) return 'Ohne Netz kann ich gerade nur eintragen. Sag zum Beispiel: 80 Kilo, 10 Wiederholungen.';
  const r = await fuehreAus('satz_eintragen', a);
  if (r.stopp) return r.stopp;
  const e = await letzterSatz();
  return `Eingetragen: ${info(e.data.uebung).n}, ${kgText(e.data.kg).replace(' kg', ' Kilo')}, ${e.data.wdh} ${info(e.data.uebung).sek ? 'Sekunden' : 'Wiederholungen'}.${r.schmerz ? ' Bei Schmerz: Übung heute stoppen.' : ''}`;
}

/* ---------- Ein Satz von dir → Antwort des Trainers ---------- */
async function verarbeite(text) {
  text = String(text || '').trim(); if (!text) return null;
  S.du.push(text); if (S.du.length > 6) S.du.shift();
  let hinweis = '';
  // 1) Wartet der Zahlen-Wächter auf ein Ja/Nein?
  if (S.wartet) {
    const w = S.wartet;
    if (JA.test(text) && w.ja) {
      S.wartet = null;
      const p = await pruefe(w.ja, true);
      if (p) { S.wartet = {...p, d: w.ja}; return {text: p.frage, quelle: 'Wächter'}; }
      const e = await speichere(w.ja);
      const t = `Alles klar, eingetragen: ${info(e.data.uebung).n}, ${kgText(e.data.kg).replace(' kg', ' Kilo')}, ${e.data.wdh}.`;
      S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t});
      return {text: t, quelle: 'fest'};
    }
    if (w.fehltKg) { const z = regelZahlen(text), n = Gehirn.zahlenIn(text); const kg = z.kg !== undefined ? z.kg : (n.length === 1 ? n[0] : undefined);
      if (kg !== undefined) { S.wartet = null; const d = {...w.d, kg}; const p = await pruefe(d); if (p) { S.wartet = {...p, d}; return {text: p.frage, quelle: 'Wächter'}; }
        const e = await speichere(d); const t = `Eingetragen: ${info(e.data.uebung).n}, ${kgText(e.data.kg).replace(' kg', ' Kilo')}, ${e.data.wdh}.`; S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t}); return {text: t, quelle: 'fest'}; } }
    S.wartet = null;
    if (w.text) S.verworfen.add(w.text);
    hinweis = Gehirn.zahlenIn(text).length
      ? `[System] Der vorherige Satz wurde NICHT gespeichert (Wächter: ${w.grund}). Nennt Kenan jetzt die richtigen Zahlen, rufe satz_eintragen bzw. satz_korrigieren mit diesen auf.`
      : `[System] Der vorherige Satz wurde verworfen und NICHT gespeichert (Wächter: ${w.grund}). Trage ihn nicht erneut ein. Beantworte einfach Kenans neue Frage oder Aussage.`;
    if (NEIN.test(text) && Gehirn.zahlenIn(text).length === 0) {
      const t = 'Okay, nicht eingetragen. Wie war es richtig?';
      S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t});
      return {text: t, quelle: 'fest'};
    }
  }
  // 2) Gehirn fragen
  const system = {role: 'system', content: SYSTEM + '\n\nDATEN:\n' + await kontext()};
  const msgs = [system, ...S.verlauf.slice(-10), ...(hinweis ? [{role: 'system', content: hinweis}] : []), {role: 'user', content: text}];
  let r;
  try { r = await Gehirn.antwort(msgs, await erlaubteZahlen(), {tools: TOOLS()}); }
  catch (e) {
    if (!e.netz && !/Groq|Leere/.test(e.message)) throw e;
    const t = await ohneNetz(text);
    S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t});
    return {text: t, quelle: 'ohne Netz', fehler: e.message};
  }
  let ms = r.ms, wächter = r.wächter, schmerz = false, fehler2 = '';
  if (r.msg.tool_calls && r.msg.tool_calls.length) {
    const ergebnisse = [], feste = [];
    for (const c of r.msg.tool_calls) {
      let a = {}; try { a = JSON.parse(c.function.arguments || '{}'); } catch (e) {}
      hook('auftrag', c.function.name, a);
      const x = await fuehreAus(c.function.name, a);
      if (x.stopp) {
        S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: x.stopp});
        return {text: x.stopp, quelle: 'Wächter', ms, modell: r.modell};
      }
      if (x.schmerz) schmerz = true;
      feste.push(x.fest || (x.text.startsWith('GESPEICHERT') ? 'Eingetragen.' : x.text.startsWith('KORRIGIERT') ? 'Korrigiert.' : x.text));
      ergebnisse.push({role: 'tool', tool_call_id: c.id, content: x.text});
    }
    const msgs2 = [{role: 'system', content: SYSTEM + '\n\nDATEN:\n' + await kontext()}, ...msgs.slice(1), {role: 'assistant', content: r.msg.content || '', tool_calls: r.msg.tool_calls}, ...ergebnisse];
    try {
      const r2 = await Gehirn.antwort(msgs2, await erlaubteZahlen(), {tools: TOOLS(), toolChoice: 'none'});
      ms += r2.ms; wächter = r2.wächter || wächter; r = {...r2, text: r2.text};
    } catch (e) { fehler2 = e.message; r = {...r, text: feste.join(' ')}; }
  }
  let t = (r.text || '').trim() || 'Alles klar.';
  if (schmerz && !/stopp|abbrech|aufhör/i.test(t)) t += ' Bei Schmerz: Übung heute stoppen.';
  S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t});
  return {text: t, quelle: fehler2 ? 'fest' : 'Gehirn', ms, modell: r.modell, wächter, fehler2};
}
function sag(text) { const p = S.kette.then(() => verarbeite(text)); S.kette = p.catch(() => {}); return p; }

async function start(hooks = {}) {
  S.hooks = hooks;
  await G.start();
  const st = await G.meta('trainer-stand');
  if (st && P.DAYS[st.tag]) { S.tag = st.tag; S.idx = st.datum === heute() ? Math.min(st.idx, P.DAYS[st.tag].ex.length - 1) : 0; }
  return S;
}
async function waehleTag(t) { S.tag = t; S.idx = 0; S.letzterId = null; S.wartet = null; await G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()}); hook('uebung'); }
async function waehleUebung(i) { S.idx = Math.max(0, Math.min(i, P.DAYS[S.tag].ex.length - 1)); S.wartet = null; await G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()}); hook('uebung'); }
function begruessung() { const x = info(ex()); return `Los geht's mit ${P.DAYS[S.tag].n.replace(/^\d+ · /, '')}. Erste Übung: ${x.n}, ${x.sets} Sätze mit ${x.reps.replace('–', ' bis ')}${x.sek ? '' : ' Wiederholungen'}. Sag mir nach jedem Satz Gewicht und Wiederholungen.`; }

window.Trainer = {start, sag, S, ex, info, heuteVon, letztesMal, waehleTag, waehleUebung, begruessung, satzText, kgText, RIR, _pruefe: pruefe, _kontext: kontext};
})();
