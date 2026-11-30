/* Trainer-Ablauf (Schritt 7a + 7b)
   Die KI redet und erteilt Aufträge. Ausgeführt und geprüft wird alles hier, mit festen Regeln:
   - Herkunft: Gewicht, Wiederholungen und Zahlen in Geräteeinstellungen müssen in deinen letzten Sätzen vorkommen
     (oder "gleiches Gewicht" wie eben).
   - Plausibel: Wiederholungen 1–50 (Plank bis 600 Sek.), Gewicht 0–400 kg; "120 Wiederholungen" → "Meinst du 12?".
   - Sprung: über 50 % mehr/weniger als dein letzter Arbeitssatz der Übung → Nachfrage, erst nach "Ja" gespeichert.
   7b: Check-in, Aufwärmen (Aufwärmsätze zählen nicht als Arbeitssätze), Geräteeinstellungen merken,
       Pausen-Timer mit Ansagen, Fragen mit Internet-Quellen, Abschluss mit Zusammenfassung.
   Ohne Netz: fester Ablauf, Zahlen per Regeln aus deinem Satz.
   Braucht: speicher.js, plan.js, gehirn.js (Stimme und Ohr optional). */
(() => {
const G = window.Gedaechtnis, P = window.Plan;
const RIR = {'mehr': 'noch mehr drin', '2': 'etwa 2 drin', '0-1': '0–1 drin'};
const pad = n => String(n).padStart(2, '0');
const heute = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const deDatum = s => s.split('-').reverse().join('.');
const kgText = kg => kg === null || kg === undefined ? 'ohne Gewicht' : String(kg).replace('.', ',') + ' kg';
const kiloText = kg => kgText(kg).replace(' kg', ' Kilo');
const JA = /^\s*(ja|jo|jep|jap|yes|genau|stimmt|richtig|korrekt|passt|klar|ja,? (das )?stimmt)\b/i;
const NEIN = /^\s*(nein|nee|ne|nö|falsch|stimmt nicht|quatsch)\b/i;
const AUFWAERMEN = 'Aufwärmen: 5 Minuten locker auf Rad oder Crosstrainer. Vor der ersten großen Übung 2 leichte Aufwärmsätze.';

const S = {tag: 0, idx: 0, phase: 'start', letzterId: null, wartet: null, verlauf: [], du: [], verworfen: new Set(),
           hooks: {}, kette: Promise.resolve(), pause: null, startZeit: null};
const ex = () => P.DAYS[S.tag].ex[S.idx];
const info = k => P.EX[k] || {n: k};
const hook = (n, ...a) => { if (n === 'ansage' && typeof a[0] === 'string') S.verlauf.push({role: 'assistant', content: a[0]}); try { S.hooks[n] && S.hooks[n](...a); } catch (e) { console.error(e); } };
const repsText = x => `${x.sets} Sätze mit ${x.reps.replace('–', ' bis ')}${x.sek ? '' : ' Wiederholungen'}`;

async function lebend(fach) { return (await G.alle()).filter(e => e.fach === fach && !e.geloescht); }
async function saetze() { return lebend('satz'); }
async function heuteVon(k, mitAufwaermen) { const d = heute(); return (await saetze()).filter(e => e.data.uebung === k && e.data.datum === d && (mitAufwaermen || !e.data.aufwaermen)).sort((a, b) => a.data.satz - b.data.satz); }
async function letztesMal(k) {
  const d = heute(), alt = (await saetze()).filter(e => e.data.uebung === k && e.data.datum < d && !e.data.aufwaermen);
  if (!alt.length) return null;
  const tag = alt.map(e => e.data.datum).sort().pop();
  return {datum: tag, saetze: alt.filter(e => e.data.datum === tag).sort((a, b) => a.data.satz - b.data.satz)};
}
async function checkinHeute() { return (await lebend('checkin')).filter(e => e.data.datum === heute()).sort((a, b) => b.geaendert.localeCompare(a.geaendert))[0] || null; }
async function geraet(k) { return (await lebend('geraet')).filter(e => e.data.uebung === k).sort((a, b) => b.geaendert.localeCompare(a.geaendert))[0] || null; }
const satzText = x => `${x.aufwaermen ? 'Aufwärmsatz' : 'Satz ' + x.satz}: ${kgText(x.kg)} × ${x.wdh}${info(x.uebung).sek ? ' Sek' : ''}${x.reserve ? ', ' + RIR[x.reserve] : ''}${x.hilfe_ab ? ', ab Wiederholung ' + x.hilfe_ab + ' mit Hilfe' : ''}${x.schmerz === 'ja' ? ', Schmerz' : ''}${x.notiz ? ', Notiz: ' + x.notiz : ''}`;

/* ---------- Daten für das Gehirn ---------- */
const PHASE = {
  start: 'Training noch nicht gestartet.',
  checkin: 'CHECK-IN läuft: Kenan sagt, wie er geschlafen hat, wie seine Energie ist und ob etwas zwickt. Speichere das mit checkin_speichern. Danach weist die App selbst aufs Aufwärmen hin.',
  aufwaermen: 'AUFWÄRMEN läuft (' + AUFWAERMEN + ') Aufwärmsätze mit satz_eintragen und aufwaermen=true eintragen. Sagt Kenan, dass er fertig ist oder mit dem ersten Arbeitssatz loslegt, beginnt das Training.',
  training: 'TRAINING läuft.',
  fertig: 'Training ist beendet.'
};
async function kontext() {
  const k = ex(), x = info(k), tag = P.DAYS[S.tag];
  const h = await heuteVon(k, true), l = await letztesMal(k), ci = await checkinHeute(), ge = await geraet(k);
  const profil = (await lebend('profil')).sort((a, b) => b.geaendert.localeCompare(a.geaendert))[0];
  const rk = window.Rechenkern ? Rechenkern.berechne(await G.alle()) : null;
  const alleHeute = (await saetze()).filter(e => e.data.datum === heute() && !e.data.aufwaermen);
  const erledigt = tag.ex.map(u => `${info(u).n} (${u}): ${alleHeute.filter(e => e.data.uebung === u).length}/${info(u).sets} Sätze`).join('; ');
  return `Heute ist der ${deDatum(heute())}. Trainingstag: ${tag.n}. Phase: ${PHASE[S.phase] || ''}
${ci ? `Check-in heute: Schlaf ${ci.data.schlaf || '?'}, Energie ${ci.data.energie || '?'}${ci.data.beschwerden ? ', Beschwerden: ' + ci.data.beschwerden + ' (darauf Rücksicht nehmen, bei Schmerz Übung auslassen)' : ', keine Beschwerden'}.` : 'Check-in heute: noch nicht gemacht.'}
Übungen heute (Stand): ${erledigt}.
AKTUELLE ÜBUNG: ${x.n} (${k}), ${x.sets} Sätze × ${x.reps}${x.sek ? ' (Sekunden)' : ' Wiederholungen'}, Pause ${x.pause}, Steigerung ${x.step}, Zielmuskel ${x.target}. Hinweise: ${x.cues.join(' ')}
Geräteeinstellung gemerkt: ${ge ? ge.data.einstellung : 'keine'}.
Heute bei dieser Übung eingetragen: ${h.length ? h.map(e => satzText(e.data)).join(' | ') : 'noch nichts'}.
Letztes Training dieser Übung: ${l ? deDatum(l.datum) + ': ' + l.saetze.map(e => satzText(e.data)).join(' | ') : 'keine Daten (Startgewicht nicht erfinden, erfragen)'}.
${S.pause ? `Pause läuft: noch ${Math.max(0, Math.round((S.pause.ende - Date.now()) / 1000))} Sekunden.` : ''}
${profil ? 'Profil: ' + Object.entries(profil.data).filter(([, v]) => v !== null && v !== '').map(([a, v]) => a + ' ' + v).join(', ') + '.' : ''}
${rk ? rk.text : 'Rechenkern: noch keine Messung/kein Profil im Gedächtnis.'}
Feste Regeln: ${P.REGELN}`;
}
const SYSTEM = `Du bist Kenans persönlicher Fitness- und Ernährungstrainer und begleitest ihn live über Kopfhörer im Studio. Du duzt ihn und redest wie ein erfahrener, empathischer Personal Trainer in einem echten Gespräch: du gehst genau auf seine Frage ein, beziehst dich auf das, was er vorher gesagt hat, und auf seine Daten unten.
Alles wird vorgelesen: kein Markdown, keine Listen, keine Emojis, keine Abkürzungen wie kg-1; schreib Zahlen als Ziffern.
Länge: Beim Eintragen von Sätzen und kurzen Kommandos 1–2 Sätze. Bei echten Fragen (Ernährung, Training, Technik, Plan, Motivation) antwortest du ausführlich und konkret für IHN, etwa 3–7 Sätze, mit klarer Empfehlung und gern einer kurzen Rückfrage.
Goldene Regeln:
- Erfinde nie Zahlen. Jede Zahl muss aus den Daten unten, den gefundenen Quellen oder Kenans Worten kommen. Rechne nie selbst: schreib jede Rechnung in doppelte eckige Klammern, nur mit Zahlen aus den Daten, z. B. "Dir fehlen noch [[145 - 90]] g, das sind etwa [[(145 - 90) / 30]] Shakes". Die App rechnet exakt und setzt das Ergebnis ein. Persönliche Werte (Kalorien, Eiweiß) nimmst du aus dem Rechenkern.
- Shakes ergänzen das Essen und ersetzen es nicht: rechne mit dem, was er über Mahlzeiten schon bekommt.
- Hängt die Antwort von etwas ab, das du nicht weißt (z. B. wie viel Eiweiß er schon isst), gib trotzdem zuerst eine konkrete Faustregel mit Zahlen aus seinen Daten (Rechnung in [[ ]]) und frag danach gezielt nach. Keine vagen Antworten wie "mehrere" oder "einige". Praktische Tipps müssen fachlich sinnvoll sein (z. B. Shake nach dem Training oder zwischen Mahlzeiten, nicht nach dem Aufwärmen).
- Wissensfragen, bei denen Fakten aus Studien oder Fachgesellschaften wichtig sind (Supplements, Gesundheit, Ernährungsempfehlungen), schlägst du mit im_internet_nachschlagen nach und baust die Fakten dann in deine persönliche Antwort ein (Quelle in einem Halbsatz nennen). Fragen zu seinem Plan, seinen Daten, Technikhinweisen oder Motivation beantwortest du direkt.
- Ist eine Aussage unklar oder fragt er nach deiner letzten Frage ("Was ist das?", "Wie meinst du das?"), erkläre kurz, was du meintest, und frag noch einmal. Dafür nie im Internet suchen.
- Steigerung nur nach den festen Regeln. Bei Schmerz: Übung stoppen raten, keine Diagnose, bei anhaltenden Beschwerden ärztlich abklären lassen.`;
// Nur bei Trainingsthemen dazu (Sätze, Übungen, Pausen, Check-in): spart Platz pro Anfrage.
const TRAININGS_REGELN = `
Regeln fürs Training:
- Nennt Kenan Ergebnisse eines Satzes (Gewicht, Wiederholungen, Gefühl, Hilfe), rufe satz_eintragen auf. Übernimm nur Zahlen, die er gesagt hat; fehlt Gewicht oder Wiederholungszahl, frag nach. "Gleiches Gewicht" = Gewicht seines letzten Satzes heute. Aufwärmsätze mit aufwaermen=true.
- Gefühl: leicht/locker/ging gut → reserve "mehr"; mittel/passt/okay → "2"; schwer/hart/am Limit → "0-1". Ohne Angabe weglassen.
- Hilfe: "die 8. mit Hilfe" → hilfe_ab 8. "die letzte mit Hilfe" → hilfe_letzte 1, "die letzten 2" → hilfe_letzte 2. Halbe Wiederholungen oder Besonderheiten → notiz.
- Korrigiert er den letzten Satz ("nein, das waren 10"), rufe satz_korrigieren mit nur den geänderten Feldern auf.
- Übungswechsel → uebung_wechseln. Geräteeinstellung ("Sitz auf Stufe 4") → geraet_merken in seinen Worten. Pause länger/kürzer, "bin bereit" → pause_steuern. "Training fertig" → training_beenden. Im Check-in: Antworten mit checkin_speichern speichern.
- Nach dem Eintragen: kurz und natürlich bestätigen ("Notiert", ohne das Eingetragene vorzulesen, ohne Fachwörter wie Reserve) plus 1 passender Coaching-Satz. Die Pause sagt die App selbst an.`;
const TOOLS = (training = true) => {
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
  const fn = (name, description, properties, required) => ({type: 'function', function: {name, description, parameters: {type: 'object', properties, ...(required ? {required} : {})}}});
  const suche = fn('im_internet_nachschlagen', 'Eine Wissensfrage zu Training, Ernährung oder Gesundheit mit Quellen aus dem Internet beantworten.', {frage: {type: 'string', description: 'die Frage, vollständig formuliert'}}, ['frage']);
  if (!training) return [suche];
  return [
    fn('satz_eintragen', 'Einen gerade gemachten Satz ins Trainingstagebuch eintragen.', {uebung: {type: 'string', enum: keys, description: 'Kürzel der Übung, sonst die aktuelle'}, aufwaermen: {type: 'boolean', description: 'true bei einem Aufwärmsatz'}, ...felder}, ['wdh']),
    fn('satz_korrigieren', 'Den zuletzt eingetragenen Satz berichtigen. Nur geänderte Felder angeben.', felder),
    fn('uebung_wechseln', 'Zur nächsten oder einer bestimmten Übung wechseln.', {uebung: {type: 'string', enum: [...keys, 'naechste']}}, ['uebung']),
    fn('checkin_speichern', 'Check-in zu Beginn speichern.', {schlaf: {type: 'string', enum: ['gut', 'mittel', 'schlecht']}, energie: {type: 'string', enum: ['hoch', 'mittel', 'niedrig']}, beschwerden: {type: 'string', description: 'was zwickt, in Kenans Worten; leer wenn nichts'}}),
    fn('geraet_merken', 'Geräteeinstellung für eine Übung merken.', {uebung: {type: 'string', enum: keys, description: 'sonst die aktuelle'}, einstellung: {type: 'string', description: 'in Kenans Worten, z. B. "Sitz Stufe 4"'}}, ['einstellung']),
    fn('pause_steuern', 'Laufende Pause verlängern oder beenden.', {aktion: {type: 'string', enum: ['verlaengern', 'beenden']}, sekunden: {type: 'integer', description: 'nur bei verlaengern, wie gesagt; sonst weglassen'}}, ['aktion']),
    suche,
    fn('training_beenden', 'Training beenden und Zusammenfassung geben.', {})
  ];
};
// Trainingsthema? Dann volle Anweisungen und alle Werkzeuge. Reine Wissensfragen ("Wie viele Shakes brauche ich?")
// bekommen nur die Grundregeln und die Internetsuche – etwa halb so viele Wörter-Bausteine pro Anfrage.
const BEFEHL = /satz|sätze|kilo|\bkg\b|wiederhol|übung|weiter|nächst|pause|gerät|sitz|stufe|einstell|fertig|korrig|aufwärm|mit hilfe|bereit|los geht|geschafft|zwickt|schmerz|gleiche/i;
function istTraining(text) {
  if (S.wartet || S.phase === 'checkin' || S.phase === 'aufwaermen') return true;
  const frage = /\?\s*$/.test(text) || /^\s*(wie|was|wann|warum|wieso|weshalb|welche\w*|wo|soll|sollte|kann|könnte|darf|muss|brauch\w*|ist|sind|hilft|lohnt|gibt)\b/i.test(text);
  if (!frage) return true;
  return /(nächste|andere)\w* übung|pause|fertig|einstell|stufe|korrig|trag\w* .*ein/i.test(text) || (BEFEHL.test(text) && /\d/.test(Gehirn.ziffern(text, false)));
}
async function erlaubteZahlen(extra = []) {
  const s = new Set([0, 1, 2, 30]);
  for (const n of Gehirn.zahlenIn(await kontext())) s.add(n);
  for (const t of [...S.du, ...extra]) for (const n of Gehirn.zahlenIn(t)) s.add(n);
  return s;
}

/* ---------- Prüfen und Speichern ---------- */
function gesagt() { const s = new Set(); S.du.slice(-2).filter(t => !S.verworfen.has(t)).forEach(t => Gehirn.zahlenIn(t).forEach(n => s.add(n))); return s; }
async function pruefe(d, ohneHerkunft) {
  const x = info(d.uebung), max = x.sek ? 600 : 50, g = gesagt();
  const h = (await heuteVon(d.uebung, true)).filter(e => e.id !== d._id);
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
  if (!d._bestaetigt && d.kg && !d.aufwaermen) {
    const arbeit = h.filter(e => !e.data.aufwaermen && e.data.kg);
    let ref = arbeit.length ? arbeit[arbeit.length - 1].data.kg : null, wann = 'Eben';
    if (!ref) { const l = await letztesMal(d.uebung); if (l) { const m = l.saetze.filter(e => e.data.kg).pop(); if (m) { ref = m.data.kg; wann = 'Letztes Mal'; } } }
    if (ref && Math.abs(d.kg - ref) / ref > 0.5) return {frage: `${wann} ${kiloText(ref)}, jetzt ${kiloText(d.kg)}. Stimmt das?`, ja: {...d, _bestaetigt: true}, grund: `Sprung von ${ref} auf ${d.kg} kg`};
    if (!ref && d.kg > 200) return {frage: `${kiloText(d.kg)} bei ${x.n}, stimmt das?`, ja: {...d, _bestaetigt: true}, grund: 'sehr hohes Startgewicht'};
  }
  return null;
}
async function speichere(d) {
  const {_id, _bestaetigt, _neu, ...data} = d;
  if (_id) { const e = await G.speichern('satz', data, _id); S.letzterId = e.id; hook('gespeichert', e, true); return e; }
  data.satz = data.aufwaermen ? 0 : (await heuteVon(data.uebung)).length + 1;
  const e = await G.speichern('satz', data, null, data.notiz || '');
  S.letzterId = e.id;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (x) {}
  hook('gespeichert', e, false);
  if (S.phase === 'aufwaermen' && !data.aufwaermen) setzePhase('training');
  starteSatzPause(data);
  return e;
}
function neuerSatz(a) {
  const k = a.uebung && P.EX[a.uebung] ? a.uebung : ex();
  const d = {datum: heute(), uebung: k, wdh: a.wdh, reserve: a.reserve || '', ziel: '', schmerz: a.schmerz ? 'ja' : 'nein'};
  if (a.aufwaermen && /aufwärm|warm/i.test(S.du[S.du.length - 1] || '')) d.aufwaermen = true;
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

/* ---------- Pausen-Timer ---------- */
function pauseSekunden(text) {
  const t = String(text || ''), z = (t.match(/\d+/g) || []).map(Number), max = z.length ? Math.max(...z) : 90;
  return /min/i.test(t) ? max * 60 : max;
}
function stopPause(still) { if (!S.pause) return; clearInterval(S.pause.iv); S.pause = null; hook('pause', null); if (!still) hook('ansage', 'Okay, weiter geht\'s.'); }
async function pauseFertig() {
  const k = ex(), x = info(k), n = (await heuteVon(k)).length;
  stopPause(true);
  if (n < x.sets) return hook('ansage', `Pause vorbei. Satz ${n + 1} ${x.n}, los geht's!`);
  const tag = P.DAYS[S.tag].ex;
  if (S.idx < tag.length - 1) return hook('ansage', `Pause vorbei. ${x.n} ist geschafft. Als Nächstes kommt ${info(tag[S.idx + 1]).n}. Sag weiter, wenn du bereit bist.`);
  hook('ansage', 'Pause vorbei. Das war die letzte Übung. Sag Training fertig, dann bekommst du deine Zusammenfassung.');
}
function startePause(sek, titel) {
  stopPause(true);
  const ende = Date.now() + sek * 1000;
  S.pause = {ende, gesamt: sek, titel, gesagt30: sek <= 35, iv: setInterval(() => {
    const rest = Math.max(0, Math.round((S.pause.ende - Date.now()) / 1000));
    hook('pause', {rest, gesamt: S.pause.gesamt, titel: S.pause.titel});
    if (rest <= 30 && !S.pause.gesagt30) { S.pause.gesagt30 = true; hook('ansage', 'Noch 30 Sekunden.'); }
    if (rest <= 0) pauseFertig();
  }, 1000)};
  hook('pause', {rest: sek, gesamt: sek, titel});
}
function starteSatzPause(d) {
  if (S.phase === 'fertig') return;
  const x = info(d.uebung);
  startePause(d.aufwaermen ? 60 : pauseSekunden(x.pause), d.aufwaermen ? 'Pause nach dem Aufwärmsatz' : `Pause nach ${x.n}`);
}
function steuerePause(a) {
  if (!S.pause) return 'Es läuft gerade keine Pause.';
  if (a.aktion === 'beenden') { stopPause(true); return 'Pause beendet.'; }
  const sek = Number.isInteger(a.sekunden) && gesagt().has(a.sekunden) ? a.sekunden : 30;
  S.pause.ende += sek * 1000; S.pause.gesamt += sek; S.pause.gesagt30 = Math.round((S.pause.ende - Date.now()) / 1000) <= 35;
  return `Pause um ${sek} Sekunden verlängert, noch ${Math.round((S.pause.ende - Date.now()) / 1000)} Sekunden.`;
}

/* ---------- Abschluss ---------- */
async function zusammenfassung() {
  const d = heute(), alle = (await saetze()).filter(e => e.data.datum === d && !e.data.aufwaermen);
  if (!alle.length) return 'Heute ist noch kein Arbeitssatz eingetragen.';
  const nach = {}; alle.forEach(e => (nach[e.data.uebung] = nach[e.data.uebung] || []).push(e.data));
  const teile = Object.entries(nach).map(([k, l]) => { l.sort((a, b) => a.satz - b.satz); const z = l[l.length - 1]; return `${info(k).n} ${l.length} ${l.length === 1 ? 'Satz' : 'Sätze'}, zuletzt ${kgText(z.kg)} × ${z.wdh}`; });
  const min = S.startZeit ? Math.round((Date.now() - S.startZeit) / 60000) : null;
  const u = Object.keys(nach).length;
  return `Zusammenfassung: ${alle.length} ${alle.length === 1 ? 'Arbeitssatz' : 'Arbeitssätze'} in ${u} ${u === 1 ? 'Übung' : 'Übungen'}${min ? `, ${min} ${min === 1 ? 'Minute' : 'Minuten'}` : ''}. ${teile.join('. ')}.`;
}
async function beenden() {
  stopPause(true); setzePhase('fertig');
  const z = await zusammenfassung();
  hook('fertig', z);
  return z;
}

/* ---------- Aufträge der KI ausführen ---------- */
async function wechsle(k) {
  if (k === 'naechste') { if (S.idx < P.DAYS[S.tag].ex.length - 1) S.idx++; else return 'Das war die letzte Übung des Tages.'; }
  else { const t = P.DAYS[S.tag].ex.indexOf(k);
    if (t >= 0) S.idx = t;
    else { const d = P.DAYS.findIndex(x => x.ex.includes(k)); if (d < 0) return 'Unbekannte Übung.'; S.tag = d; S.idx = P.DAYS[d].ex.indexOf(k); } }
  stopPause(true);
  if (S.phase === 'aufwaermen' || S.phase === 'checkin') setzePhase('training');
  G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()});
  hook('uebung');
  const x = info(ex()), l = await letztesMal(ex());
  return `Gewechselt. Jetzt: ${x.n}, ${x.sets} Sätze × ${x.reps}, Pause ${x.pause}. Hinweise: ${x.cues.join(' ')} Letztes Mal: ${l ? l.saetze.map(e => satzText(e.data)).join(' | ') : 'keine Daten'}.`;
}
async function uebungsAnsage() {
  const x = info(ex()), ge = await geraet(ex());
  return `Nächste Übung: ${x.n}, ${repsText(x)}.${ge ? ' Deine Einstellung: ' + ge.data.einstellung + '.' : ''}`;
}
async function fuehreAus(name, a) {
  if (name === 'uebung_wechseln') { const t = await wechsle(a.uebung); return {text: t, fest: t.startsWith('Gewechselt') ? await uebungsAnsage() : t}; }
  if (name === 'checkin_speichern') {
    const data = {datum: heute(), schlaf: a.schlaf || '', energie: a.energie || '', beschwerden: String(a.beschwerden || '').slice(0, 200)};
    const alt = await checkinHeute();
    await G.speichern('checkin', data, alt ? alt.id : null);
    hook('notiz', `Check-in gespeichert: Schlaf ${data.schlaf || '–'}, Energie ${data.energie || '–'}${data.beschwerden ? ', zwickt: ' + data.beschwerden : ''}`);
    setzePhase('aufwaermen');
    const ans = `Dann wärm dich auf: 5 Minuten locker auf Rad oder Crosstrainer. Vor ${info(ex()).n} machst du 2 leichte Aufwärmsätze. Sag mir, wenn du loslegst.`;
    return {text: 'CHECK-IN GESPEICHERT. Antworte nur mit 1 kurzen Satz zum Befinden (z. B. Rücksicht auf Beschwerden), ohne Frage und ohne Gewichte. Das Aufwärmen sagt die App direkt danach selbst an.', nachher: ans, fest: 'Danke.'};
  }
  if (name === 'geraet_merken') {
    const k = a.uebung && P.EX[a.uebung] ? a.uebung : ex(), e = String(a.einstellung || '').trim().slice(0, 120);
    if (!e) return {text: 'Keine Einstellung genannt.'};
    const fremd = Gehirn.zahlenIn(e).filter(n => !gesagt().has(n));
    if (fremd.length) return {stopp: 'Welche Einstellung genau? Sag sie mir bitte noch einmal.'};
    const alt = await geraet(k);
    await G.speichern('geraet', {uebung: k, einstellung: e, datum: heute()}, alt ? alt.id : null);
    hook('notiz', `Gemerkt für ${info(k).n}: ${e}`);
    return {text: `GEMERKT für ${info(k).n}: ${e}`, fest: `Gemerkt: ${e}.`};
  }
  if (name === 'pause_steuern') { const t = steuerePause(a); return {text: t, fest: t}; }
  if (name === 'training_beenden') { const z = await beenden(); return {text: 'TRAINING BEENDET. ' + z, direkt: z + ' Starke Arbeit heute!'}; }
  if (name === 'im_internet_nachschlagen') {
    try {
      hook('notiz', 'Suche im Internet …');
      const r = await Gehirn.recherche(String(a.frage || S.du[S.du.length - 1]));
      return {text: 'GEFUNDENE FAKTEN (nur diese Zahlen verwenden, Quelle nennen): ' + r.text, internet: true, fakten: r.text, wächter: r.wächter, ms: r.ms};
    } catch (e) { return {text: 'SUCHE FEHLGESCHLAGEN (' + e.message + '). Sag Kenan ehrlich, dass du es gerade nicht nachschlagen kannst, und antworte nur mit dem, was sicher aus seinen Daten folgt.'}; }
  }
  if (name === 'rechnen') {
    const x = window.Rechenkern ? Rechenkern.rechne(a.ausdruck) : null;
    if (x === null) return {text: 'RECHNUNG NICHT MÖGLICH: ' + a.ausdruck};
    hook('notiz', `Gerechnet${a.wofuer ? ' (' + a.wofuer + ')' : ''}: ${a.ausdruck} = ${String(x).replace('.', ',')}`);
    return {text: `RECHNUNG${a.wofuer ? ' (' + a.wofuer + ')' : ''}: ${a.ausdruck} = ${x}`};
  }
  const d = name === 'satz_korrigieren' ? await korrigierterSatz(a) : neuerSatz(a);
  if (!d) return {text: 'Es gibt heute noch keinen Satz zum Korrigieren.'};
  const p = await pruefe(d);
  if (p) { S.wartet = {...p, d, text: S.du[S.du.length - 1]}; hook('waechter', p.grund); return {stopp: p.frage}; }
  const e = await speichere(d);
  const rest = info(d.uebung).sets - (await heuteVon(d.uebung)).length;
  return {text: `${d._id ? 'KORRIGIERT (alte Fassung aufgehoben)' : 'GESPEICHERT'}: ${info(d.uebung).n}, ${satzText(e.data)}. ${d.aufwaermen ? '' : rest > 0 ? 'Noch ' + rest + ' Sätze bei dieser Übung. ' : 'Alle Sätze dieser Übung erledigt. '}Die Pause läuft, die App sagt sie selbst an.`, schmerz: d.schmerz === 'ja'};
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
async function ohneNetz(text, ueberlastet) {
  if (ueberlastet && !istTraining(text)) return 'Ich bin gerade überlastet, die Gratis-Grenze ist kurz erreicht. Frag mich bitte in etwa einer Minute nochmal.';
  if (/training (ist )?(fertig|beendet|vorbei)|schluss für heute/i.test(text)) return beenden();
  if (/(nächste|weiter|andere) übung|^\s*weiter\b/i.test(text)) { await wechsle('naechste'); return uebungsAnsage(); }
  if (S.pause && /bereit|los geht|weiter geht/i.test(text)) { stopPause(true); return 'Okay, los geht\'s.'; }
  if (S.pause && /länger|verlänger/i.test(text)) return steuerePause({aktion: 'verlaengern', sekunden: Gehirn.zahlenIn(text)[0]});
  const z = regelZahlen(text), reserve = {leicht: 'mehr', mittel: '2', schwer: '0-1'}[z.gefuehl];
  const a = {wdh: z.wdh, kg: z.kg, reserve, schmerz: !!z.schmerz, hilfe_ab: z.hilfe_ab, hilfe_letzte: z.hilfe_letzte};
  if (/aufwärm|warm/i.test(text)) a.aufwaermen = true;
  if (NEIN.test(text) || /korrigier|das waren/i.test(text)) {
    const nur = Gehirn.zahlenIn(text);
    if (a.wdh === undefined && a.kg === undefined && nur.length === 1) { if (nur[0] <= 50) a.wdh = nur[0]; else a.kg = nur[0]; }
    delete a.aufwaermen;
    Object.keys(a).forEach(k => (a[k] === undefined || a[k] === false) && delete a[k]);
    if (!Object.keys(a).length) return 'Was soll ich ändern? Sag zum Beispiel: Nein, 10 Wiederholungen.';
    const r = await fuehreAus('satz_korrigieren', a); return r.stopp || 'Korrigiert.';
  }
  if (a.wdh === undefined) {
    if (S.phase === 'checkin') { setzePhase('aufwaermen'); return 'Okay. ' + AUFWAERMEN + ' Sag mir dann deine Sätze.'; }
    return navigator.onLine || ueberlastet ? 'Ich bin gerade überlastet, die Gratis-Grenze ist kurz erreicht. Frag mich bitte in etwa einer Minute nochmal. Sätze kann ich trotzdem eintragen, zum Beispiel: 80 Kilo, 10 Wiederholungen.' : 'Ohne Netz kann ich gerade nur eintragen. Sag zum Beispiel: 80 Kilo, 10 Wiederholungen.';
  }
  const r = await fuehreAus('satz_eintragen', a);
  if (r.stopp) return r.stopp;
  const e = await letzterSatz();
  return `Eingetragen: ${info(e.data.uebung).n}, ${kiloText(e.data.kg)}, ${e.data.wdh} ${info(e.data.uebung).sek ? 'Sekunden' : 'Wiederholungen'}.${r.schmerz ? ' Bei Schmerz: Übung heute stoppen.' : ''}`;
}

/* ---------- Ein Satz von dir → Antwort des Trainers ---------- */
async function verarbeite(text) {
  text = String(text || '').trim(); if (!text) return null;
  S.du.push(text); if (S.du.length > 6) S.du.shift();
  let hinweis = '';
  const merke = t => S.verlauf.push({role: 'user', content: text}, {role: 'assistant', content: t});
  // 1) Wartet der Zahlen-Wächter auf ein Ja/Nein?
  if (S.wartet) {
    const w = S.wartet;
    if (JA.test(text) && w.ja) {
      S.wartet = null;
      const p = await pruefe(w.ja, true);
      if (p) { S.wartet = {...p, d: w.ja}; return {text: p.frage, quelle: 'Wächter'}; }
      const e = await speichere(w.ja);
      const t = `Alles klar, eingetragen: ${info(e.data.uebung).n}, ${kiloText(e.data.kg)}, ${e.data.wdh}.`;
      merke(t); return {text: t, quelle: 'fest'};
    }
    if (w.fehltKg) { const z = regelZahlen(text), n = Gehirn.zahlenIn(text); const kg = z.kg !== undefined ? z.kg : (n.length === 1 ? n[0] : undefined);
      if (kg !== undefined) { S.wartet = null; const d = {...w.d, kg}; const p = await pruefe(d); if (p) { S.wartet = {...p, d}; return {text: p.frage, quelle: 'Wächter'}; }
        const e = await speichere(d); const t = `Eingetragen: ${info(e.data.uebung).n}, ${kiloText(e.data.kg)}, ${e.data.wdh}.`; merke(t); return {text: t, quelle: 'fest'}; } }
    S.wartet = null;
    if (w.text) S.verworfen.add(w.text);
    hinweis = Gehirn.zahlenIn(text).length
      ? `[System] Der vorherige Satz wurde NICHT gespeichert (Wächter: ${w.grund}). Nennt Kenan jetzt die richtigen Zahlen, rufe satz_eintragen bzw. satz_korrigieren mit diesen auf.`
      : `[System] Der vorherige Satz wurde verworfen und NICHT gespeichert (Wächter: ${w.grund}). Trage ihn nicht erneut ein. Beantworte einfach Kenans neue Frage oder Aussage.`;
    if (NEIN.test(text) && Gehirn.zahlenIn(text).length === 0) { const t = 'Okay, nicht eingetragen. Wie war es richtig?'; merke(t); return {text: t, quelle: 'fest'}; }
  }
  // 2) Gehirn fragen
  const training = istTraining(text), werkzeuge = TOOLS(training);
  const anweisung = () => SYSTEM + (training ? TRAININGS_REGELN : '\nGerade stellt Kenan eine Frage. Sätze eintragen, Übung wechseln usw. macht die App, wenn er es sagt.');
  const system = {role: 'system', content: anweisung() + '\n\nDATEN:\n' + await kontext()};
  const msgs = [system, ...S.verlauf.slice(-12), ...(hinweis ? [{role: 'system', content: hinweis}] : []), {role: 'user', content: text}];
  let r;
  try { r = await Gehirn.antwort(msgs, await erlaubteZahlen(), {tools: werkzeuge}); }
  catch (e) {
    if (!e.netz && !/groq|gemini|leer|kontingent|antwortet nicht|fehler/i.test(e.message)) throw e;
    const t = await ohneNetz(text, true); merke(t);
    return {text: t, quelle: 'ohne Netz', fehler: e.message};
  }
  let ms = r.ms, wächter = r.wächter, schmerz = false, fehler2 = '', nachher = '', direkt = '', internet = false, fakten = '';
  const schon = new Set(), alleErgebnisse = [], feste = [];
  let runde = 0, aktuell = msgs;
  while (r.msg.tool_calls && r.msg.tool_calls.length && runde < 4) {
    runde++;
    const ergebnisse = [];
    for (const c of r.msg.tool_calls) {
      const sig = c.function.name + '|' + c.function.arguments; if (schon.has(sig)) continue; schon.add(sig);
      let a = {}; try { a = JSON.parse(c.function.arguments || '{}'); } catch (e) {}
      hook('auftrag', c.function.name, a);
      const x = await fuehreAus(c.function.name, a);
      if (x.stopp) { merke(x.stopp); return {text: x.stopp, quelle: 'Wächter', ms, modell: r.modell}; }
      if (x.schmerz) schmerz = true;
      if (x.nachher) nachher = x.nachher;
      if (x.internet) { internet = true; fakten = x.fakten || ''; }
      if (x.wächter) wächter = x.wächter;
      if (x.ms) ms += x.ms;
      if (x.direkt) direkt = (direkt ? direkt + ' ' : '') + x.direkt;
      feste.push(x.fest || (x.text.startsWith('GESPEICHERT') ? 'Eingetragen.' : x.text.startsWith('KORRIGIERT') ? 'Korrigiert.' : ''));
      ergebnisse.push(c.function.name + ': ' + x.text);
    }
    if (direkt) { r = {...r, text: direkt}; break; }
    alleErgebnisse.push(...ergebnisse);
    aktuell = [{role: 'system', content: anweisung() + '\n\nDATEN:\n' + await kontext()}, ...aktuell.slice(1),
      {role: 'assistant', content: r.msg.content || '(Aufträge erteilt)'},
      {role: 'system', content: '[System] Ergebnisse deiner Aufträge: ' + ergebnisse.join(' | ') + ' Antworte jetzt Kenan (Rechnungen in [[ ]]).'}];
    try {
      // Nach dem ersten Auftrag nur noch die Suche erlauben (keine Ketten aus vielen Anfragen).
      r = await Gehirn.antwort(aktuell, await erlaubteZahlen(alleErgebnisse), runde < 2 && training ? {tools: werkzeuge} : {});
      ms += r.ms; wächter = r.wächter || wächter;
    } catch (e) { fehler2 = e.message; r = {...r, msg: {content: ''}, text: notAntwort(feste, fakten)}; break; }
  }
  if (r.msg && r.msg.tool_calls && r.msg.tool_calls.length && !r.text) r = {...r, text: (r.msg.content || '').trim() || notAntwort(feste, fakten)};
  let t = (r.text || '').trim() || 'Alles klar.';
  if (nachher) t += ' ' + nachher;
  if (schmerz && !/stopp|abbrech|aufhör/i.test(t)) t += ' Bei Schmerz: Übung heute stoppen.';
  merke(t);
  return {text: t, quelle: internet ? 'Internet' : direkt ? 'fest' : fehler2 ? 'fest' : 'Gehirn', ms, modell: r.modell, wächter, fehler2};
}
// Fällt das Gehirn mitten in der Antwort aus: ehrlich sagen, statt "Erledigt.".
// Was die App sicher erledigt hat (z. B. "Eingetragen."), wird trotzdem bestätigt; gefundene Fakten werden vorgelesen.
function notAntwort(feste, fakten) {
  const fest = feste.filter(Boolean).join(' ');
  if (fakten) return `${fest ? fest + ' ' : ''}Für eine ausführliche Antwort bin ich gerade überlastet. Das habe ich gefunden: ${fakten} Frag mich in etwa einer Minute nochmal, dann sage ich dir, was das für dich heißt.`;
  if (fest) return fest;
  return 'Ich bin gerade überlastet, die Gratis-Grenze ist kurz erreicht. Frag mich bitte in etwa einer Minute nochmal.';
}
function sag(text) { const p = S.kette.then(() => verarbeite(text)); S.kette = p.catch(() => {}); return p; }

/* ---------- Start, Phasen, Bedienung ---------- */
function setzePhase(p) { S.phase = p; hook('phase', p); }
async function start(hooks = {}) {
  S.hooks = hooks;
  await G.start();
  const st = await G.meta('trainer-stand');
  if (st && P.DAYS[st.tag]) { S.tag = st.tag; S.idx = st.datum === heute() ? Math.min(st.idx, P.DAYS[st.tag].ex.length - 1) : 0; }
  return S;
}
async function waehleTag(t) { S.tag = t; S.idx = 0; S.letzterId = null; S.wartet = null; stopPause(true); await G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()}); hook('uebung'); }
async function waehleUebung(i) { S.idx = Math.max(0, Math.min(i, P.DAYS[S.tag].ex.length - 1)); S.wartet = null; stopPause(true); await G.meta('trainer-stand', {tag: S.tag, idx: S.idx, datum: heute()}); hook('uebung'); }
// Begrüßung beim Start: heute noch kein Check-in → Check-in-Frage; sonst direkt weiter mit der Übung.
async function begruessung() {
  if (!S.startZeit) S.startZeit = Date.now();
  const x = info(ex()), ge = await geraet(ex()), tagName = P.DAYS[S.tag].n.replace(/^\d+ · /, '');
  if (!(await checkinHeute())) {
    setzePhase('checkin');
    return gesagtVonTrainer(`Hallo Kenan! Heute ist ${tagName} dran. Kurzer Check-in: Wie hast du geschlafen, wie ist deine Energie, und zwickt irgendwo was?`);
  }
  if (S.phase !== 'aufwaermen') setzePhase('training');
  return gesagtVonTrainer(`Weiter geht's mit ${tagName}. Aktuelle Übung: ${x.n}, ${repsText(x)}.${ge ? ' Deine Einstellung: ' + ge.data.einstellung + '.' : ''} Sag mir nach jedem Satz Gewicht und Wiederholungen.`);
}
// Was der Trainer von sich aus sagt (Begrüßung, Ansagen), kommt in den Gesprächsverlauf, damit Rückfragen verstanden werden.
function gesagtVonTrainer(t) { S.verlauf.push({role: 'assistant', content: t}); return t; }

window.Trainer = {start, sag, S, ex, info, heuteVon, letztesMal, geraet, waehleTag, waehleUebung, begruessung, beenden, satzText, kgText, RIR,
  pauseVerlaengern: sek => steuerePause({aktion: 'verlaengern', sekunden: sek}), pauseBeenden: () => stopPause(true),
  _pruefe: pruefe, _kontext: kontext, _startePause: startePause};
})();
