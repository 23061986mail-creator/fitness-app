/* Bauschritt 5 (03.12.2026): Aufwärmen, Dehnen und Beweglichkeit – nur Abläufe und Rechnen, speichert nichts.
   Fachlich: vorher in Bewegung (kein langes Halten), nachher 30 Sek je Seite halten, an Tagen ohne Training ruhige Beweglichkeit.
   Alles ohne Geräte (Wand, Tür, Stuhl/Bettkante, Handtuch) – auch im Hotel. Plan: claude/05-plan-schritt5.md */
(() => {
// ebene: s = im Stand, b = am Boden. seite: Texte für Seite 1 / Seite 2 (nur bei „je Seite“). bew = Bewegung (sonst Halten)
const U = {
  kniehoch:   {n: 'Knie hoch auf der Stelle', a: 'Abwechselnd die Knie anheben, Arme locker mitschwingen. Leise auftreten.', ebene: 's', bew: true},
  armkreis:   {n: 'Arme kreisen', a: 'Arme gestreckt, große ruhige Kreise – erst nach vorn, dann nach hinten.', ebene: 's', bew: true},
  wandarme:   {n: 'Arme an der Wand hoch und runter', a: 'Rücken und Arme an die Wand. Arme langsam nach oben schieben und wieder runter.', ebene: 's', bew: true},
  wandlieg:   {n: 'Liegestütz an der Wand – nur Schulterblätter', a: 'Hände an die Wand, Arme bleiben gestreckt. Schulterblätter zusammen und auseinander schieben.', ebene: 's', bew: true},
  katzekuh:   {n: 'Rücken rund und hohl', a: 'Auf Händen und Knien: langsam Rücken rund machen, dann durchhängen lassen.', ebene: 'b', bew: true},
  brustkorb:  {n: 'Brustkorb öffnen', a: 'Knien, Ellbogen auf Stuhl oder Bettkante. Po Richtung Fersen, Brust sinkt nach unten.', ebene: 'b', bew: true},
  beinschwung:{n: 'Bein vor und zurück schwingen', a: 'An der Wand festhalten, ein Bein locker vor und zurück schwingen.', ebene: 's', bew: true, seite: ['Linkes Bein schwingt', 'Rechtes Bein schwingt']},
  hueftbeuge: {n: 'Hüfte beugen ohne Gewicht', a: 'Hände an die Hüfte. Po weit nach hinten schieben, Rücken gerade, wieder aufrichten.', ebene: 's', bew: true},
  kniewand:   {n: 'Knie zur Wand', a: 'Fuß eine Handbreit vor der Wand. Knie zur Wand schieben, die Ferse bleibt unten.', ebene: 's', bew: true, seite: ['Linker Fuß vorn', 'Rechter Fuß vorn']},
  ausfallarm: {n: 'Ausfallschritt mit Arm über Kopf', a: 'Großer Schritt, hinteres Knie Richtung Boden, Arm der hinteren Seite nach oben strecken.', ebene: 's', bew: true, seite: ['Linkes Bein vorn', 'Rechtes Bein vorn']},
  kniebeuge:  {n: 'Kniebeuge ohne Gewicht', a: 'Füße schulterbreit, langsam tief gehen. Brust hoch, Fersen bleiben am Boden.', ebene: 's', bew: true},
  pobruecke:  {n: 'Po hoch im Liegen', a: 'Auf dem Rücken, Füße aufgestellt. Po anheben, oben kurz anspannen, langsam ablegen.', ebene: 'b', bew: true},
  brusttuer:  {n: 'Brust am Türrahmen', a: 'Unterarm an den Türrahmen, Ellbogen auf Schulterhöhe oder etwas darunter. Körper langsam wegdrehen, bis die Brust zieht.', ebene: 's', seite: ['Linker Arm am Rahmen', 'Rechter Arm am Rahmen']},
  trizeps:    {n: 'Rückseite Oberarm', a: 'Arm über den Kopf, Hand zwischen die Schulterblätter. Mit der anderen Hand den Ellbogen sanft ziehen, Kopf nicht nach vorn drücken.', ebene: 's', seite: ['Rechter Arm oben', 'Linker Arm oben'], vorn: true},
  armquer:    {n: 'Hintere Schulter', a: 'Arm quer vor die Brust, mit der anderen Hand sanft heranziehen. Schulter bleibt unten.', ebene: 's', seite: ['Rechter Arm quer', 'Linker Arm quer'], vorn: true},
  ruecklang:  {n: 'Rücken lang', a: 'Knien, Po zu den Fersen, Arme weit nach vorn auf den Boden schieben. Ruhig atmen.', ebene: 'b'},
  obervorne:  {n: 'Vorderseite Oberschenkel', a: 'An der Wand festhalten. Ferse zum Po ziehen, Knie zeigt nach unten, Bauch fest. Kommst du nicht an den Fuß: Handtuch um den Fuß.', ebene: 's', seite: ['Linkes Bein', 'Rechtes Bein']},
  wade:       {n: 'Waden an der Wand', a: 'Hände an die Wand, ein Bein lang nach hinten, Ferse in den Boden drücken.', ebene: 's', seite: ['Rechtes Bein hinten', 'Linkes Bein hinten']},
  beinstuhl:  {n: 'Rückseite Oberschenkel', a: 'Ferse auf Stuhl oder Bettkante, Bein gestreckt, Standbein leicht gebeugt. Rücken lang, aus der Hüfte nach vorn kippen.', ebene: 's', seite: ['Linke Ferse oben', 'Rechte Ferse oben']},
  hueftvorne: {n: 'Vorderseite Hüfte', a: 'Handtuch unters Knie, Po anspannen, Hüfte leicht nach vorn schieben.', ebene: 'b', seite: ['Rechtes Knie am Boden', 'Linkes Knie am Boden']},
  poschulter: {n: 'Po – Knie zur Brust', a: 'Auf dem Rücken. Knie mit beiden Händen zur Brust und leicht Richtung andere Schulter ziehen. Zwickt es vorn in der Leiste: weniger weit.', ebene: 'b', seite: ['Linkes Knie', 'Rechtes Knie']},
  beinliegend:{n: 'Rückseite Oberschenkel im Liegen', a: 'Auf dem Rücken, Handtuch um den Fuß, Bein gestreckt nach oben ziehen.', ebene: 'b', seite: ['Linkes Bein oben', 'Rechtes Bein oben']},
  hocke:      {n: 'Hocke halten', a: 'An Tür oder Türrahmen festhalten, tief in die Hocke. Fersen unten (sonst Handtuch unter die Fersen).', ebene: 's'},
  halbhocke:  {n: 'Halbe Hocke', a: 'An der Tür festhalten, nur so tief, wie es angenehm ist. Ruhig atmen.', ebene: 's'}
};
// [Übung, Sekunden (je Seite)]. Reihenfolge: erst Stand, dann Boden.
const A = {
  'auf-ok':   [['kniehoch', 40], ['armkreis', 40], ['wandarme', 40], ['wandlieg', 40], ['katzekuh', 40], ['brustkorb', 40]],
  'auf-uk':   [['kniehoch', 30], ['beinschwung', 20], ['hueftbeuge', 40], ['kniewand', 15], ['ausfallarm', 20], ['kniebeuge', 40], ['pobruecke', 30]],
  'auf-ok-k': [['kniehoch', 30], ['armkreis', 30], ['wandarme', 40], ['katzekuh', 40]],
  'auf-uk-k': [['kniehoch', 30], ['hueftbeuge', 40], ['ausfallarm', 20], ['kniebeuge', 40]],
  'deh-ok':   [['brusttuer', 30], ['trizeps', 30], ['armquer', 30], ['brustkorb', 40, 'halten'], ['ruecklang', 45]],
  'deh-uk':   [['obervorne', 30], ['wade', 30], ['beinstuhl', 30], ['hueftvorne', 30], ['poschulter', 30]],
  'deh-ok-k': [['brusttuer', 30], ['ruecklang', 45]],
  'deh-uk-k': [['beinstuhl', 30], ['hueftvorne', 30]],
  'beweg':    [['kniewand', 30], ['wandarme', 45], ['ausfallarm', 40], ['hocke', 45], ['katzekuh', 60], ['brustkorb', 45, 'halten'], ['hueftvorne', 40], ['poschulter', 40], ['beinliegend', 40], ['ruecklang', 60]]
};
// Zusatz-Hinweise bei Beschwerden („schonen“)
const SCHON = {ruecklang: 'Bei Knieproblemen ein Kissen zwischen Po und Fersen.', ausfallarm: 'Hinteres Knie nur so tief, wie es angenehm ist.', hueftvorne: 'Bei Knieproblemen dick polstern oder im Stand machen.', kniebeuge: 'Nur so tief, wie es angenehm ist.'};
const ART_NAME = {aufwaermen: 'Aufwärmen', dehnen: 'Dehnen', beweg: 'Beweglichkeit'};
const VOR_ERST = 10, VOR_ERST_AUF = 5, VOR = 5, VOR_EBENE = 10, WECHSEL = 5;

// Ablauf-Schlüssel wählen. tagIdx: Plan-Tag (0/2 Oberkörper, 1/3 Unterkörper)
function ablaufKey(art, o = {}) {
  if (art === 'beweg') return 'beweg';
  const teil = Number(o.tagIdx) % 2 === 1 ? 'uk' : 'ok';
  const kurz = o.zeit === '30' && !(art === 'dehnen' && o.erholung);
  return (art === 'aufwaermen' ? 'auf-' : 'deh-') + teil + (kurz ? '-k' : '');
}
// Ablauf in einzelne Schritte zerlegen (je Seite = 2 Schritte). vor = Sekunden „Gleich …“ davor.
function schritte(key, o = {}) {
  const l = A[key]; if (!l) return [];
  const out = []; let prev = null, nr = 0;
  for (const [k0, sek, modus] of l) {
    const k = k0 === 'hocke' && o.schonen ? 'halbhocke' : k0, u = U[k]; nr++;
    const bew = modus === 'halten' ? false : !!u.bew;
    const vor = !prev ? (key.startsWith('auf') ? VOR_ERST_AUF : VOR_ERST) : prev.ebene !== u.ebene ? VOR_EBENE : VOR;
    const seiten = u.seite ? [0, 1] : [null];
    const a = o.schonen && SCHON[k] ? u.a + ' ' + SCHON[k] : u.a;
    for (const s of seiten) out.push({key: k, nr, n: u.n, a, sek, bew, ebene: u.ebene, vorn: !!u.vorn,
      seite: s, seiteText: s === null ? '' : u.seite[s], vor: s === 1 ? WECHSEL : vor, wechsel: s === 1});
    prev = u;
  }
  return out;
}
const summe = l => l.reduce((t, s) => t + s.vor + s.sek, 0);
const minuten = l => Math.max(1, Math.round(summe(l) / 60));
const anzahl = l => l.length ? l[l.length - 1].nr : 0;
function ablauf(art, o = {}) { const key = ablaufKey(art, o), l = schritte(key, o); return {art, key, name: ART_NAME[art], schritte: l, sek: summe(l), min: minuten(l), anzahl: anzahl(l)}; }

/* Laufstand (rein rechnerisch): wo stehen wir zur Uhrzeit jetzt?
   st = {key, schonen, i, phase 'vor'|'lauf', ab (ms Beginn der Phase), plus (Sek Zusatz der laufenden Übung), pause (ms seit, sonst null)} */
function phaseDauer(st, l) { const s = l[st.i]; return st.phase === 'vor' ? s.vor : s.sek + (st.plus || 0); }
// Schaltet weiter, solange Phasen abgelaufen sind. Gibt zurück, was passiert ist (für Ton).
function vorspulen(st, l, jetzt) {
  const ereignisse = [];
  if (st.pause) return ereignisse;
  for (let n = 0; n < 200 && st.i < l.length; n++) {
    const ende = st.ab + phaseDauer(st, l) * 1000; if (jetzt < ende) break;
    if (st.phase === 'vor') { st.phase = 'lauf'; st.ab = ende; st.plus = 0; ereignisse.push('los'); }
    else { st.fertig = (st.fertig || 0) + 1; st.ist = (st.ist || 0) + l[st.i].sek + (st.plus || 0); st.i++; st.phase = 'vor'; st.ab = ende; st.plus = 0; ereignisse.push(st.i >= l.length ? 'ende' : (l[st.i].wechsel ? 'seite' : 'naechste')); }
  }
  return ereignisse;
}
function rest(st, l, jetzt) { if (st.i >= l.length) return 0; const bis = st.pause || jetzt; return Math.max(0, phaseDauer(st, l) - (bis - st.ab) / 1000); }
// „Weiter“: im Vorlauf sofort starten, sonst Übung (bzw. Seite) beenden
function weiter(st, l, jetzt) {
  if (st.i >= l.length) return;
  const bis = st.pause || jetzt;
  if (st.phase === 'vor') { st.phase = 'lauf'; st.ab = bis; st.plus = 0; }
  else { st.ist = (st.ist || 0) + Math.min(l[st.i].sek + (st.plus || 0), Math.max(0, (bis - st.ab) / 1000)); st.fertig = (st.fertig || 0) + 1; st.i++; st.phase = 'vor'; st.ab = bis; st.plus = 0; }
  if (st.pause) st.pause = bis;
}
function pause(st, jetzt) { if (st.pause) { st.ab += jetzt - st.pause; st.pause = null; } else st.pause = jetzt; }
// Erledigte Übungen (beide Seiten oder einseitig = 1)
function erledigt(st, l) { const nrs = new Set(); for (let i = 0; i < Math.min(st.i, l.length); i++) { const s = l[i]; if (s.seite === null || s.seite === 1) nrs.add(s.nr); } return nrs.size; }

const R = {U, A, ART_NAME, ablaufKey, schritte, ablauf, summe, minuten, vorspulen, rest, weiter, pause, phaseDauer, erledigt};
if (typeof window !== 'undefined') window.RegelnMobility = R;
if (typeof module !== 'undefined') module.exports = R;
})();
