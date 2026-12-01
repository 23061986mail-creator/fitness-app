/* Plan-Generator (Bauschritt 2, 01.12.2026) – feste Coach-Regeln, keine KI.
   Enthält: 4-Tage-Plan Ober/Unter, Volumen pro Muskel, Zeit-Varianten (30/45/60/Voll) mit ehrlicher Dauer,
   6-Wochen-Block mit fester Erholungswoche, Pausen-/Urlaubsregeln, Studio-Geräte mit gleichwertigen Varianten.
   Alles sind reine Rechen-Funktionen: Eingabe = Verlauf + Einstellungen, Ausgabe = Plan. Nichts wird hier gespeichert. */
(() => {
const CUES = (window.Plan && window.Plan.EX) || {};

/* ---------- Geräte ---------- */
const GERAETE = [
  {k: 'lh', n: 'Langhantel mit Ablage', kurz: 'Langhantel'},
  {k: 'kh', n: 'Kurzhanteln', kurz: 'Kurzhanteln'},
  {k: 'kabel', n: 'Kabelzug', kurz: 'Kabelzug'},
  {k: 'masch', n: 'Maschinen', kurz: 'Maschinen'},
  {k: 'multi', n: 'Multipresse', kurz: 'Multipresse'},
  {k: 'bank', n: 'Verstellbare Bank', kurz: 'Bank'},
  {k: 'stange', n: 'Klimmzugstange', kurz: 'Klimmzugstange'}
];
const ALLE_GERAETE = GERAETE.map(g => g.k);
const GERAET_NAME = {lh: 'Langhantel', kh: 'Kurzhantel', kabel: 'Kabelzug', masch: 'Maschine', multi: 'Multipresse', bank: 'Bank', stange: 'Klimmzugstange', kg: 'Körpergewicht'};
function geraeteText(liste) {
  const l = ALLE_GERAETE.filter(k => (liste || []).includes(k));
  if (l.length === ALLE_GERAETE.length) return 'alle Geräte';
  if (l.length === 0) return 'nur Körpergewicht';
  if (l.length === ALLE_GERAETE.length - 1) return 'alles außer ' + GERAETE.find(g => !l.includes(g.k)).kurz;
  return l.map(k => GERAETE.find(g => g.k === k).kurz).join(' · ');
}

/* ---------- Muskeln und Wochenziel ---------- */
const MUSKEL = {brust: 'Brust', ruecken: 'Rücken', lat: 'seitlicher Rücken', schulter: 'Schultern', seite: 'Schulter seitlich', hinten: 'hintere Schulter',
  bizeps: 'Bizeps', trizeps: 'Trizeps', quad: 'Oberschenkel vorne', ham: 'Oberschenkel hinten', po: 'Po', wade: 'Waden', bauch: 'Bauch'};
// Für das Wochenziel zählen diese Gruppen (seitlicher Rücken zählt zum Rücken).
const GRUPPE = {lat: 'ruecken'};
const ZAEHLT = ['brust', 'ruecken', 'seite', 'bizeps', 'trizeps', 'quad', 'ham', 'po', 'wade', 'bauch'];
const ZIEL_MIN = 10, ZIEL_MAX = 12;   // harte Sätze pro Muskel und Woche (Anfang 10–12)

/* ---------- Übungen (Bewegungen) mit Geräte-Varianten ----------
   art: haupt | zusatz · schwer: Pause 2,5–3 Min · einseitig: doppelte Arbeitszeit
   v: [Schlüssel, Name, benötigte Geräte, Gerät, Extras] in Wunsch-Reihenfolge. Die erste passende (und am Tag noch freie) Variante wird genommen.
   Extras: e = einseitig (je Arm/Bein), r = eigene Wiederholungen, c = eigene Hinweise. Körpergewicht (kg) geht immer. */
const KG_REPS = '12–20';
const B = {
  bank: {art: 'haupt', schwer: true, reps: '6–10', m: 'brust', s: ['trizeps', 'schulter'], cue: 'bank', v: [
    ['lh', 'Bankdrücken', ['lh', 'bank'], 'lh'], ['multi', 'Bankdrücken Multipresse', ['multi', 'bank'], 'multi'], ['kh', 'Bankdrücken Kurzhantel', ['kh', 'bank'], 'kh'],
    ['khb', 'Bodendrücken Kurzhantel', ['kh'], 'kh', {c: ['Rücken auf dem Boden, Knie angewinkelt.', 'Hanteln über der Brust, Ellbogen etwa 45° vom Körper.', 'Langsam runter, bis die Oberarme den Boden berühren.']}],
    ['masch', 'Brustpresse Maschine', ['masch'], 'masch'], ['kg', 'Liegestütze', [], 'kg', {c: ['Hände etwas breiter als die Schultern.', 'Körper eine gerade Linie, Bauch und Po fest.', 'Brust fast bis zum Boden, dann kräftig hochdrücken.']}]]},
  rowc: {art: 'haupt', reps: '8–12', m: 'ruecken', s: ['bizeps', 'hinten'], cue: 'rowc', v: [
    ['kabel', 'Rudern am Kabel', ['kabel'], 'kabel'], ['masch', 'Rudern an der Maschine', ['masch'], 'masch'], ['lh', 'Rudern vorgebeugt Langhantel', ['lh'], 'lh'],
    ['kh', 'Rudern vorgebeugt Kurzhantel', ['kh'], 'kh'], ['kg', 'Rudern am Tisch', [], 'kg', {c: ['Unter einen stabilen Tisch legen, Tischkante greifen.', 'Körper gerade, Brust zur Tischkante ziehen.', 'Langsam ablassen.']}]]},
  ohp: {art: 'haupt', reps: '8–12', m: 'schulter', s: ['seite', 'trizeps'], cue: 'ohp', v: [
    ['kh', 'Schulterdrücken Kurzhantel', ['kh'], 'kh'], ['masch', 'Schulterdrücken Maschine', ['masch'], 'masch'], ['multi', 'Schulterdrücken Multipresse', ['multi'], 'multi'],
    ['lh', 'Schulterdrücken Langhantel', ['lh'], 'lh'], ['kg', 'Pike-Liegestütze', [], 'kg', {r: '8–15', c: ['Liegestütz-Position, Po hoch – der Körper bildet ein umgedrehtes V.', 'Kopf zwischen den Händen Richtung Boden senken.', 'Wieder hochdrücken.']}]]},
  lat: {art: 'haupt', reps: '8–12', m: 'lat', s: ['bizeps'], cue: 'lat', v: [
    ['kabel', 'Latzug', ['kabel'], 'kabel'], ['masch', 'Latzug Maschine', ['masch'], 'masch'], ['stange', 'Klimmzüge (mit Hilfe)', ['stange'], 'kg', {r: '5–10', c: ['Stange etwas breiter als schulterbreit greifen.', 'Brust zur Stange ziehen, Schultern unten.', 'Zu schwer? Mit Band oder Fuß auf einer Bank helfen.']}],
    ['kg', 'Rudern am Tisch', [], 'kg', {c: ['Unter einen stabilen Tisch legen, Tischkante greifen.', 'Körper gerade, Brust zur Tischkante ziehen.', 'Langsam ablassen.']}]]},
  curl: {art: 'zusatz', reps: '10–15', m: 'bizeps', s: [], cue: 'curl', v: [
    ['kh', 'Bizepscurls', ['kh'], 'kh'], ['kabel', 'Bizepscurls am Kabel', ['kabel'], 'kabel'], ['lh', 'Bizepscurls Langhantel', ['lh'], 'lh'],
    ['masch', 'Bizepsmaschine', ['masch'], 'masch'], ['kg', 'Curls mit Rucksack', [], 'kg', {c: ['Rucksack mit Büchern oder Wasserflaschen füllen, am Griff halten.', 'Ellbogen fest an der Seite.', 'Langsam hoch und runter.']}]]},
  lateral: {art: 'zusatz', reps: '12–15', m: 'seite', s: [], cue: 'lateral', v: [
    ['kh', 'Seitheben', ['kh'], 'kh'], ['kabel', 'Seitheben am Kabel', ['kabel'], 'kabel', {e: true}], ['masch', 'Seitheben Maschine', ['masch'], 'masch'],
    ['kg', 'Seitheben mit Wasserflaschen', [], 'kg', {r: '15–25'}]]},
  tri: {art: 'zusatz', reps: '10–15', m: 'trizeps', s: [], cue: 'tri', v: [
    ['kabel', 'Trizeps am Kabel', ['kabel'], 'kabel'], ['masch', 'Trizepsmaschine', ['masch'], 'masch'], ['kh', 'Trizeps über Kopf Kurzhantel', ['kh'], 'kh', {c: ['Eine Hantel mit beiden Händen hinter dem Kopf halten.', 'Ellbogen zeigen nach vorn und bleiben ruhig.', 'Arme nach oben strecken, langsam zurück.']}],
    ['lh', 'French Press Langhantel', ['lh', 'bank'], 'lh'], ['kgb', 'Dips an der Bank', ['bank'], 'kg', {c: ['Hände hinter dir auf der Bankkante, Beine nach vorn.', 'Ellbogen nach hinten beugen, Po dicht an der Bank.', 'Wieder hochdrücken.']}],
    ['kg', 'Enge Liegestütze', [], 'kg', {c: ['Hände unter den Schultern, Ellbogen dicht am Körper.', 'Körper gerade, Bauch fest.', 'Runter und hochdrücken.']}]]},
  squat: {art: 'haupt', schwer: true, reps: '6–10', m: 'quad', s: ['po'], cue: 'squat', v: [
    ['lh', 'Kniebeuge', ['lh'], 'lh'], ['multi', 'Kniebeuge Multipresse', ['multi'], 'multi'], ['masch', 'Hackenschmidt Maschine', ['masch'], 'masch'],
    ['kh', 'Goblet-Kniebeuge Kurzhantel', ['kh'], 'kh', {c: ['Hantel senkrecht vor der Brust halten.', 'Füße schulterbreit, Po nach hinten unten, Brust aufrecht.', 'Tief runter, Knie zeigen in Richtung Fußspitzen.']}],
    ['kg', 'Kniebeuge Körpergewicht (langsam)', [], 'kg', {c: ['3 Sekunden runter, 1 Sekunde unten halten.', 'Füße schulterbreit, Brust aufrecht.', 'Zu leicht? Einbeinig an einer Wand üben.']}]]},
  rdl: {art: 'haupt', schwer: true, reps: '8–12', m: 'ham', s: ['po'], cue: 'rdl', v: [
    ['lh', 'Rumänisches Kreuzheben', ['lh'], 'lh'], ['kh', 'Rumänisches Kreuzheben Kurzhantel', ['kh'], 'kh'], ['multi', 'Rumänisches Kreuzheben Multipresse', ['multi'], 'multi'],
    ['kabel', 'Pull-Through am Kabel', ['kabel'], 'kabel', {c: ['Rücken zum Kabel, Seil zwischen den Beinen.', 'Po nach hinten schieben, Rücken gerade.', 'Hüfte kräftig nach vorn strecken.']}],
    ['masch', 'Rückenstrecker (Hyperextension)', ['masch'], 'masch', {r: '10–15', c: ['Hüfte auf dem Polster, Fersen fest eingehakt.', 'Mit geradem Rücken nach vorn unten beugen.', 'Mit Po und hinterem Oberschenkel wieder hoch bis zur Linie.']}],
    ['kg', 'Einbeiniges Kreuzheben', [], 'kg', {e: true, c: ['Auf einem Bein stehen, Knie leicht gebeugt.', 'Oberkörper nach vorn, anderes Bein gerade nach hinten.', 'Rücken gerade, langsam zurück.']}]]},
  press: {art: 'zusatz', reps: '10–15', m: 'quad', s: ['po'], cue: 'press', v: [
    ['masch', 'Beinpresse', ['masch'], 'masch'], ['multi', 'Kniebeuge Multipresse', ['multi'], 'multi'], ['kh', 'Goblet-Kniebeuge Kurzhantel', ['kh'], 'kh'],
    ['khb', 'Ausfallschritte Kurzhantel', ['kh'], 'kh', {e: true}], ['kg', 'Ausfallschritte', [], 'kg', {e: true}]]},
  curlleg: {art: 'zusatz', reps: '10–15', m: 'ham', s: [], cue: 'curlleg', v: [
    ['masch', 'Beinbeuger liegend', ['masch'], 'masch'], ['kabel', 'Beinbeuger am Kabel', ['kabel'], 'kabel', {e: true}], ['kh', 'Beinbeuger Kurzhantel liegend', ['kh', 'bank'], 'kh'],
    ['kg', 'Beinbeuger auf Socken (Gleiten)', [], 'kg', {r: '8–15', c: ['Rückenlage, Fersen auf glattem Boden (Socken).', 'Hüfte hoch, Fersen Richtung Po ziehen.', 'Langsam wieder ausstrecken.']}]]},
  calf: {art: 'zusatz', reps: '10–15', m: 'wade', s: [], cue: 'calf', v: [
    ['masch', 'Wadenheben stehend', ['masch'], 'masch'], ['multi', 'Wadenheben Multipresse', ['multi'], 'multi'], ['kh', 'Wadenheben einbeinig Kurzhantel', ['kh'], 'kh', {e: true}],
    ['kg', 'Wadenheben einbeinig', [], 'kg', {e: true}]]},
  beinheben: {art: 'zusatz', reps: '8–15', m: 'bauch', s: [], bauch: true, v: [
    ['stange', 'Beinheben hängend', ['stange'], 'kg', {c: ['An der Stange hängen, Schultern aktiv nach unten.', 'Knie (später gestreckte Beine) kontrolliert hoch, Becken einrollen.', 'Langsam runter, nicht schwingen.']}],
    ['kg', 'Beinheben liegend', [], 'kg', {c: ['Rückenlage, Hände neben dem Po.', 'Beine gestreckt hochheben, unterer Rücken bleibt am Boden.', 'Langsam ablassen, Füße nicht ablegen.']}]]},
  incline: {art: 'haupt', schwer: true, reps: '8–12', m: 'brust', s: ['schulter', 'trizeps'], cue: 'incline', v: [
    ['kh', 'Schrägbankdrücken Kurzhantel', ['kh', 'bank'], 'kh'], ['lh', 'Schrägbankdrücken Langhantel', ['lh', 'bank'], 'lh'], ['multi', 'Schrägbankdrücken Multipresse', ['multi', 'bank'], 'multi'],
    ['masch', 'Schrägbank-Presse Maschine', ['masch'], 'masch'], ['khb', 'Bodendrücken Kurzhantel', ['kh'], 'kh'],
    ['kg', 'Liegestütze Füße erhöht', [], 'kg', {c: ['Füße auf Stuhl oder Bett, Hände am Boden.', 'Körper gerade, Bauch fest.', 'Kopf Richtung Boden, dann hochdrücken.']}]]},
  latn: {art: 'haupt', reps: '6–10', m: 'lat', s: ['bizeps'], cue: 'latn', v: [
    ['kabel', 'Latzug eng', ['kabel'], 'kabel'], ['masch', 'Latzug eng Maschine', ['masch'], 'masch'], ['stange', 'Klimmzüge eng (mit Hilfe)', ['stange'], 'kg', {r: '5–10'}],
    ['kh', 'Überzüge Kurzhantel', ['kh', 'bank'], 'kh', {c: ['Quer auf der Bank, Hantel mit beiden Händen über der Brust.', 'Arme leicht gebeugt hinter den Kopf senken.', 'Mit dem Rücken zurück über die Brust ziehen.']}],
    ['kg', 'Rudern am Tisch eng', [], 'kg']]},
  dbrow: {art: 'haupt', reps: '8–12', m: 'ruecken', s: ['bizeps', 'hinten'], einseitig: true, cue: 'dbrow', v: [
    ['kh', 'Kurzhantel-Rudern einarmig', ['kh', 'bank'], 'kh'], ['kabel', 'Rudern einarmig am Kabel', ['kabel'], 'kabel'], ['masch', 'Rudern einarmig Maschine', ['masch'], 'masch'],
    ['khb', 'Kurzhantel-Rudern einarmig (Hand am Knie)', ['kh'], 'kh'], ['lh', 'Rudern vorgebeugt Langhantel', ['lh'], 'lh', {e: false}], ['kg', 'Rudern am Tisch einarmig', [], 'kg']]},
  fly: {art: 'zusatz', reps: '10–15', m: 'brust', s: [], cue: 'fly', v: [
    ['masch', 'Butterfly', ['masch'], 'masch'], ['kabel', 'Butterfly am Kabel', ['kabel'], 'kabel'], ['kh', 'Fliegende Kurzhantel', ['kh', 'bank'], 'kh'], ['kg', 'Liegestütze breit', [], 'kg']]},
  face: {art: 'zusatz', reps: '12–15', m: 'hinten', s: [], cue: 'face', v: [
    ['kabel', 'Face Pulls', ['kabel'], 'kabel'], ['masch', 'Reverse Butterfly', ['masch'], 'masch'], ['kh', 'Vorgebeugtes Seitheben', ['kh'], 'kh'], ['kg', 'Y-T-Heben liegend', [], 'kg']]},
  hammer: {art: 'zusatz', reps: '10–15', m: 'bizeps', s: [], cue: 'hammer', v: [
    ['kh', 'Hammercurls', ['kh'], 'kh'], ['kabel', 'Hammercurls am Kabel (Seil)', ['kabel'], 'kabel'], ['masch', 'Bizepsmaschine', ['masch'], 'masch'],
    ['kg', 'Hammercurls mit Rucksack', [], 'kg']]},
  trio: {art: 'zusatz', reps: '10–15', m: 'trizeps', s: [], v: [
    ['kabel', 'Trizeps über Kopf', ['kabel'], 'kabel', {c: ['Rücken zum Kabel, Seil hinter dem Kopf.', 'Ellbogen zeigen nach vorn und bleiben ruhig.', 'Arme nach vorn oben strecken, langsam zurück in die Dehnung.']}],
    ['kh', 'Trizeps über Kopf Kurzhantel', ['kh'], 'kh', {c: ['Eine Hantel mit beiden Händen hinter dem Kopf halten.', 'Ellbogen zeigen nach vorn und bleiben ruhig.', 'Arme nach oben strecken, langsam zurück.']}],
    ['masch', 'Trizepsmaschine', ['masch'], 'masch'], ['kgb', 'Dips an der Bank', ['bank'], 'kg'], ['kg', 'Enge Liegestütze', [], 'kg']]},
  hip: {art: 'haupt', schwer: true, reps: '8–12', m: 'po', s: ['ham'], cue: 'hip', v: [
    ['lh', 'Hip Thrust', ['lh', 'bank'], 'lh'], ['multi', 'Hip Thrust Multipresse', ['multi', 'bank'], 'multi'], ['masch', 'Hip Thrust Maschine', ['masch'], 'masch'],
    ['kh', 'Hip Thrust Kurzhantel', ['kh', 'bank'], 'kh'], ['khb', 'Po-Brücke Kurzhantel', ['kh'], 'kh'], ['kg', 'Hip Thrust einbeinig', [], 'kg', {e: true}]]},
  bulg: {art: 'haupt', reps: '8–12', m: 'quad', s: ['po'], einseitig: true, cue: 'bulg', v: [
    ['kh', 'Bulgarische Kniebeuge', ['kh', 'bank'], 'kh'], ['multi', 'Bulgarische Kniebeuge Multipresse', ['multi', 'bank'], 'multi'], ['khb', 'Ausfallschritte Kurzhantel', ['kh'], 'kh'],
    ['kgb', 'Bulgarische Kniebeuge Körpergewicht', ['bank'], 'kg'], ['kg', 'Ausfallschritte rückwärts', [], 'kg']]},
  ext: {art: 'zusatz', reps: '10–15', m: 'quad', s: [], cue: 'ext', v: [
    ['masch', 'Beinstrecker', ['masch'], 'masch'], ['kabel', 'Beinstrecker am Kabel', ['kabel'], 'kabel', {e: true}], ['kg', 'Sissy-Kniebeuge', [], 'kg', {r: '8–15'}]]},
  curlseat: {art: 'zusatz', reps: '10–15', m: 'ham', s: [], cue: 'curlseat', v: [
    ['masch', 'Beinbeuger sitzend', ['masch'], 'masch'], ['kabel', 'Beinbeuger am Kabel', ['kabel'], 'kabel', {e: true}], ['kh', 'Beinbeuger Kurzhantel liegend', ['kh', 'bank'], 'kh'], ['kg', 'Beinbeuger auf Socken (Gleiten)', [], 'kg', {r: '8–15'}]]},
  calfseat: {art: 'zusatz', reps: '12–15', m: 'wade', s: [], cue: 'calfseat', v: [
    ['masch', 'Wadenheben sitzend', ['masch'], 'masch'], ['kh', 'Wadenheben sitzend Kurzhantel', ['kh', 'bank'], 'kh'], ['kg', 'Wadenheben einbeinig', [], 'kg', {e: true}]]},
  crunch: {art: 'zusatz', reps: '10–15', m: 'bauch', s: [], bauch: true, cue: 'crunch', v: [
    ['kabel', 'Bauchpresse am Kabel', ['kabel'], 'kabel'], ['masch', 'Bauchmaschine', ['masch'], 'masch'], ['kg', 'Crunches am Boden', [], 'kg', {r: '15–25'}]]}
};

/* ---------- Der 4-Tage-Plan (Ober/Unter) ----------
   w = im Wechsel (Supersatz) mit der Nachbarübung gleicher Gruppe. Jeder Muskel 2× pro Woche. */
const TAGE = [
  {k: 'oa', n: 'Oberkörper A', ex: [['bank', 3], ['rowc', 3], ['ohp', 3], ['lat', 3], ['curl', 2, 'a'], ['lateral', 2, 'a'], ['tri', 2]]},
  {k: 'ua', n: 'Unterkörper A', ex: [['squat', 3], ['rdl', 3], ['press', 3], ['curlleg', 3], ['calf', 3], ['beinheben', 3]]},
  {k: 'ob', n: 'Oberkörper B', ex: [['incline', 3], ['latn', 3], ['dbrow', 2], ['fly', 3], ['lateral', 3], ['face', 2], ['hammer', 2, 'b'], ['trio', 2, 'b']]},
  {k: 'ub', n: 'Unterkörper B', ex: [['hip', 3], ['bulg', 3], ['ext', 3], ['curlseat', 3], ['calfseat', 3], ['crunch', 3]]}
];
const TAG_MUSKELN = ['Brust · Rücken · Schultern · Arme', 'Beine · Po · Bauch', 'Brust · Rücken · Schultern · Arme', 'Beine · Po · Bauch'];

/* ---------- Volumen pro Muskel und Woche (direkt = 1, mittrainiert = 0,5) ---------- */
const gr = m => GRUPPE[m] || m;
function wochenVolumen() {
  const v = {}; ZAEHLT.forEach(m => v[m] = 0);
  for (const t of TAGE) for (const [b, s] of t.ex) {
    const x = B[b]; if (v[gr(x.m)] !== undefined) v[gr(x.m)] += s;
    for (const m of x.s) if (v[gr(m)] !== undefined) v[gr(m)] += s / 2;
  }
  return v;
}
const VOL = wochenVolumen();
const vol = m => VOL[m] ?? 99; // nicht gezählte Muskeln (z. B. hintere Schulter) fallen bei Zeitmangel zuerst weg

/* Steigerung: +1 Satz pro Aufbau-Woche, nur bei Muskeln unter Ziel (bis 12 Sätze), bevorzugt auf Zusatzübungen
   (sonst Hauptübung, z. B. Po → Hip Thrust), max. +2 je Übung. Nur wenn es in die gewählte Zeit passt (sonst bei „Voll“). */
function zusatzSaetze(stufe) {
  const extra = {}; // "tag:index" -> Sätze
  if (stufe <= 0) return extra;
  for (const m of ZAEHLT) {
    if (VOL[m] >= ZIEL_MIN) continue;
    let n = Math.min(stufe, Math.floor(ZIEL_MAX - VOL[m])); if (n <= 0) continue;
    const orte = [], haupt = [];
    TAGE.forEach((t, ti) => t.ex.forEach(([b], i) => { if (gr(B[b].m) === m) (B[b].art === 'zusatz' ? orte : haupt).push(ti + ':' + i); }));
    const ziele = orte.length ? orte : haupt; if (!ziele.length) continue;
    for (let k = 0; n > 0 && k < ziele.length * 2; k++) { const o = ziele[k % ziele.length]; if ((extra[o] || 0) < 2) { extra[o] = (extra[o] || 0) + 1; n--; } }
  }
  return extra;
}

/* ---------- Geräte-Variante wählen (am selben Tag keine Übung doppelt) ---------- */
function variante(b, geraete, belegt) {
  const g = new Set(geraete || ALLE_GERAETE);
  const v = B[b].v;
  const passt = x => x[2].every(k => g.has(k));
  let i = v.findIndex(x => passt(x) && !(belegt && belegt.has(x[1])));
  if (i < 0) i = v.findIndex(passt);
  return i < 0 ? v.length - 1 : i;
}
// Welches Gerät fehlt für die Wunsch-Variante? (für „statt …“)
function fehlt(b, geraete) {
  const g = new Set(geraete || ALLE_GERAETE), v0 = B[b].v[0];
  const k = v0[2].find(x => !g.has(x)) || v0[3];
  return GERAET_NAME[k];
}

/* ---------- Zeit (ehrliche Schätzung, Minuten) ---------- */
const ZEIT_STANDARD = {arbeit: 0.75, wechsel: 1}; // Schritt 3 lernt beides aus dem Verlauf (Median der letzten 5)
function pauseMin(it) { return it.kraeftigHaupt ? 3 : it.geraet === 'kg' ? (it.art === 'haupt' ? 1.5 : 1) : it.schwer ? 2.75 : it.art === 'haupt' ? 2 : it.bauch ? 1 : 1.25; }
function dauer(items, kurz, zeit) {
  const z = {...ZEIT_STANDARD, ...(zeit || {})};
  let t = kurz ? 5 : 10;          // allgemeines Aufwärmen + Dehnen (kurz: 3 + 2 Min)
  const bloecke = [];
  for (const i of items) { if (i.weg) continue; const l = bloecke[bloecke.length - 1];
    if (i.w && l && l[0].w === i.w) l.push(i); else bloecke.push([i]); }
  let erste = true;
  for (const bl of bloecke) {
    for (const i of bl) if (i.art === 'haupt' && i.geraet !== 'kg') { t += erste ? 4 : 1.5; erste = false; } // Aufwärmsätze
    const runden = Math.max(...bl.map(i => i.saetze));
    for (const i of bl) t += i.saetze * z.arbeit * (i.einseitig ? 2 : 1);
    t += (runden - 1) * Math.max(...bl.map(pauseMin));
    if (bl.length > 1) t += runden * (bl.length - 1) * 0.25;   // Wechsel innerhalb „im Wechsel“
  }
  t += Math.max(0, bloecke.length - 1) * z.wechsel;            // Gerätewechsel
  return t;
}

/* ---------- Eine Einheit bauen ----------
   opt: {stufe, erholung, ziel, geraete, zeit: '30'|'45'|'60'|'voll', doch: [Übungen], zeiten}
   „Doch machen“-Übungen zählen außerhalb des Zeitbudgets: Die Hauptübungen verlieren dadurch keine Sätze. */
const ZEITEN = {'30': 30, '45': 45, '60': 60, voll: Infinity};
function einheit(tagIdx, opt = {}) {
  const tag = TAGE[tagIdx], extra = opt.erholung ? {} : zusatzSaetze(opt.stufe || 0);
  const doch = new Set(opt.doch || []);
  const kraeftig = opt.ziel === 'kräftig';
  const belegt = new Set();
  const items = tag.ex.map(([b, s, w], idx) => {
    const x = B[b], vi = variante(b, opt.geraete, belegt), v = x.v[vi], ext = v[4] || {};
    belegt.add(v[1]);
    const kg = v[3] === 'kg';
    const ex = extra[tagIdx + ':' + idx] || 0;
    const saetze = opt.erholung ? Math.max(1, Math.round(s * 0.6)) : s + ex;
    const einseitig = ext.e !== undefined ? ext.e : !!x.einseitig;
    const kh = kraeftig && x.schwer && !kg;
    let reps = ext.r || (kg && !x.bauch ? KG_REPS : kh ? '4–6' : x.reps);
    if (einseitig) reps += x.m === 'quad' || x.m === 'ham' || x.m === 'po' || x.m === 'wade' ? ' je Bein' : ' je Arm';
    const it = {b, idx, art: x.art, schwer: !!x.schwer && !kg, bauch: !!x.bauch, einseitig, w: w || null,
      name: v[1], variante: v[0], geraet: v[3], statt: vi > 0 ? fehlt(b, opt.geraete) : null,
      muskel: MUSKEL[x.m], mk: gr(x.m), basis: opt.erholung ? saetze : s, extra: opt.erholung ? 0 : ex, saetze,
      reps, kraeftigHaupt: kh,
      // Hinweise nur, wenn sie wirklich zu dieser Variante passen (lieber keine als falsche)
      cues: ext.c || (vi === 0 ? (x.cues || (CUES[x.cue] && CUES[x.cue].cues) || []) : []), doch: doch.has(b), weg: false};
    it.pause = pauseText(it);
    it.muehe = opt.erholung ? '3–4 Wdh. Reserve – nicht bis ans Limit' : kg ? '1–2 Wdh. Reserve' : x.art === 'haupt' ? '2–3 Wdh. Reserve' : '1–2 Wdh. Reserve';
    return it;
  });
  const zeit = opt.erholung ? 'voll' : (opt.zeit || 'voll'), grenze = ZEITEN[zeit] ?? Infinity, kurz = grenze <= 30;
  // Zeitbudget ohne „Doch“-Übungen rechnen
  const budget = () => dauer(items.map(i => i.doch ? {...i, weg: true} : i), kurz, opt.zeiten);
  const passt = () => budget() <= grenze;
  if (!passt()) {
    const gestrichen = [], gekuerzt = [];
    // Zusatzübung des schwächsten Muskels an diesem Tag wird geschützt (fällt erst ganz zum Schluss)
    const zusAlle = items.filter(i => i.art === 'zusatz' && !i.doch);
    const schutz = zusAlle.slice().sort((a, b) => vol(a.mk) - vol(b.mk))[0];
    // 0. Zusatz-Sätze aus der Wochen-Steigerung zuerst
    for (const i of items.filter(i => i.extra > 0).sort((a, b) => vol(b.mk) - vol(a.mk))) while (i.extra > 0 && !passt()) { i.extra--; i.saetze--; }
    // 1. Zusatzübungen im Wechsel (Supersatz) koppeln
    if (!passt()) {
      let offen = null, n = 0;
      for (const i of items) { if (i.art !== 'zusatz' || i.w || i.doch) { offen = null; continue; }
        if (offen) { offen.w = i.w = 'k' + (++n); offen = null; } else offen = i; }
    }
    // 2. Zusatzübungen streichen – Muskel mit dem meisten Wochenvolumen zuerst
    for (const z of zusAlle.filter(z => z !== schutz).sort((a, b) => (vol(b.mk) - vol(a.mk)) || (b.idx - a.idx))) { if (passt()) break; z.weg = true; gestrichen.push(z); }
    // 3. Hauptübungen je 1 Satz weniger (nie unter 2, nie ganz weg)
    for (const h of items.filter(i => i.art === 'haupt').reverse()) { if (passt()) break; if (h.saetze > 2) { h.saetze--; gekuerzt.push(h); } }
    // 4. Erst jetzt die geschützte Zusatzübung
    if (!passt() && schutz) { schutz.weg = true; gestrichen.push(schutz); }
    // 5. Restzeit auffüllen: Sätze der Hauptübungen, dann gestrichene Übungen (wichtigste zuerst), notfalls mit weniger Sätzen
    for (const h of gekuerzt.slice().reverse()) { h.saetze++; if (!passt()) h.saetze--; }
    for (const z of gestrichen.slice().reverse()) {
      z.weg = false; const voll = z.saetze;
      while (!passt() && z.saetze > 2) z.saetze--;   // nie mit nur 1 Satz zurückholen
      if (!passt()) { z.weg = true; z.saetze = voll; }
    }
  }
  // „Im Wechsel“ nur, wenn zwei Übungen der Gruppe übrig sind und es mindestens 2 Runden gibt
  for (const i of items) if (i.weg) i.w = null;
  for (const i of items) if (i.w) { const g = items.filter(j => j.w === i.w); if (g.length < 2 || Math.max(...g.map(j => j.saetze)) < 2) g.forEach(j => j.w = null); }
  const min = Math.round(dauer(items, kurz, opt.zeiten));
  const ohneDoch = Math.round(budget());
  const kurzVersion = items.some(i => (i.weg || i.saetze < i.basis));
  return {tagIdx, k: tag.k, name: tag.n, muskeln: TAG_MUSKELN[tagIdx], items, dauer: min, plusDoch: min - ohneDoch, zeit, kurzVersion,
    zuLang: ohneDoch > grenze, erholung: !!opt.erholung, angepasst: items.filter(i => i.statt).length};
}
function pauseText(it) { return it.kraeftigHaupt ? '3 Min' : it.geraet === 'kg' ? (it.art === 'haupt' ? '90 Sek' : '60 Sek') : it.schwer ? '2,5–3 Min' : it.art === 'haupt' ? '2 Min' : it.bauch ? '60 Sek' : '60–90 Sek'; }
// Dauer aller vier Zeit-Varianten für die Auswahl „Ich habe heute“ (ohne „Doch machen“)
function zeitVarianten(tagIdx, opt) {
  const r = {}; for (const z of ['30', '45', '60', 'voll']) { const e = einheit(tagIdx, {...opt, zeit: z, doch: []}); r[z] = {dauer: e.dauer, zuLang: e.zuLang}; } return r;
}

/* ---------- Block-Logik (6 Wochen, Woche 6 = feste Erholungswoche) ----------
   Stand wird immer aus dem Verlauf berechnet, nie als Zähler gespeichert.
   einheiten: [{datum: ISO, tag: 0–3}] · resets: [{datum, grund}] (z. B. Ziel geändert) */
const TAG_MS = 864e5, WOCHEN = 6;
// Kalendertage zwischen zwei Zeitpunkten (nach lokalem Datum, nicht nach Stunden)
const kalTag = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / TAG_MS; };
const tageZwischen = (a, b) => kalTag(b) - kalTag(a);
function blockStand(einheiten = [], resets = [], jetzt = Date.now(), opt = {}) {
  const T = opt.proWoche || 4;
  const liste = einheiten.filter(e => e && e.datum).map(e => ({t: Date.parse(e.datum), tag: e.tag})).filter(e => e.t <= jetzt).sort((a, b) => a.t - b.t);
  const rs = resets.map(r => Date.parse(r.datum)).filter(t => t <= jetzt).sort((a, b) => a - b);
  const neu = (start, nr, nachErholung, faktor, grund) => ({start, nr, nachErholung, faktor, grund, liste: [], erhStart: null});
  let block = null, letzte = null;
  const erholungFaellig = (bl, t) => bl.erhStart === null && (Math.floor(bl.liste.length / T) + 1 >= WOCHEN || t - bl.start >= (WOCHEN) * 7 * TAG_MS);
  const fertig = bl => bl.erhStart !== null && bl.liste.length - bl.erhStart >= T;
  const wechsel = t => { // Muss vor einem Training zum Zeitpunkt t ein neuer Block beginnen?
    if (!block) return neu(t, 1, false, 1, null);
    const pause = letzte !== null ? tageZwischen(letzte, t) : 0;
    const faktor = pause >= 21 ? 0.8 : pause >= 10 ? 0.9 : 1;   // 10–20 Tage −10 %, ab 21 Tagen −20 %
    const reset = rs.filter(r => r > (letzte ?? block.start) && r <= t).pop();
    if (reset !== undefined) return neu(reset, block.nr + 1, false, faktor, faktor < 1 ? 'pause' : 'ziel');
    if (pause >= 10) return neu(t, block.nr + 1, false, faktor, 'pause');
    if (fertig(block)) return neu(t, block.nr + 1, true, 1, 'block');
    return null;
  };
  for (const e of liste) {
    const n = wechsel(e.t); if (n) block = n;
    if (erholungFaellig(block, e.t)) block.erhStart = block.liste.length;
    block.liste.push(e); letzte = e.t;
  }
  // Stand für das nächste Training (jetzt)
  let pauseTage = letzte !== null ? tageZwischen(letzte, jetzt) : 0;
  const n = wechsel(jetzt); if (n) block = n;
  if (!block) block = neu(jetzt, 1, false, 1, null);
  if (erholungFaellig(block, jetzt) || (opt.frueheErholung && block.erhStart === null && block.liste.length >= T)) block.erhStart = block.liste.length;
  const erholung = block.erhStart !== null;
  const nDone = block.liste.length;
  const wochenStart = erholung ? block.erhStart : Math.floor(nDone / T) * T;
  const woche = erholung ? WOCHEN : Math.floor(nDone / T) + 1;
  const erledigt = block.liste.slice(wochenStart).map(e => e.tag);
  const stufe = erholung ? 0 : Math.min(4, (woche - 1) + (block.nachErholung ? 1 : 0));
  return {block: block.nr, woche, erholung, trainingNr: erledigt.length + 1, proWoche: T, erledigt, stufe,
    gewichtFaktor: block.liste.length === 0 ? block.faktor : 1, grund: block.liste.length === 0 ? block.grund : null,
    pauseTage: block.grund === 'pause' && block.liste.length === 0 ? pauseTage : 0,
    blockStart: new Date(block.start).toISOString(), wochenFertig: Math.min(woche - 1, WOCHEN - 1)};
}

// Welche Einheit ist als Nächstes dran? (auch für Schritt 7: Tagesform / Ausdauer-Anordnung)
function naechsteEinheit(stand, stattTag) {
  const offen = [0, 1, 2, 3].filter(t => !stand.erledigt.includes(t));
  const liste = offen.length ? offen : [0, 1, 2, 3];
  const tag = stattTag !== undefined && stattTag !== null && liste.includes(stattTag) ? stattTag : liste[0];
  return {tag, danach: liste.filter(t => t !== tag)};
}

// Hinweis: überwiegend 30 Minuten gewählt (letzte 14 Tage) → 3 Tage Ganzkörper passt besser
function hinweisKurz(zeitLog = [], jetzt = Date.now(), profilMin = 60) {
  if (profilMin <= 35) return true;
  const l = zeitLog.filter(x => jetzt - Date.parse(x.d) <= 14 * TAG_MS);
  return l.length >= 4 && l.filter(x => x.z === '30').length / l.length >= 0.6;
}

const BEGRIFFE = {
  haupt: ['Hauptübung', 'Große Übung für mehrere Muskeln, z. B. Bankdrücken. Sie bringt am meisten und fällt bei wenig Zeit nie ganz weg.'],
  zusatz: ['Zusatzübung', 'Kleine Übung für einen Muskel, z. B. Bizepscurls. Bei wenig Zeit fällt sie zuerst weg.'],
  wechsel: ['Im Wechsel', 'Zwei Übungen abwechselnd: ein Satz A, ein Satz B, dann Pause. Spart Zeit, weil sich die Muskeln gegenseitig erholen.'],
  reserve: ['Wdh. Reserve', 'So viele saubere Wiederholungen wären noch drin, wenn du aufhörst. „2 Reserve“ heißt: hör auf, wenn noch 2 gingen.'],
  erholung: ['Erholungswoche', 'Jede 6. Woche: gleiche Gewichte, etwa 40 % weniger Sätze, nicht bis ans Limit. Gelenke, Sehnen und Kopf erholen sich – danach geht es stärker weiter. Sie ist fest eingeplant und lässt sich nicht verschieben.'],
  block: ['6-Wochen-Block', '5 Wochen Aufbau (jede Woche etwas mehr), dann 1 Erholungswoche. Eine Trainingswoche ist fertig, wenn du 4 Trainings gemacht hast – egal wie viele Kalendertage es dauert.'],
  kg: ['Ohne Gerät', 'Übung mit dem eigenen Körpergewicht. Mach so viele saubere Wiederholungen, bis nur noch 1–2 gehen würden. Wird es zu leicht, mach sie langsamer.']
};

window.RegelnPlan = {GERAETE, ALLE_GERAETE, GERAET_NAME, geraeteText, MUSKEL, VOL, ZIEL_MIN, ZIEL_MAX, B, TAGE, BEGRIFFE, WOCHEN,
  einheit, zeitVarianten, dauer, variante, blockStand, naechsteEinheit, hinweisKurz, wochenVolumen};
})();
