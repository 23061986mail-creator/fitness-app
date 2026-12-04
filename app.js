/* Fitness-Coach – Grundgerüst (Bauschritt 1) + Plan-Generator (Bauschritt 2, 01.12.2026).
   Bildschirme: Willkommen → Ziel → Daten → Heute; Reiter unten; „Mehr“ über das Zahnrad.
   Daten liegen nur im Handy (Gedächtnis aus speicher.js). Aussehen aus Kenans Figma-Make-Entwurf. */
(() => {
const G = window.Gedaechtnis;
const $ = s => document.querySelector(s);
const screenEl = $('#screen'), tabbarEl = $('#tabbar'), toastEl = $('#toast'), dateiEl = $('#datei');

/* ---------- Symbole (aus dem Figma-Entwurf) ---------- */
const P = {
  home: '<path d="M3.5 10.5 12 3.7l8.5 6.8"/><path d="M5.5 9.5v10h13v-10M9 19.5v-6h6v6"/>',
  dumbbell: '<path d="M6 8v8M3.5 9.5v5M18 8v8M20.5 9.5v5M6 12h12"/>',
  food: '<path d="M7 3v7M4.5 3v4.5A2.5 2.5 0 0 0 7 10a2.5 2.5 0 0 0 2.5-2.5V3M7 10v11M16.5 13V3c2.2 1 3 3.2 3 5.5S18.2 13 16.5 13Zm0 0v8"/>',
  chart: '<path d="M4 19V5M4 19h16"/><path d="m7 15 4-4 3 2 5-6"/>',
  coach: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.7-4.1 3.2-6 7.5-6s6.8 1.9 7.5 6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
  share: '<path d="M12 15V3m0 0L8 7m4-4 4 4"/><path d="M6 11H4v10h16V11h-2"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/>',
  plus: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12 4.2 4.2L19 6.5"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4"/><path d="M5 19h14"/>',
  upload: '<path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M5 20h14"/>',
  edit: '<path d="m14 5 5 5M4 20l3.5-.7L19 7.8a2.1 2.1 0 0 0-3-3L4.7 16.2Z"/>',
  file: '<path d="M6 2.5h8l4 4v15H6Z"/><path d="M14 2.5v4h4M9 12h6M9 16h6"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10h14V9M10 13h4"/>',
  warn: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.5M12 17.2v.3"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  swap: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.3"/>',
  g_lh: '<path d="M5 5v14M19 5v14M3 12h18M8 8v8M16 8v8"/>',
  g_kh: '<path d="M6 8v8M3.5 9.5v5M18 8v8M20.5 9.5v5M6 12h12"/>',
  g_kabel: '<path d="M6 21V3h11v6"/><path d="M17 9v4"/><circle cx="17" cy="15" r="2"/>',
  g_masch: '<rect x="5" y="3" width="6" height="18" rx="1.5"/><path d="M11 8h5.5a2.5 2.5 0 0 1 0 5H11M14 13v8"/>',
  g_multi: '<path d="M5 3v18M19 3v18M5 11h14M9 8v6M15 8v6M5 21h14"/>',
  g_bank: '<path d="M3 12h11l5-5M6 12v6M12 12v6"/>',
  g_stange: '<path d="M3 5h18M7 5v4M17 5v4"/><circle cx="12" cy="11" r="2"/><path d="M12 13v5M9 15l3-2 3 2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  stretch: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v6l-4.5 6.5M12 13.5l4.5 6.5M4.5 8.5 12 10l7.5-3"/>'
};
const icon = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Kleine Helfer ---------- */
const zahl = v => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
const de = (n, d = 1) => Number(n).toLocaleString('de-DE', {maximumFractionDigits: d});
const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const alsApp = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let toastTimer;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200); }

/* ---------- Zustand ---------- */
const ZIELE = ['muskulös', 'athletisch', 'definiert', 'kräftig'];
const ZIEL_NAME = {'muskulös': 'Muskulös', athletisch: 'Athletisch', definiert: 'Definiert', 'kräftig': 'Kräftig'};
// Kenans Startwerte (00-NEUSTART): nur benutzt, wenn im Handy noch nichts gespeichert ist.
const START = {profil: {sex: 'm', alter: 40, groesse: 178, hals: 43, ziel: 'muskulös', tage: 4, minuten: 60, ort: 'Studio', ernaehrung: 'Normal', beschwerden: 'Keine'},
               messung: {w: 90.9, bf: 22.8, datum: '2026-11-29', geraet: 'Tanita'}};
const S = {fertig: false, profilEintrag: null, messEintrag: null, profil: {...START.profil}, messung: {...START.messung},
           screen: 'heute', vorher: 'heute', letzteSicherung: null, dauerhaft: null,
           einheiten: [], einheitenRoh: [], saetze: [], lauf: null, zf: null, tausch: {}, pausen: {}, k: 1, studios: [], studioAktiv: 'standard', resets: [], wahl: null, zeitLog: [], studioEdit: null, entwurf: null, beweg: [], bl: null, bwEinst: {auf: true, deh: true, skip: 0, gefragt: false}};
const R = window.RegelnPlan;
R.BEGRIFFE.aufwaermen = ['Aufwärmsätze', 'Ein paar leichte Sätze vor dem ersten schweren Satz. Muskeln und Gelenke werden warm, du findest die Bewegung – und der erste echte Satz wird stärker. Sie zählen nicht für Steigerung und Rekorde.'];

async function laden() {
  const alle = (await G.alle()).filter(e => !e.geloescht);
  const neueste = f => alle.filter(e => e.fach === f).sort((a, b) => (b.data.datum || b.geaendert).localeCompare(a.data.datum || a.geaendert))[0] || null;
  S.profilEintrag = neueste('profil'); S.messEintrag = neueste('messung');
  S.profil = {...START.profil, ...(S.profilEintrag ? S.profilEintrag.data : {})};
  if (!ZIELE.includes(S.profil.ziel)) S.profil.ziel = 'muskulös';
  S.messung = S.messEintrag ? {...S.messEintrag.data} : {...START.messung};
  S.fertig = !!(await G.meta('einrichtung-fertig'));
  S.letzteSicherung = (await G.meta('letzte-sicherung')) || null;
  // Plan (Schritt 2): erledigte Einheiten (kommen ab Schritt 3), Studios, Block-Neustarts, Tageswahl
  S.einheitenRoh = alle.filter(e => e.fach === 'einheit').map(e => e.data);
  S.einheiten = S.einheitenRoh.filter(d => d.zaehlt !== false);
  // Training (Schritt 3): Sätze, laufendes Training, gemerkte Tausche, eigene Pausen, gelernte Zeit
  S.saetze = alle.filter(e => e.fach === 'satz').map(e => ({id: e.id, ...e.data}));
  S.lauf = (await G.meta('training-laeuft')) || null;
  S.tausch = (await G.meta('tausch-studio')) || {};
  S.pausen = (await G.meta('pausen')) || {};
  S.k = window.RegelnTraining.zeitFaktor(S.einheiten.filter(e => !e.erholung));
  S.studios = alle.filter(e => e.fach === 'studio');
  S.studioAktiv = (await G.meta('studio-aktiv')) || 'standard';
  S.studioSeit = (await G.meta('studio-seit')) || null;
  if (S.studioAktiv !== 'standard' && !S.studios.some(e => e.id === S.studioAktiv)) S.studioAktiv = 'standard';
  S.resets = (await G.meta('block-resets')) || [];
  S.berichtGelesen = (await G.meta('bericht-gelesen')) || null;
  S.papier = (await G.meta('papierkorb-letzt')) || null;
  S.zeitLog = (await G.meta('zeit-log')) || [];
  // Beweglichkeit (Schritt 5): fertige Einheiten, laufender Ablauf, Schalter
  S.beweg = alle.filter(e => e.fach === 'beweg').map(e => e.data);
  S.bl = (await G.meta('beweg-laeuft')) || null;
  S.bwEinst = {auf: true, deh: true, skip: 0, gefragt: false, ...((await G.meta('beweg-einst')) || {})};
  const w = await G.meta('heute-wahl');
  S.wahl = w && w.datum === heute() ? w : {datum: heute(), zeit: null, statt: null, doch: []};
  // Essen (Schritt 6)
  try { await ladenEssen(alle); } catch (e) { console.error(e); }
}

/* ---------- Plan (Bauschritt 2): Regeln aus regeln-plan.js ---------- */
const STANDARD_STUDIO = {id: 'standard', data: {name: 'Mein Studio', geraete: R.ALLE_GERAETE.slice(), standard: true}};
function studios() { // „Mein Studio“ immer zuerst (eigene Fassung, falls geändert)
  const eigen = S.studios.find(e => e.data.standard);
  return [eigen ? {...eigen, id: 'standard', eintragId: eigen.id} : STANDARD_STUDIO, ...S.studios.filter(e => !e.data.standard)];
}
const aktivesStudio = () => studios().find(e => e.id === S.studioAktiv) || studios()[0];
function zeitStandard() { const m = Number(S.profil.minuten) || 60; return m <= 37 ? '30' : m <= 52 ? '45' : m <= 67 ? '60' : 'voll'; }
function planHeute() {
  const stand = R.blockStand(S.einheiten, S.resets, Date.now());
  const nx = R.naechsteEinheit(stand, S.wahl.statt);
  const zeit = S.wahl.zeit || zeitStandard();
  const opt = {stufe: stand.stufe, erholung: stand.erholung, ziel: S.profil.ziel, geraete: aktivesStudio().data.geraete, zeit, doch: S.wahl.doch,
    zeiten: S.k !== 1 ? {arbeit: 0.75 * S.k, wechsel: S.k} : undefined};
  const ohneDoch = {...opt, doch: []};
  return {stand, nx, zeit, opt, ohneDoch, e: R.einheit(nx.tag, opt), varianten: stand.erholung ? null : R.zeitVarianten(nx.tag, opt)};
}
const volleGeraete = () => R.ALLE_GERAETE.every(k => aktivesStudio().data.geraete.includes(k));
async function wahlSpeichern(neu) { S.wahl = {...S.wahl, ...neu, datum: heute()}; await G.meta('heute-wahl', S.wahl); }

/* ---------- Coach-Regel: Weg zum Ziel (feste Regel, Abschnitt 3.1) ---------- */
function weg(ziel, kfa, w) {
  const monate = () => { // Fett bis 15 % bei 0,35–0,5 kg pro Woche
    const mager = w * (1 - kfa / 100), kg = w - mager / 0.85;
    const von = Math.max(1, Math.round(kg / 0.5 / 4.35)), bis = Math.max(von + 1, Math.round(kg / 0.35 / 4.35));
    return `Realistisch: ca. ${von}–${bis} Monate bis 15 %`;
  };
  if (!(kfa > 0 && w > 0)) return {phase: 'Phase offen', titel: 'Körperfett fehlt', text: 'Trag dein Körperfett ein, dann zeigt die App deinen Weg.', zeile: null, real: null};
  if (ziel === 'definiert') return kfa > 15
    ? {phase: 'Phase Definition', titel: 'Fett runter, Muskeln halten.', text: `Bei <strong>${de(kfa)} % Körperfett</strong>: leichtes Defizit, viel Eiweiß, Krafttraining halten und mehr Ausdauer.`, zeile: ['Ab ca. 15 %', 'Sichtbar definiert'], real: monate()}
    : {phase: 'Phase Definition', titel: 'Form halten und schärfen.', text: `Bei <strong>${de(kfa)} % Körperfett</strong> reicht ein kleines Defizit mit viel Eiweiß.`, zeile: null, real: null};
  if (kfa > 20) return {phase: 'Phase Rekomposition', titel: 'Erst definieren, dann aufbauen.', text: `Bei <strong>${de(kfa)} % Körperfett</strong> startest du mit Rekomposition: leichtes Defizit, viel Eiweiß und schwer trainieren.`, zeile: ['Ab ca. 15 %', 'Reiner Muskelaufbau'], real: monate()};
  if (kfa > 15) return {phase: 'Phase Umbau', titel: 'Muskeln rauf, Fett runter.', text: `Bei <strong>${de(kfa)} % Körperfett</strong>: Kalorien etwa auf Bedarf, viel Eiweiß, schwer trainieren.`, zeile: ['Ab ca. 15 %', 'Reiner Muskelaufbau'], real: monate()};
  return {phase: 'Phase Aufbau', titel: 'Sauber aufbauen.', text: `Bei <strong>${de(kfa)} % Körperfett</strong>: kleiner Kalorienüberschuss, viel Eiweiß, schwer trainieren.`, zeile: null, real: null};
}

/* ---------- Bildschirme ---------- */
function kopf(titel, oben, rechts) {
  return `<header class="topbar"><div>${oben ? `<div class="eyebrow">${oben}</div>` : ''}<h1>${titel}</h1></div>${rechts ?? `<button class="icon-button" data-act="mehr" aria-label="Mehr öffnen">${icon('settings')}</button>`}</header>`;
}
const zurueckKnopf = (text = 'Zurück', act = 'zurueck') => `<button class="zurueck-btn" data-act="${act}">‹ ${text}</button>`;
const UNTERSEITEN = ['mehr', 'studio', 'ziel', 'daten', 'willkommen'];
// Zurück zur vorherigen Seite – nichts wird übernommen, was nicht schon gespeichert ist
function zurueck() {
  if (!sheetEl.hidden) return sheetZu();
  if (S.screen === 'lauf') return zeige('training');
  if (S.screen === 'beweg') return bwUebersicht();
  if (!UNTERSEITEN.includes(S.screen)) return;
  if (S.screen === 'daten') liesFeldEntwurf();
  if (S.screen === 'ziel' && S.entwurf) { S.profil = S.entwurf.profil; S.messung = S.entwurf.messung; S.entwurf = null; toast('Einrichtung nicht gespeichert – alles wie vorher.'); }
  if (S.screen === 'studio') S.studioEdit = null;
  const ziel = S.stapel.pop() || (S.fertig ? 'heute' : 'ziel');
  zeige(ziel, false, true);
}
const knopf = (text, act) => `<div class="bottom-action"><button class="primary-button" data-act="${act}">${text}<span>→</span></button></div>`;

function figur(i) {
  const w = [{s: 27, t: 15, l: 10}, {s: 24, t: 14, l: 9}, {s: 22, t: 12, l: 8}, {s: 29, t: 20, l: 12}][i];
  return `<svg class="body-figure" viewBox="0 0 80 106" aria-hidden="true"><circle cx="40" cy="13" r="8" fill="currentColor"/><path d="M40 23 C${40 - w.s} 23 ${40 - w.s} 34 ${40 - w.t} 56 L${40 - w.t + 3} 68 L${40 - w.l} 99 L40 99 L${40 + w.l} 99 L${40 + w.t - 3} 68 L${40 + w.t} 56 C${40 + w.s} 34 ${40 + w.s} 23 40 23Z" fill="currentColor"/></svg>`;
}

const SCREENS = {
  willkommen() {
    const st = [['share', 'Unten in Safari auf Teilen tippen'], ['plus', '„Zum Home-Bildschirm“ wählen'], ['phone', 'Oben rechts „Hinzufügen“']];
    return (S.fertig ? zurueckKnopf() : '') + kopf('Hey Kenan', 'Willkommen', S.fertig ? '' : undefined) +
      `<div class="welcome-mark"><span>K</span></div>
       <div class="intro"><h2>Mach die App zu deiner App.</h2><p>Füge sie zum Home-Bildschirm hinzu. So bleiben deine Daten sicher, auch wenn Safari Speicher bereinigt. Danach die App immer über das neue Symbol öffnen.</p></div>
       <div class="steps">${st.map(([i, t], n) => `<div class="step"><span class="step-number">${n + 1}</span><span class="step-icon">${icon(i, 20)}</span><strong>${t}</strong></div>`).join('')}</div>` +
      knopf(S.fertig ? 'Verstanden' : 'Erledigt – weiter', 'willkommen-ok');
  },
  ziel() {
    const w = weg(S.profil.ziel, zahl(S.messung.bf), zahl(S.messung.w));
    return (S.fertig ? zurueckKnopf() : '') + kopf('Welcher Körper ist dein Ziel?', 'Einrichtung · 1 von 2') +
      `<div class="goal-grid">${ZIELE.map((z, i) => `<button class="goal-card ${S.profil.ziel === z ? 'selected' : ''}" data-act="ziel" data-v="${z}" aria-pressed="${S.profil.ziel === z}"><span class="selected-check">${icon('check', 14)}</span>${figur(i)}<span class="lbl">${ZIEL_NAME[z]}</span></button>`).join('')}</div>
       <section class="path-card"><div class="card-label">Dein Weg</div><h3>${w.titel}</h3><p>${w.text}</p>
       ${w.zeile ? `<div class="path-line"><span class="path-dot"></span><div><strong>${w.zeile[0]}</strong><small>${w.zeile[1]}</small></div></div>` : ''}
       ${w.real ? `<div class="realistic">${w.real}</div>` : ''}</section>` + knopf('Weiter', 'ziel-weiter');
  },
  daten() {
    const p = S.profil, m = S.messung;
    const stepper = (k, label, einheit) => `<div class="setting-row"><span>${label}</span><div class="stepper"><button data-act="minus" data-k="${k}" aria-label="${label} verringern">−</button><strong>${p[k]}${einheit ? `<small> ${einheit}</small>` : ''}</strong><button data-act="plus" data-k="${k}" aria-label="${label} erhöhen">+</button></div></div>`;
    const seg = (k, label, opts) => `<div class="option-row"><span>${label}</span><div class="segments">${opts.map(o => `<button data-act="seg" data-k="${k}" data-v="${o}" class="${p[k] === o ? 'active' : ''}">${o}</button>`).join('')}</div></div>`;
    const feld = (k, label, wert, einheit, quelle) => `<label><span>${label}</span><span><input data-feld="${k}" data-quelle="${quelle}" inputmode="decimal" value="${esc(String(wert).replace('.', ','))}" aria-label="${label}"> <em>${einheit}</em></span></label>`;
    return `<div class="setup-screen">` + zurueckKnopf() + kopf('Passt das so?', 'Einrichtung · 2 von 2') +
      `<section class="settings-card">${stepper('tage', 'Tage pro Woche')}${stepper('minuten', 'Minuten', 'Min')}${seg('ort', 'Ort', ['Studio', 'Zuhause'])}</section>
       <section class="settings-card metrics">${feld('alter', 'Alter', p.alter, 'J.', 'p')}${feld('groesse', 'Größe', p.groesse, 'cm', 'p')}${feld('w', 'Gewicht', m.w, 'kg', 'm')}${feld('bf', 'Körperfett', m.bf, '%', 'm')}</section>
       <p class="hint">Werte antippen zum Ändern.</p>
       <section class="settings-card compact-options" style="margin-top:10px">${seg('ernaehrung', 'Ernährung', ['Normal', 'Vegetarisch', 'Intervallfasten'])}${seg('beschwerden', 'Beschwerden', ['Keine', 'Ja'])}</section>` +
      knopf('Fertig – los geht’s', 'fertig') + `</div>`;
  },
  heute() {
    const w = weg(S.profil.ziel, zahl(S.messung.bf), zahl(S.messung.w));
    const datum = new Date().toLocaleDateString('de-DE', {weekday: 'long', day: 'numeric', month: 'long'});
    const tage = S.letzteSicherung ? (Date.now() - new Date(S.letzteSicherung)) / 864e5 : Infinity;
    const hinweise = [];
    if (!alsApp()) hinweise.push(`<button class="notice" data-act="zeige-willkommen">${icon('warn', 22)}<span><b>Noch nicht auf dem Home-Bildschirm.</b> Sonst kann Safari deine Daten löschen. Antippen für die Anleitung.</span></button>`);
    if (tage > 7) hinweise.push(`<button class="notice" data-act="mehr">${icon('download', 22)}<span><b>Sicherung fällig.</b> ${S.letzteSicherung ? 'Letzte vor ' + Math.floor(tage) + ' Tagen.' : 'Noch keine Sicherung.'} Antippen zum Speichern.</span></button>`);
    const bh = berichtHinweis(); if (bh) hinweise.push(bh);
    const eh = essenHinweise(); if (eh) hinweise.push(eh);
    const ph = planHeute();
    const erl = S.einheiten.filter(x => datumVon(x.datum) === heute()).pop();
    const tr = S.lauf ? `<button class="placeholder-card live" data-act="start"><span class="placeholder-icon">${icon('dumbbell')}</span><span><strong>${esc(S.lauf.name)} läuft</strong><small>Antippen zum Weitermachen</small></span>${icon('chevron', 18)}</button>`
      : erl ? `<button class="placeholder-card live" data-act="tab" data-v="training"><span class="placeholder-icon">${icon('check')}</span><span><strong>Heute erledigt: ${esc(erl.name)}</strong><small>${erl.dauerIst} Min · ${erl.saetze} Sätze${erl.rekorde && erl.rekorde.length ? ' · 🏆 ' + erl.rekorde.length : ''} · Nächstes: ${ph.e.name}</small></span>${icon('chevron', 18)}</button>`
      : `<button class="placeholder-card live" data-act="tab" data-v="training"><span class="placeholder-icon">${icon('dumbbell')}</span><span><strong>${ph.e.name}</strong><small>Training von heute · ca. ${ph.e.dauer} Min · Woche ${ph.stand.woche} von ${R.WOCHEN}${ph.stand.erholung ? ' · Erholung' : ''}</small></span>${icon('chevron', 18)}</button>`;
    const karten = [['coach', 'Tagesform-Ampel + Tipps', 'Kommt in Schritt 7 und 8']];
    return kopf('Heute', datum) + hinweise.join('') +
      `<div class="today-list">${tr}${bwKarte()}${essenKarte()}${karten.map(([i, t, s], n) => `<div class="placeholder-card"><span class="placeholder-icon tone-${n ? 2 : 0}">${icon(i)}</span><span><strong>${t}</strong><small>${s}</small></span>${icon('chevron', 18)}</div>`).join('')}</div>
       <section class="goal-summary"><div class="summary-head"><span class="green-dot"></span><span>DEIN AKTUELLER PLAN</span></div>
       <h3>Ziel: ${ZIEL_NAME[S.profil.ziel]}</h3>
       <div class="summary-tags"><span>${w.phase}</span><span>${S.profil.tage} × ${S.profil.minuten} Min</span><span>${S.profil.ort}</span><span>${de(S.messung.w)} kg · ${de(S.messung.bf)} %</span></div></section>`;
  },
  training() {
    const {stand, nx, zeit, e, varianten, ohneDoch} = planHeute();
    const st = aktivesStudio();
    const erledigt = S.einheiten.filter(x => datumVon(x.datum) === heute()).pop();
    // Zyklusbalken: 6 Wochen, Woche 6 = Erholung
    const balken = Array.from({length: R.WOCHEN}, (_, i) => {
      const w = i + 1, voll = w < stand.woche ? 100 : w === stand.woche ? Math.round((stand.trainingNr - 1) / stand.proWoche * 100) : 0;
      return `<span class="cyc ${w === R.WOCHEN ? 'erh' : ''} ${w === stand.woche ? 'jetzt' : ''}"><i style="width:${voll}%"></i></span>`;
    }).join('');
    const satz = stand.erholung ? `<b>Training ${stand.trainingNr} von ${stand.proWoche}</b> · danach beginnt Block ${stand.block + 1}`
      : `<b>Training ${stand.trainingNr} von ${stand.proWoche}</b> in dieser Trainingswoche · Woche ${R.WOCHEN} wird leichter`;
    const hinweise = [];
    if (stand.grund === 'pause') hinweise.push(`<div class="notice">${icon('info', 22)}<span><b>Willkommen zurück!</b> Nach ${stand.pauseTage} Tagen Pause: Gewichte etwa ${stand.gewichtFaktor < 0.85 ? '20' : '10'} % leichter, Start wieder bei Woche 1. Die Pause zählt als Erholung.</span></div>`);
    if (stand.grund === 'ziel') hinweise.push(`<div class="notice">${icon('info', 22)}<span><b>Neues Ziel, neuer Block.</b> Deine Gewichte und Rekorde bleiben bei den Übungen.</span></div>`);
    if (Number(S.profil.tage) !== 4) hinweise.push(`<button class="notice" data-act="einrichtung">${icon('info', 22)}<span><b>Dein Plan ist für 4 Tage.</b> Du hast ${S.profil.tage} Tage eingestellt. Pläne für 2–3 und 5–6 Tage kommen später – bis dahin zählt eine Woche, wenn 4 Trainings fertig sind.</span></button>`);
    if (R.hinweisKurz(S.zeitLog, Date.now(), Number(S.profil.minuten))) hinweise.push(`<div class="notice">${icon('info', 22)}<span><b>Meist nur 30 Minuten?</b> Dann passt ein Plan mit 3 Tagen Ganzkörper besser. Kommt mit den weiteren Plänen.</span></div>`);
    if (S.studioAktiv !== 'standard' && S.studioSeit && S.studioSeit !== heute()) hinweise.push(`<button class="notice ok" data-act="studio-wahl" data-v="standard">${icon('pin', 20)}<span><b>Wieder in deinem Studio?</b> Antippen, dann gilt wieder „${esc(studios()[0].data.name)}“.</span>${icon('chevron', 16)}</button>`);
    if (e.angepasst && !volleGeraete()) { const mitGewicht = e.items.some(i => i.statt && i.geraet !== 'kg');
      hinweise.push(`<div class="notice ok">${icon('check', 20)}<span><b>${e.angepasst} ${e.angepasst === 1 ? 'Übung' : 'Übungen'} angepasst.</b> Gleiche Muskeln, anderes Gerät.${mitGewicht ? ' Gewichte findest du hier im 1. Satz.' : ''}</span></div>`); }
    const erhBox = stand.erholung ? `<div class="erh-box">${icon('moon', 24)}<span><b>Erholungswoche.</b> Gleiche Gewichte, weniger Sätze, nicht bis ans Limit. Dein Körper erholt sich und wird stärker.</span></div>` : '';
    const tags = stand.erholung ? [`${e.items.length} Übungen`, 'leichte Woche']
      : e.kurzVersion ? ['Kurz-Version', 'alle Hauptübungen bleiben'] : [`${e.items.length} Übungen`, e.muskeln];
    const wahl = stand.erholung
      ? `<div class="erh-zeit"><span>Dauert diese Woche nur ca. ${e.dauer} Min</span><button class="link" data-act="begriff" data-v="erholung">Warum?</button></div>`
      : `<div class="zeit-label">Ich habe heute:</div><div class="zeitwahl">${['30', '45', '60', 'voll'].map(z => `<button data-act="zeit" data-v="${z}" class="${zeit === z ? 'active' : ''}" aria-pressed="${zeit === z}"><b>${z === 'voll' ? 'Voll' : z + ' Min'}</b><small class="${varianten[z].zuLang ? 'zu-lang' : ''}">${z === 'voll' && varianten.voll.dauer === varianten['60'].dauer ? 'wie 60' : 'dauert ' + varianten[z].dauer}</small></button>`).join('')}</div>
         ${varianten[zeit].zuLang ? `<p class="zeit-info">Kürzer geht nicht: Hauptübungen bleiben immer mit mindestens 2 Sätzen.</p>` : ''}
         ${e.plusDoch > 0 ? `<p class="zeit-info">Mit „Doch machen“: ca. ${e.dauer} Min (+${e.plusDoch}).</p>` : ''}`;
    // Übungsliste: normale Zeilen, „im Wechsel“-Gruppen, gestrichene Übungen
    const aktiv = e.items.filter(i => !i.weg), weg = e.items.filter(i => i.weg);
    let nr = 0, teile = [], gruppe = null;
    const zeile = i => { nr++;
      const sub = `${esc(i.muskel)} · ${i.art === 'haupt' ? 'Hauptübung' : 'Zusatzübung'}`;
      const statt = i.statt ? `<em class="statt">${icon('swap', 13)} ${i.geraet === 'kg' ? `ohne Gerät (statt ${i.statt})` : `statt ${i.statt} · Gewicht im 1. Satz finden`}</em>` : '';
      return `<button class="ex-row" data-act="uebung" data-v="${i.idx}"><span class="ex-nr">${nr}</span><span class="ex-txt"><strong>${esc(i.name)}</strong><small>${sub}</small>${statt}</span><span class="ex-sets">${i.saetze} × ${i.reps.replace(/ je (Bein|Arm)/, '')} Wdh.${/ je (Bein|Arm)/.test(i.reps) ? `<small>${i.reps.match(/je (Bein|Arm)/)[0]}</small>` : ''}</span>${icon('chevron', 16)}</button>`; };
    for (const i of aktiv) {
      if (i.w) { if (!gruppe || gruppe.w !== i.w) { gruppe = {w: i.w, rows: []}; teile.push(gruppe); } gruppe.rows.push(zeile(i)); }
      else { gruppe = null; const l = teile[teile.length - 1]; if (l && !l.w) l.rows.push(zeile(i)); else teile.push({w: null, rows: [zeile(i)]}); }
    }
    const liste = teile.map(t => t.w ? `<section class="ex-list wechsel"><button class="wechsel-kopf" data-act="begriff" data-v="wechsel">Im Wechsel (spart Zeit) ${icon('info', 13)}</button>${t.rows.join('')}</section>` : `<section class="ex-list">${t.rows.join('')}</section>`).join('');
    const gestrichen = weg.length ? `<section class="ex-list gestrichen">${weg.map(i => { nr++; return `<div class="ex-row"><span class="ex-nr">${nr}</span><span class="ex-txt"><strong>${esc(i.name)}</strong><small>fällt heute weg (Zeit)</small></span><button class="link" data-act="doch" data-v="${i.b}">Doch machen</button></div>`; }).join('')}</section>
      <p class="fuss">Wenig Zeit? Zuerst fallen Zusatzübungen weg, dann je ein Satz bei den Hauptübungen. Hauptübungen fallen nie ganz weg.</p>` : '';
    const danach = nx.danach.map(t => { const d = R.einheit(t, ohneDoch).dauer; return `<button class="danach-row" data-act="statt" data-v="${t}"><span>${R.TAGE[t].n} <small>· ca. ${d} Min</small></span>${icon('chevron', 16)}</button>`; }).join('');
    return kopf('Training', `Woche ${stand.woche} von ${R.WOCHEN} · ${stand.erholung ? 'Erholung' : 'Aufbau'}`) +
      `<button class="studio-chip" data-act="studios">${icon('pin', 17)}<span>${esc(st.data.name)}</span>${icon('down', 16)}</button>
       <button class="cycle" data-act="begriff" data-v="block" aria-label="6-Wochen-Block erklären">${balken}</button><p class="cycle-text">${satz}</p>
       ${erledigt ? `<div class="notice ok">${icon('check', 20)}<span><b>Heute erledigt: ${esc(erledigt.name)}</b> · ${erledigt.dauerIst} Min${erledigt.rekorde && erledigt.rekorde.length ? ' · 🏆 ' + erledigt.rekorde.length : ''}. Gute Erholung!</span></div>` : ''}
       ${hinweise.join('')}${erhBox}
       <section class="next-card"><div class="summary-head"><span class="green-dot"></span><span>NÄCHSTES TRAINING</span></div>
       <h2>${e.name}</h2><div class="summary-tags">${tags.map(t => `<span>${t}</span>`).join('')}</div>${wahl}
       <button class="start-button an karte-start" data-act="start">${S.lauf ? 'Training fortsetzen' : erledigt ? 'Noch ein Training starten' : 'Training starten'}<span>${S.lauf ? '' : 'ca. ' + e.dauer + ' Min'}</span></button></section>
       ${liste}${gestrichen}
       ${danach ? `<div class="sec-label">Danach · antippen = stattdessen heute</div><section class="ex-list">${danach}</section>` : ''}
       ${bwZeile()}
       <p class="fuss">Zeiten inkl. Aufwärmen, Aufwärmsätzen, Gerätewechsel und Dehnen.<br>Länger gebraucht? Kein Problem – die App lernt deine echte Dauer.</p>
       <div class="start-unten">${S.lauf ? `<button class="start-button an" data-act="start">Training fortsetzen<span>${S.bl && S.bl.imTraining ? 'Aufwärmen pausiert' : 'läuft seit ' + zeitHM(Date.parse(S.lauf.start))}</span></button>`
         : `<button class="start-button an" data-act="start">${erledigt ? 'Noch ein Training starten' : 'Training starten'}<span>ca. ${e.dauer} Min</span></button>`}</div>`;
  },
  studio() {
    const ed = S.studioEdit;
    return zurueckKnopf() + kopf(ed.id ? 'Studio ändern' : 'Neues Studio', 'Was gibt es hier?', '') +
      `<label class="name-feld"><span>Name</span><input id="studio-name" value="${esc(ed.name)}" placeholder="z. B. Hotel Berlin" maxlength="30" autocomplete="off"></label>
       <div class="geraete-grid">${R.GERAETE.map(g => `<button class="geraet ${ed.geraete.includes(g.k) ? 'selected' : ''}" data-act="geraet" data-v="${g.k}" aria-pressed="${ed.geraete.includes(g.k)}"><span class="selected-check">${icon('check', 14)}</span>${icon('g_' + g.k, 34)}<span>${g.n.replace(' mit', '<br>mit').replace('Verstellbare ', 'Verstellbare<br>').replace('Klimmzug', 'Klimmzug-<br>')}</span></button>`).join('')}</div>
       <p class="hint">Antippen, was es gibt. Übungen ohne Gerät gehen immer. Unsicher? Später jederzeit änderbar.</p>` +
      knopf('Speichern und Plan anpassen', 'studio-speichern') +
      (ed.id && !ed.standard ? `<button class="weg-button" data-act="studio-entfernen">${icon('trash', 18)}Studio entfernen</button>` : '');
  },
  essen: () => sicher(essenScreen),
  foto: () => sicher(fotoScreen),
  fortschritt: () => fortschrittScreen(),
  coach: () => leer('Coach', 'coach', 0, 'Frag deinen Coach', 'Die Übergabe an die ChatGPT-App kommt in Schritt 9.'),
  mehr() {
    const letzte = S.letzteSicherung ? new Date(S.letzteSicherung).toLocaleDateString('de-DE', {day: 'numeric', month: 'long', year: 'numeric'}) : 'noch nie';
    const status = S.dauerhaft ? `<div><span class="list-icon success">${icon('check', 18)}</span><span>Speicher-Status</span><strong>dauerhaft ✓</strong></div>`
      : `<button data-act="zeige-willkommen"><span class="list-icon warn">${icon('warn', 18)}</span><span>Speicher-Status</span><strong class="warn">${alsApp() ? 'nicht bestätigt' : 'Home-Bildschirm fehlt'}</strong></button>`;
    return zurueckKnopf() + kopf('Mehr', 'Einstellungen', '') +
      `<section class="backup-card"><div class="backup-icon">${icon('download', 24)}</div><h2>Datensicherung</h2>
       <p>Letzte Sicherung: <strong>${letzte}</strong></p>
       <button class="save-button" data-act="sichern">${icon('download', 19)}Sicherung speichern</button>
       <button class="load-button" data-act="laden">${icon('upload', 19)}Sicherung laden</button>
       <small>Speichert eine Datei, z. B. in iCloud Drive („In Dateien sichern“). Am besten einmal pro Woche.</small></section>
       ${ES.einnahme.some(x => x.art === 'medikament' && x.aktiv) ? '<p class="e-fuss">Die Sicherung enthält auch deinen Einnahme-Plan (Gesundheitsdaten) – nur für dich aufbewahren.</p>' : ''}
       <div class="sec-label">Essen</div>
       <section class="more-list">
       <button data-act="e-einrichtung"><span class="list-icon">${icon('food', 19)}</span><span>Foto-Erkennung<small class="block" style="color:#7c838b;font-size:12px">${ES.schluessel ? 'eingerichtet ✓' : 'noch nicht eingerichtet'}</small></span>${icon('chevron', 17)}</button>
       <button data-act="e-essen-einst"><span class="list-icon">${icon('settings', 19)}</span><span>Essen-Einstellungen und Ziele</span>${icon('chevron', 17)}</button>
       </section>
       <div class="sec-label">Aufwärmen und Dehnen</div>
       <button class="schalter ${S.bwEinst.auf ? 'an' : ''}" data-act="bw-einst" data-v="auf" aria-pressed="${!!S.bwEinst.auf}"><span>Aufwärmen vor dem Training<small class="block" style="color:#7c838b;font-size:12px;font-weight:500">startet automatisch mit dem Training</small></span><i></i></button>
       <button class="schalter ${S.bwEinst.deh ? 'an' : ''}" data-act="bw-einst" data-v="deh" aria-pressed="${!!S.bwEinst.deh}"><span>Dehnen nach dem Training anbieten<small class="block" style="color:#7c838b;font-size:12px;font-weight:500">Taste „Jetzt dehnen“ am Trainingsende</small></span><i></i></button>
       <section class="more-list">
       <button data-act="einrichtung"><span class="list-icon">${icon('edit', 19)}</span><span>Einrichtung ändern</span>${icon('chevron', 17)}</button>
       <button data-act="csv"><span class="list-icon">${icon('file', 19)}</span><span>Export als CSV</span>${icon('chevron', 17)}</button>
       <button data-act="f-neustart"><span class="list-icon">${icon('swap', 19)}</span><span>Trainings neu starten</span>${icon('chevron', 17)}</button>
       ${S.papier && S.papier.ids && S.papier.ids.length ? `<button data-act="f-zurueck"><span class="list-icon">${icon('upload', 19)}</span><span>Gelöschte Trainings zurückholen<small class="block" style="color:#7c838b;font-size:12px">${esc(S.papier.text)} am ${new Date(S.papier.datum).toLocaleDateString('de-DE')}${S.papier.trainings !== undefined ? ` · ${S.papier.trainings} ${S.papier.trainings === 1 ? 'Training' : 'Trainings'}` : ''}</small></span>${icon('chevron', 17)}</button>` : ''}
       ${status}
       <a href="alt-start.html"><span class="list-icon">${icon('archive', 19)}</span><span>Alte Seiten (Archiv)</span>${icon('chevron', 17)}</a>
       </section><p class="privacy-note">Deine Daten bleiben auf diesem Gerät.</p>`;
  }
};
function leer(titel, i, ton, h, t) {
  return kopf(titel) + `<div class="empty-tab"><div class="placeholder-icon tone-${ton}">${icon(i, 28)}</div><h2>${h}</h2><p>${t}</p></div>`;
}

/* ---------- Unteres Fenster (Sheet) ---------- */
const sheetEl = $('#sheet');
function sheet(html) { sheetEl.innerHTML = `<div class="sheet-bg" data-act="sheet-zu"></div><div class="sheet" role="dialog" aria-modal="true"><div class="sheet-kopf"><button class="sheet-zurueck" data-act="sheet-zu">‹ Zurück</button><button class="sheet-x" data-act="sheet-zu" aria-label="Schließen">${icon('x', 18)}</button></div>${html}</div>`; sheetEl.hidden = false; }
function sheetZu() { sheetEl.hidden = true; sheetEl.innerHTML = ''; }
function studioSheet() {
  sheet(`<h2>Wo trainierst du heute?</h2><p class="sheet-sub">Der Plan passt sich an die Geräte an.</p>
    <section class="studio-list">${studios().map(st => `<div class="studio-row ${st.id === S.studioAktiv ? 'aktiv' : ''}"><button data-act="studio-wahl" data-v="${st.id}"><span class="list-icon">${icon('pin', 18)}</span><span><strong>${esc(st.data.name)}</strong><small>${R.geraeteText(st.data.geraete)}</small></span>${st.id === S.studioAktiv ? icon('check', 20) : ''}</button><button class="stift" data-act="studio-aendern" data-v="${st.id}" aria-label="${esc(st.data.name)} ändern">${icon('edit', 18)}</button></div>`).join('')}</section>
    <button class="primary-button" data-act="studio-neu">Neues Studio<span>+</span></button>`);
}
function uebungSheet(idx) {
  const it = planHeute().e.items.find(i => i.idx === Number(idx)); if (!it) return;
  sheet(`<div class="eyebrow">${esc(it.muskel)} · <button class="link inline" data-act="begriff" data-v="${it.art}" data-zurueck="${it.idx}">${it.art === 'haupt' ? 'Hauptübung ⓘ' : 'Zusatzübung ⓘ'}</button></div><h2>${esc(it.name)}</h2>
    <div class="fakten"><div><small>Sätze</small><b>${it.saetze} × ${it.reps} Wdh.</b></div><div><small>Pause</small><b>${it.pause}</b></div><div><small>Mühe</small><b>Aufhören, wenn noch ${it.muehe.split(' Wdh.')[0]} gingen</b><button class="link inline" data-act="begriff" data-v="reserve" data-zurueck="${it.idx}">Was heißt das?</button></div><div><small>Gerät</small><b>${it.geraet === 'kg' ? 'ohne Gerät' : R.GERAET_NAME[it.geraet]}</b>${it.geraet === 'kg' ? `<button class="link inline" data-act="begriff" data-v="kg" data-zurueck="${it.idx}">Wie?</button>` : ''}</div></div>
    ${window.Figuren && Figuren.hat(it.b) ? `<div class="figur"><svg id="figur" viewBox="0 0 300 250" role="img" aria-label="Bewegungsablauf"></svg></div>${R.B[it.b].v[0][0] !== it.variante ? '<p class="sheet-sub">Die Figur zeigt die Grundübung – die Bewegung ist gleich.</p>' : ''}` : ''}
    ${it.cues.length ? `<ul class="cues">${it.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : `<p class="sheet-sub">Für diese Variante gibt es noch keine genaue Anleitung.</p>`}
    ${it.statt ? `<p class="sheet-sub">Ersatz, weil hier ${it.statt === 'Bank' ? 'keine Bank' : it.statt === 'Klimmzugstange' ? 'keine Klimmzugstange' : 'kein Gerät „' + it.statt + '“'} da ist.${it.geraet !== 'kg' ? ' Eigener Verlauf; das Gewicht findest du im 1. Satz.' : ''}</p>` : ''}
    <p class="sheet-sub">Gerät besetzt oder tut etwas weh? Im Training mit ⇄ tauschen.</p>
    <button class="load-button" data-act="sheet-zu">Schließen</button>`);
  if (window.Figuren && Figuren.hat(it.b)) Figuren.zeichne($('#figur'), it.b);
}
function begriffSheet(k, zurueck) { const [t, x] = R.BEGRIFFE[k] || ['', ''];
  sheet(`<h2>${t}</h2><p class="sheet-text">${x}</p>${zurueck !== undefined ? `<button class="load-button" data-act="uebung" data-v="${zurueck}">Zurück zur Übung</button>` : `<button class="load-button" data-act="sheet-zu">Verstanden</button>`}`); }

/* ---------- Anzeigen ---------- */
const TABS = [['heute', 'Heute', 'home'], ['training', 'Training', 'dumbbell'], ['essen', 'Essen', 'food'], ['fortschritt', 'Fortschritt', 'chart'], ['coach', 'Coach', 'coach']];
function zeige(name, scrollHalten, rueck) {
  const pos = screenEl.scrollTop;
  if (!S.stapel) S.stapel = [];
  if (!UNTERSEITEN.includes(name)) S.stapel = [];                       // Hauptseite: Verlauf leeren
  else if (!rueck && name !== S.screen) S.stapel.push(S.screen);       // Unterseite: merken, woher man kam
  if (name !== 'mehr' && S.screen !== 'mehr') S.vorher = S.screen;
  if (name === 'mehr' && S.screen !== 'mehr') S.vorher = S.screen;
  S.screen = name;
  if (name === 'lauf' && !S.lauf) name = S.screen = 'training';
  screenEl.innerHTML = SCREENS[name]();
  screenEl.scrollTop = scrollHalten ? pos : 0;
  const voll = name === 'lauf' || name === 'zusammenfassung' || name === 'beweg' || name === 'foto';
  tabbarEl.hidden = voll; screenEl.classList.toggle('voll', voll);
  if (typeof timerZeichnen === 'function') timerZeichnen();
  toastEl.classList.toggle('oben', name === 'beweg');
  if (name === 'beweg') bwNachZeichnen();
  if (typeof essenNachZeigen === 'function') essenNachZeigen(name);
  tabbarEl.innerHTML = TABS.map(([k, l, i]) => `<button data-act="tab" data-v="${k}" class="${S.screen === k ? 'active' : ''}" ${S.screen === k ? 'aria-current="page"' : ''}>${icon(i, 21)}<span>${l}</span></button>`).join('');
}

/* ---------- Speichern der Einrichtung ---------- */
function liesFelder() {
  const grenzen = {alter: [14, 99, 'Alter'], groesse: [120, 230, 'Größe'], w: [35, 250, 'Gewicht'], bf: [3, 60, 'Körperfett']};
  for (const inp of screenEl.querySelectorAll('[data-feld]')) {
    const k = inp.dataset.feld, n = zahl(inp.value), [lo, hi, name] = grenzen[k];
    if (!(n >= lo && n <= hi)) { inp.focus(); toast(`${name}: bitte einen Wert zwischen ${lo} und ${hi} eintragen.`); return false; }
    if (inp.dataset.quelle === 'p') S.profil[k] = Math.round(n); else S.messung[k] = Math.round(n * 10) / 10;
  }
  return true;
}
async function einrichtungSpeichern() {
  if (!liesFelder()) return;
  const altP = S.profilEintrag ? S.profilEintrag.data : null;
  if (altP && altP.ziel !== S.profil.ziel && S.einheiten.length) { // Ziel geändert → neuer Block (Fortschritt hängt an der Übung)
    S.resets = [...S.resets, {datum: new Date().toISOString(), grund: 'ziel'}]; await G.meta('block-resets', S.resets);
  }
  if (!altP || JSON.stringify(altP) !== JSON.stringify(S.profil)) S.profilEintrag = await G.speichern('profil', {...S.profil}, S.profilEintrag ? S.profilEintrag.id : undefined);
  const altM = S.messEintrag ? S.messEintrag.data : null;
  if (!altM || zahl(altM.w) !== S.messung.w || zahl(altM.bf) !== S.messung.bf) {
    const gleichStart = S.messung.w === START.messung.w && S.messung.bf === START.messung.bf && !altM;
    const data = gleichStart ? {...START.messung} : {w: S.messung.w, bf: S.messung.bf, datum: heute()};
    S.messEintrag = await G.speichern('messung', data, undefined, gleichStart ? 'Startwerte, Tanita 29.11.2026' : 'Einrichtung');
    S.messung = {...data};
  }
  await G.meta('einrichtung-fertig', true); S.fertig = true;
  zeige('heute'); toast('Gespeichert. Los geht’s!');
}

/* ---------- Sicherung, Laden, CSV ---------- */
async function teilen(text, name, typ) {
  const datei = new File([text], name, {type: typ});
  if (navigator.canShare && navigator.canShare({files: [datei]})) {
    try { await navigator.share({files: [datei], title: name}); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(datei); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}
async function sichern() {
  const obj = await G.sicherung();
  const ok = await teilen(JSON.stringify(obj, null, 1), `fitness-sicherung-${heute()}.json`, 'application/json');
  if (!ok) return toast('Abgebrochen, nichts gespeichert.');
  S.letzteSicherung = new Date().toISOString(); await G.meta('letzte-sicherung', S.letzteSicherung);
  zeige('mehr'); toast(`Sicherung erstellt (${obj.eintraege.length} Einträge).`);
}
async function csv() {
  const roh = await G.alle(), medIds = new Set(roh.filter(e => e.fach === 'einnahme' && e.data.art === 'medikament').map(e => e.id));
  const istPlan = e => e.fach === 'einnahme' && e.data.art === 'medikament' || e.fach === 'einlog' && medIds.has(e.data.einnahme);
  const alle = roh.filter(e => !(istPlan(e) && (ES.einst.csvOhneEinnahme || e.geloescht))).map(e => e.fach === 'essen' ? {...e, data: Object.fromEntries(Object.entries(e.data).filter(([k]) => k !== 'bild' && k !== 'roh'))} : e).sort((a, b) => a.erstellt.localeCompare(b.erstellt));
  const zelle = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const zeilen = [['Fach', 'Datum', 'Erstellt', 'Geändert', 'Version', 'Im Papierkorb', 'Daten'].map(zelle).join(';')];
  for (const e of alle) zeilen.push([e.fach, e.data.datum || '', e.erstellt, e.geaendert, e.version, e.geloescht ? 'ja' : 'nein',
    Object.entries(e.data).map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ')].map(zelle).join(';'));
  const ok = await teilen('﻿' + zeilen.join('\r\n'), `fitness-export-${heute()}.csv`, 'text/csv');
  if (ok) toast(`CSV mit ${alle.length} Einträgen erstellt.`);
}
dateiEl.addEventListener('change', async () => {
  const f = dateiEl.files[0]; dateiEl.value = ''; if (!f) return;
  try {
    const r = await G.laden(JSON.parse(await f.text()));
    await laden(); zeige('mehr');
    toast(`Geladen: ${r.neu} neu, ${r.aktual} aktualisiert, ${r.gleich} schon da.`);
  } catch (e) { toast(e.message && e.message.includes('Sicherung') ? e.message : 'Die Datei konnte nicht gelesen werden.'); }
});

/* ========== Bauschritt 3: Training eintragen, Steigerung, Rekorde (01.12.2026) ========== */
const T = window.RegelnTraining, F = window.Figuren;
const neueId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const kgT = (kg, art) => art === 'ohne' ? 'ohne Gewicht' : `${de(kg, 2)} ${T.KG_TEXT[art] || 'kg'}`;
const zeitHM = ms => new Date(ms).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'});
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const datumVon = iso => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const tagKurz = d => new Date(d).toLocaleDateString('de-DE', {weekday: 'short', day: 'numeric', month: 'numeric'});
const RESERVE_MUEHE = {mehr: 'leicht', '2': 'passend', '0-1': 'limit'};
const MUEHE = [['leicht', '4 oder mehr wären noch gegangen'], ['passend', '1–3 wären noch gegangen'], ['limit', 'keine ging mehr']];
const MUEHE_NAME = {leicht: 'leicht', passend: 'passend', limit: 'am Limit'};

/* ---------- Verlauf aus allen Sätzen (alte Trainer-Einträge werden übernommen) ---------- */
function verlaufIndex(ohneEid) {
  const ein = new Map(S.einheitenRoh.map(e => [e.eid, e]));
  const proKey = new Map();
  for (const s of S.saetze) {
    let key, eid, datum, art;
    if (s.schluessel) { key = s.schluessel; eid = s.einheit; datum = s.datum; art = s.art || 'normal'; }
    else if (s.uebung && R.B[s.uebung]) { const v0 = R.B[s.uebung].v[0]; key = T.schluessel(s.uebung, v0[0], v0[3], 'standard'); eid = 'alt:' + s.datum; datum = s.datum; art = s.aufwaermen ? 'auf' : 'normal'; }
    else continue;
    if (!eid || eid === ohneEid || art !== 'normal' || !(Number(s.wdh) > 0)) continue;
    if (!proKey.has(key)) proKey.set(key, new Map());
    const m = proKey.get(key);
    if (!m.has(eid)) { const e = ein.get(eid), alt = String(eid).startsWith('alt:');
      m.set(eid, {eid, datum: e ? e.start : datum, saetze: [], muehe: e ? (e.muehe || {})[key] || null : null, erholung: !!(e && e.erholung),
        schmerz: !!(e && (e.schmerz || []).includes(key)), zaehlt: e ? e.zaehlt !== false : alt, unvoll: !!(e && (e.unvoll || []).includes(key))}); }
    const x = m.get(eid);
    x.saetze.push({kg: Number(s.kg) || 0, wdh: Number(s.wdh), nr: s.nr ?? s.satz ?? 0});
    if (!s.schluessel) { if (s.reserve && RESERVE_MUEHE[s.reserve]) x.muehe = RESERVE_MUEHE[s.reserve]; if (s.schmerz === 'ja') x.schmerz = true; }
  }
  const sitzungen = key => [...(proKey.get(key) || new Map()).values()].filter(x => x.zaehlt)
    .map(x => ({...x, saetze: x.saetze.slice().sort((a, b) => a.nr - b.nr)})).sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
  return {
    hist: key => sitzungen(key).filter(x => !x.unvoll),
    rekAlt: key => sitzungen(key).filter(x => !x.erholung).flatMap(x => x.saetze),
    gewichte: key => sitzungen(key).flatMap(x => x.saetze.map(s => s.kg)),
    andere(b, key) { // andere Varianten derselben Bewegung mit Verlauf (für die Schätzung)
      const out = [], basis = key.split('@')[0];
      for (const [k, m] of proKey) { if (k === key || !k.startsWith(b + ':')) continue;
        const vk = k.split('@')[0].split(':')[1], art = T.kgArt(b, vk), v = R.B[b].v.find(y => y[0] === vk);
        const max = Math.max(0, ...[...m.values()].filter(x => x.zaehlt).flatMap(x => x.saetze.map(s => T.e1rm(s.kg, s.wdh) || 0)));
        out.push({kgArt: art, name: v ? v[1] : b, max, gleicheVariante: k.split('@')[0] === basis}); }
      return out;
    }
  };
}

/* ---------- Übungsdaten (wie regeln-plan.einheit, auch für getauschte Übungen) ---------- */
function itemDaten(b, vkey) {
  const x = R.B[b], v = x.v.find(y => y[0] === vkey) || x.v[0], ext = v[4] || {};
  const kg = v[3] === 'kg', einseitig = ext.e !== undefined ? ext.e : !!x.einseitig;
  const kh = S.profil.ziel === 'kräftig' && x.schwer && !kg;
  let reps = ext.r || (kg && !x.bauch ? '12–20' : kh ? '4–6' : x.reps);
  if (einseitig) reps += ['quad', 'ham', 'po', 'wade'].includes(x.m) ? ' je Bein' : ' je Arm';
  const schwer = !!x.schwer && !kg;
  const pause = kh ? '3 Min' : kg ? (x.art === 'haupt' ? '90 Sek' : '60 Sek') : schwer ? '2,5–3 Min' : x.art === 'haupt' ? '2 Min' : x.bauch ? '60 Sek' : '60–90 Sek';
  const res = S.lauf && S.lauf.erholung ? '3–4' : kg ? '1–2' : x.art === 'haupt' ? '2–3' : '1–2';
  return {b, vkey: v[0], name: v[1], geraet: v[3], art: x.art, mk: x.m === 'lat' ? 'ruecken' : x.m, muskel: R.MUSKEL[x.m], reps, pause, einseitig, reserve: res};
}
const pauseVon = u => (S.pausen[u.key] || T.pauseSek(u.pause));
const offenSaetze = u => u.saetze.filter(s => s.art !== 'auf' && !s.fertig);
const fertigSaetze = u => u.saetze.filter(s => s.art !== 'auf' && s.fertig);

function uebungBauen(u, L, ix, ctx) {
  u.key = T.schluessel(u.b, u.vkey, u.geraet, L.studio); u.kgArt = T.kgArt(u.b, u.vkey);
  const hist = ix.hist(u.key);
  u.stufeM = T.GEFUEHRT.includes(u.geraet) ? T.lerneStufe(ix.gewichte(u.key)) : null;
  const sch = hist.length ? null : T.schaetzung(ix.andere(u.b, u.key), {kgArt: u.kgArt, reps: u.reps, geraet: u.geraet, studioStufe: u.stufeM});
  const l0 = hist[hist.length - 1];
  // Schmerz zuletzt (auch wenn an dem Tag kein Satz gemacht wurde)
  const weh = S.einheitenRoh.filter(e => (e.schmerz || []).includes(u.key)).map(e => e.start).sort().pop();
  const schmerzZuletzt = !!weh && (!l0 || String(weh) > String(l0.datum));
  // Pause pro Übung: Tage seit dieser Übung zuletzt (ab 10 Tagen −10 %, ab 21 Tagen −20 %)
  const tage = l0 ? (Date.now() - Date.parse(l0.datum)) / 864e5 : 0;
  const faktor = Math.min(L.faktor || 1, tage >= 21 ? 0.8 : tage >= 10 ? 0.9 : 1);
  const v = T.vorschlag(hist, {b: u.b, geraet: u.geraet, reps: u.reps, saetze: u.soll, kgArt: u.kgArt, art: u.art, erholung: L.erholung,
    faktor, studioStufe: u.stufeM, schaetzung: sch, keineSteigerung: false, schmerzZuletzt});
  const l = hist[hist.length - 1];
  u.v = {richtung: v.richtung, grund: v.grund, stillstand: !!v.stillstand, leichter: v.leichter, erstes: !!v.erstes, geschaetzt: !!v.geschaetzt,
    letzt: l ? {datum: l.datum, saetze: l.saetze.map(s => [s.kg, s.wdh])} : null};
  const auf = u.art === 'haupt' && u.kgArt !== 'ohne' && !v.erstes
    ? T.aufwaermen({geraet: u.geraet, kg: v.kg, erste: ctx.erste, warm: ctx.warm.has(u.mk), studioStufe: u.stufeM}) : [];
  u.saetze = [...auf.map(a => ({art: 'auf', kg: a.kg, wdh: a.wdh, leer: !!a.leer, fertig: null})), ...v.wdh.map(w => ({art: 'normal', kg: v.kg, wdh: w, vor: w, fertig: null}))];
  u.muehe = null; u.rekordId = null; u.heuteKg = v.kg;
}

/* ---------- Ton, Bildschirm wach, Pausen-Timer ---------- */
let AC = null, WL = null;
function audioAn() {
  try { if (navigator.audioSession && navigator.audioSession.type !== 'ambient') navigator.audioSession.type = 'ambient'; } catch (e) {}
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume();
    const b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); s.start(0); } catch (e) {}
}
// Kenans Wahl (A, 01.12.2026): Musik läuft weiter, Ton leise darüber; bei Stumm-Schalter kein Ton (nur grünes Blinken).
function piep() {
  try { audioAn(); const t = AC.currentTime + 0.05;
    [0, 0.28, 0.56].forEach((d, n) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = n === 2 ? 1320 : 880;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.6, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
      o.connect(g); g.connect(AC.destination); o.start(t + d); o.stop(t + d + 0.22); }); } catch (e) {}
}
async function wach() { try { if (navigator.wakeLock && !WL && document.visibilityState === 'visible') { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => { WL = null; }); } } catch (e) { WL = null; } }
function schlafen() { try { if (WL) WL.release(); } catch (e) {} WL = null; }
// Schritt 5: App länger als 90 Sek weg → Ablauf ab dem Weggehen pausieren (sonst zählt die Zeit als geschafft)
function bwWegPruefen() { const b = S.bl; if (!b || b.pause || !b.weg) return false; const weg = b.weg; b.weg = null;
  if (Date.now() - weg <= 90e3) return false; MB.vorspulen(b, bwSchritte(b), weg); b.pause = weg; G.meta('beweg-laeuft', b); return true; }
document.addEventListener('visibilitychange', () => { const b = S.bl; if (!b || b.pause) return;
  if (document.visibilityState === 'hidden') { b.weg = Date.now(); G.meta('beweg-laeuft', b); }
  else if (bwWegPruefen() && S.screen === 'beweg') { zeige('beweg', true); toast('Pausiert, weil die App zu war. Tippe „Fortsetzen“.'); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.lauf) { if (!autoEnde()) { wach(); tick(); } } else if (document.visibilityState === 'visible' && S.bl && S.screen === 'beweg') wach(); });
// Nach 4 Std ohne Haken automatisch beenden (Ende = letzter Haken + 5 Min)
function autoEnde() {
  const L = S.lauf; if (!L) return false; const letzter = L.letzter || Date.parse(L.start);
  if (Date.now() - letzter <= 4 * 3600e3) return false;
  let n = 0, p = 0; for (const u of L.uebungen) { if (u.weg) continue; p += u.soll; n += u.saetze.filter(s => s.art === 'normal' && s.fertig).length; }
  if (!n) { S.lauf = null; G.meta('training-laeuft', null); zeige('heute'); }
  else { abschluss(n >= p / 2, letzter + 5 * 60000).then(() => toast('Dein letztes Training wurde automatisch beendet.')); }
  return true;
}
const timerEl = $('#timerbar'), rekordEl = $('#rekordbar');
function timerHtml() {
  const t = S.lauf && S.lauf.timer; if (!t || t.weiter) return '';
  return `<div class="timer" id="timer"><div class="zeile"><span class="zeit" id="tz">${mmss(t.soll)}</span><span class="von" id="tv">${t.auf ? 'Aufwärm-Pause' : 'Pause'}</span>
    <button data-act="lauf-t" data-v="-15" aria-label="15 Sekunden weniger">−15</button><button data-act="lauf-t" data-v="15" aria-label="15 Sekunden mehr">+15</button><button class="weiter" data-act="lauf-weiter">Weiter</button></div>
    <div class="bar"><i id="tb"></i></div></div>`;
}
function tick() {
  const t = S.lauf && S.lauf.timer; const box = $('#timer'); if (!t || t.weiter || !box) return;
  const rest = t.soll - (Date.now() - t.start) / 1000;
  $('#tz').textContent = rest > 0 ? mmss(rest) : 'Los!';
  $('#tv').innerHTML = rest > 0 ? (t.auf ? 'Aufwärm-Pause' : `Pause<br><small>von ${mmss(t.soll)}</small>`) : `Pause vorbei<br><small>+${mmss(-rest)}</small>`;
  $('#tb').style.width = Math.min(100, Math.max(0, (1 - rest / t.soll) * 100)) + '%';
  box.classList.toggle('aus', rest <= 0);
  if (rest <= 0 && !t.piep) { t.piep = true; if (document.visibilityState === 'visible' && Date.now() - t.start < (t.soll + 20) * 1000) piep(); speichernLauf(); }
}
setInterval(tick, 500);
function timerZeichnen() { timerEl.innerHTML = S.screen === 'lauf' ? timerHtml() : ''; screenEl.classList.toggle('mit-timer', !!(S.screen === 'lauf' && S.lauf && S.lauf.timer && !S.lauf.timer.weiter)); tick(); }
let rekordTimer;
function rekordZeigen(u, s) {
  rekordEl.innerHTML = `<div class="rekord"><span class="p">🏆</span><span><b>Neuer Rekord!</b> ${esc(u.name)} ${u.kgArt === 'ohne' ? s.wdh + ' Wiederholungen' : kgT(s.kg, u.kgArt) + ' × ' + s.wdh} – so stark warst du noch nie.</span></div>`;
  clearTimeout(rekordTimer); rekordTimer = setTimeout(() => { rekordEl.innerHTML = ''; }, 3500);
}
const speichernLauf = () => G.meta('training-laeuft', S.lauf);

/* ---------- Training starten ---------- */
async function starten() {
  audioAn();
  const {stand, e} = planHeute(), st = aktivesStudio(), ix = verlaufIndex(null), geraete = st.data.geraete, merk = S.tausch[st.id] || {};
  const kurz = e.zeit === '30';
  const L = {eid: neueId(), start: new Date().toISOString(), datum: heute(), tag: e.tagIdx, name: e.name, woche: stand.woche, nr: stand.trainingNr,
    proWoche: stand.proWoche, erholung: stand.erholung, faktor: stand.gewichtFaktor, studio: st.id, studioName: st.data.name, geraete, zeit: e.zeit,
    dauerPlan: e.dauer, k: S.k, dauerPlanStd: Math.round(R.dauer(e.items, kurz, {})), dauerFix: Math.round(R.dauer(e.items, kurz, {arbeit: 0, wechsel: 0})),
    uebungen: [], offen: null, timer: null, pausen: [], schmerz: [], tausch: [], gefragt: false, letzter: Date.now(), n: 0};
  S.lauf = L;
  const ctx = {erste: true, warm: new Set()};
  for (const it of e.items.filter(i => !i.weg)) {
    let b = it.b, vk = it.variante; const m = merk[b];
    if (m && R.B[m.b]) { const v = R.B[m.b].v.find(y => y[0] === m.vkey); if (v && v[2].every(k => geraete.includes(k))) { b = m.b; vk = m.vkey; } }
    const u = {...itemDaten(b, vk), i: ++L.n, soll: it.saetze, w: it.w || null, planB: it.b};
    uebungBauen(u, L, ix, ctx);
    if (u.art === 'haupt' && u.kgArt !== 'ohne' && !u.v.erstes) ctx.erste = false;
    ctx.warm.add(u.mk); (R.B[u.b].s || []).forEach(x => ctx.warm.add(x === 'lat' ? 'ruecken' : x));
    L.uebungen.push(u);
  }
  L.offen = L.uebungen[0] ? L.uebungen[0].i : null;
  // Schritt 5: Aufwärmen startet automatisch – außer abgeschaltet oder heute schon aufgewärmt (< 3 Std)
  const kuerzlich = S.beweg.some(x => x.art === 'aufwaermen' && x.fertig && Date.now() - Date.parse(x.datum) < 3 * 3600e3);
  L.vorlaufSek = 0; L.aufAngebot = S.bwEinst.auf && kuerzlich;
  await speichernLauf(); wach();
  if (S.bwEinst.auf && !kuerzlich) return bwStart('aufwaermen');
  zeige('lauf');
}

/* ---------- Bildschirm „Training läuft“ ---------- */
function restMin(L) {
  const k = L.k || 1; let t = 0, n = 0;
  for (const u of L.uebungen) { if (u.weg) continue;
    const off = offenSaetze(u).length, auf = u.saetze.filter(s => s.art === 'auf' && !s.fertig).length; if (!off && !auf) continue; n++;
    t += off * (0.75 * k * (u.einseitig ? 2 : 1) + pauseVon(u) / 60) + auf; }
  return t + Math.max(0, n - 1) * k;
}
const endeGeplant = L => Date.parse(L.start) + L.dauerPlan * 60000 + (L.vorlaufSek || 0) * 1000; // Aufwärmen verschiebt das geplante Ende
function letztText(u) {
  const l = u.v.letzt; if (!l) return '';
  const gleich = l.saetze.every(s => s[0] === l.saetze[0][0]);
  const teile = gleich ? `${u.kgArt === 'ohne' ? '' : kgT(l.saetze[0][0], u.kgArt) + ' × '}${l.saetze.map(s => s[1]).join(' · ')}` : l.saetze.map(s => (u.kgArt === 'ohne' ? '' : de(s[0], 2) + '×') + s[1]).join(' · ');
  return `Letztes Mal (${tagKurz(l.datum)}): ${teile}`;
}
function vorschlagBox(u) {
  const v = u.v, aktiv = offenSaetze(u)[0];
  if (v.erstes || v.geschaetzt) return `<div class="erst">${esc(v.grund)}</div>`;
  const pfeil = v.richtung === 'hoch' ? `<b>↑ Heute ${kgT(u.heuteKg, u.kgArt)}</b> – ` : v.richtung === 'runter' ? '<b class="gelb">↓ Heute leichter</b> – ' : '';
  const still = v.stillstand && !u.neuAufbau ? `<div class="still-knoepfe"><button data-act="lauf-leichter" data-i="${u.i}">${kgT(v.leichter, u.kgArt)}: 10 % leichter und neu aufbauen</button><button data-act="lauf-menu" data-v="${u.i}">Andere Variante</button></div>` : '';
  return `<div class="ex-letzt">${letztText(u)}${letztText(u) ? '<br>' : ''}${pfeil}${esc(v.grund)}${still}</div>`;
}
function satzZeile(u, s, si, k, aktiv) {
  const l = u.v.letzt && s.art === 'normal' ? u.v.letzt.saetze[Math.min(k, u.v.letzt.saetze.length - 1)] : null;
  const war = l ? `war ${u.kgArt === 'ohne' ? '' : de(l[0], 2) + '×'}${l[1]}` : '';
  const wert = u.kgArt === 'ohne' ? `${s.wdh} Wdh.` : `${de(s.kg, 2)} ${u.kgArt === 'gesamt' ? 'kg' : u.kgArt === 'jeHand' ? 'kg je Hand' : 'kg'} × ${s.wdh}`;
  const nr = s.art === 'drop' ? 'Drop' : String(k + 1);
  if (aktiv) {
    const sch = u.geraet === 'lh' && u.kgArt === 'gesamt' ? T.scheiben(s.kg) : null;
    return `<div class="s-aktiv"><div class="lbl"><span>${s.art === 'drop' ? 'Drop-Satz' : 'Satz ' + (k + 1) + ' von ' + u.saetze.filter(x => x.art === 'normal').length}</span><span>${war}</span></div>
      ${u.kgArt === 'ohne' ? '' : `<div class="stp"><button data-act="lauf-kg" data-i="${u.i}" data-s="${si}" data-v="-1" aria-label="Gewicht weniger">−</button><div><strong>${de(s.kg, 2)}</strong><small>${T.KG_TEXT[u.kgArt]}</small></div><button data-act="lauf-kg" data-i="${u.i}" data-s="${si}" data-v="1" aria-label="Gewicht mehr">+</button></div>
      ${sch ? `<p class="scheibe">${sch.length ? 'Scheiben je Seite: ' + sch.map(p => de(p, 2)).join(' + ') : 'Nur die leere Stange'} <span>(Stange 20 kg)</span></p>` : ''}`}
      <div class="stp"><button data-act="lauf-wdh" data-i="${u.i}" data-s="${si}" data-v="-1" aria-label="Wiederholungen weniger">−</button><div><strong>${s.wdh}</strong><small>Wiederholungen${u.einseitig ? ' je Seite' : ''}</small></div><button data-act="lauf-wdh" data-i="${u.i}" data-s="${si}" data-v="1" aria-label="Wiederholungen mehr">+</button></div>
      <button class="fertig-btn" data-act="lauf-haken" data-i="${u.i}" data-s="${si}">${icon('check', 20)} Satz fertig${u.w && partnerOffen(u) ? ' → ' + esc(partnerOffen(u).name) : ''}</button>
      <button class="link klein satz-mehr" data-act="lauf-satz" data-i="${u.i}" data-s="${si}">Satz-Art ändern oder löschen</button></div>`;
  }
  return `<div class="s-row ${s.fertig ? 'fertig' : ''}"><button class="s-txt" data-act="lauf-satz" data-i="${u.i}" data-s="${si}"><span class="nr">${nr}</span><span class="wert">${wert}${s.id && u.rekordId === s.id ? ' <span class="pokal">🏆</span>' : ''}</span><span class="alt">${war}</span></button>
    <button class="hk ${s.fertig ? 'an' : ''}" data-act="${s.fertig ? 'lauf-satz' : 'lauf-haken'}" data-i="${u.i}" data-s="${si}" aria-label="${s.fertig ? 'Satz ändern' : 'Satz fertig'}">${icon('check', 20)}</button></div>`;
}
function partnerOffen(u) {
  const L = S.lauf; if (!u.w) return null;
  const n = fertigSaetze(u).length + 1;
  return L.uebungen.find(x => x.w === u.w && x !== u && !x.weg && offenSaetze(x).length && fertigSaetze(x).length < n) || null;
}
function muehBlock(u, klein) {
  return `<div class="muehe ${klein ? 'klein' : ''}"><p>Wie schwer war ${esc(u.name)}?</p><div>${MUEHE.map(([k, t]) => `<button data-act="lauf-muehe" data-i="${u.i}" data-v="${k}" class="${u.muehe === k ? 'an' : ''}">${MUEHE_NAME[k]}<small>${t}</small></button>`).join('')}</div></div>`;
}
function karte(u, L) {
  const fertig = fertigSaetze(u).length, alle = u.saetze.filter(s => s.art !== 'auf').length;
  const partner = u.w ? L.uebungen.find(x => x.w === u.w && x !== u && !x.weg) : null;
  if (u.weg) return `<div class="ex-card zu weg"><strong>${esc(u.name)}</strong><small>ausgelassen</small></div>`;
  if (u.i !== L.offen) {
    const status = alle && fertig === alle ? `✓ ${fertig}/${alle}` : fertig ? `${fertig}/${alle}` : `${u.soll} × ${u.reps.replace(/ je (Bein|Arm)/, '')}`;
    const mueheFehlt = alle && fertig === alle && !u.muehe && !u.schonend && !L.schmerz.includes(u.key);
    return `<div class="ex-card zu ${alle && fertig === alle ? 'fertig' : ''}"><button class="zu-kopf" data-act="lauf-oeffne" data-v="${u.i}"><strong>${esc(u.name)}${partner ? `<em>im Wechsel mit ${esc(partner.name)}</em>` : ''}${mueheFehlt ? '<em class="gelb">Wie schwer war es? Antippen</em>' : ''}</strong><small>${status}</small></button></div>`;
  }
  const auf = u.saetze.map((s, si) => [s, si]).filter(([s]) => s.art === 'auf');
  const aufFertig = auf.every(([s]) => s.fertig) || fertig > 0;
  const aufHtml = !auf.length ? '' : aufFertig && !u.aufOffen
    ? `<button class="auf-zu" data-act="lauf-auf" data-i="${u.i}"><span>Aufwärmen: ${auf.map(([s]) => (s.leer ? 'leere Stange' : de(s.kg, 2) + ' kg') + ' × ' + s.wdh).join(' · ')}</span><b>${auf.every(([s]) => s.fertig) ? '✓ ' + auf.length : 'nicht abgehakt'}</b></button>`
    : `<div class="auf-kopf">Aufwärmen <button class="link klein" data-act="begriff" data-v="aufwaermen">Warum?</button></div>` + auf.map(([s, si]) => `<div class="s-row auf"><span class="nr">W</span><span class="wert">${s.leer ? 'Leere Stange (20 kg)' : kgT(s.kg, u.kgArt)} × ${s.wdh}</span><span></span><button class="hk ${s.fertig ? 'an' : ''}" data-act="${s.fertig ? 'lauf-satz' : 'lauf-haken'}" data-i="${u.i}" data-s="${si}" aria-label="Aufwärmsatz fertig">${icon('check', 18)}</button></div>`).join('');
  const aktivSi = u.saetze.findIndex(s => s.art !== 'auf' && !s.fertig);
  let k = -1;
  const saetze = u.saetze.map((s, si) => { if (s.art === 'auf') return ''; if (s.art === 'normal') k++; return satzZeile(u, s, si, Math.max(0, k), si === aktivSi); }).join('');
  const ziel = `${u.soll} ${u.soll === 1 ? 'Satz' : 'Sätze'} · ${u.reps.replace('Wdh.', '')} Wiederholungen · Pause ${mmss(pauseVon(u))} Min<br>Aufhören, wenn noch ${u.reserve} gegangen wären${partner ? `<br>Im Wechsel mit ${esc(partner.name)}: 1 Satz hier, 1 Satz dort, dann Pause` : ''}`;
  return `<div class="ex-card offen" id="aktiv"><div class="ex-head"><h2>${esc(u.name)}</h2><button class="mini" data-act="lauf-info" data-v="${u.i}" aria-label="Anleitung">?</button><button class="mini" data-act="lauf-menu" data-v="${u.i}" aria-label="Tauschen oder Tut weh">⇄</button></div>
    <p class="ex-ziel">${ziel}</p>${u.schonend ? '<div class="erst">Schonend: deutlich leichter, nur im schmerzfreien Bereich. Tut es weiter weh: aufhören.</div>' : vorschlagBox(u)}
    ${aufHtml}${saetze}<button class="plus-satz" data-act="lauf-plus" data-i="${u.i}">+ Satz</button>${alle && fertig === alle && !u.schonend && !L.schmerz.includes(u.key) ? muehBlock(u) : ''}</div>`;
}
SCREENS.lauf = function () {
  const L = S.lauf; if (!L) return SCREENS.training();
  const alle = L.uebungen.filter(u => !u.weg).flatMap(u => u.saetze.filter(s => s.art !== 'auf')), fertig = alle.filter(s => s.fertig).length;
  const seit = Math.max(0, Math.round((Date.now() - Date.parse(L.start)) / 60000));
  return zurueckKnopf('Übersicht', 'lauf-uebersicht') + `<div class="tr-kopf"><div><div class="eyebrow">${L.erholung ? 'Erholungswoche' : `Training ${L.nr} von ${L.proWoche} · Woche ${L.woche}`}</div><h1>${esc(L.name)}</h1>
      <p class="meta">läuft seit <b>${seit} Min</b> · Ende ca. <b>${zeitHM(Date.now() + restMin(L) * 60000)}</b></p><span class="studio-mini">${icon('pin', 14)} ${esc(L.studioName)}</span></div>
      <button class="tr-ende" data-act="lauf-ende">Beenden</button></div>
    <div class="tr-fort"><i style="width:${alle.length ? Math.round(fertig / alle.length * 100) : 0}%"></i></div>
    ${L.erholung ? `<div class="erh-box">${icon('moon', 22)}<span><b>Erholungswoche.</b> Gleiche Gewichte, weniger Sätze, nicht bis ans Limit.</span></div>` : ''}
    ${L.aufAngebot && !L.uebungen.some(u => u.saetze.some(x => x.fertig)) ? `<button class="notice ok" data-act="bw-auf-doch">${icon('stretch', 20)}<span><b>Heute schon aufgewärmt.</b> Noch einmal? Antippen für ${bwAblauf('aufwaermen', bwOpt('aufwaermen')).min} Min Aufwärmen.</span></button>` : ''}
    ${L.uebungen.map(u => karte(u, L)).join('')}
    <p class="fuss">Lass den Bildschirm an: Bei gesperrtem Handy kommt kein Ton.</p>`;
};

/* ---------- Zusammenfassung ---------- */
SCREENS.zusammenfassung = function () {
  const z = S.zf; if (!z) return SCREENS.training();
  const st = R.blockStand(S.einheiten, S.resets, Date.now());
  const woche = !z.zaehlt ? 'Zählt nicht als Training – der Plan bleibt bei diesem Tag.' : st.trainingNr === 1 ? 'Trainingswoche geschafft!' : `Training ${st.trainingNr - 1} von ${st.proWoche} dieser Woche erledigt.`;
  const liste = (titel, l) => l.length ? `<div class="sec-label">${titel}</div><div class="zf-liste">${l.map(([n, w]) => `<div><span>${esc(n)}</span><b>${w}</b></div>`).join('')}</div>` : '';
  return `<div class="eyebrow">${esc(z.name)} · ${esc(z.studioName || '')}</div><h1>${z.saetze ? 'Stark gemacht!' : 'Training beendet'}</h1>
    <div class="zf-grid"><div><small>Dauer</small><b>${z.dauerIst} Min</b><em>geplant ca. ${z.dauerPlanGelernt}</em></div><div><small>Sätze</small><b>${z.saetze} von ${z.geplant}</b><em>ohne Aufwärmen</em></div>
    <div><small>Rekorde</small><b>${z.rekorde.length ? '🏆 ' + z.rekorde.length : '–'}</b><em>${esc(z.rekorde.join(', ')) || (z.erholung ? 'Erholungswoche' : 'diesmal keine')}</em></div>
    <div><small>Pausen</small><b>${z.pausen.gesamt ? z.pausen.imZiel + ' von ' + z.pausen.gesamt : '–'}</b><em>${z.pausen.gesamt ? 'passend lang' : 'zu wenig Daten'}</em></div></div>
    ${z.erholung ? '<div class="notice ok"><span><b>Erholungswoche.</b> Nächste Woche geht es mit Steigerung weiter.</span></div>' : liste('Nächstes Mal schwerer', z.hoch) + liste('Nächstes Mal gleiches Gewicht', z.gleich)}
    <p class="fuss">Bewegt: ${z.bewegt.toLocaleString('de-DE')} kg · ${woche}</p>
    <div class="zf-platz"></div><div class="fest-unten">${S.bl && S.bl.art === 'dehnen' ? `<button class="primary-button" data-act="bw-weiter-zeigen">Dehnen läuft – weitermachen<span>→</span></button><button class="load-button" data-act="zf-fertig">Fertig</button>` : S.bwEinst.deh ? `<p class="bw-zeile">Gut für die Beweglichkeit auf Dauer.</p><button class="primary-button" data-act="bw-start" data-v="dehnen">Jetzt dehnen · ${bwAblauf('dehnen', bwOpt('dehnen')).min} Min<span>→</span></button><button class="load-button" data-act="zf-fertig">Fertig</button>` : `<button class="primary-button" data-act="zf-fertig">Fertig<span>›</span></button>`}</div>`;
};
async function abschluss(zaehlt, endeMs) {
  const L = S.lauf; if (!L) return;
  const ende = endeMs || (Date.now() - (L.letzter || 0) > 30 * 60000 ? (L.letzter || Date.now()) + 5 * 60000 : Date.now());
  const muehe = {}, unvoll = [], rek = [];
  let saetze = 0, geplant = 0, bewegt = 0;
  for (const u of L.uebungen) {
    const f = fertigSaetze(u).filter(s => s.art === 'normal');
    if (!u.weg) geplant += u.soll; saetze += f.length;
    if (u.muehe) muehe[u.key] = u.muehe;
    if ((f.length && f.length < u.soll) || u.schonend) unvoll.push(u.key);
    if (u.rekordId && u.saetze.some(s => s.id === u.rekordId)) rek.push(u.name);
    for (const s of u.saetze) if (s.fertig && s.art !== 'auf' && u.kgArt !== 'ohne') bewegt += s.kg * s.wdh * (u.kgArt === 'jeHand' || u.einseitig ? 2 : 1);
  }
  if (S.bl && S.bl.imTraining) { await bwSpeichern(false); if (!L.uebungen.some(u => u.saetze.some(x => x.fertig))) L.vorlaufSek = Math.round((ende - Date.parse(L.start)) / 1000); }
  const data = {eid: L.eid, datum: L.start, ortTag: datumVon(L.start), tag: L.tag, name: L.name, start: L.start, ende: new Date(ende).toISOString(), zeitWahl: L.zeit, studio: L.studio, studioName: L.studioName,
    erholung: L.erholung, zaehlt, muehe, schmerz: L.schmerz, unvoll, tausch: L.tausch, saetze, geplant, rekorde: rek, pausen: T.pausenTreue(L.pausen),
    dauerIst: Math.max(1, Math.round((ende - Date.parse(L.start)) / 60000)), dauerPlan: L.dauerPlanStd, dauerFix: L.dauerFix, dauerPlanGelernt: L.dauerPlan, bewegt: Math.round(bewegt), vorlaufSek: Math.round(L.vorlaufSek || 0)};
  await G.speichern('einheit', data, undefined, 'Training');
  S.einheitenRoh.push(data); if (zaehlt) S.einheiten.push(data);
  S.k = T.zeitFaktor(S.einheiten.filter(e => !e.erholung));
  S.lauf = null; await G.meta('training-laeuft', null); schlafen();
  const ix = verlaufIndex(null), hoch = [], gleich = [];
  if (!L.erholung) for (const u of L.uebungen) {
    if (!fertigSaetze(u).length || u.schonend || L.schmerz.includes(u.key)) continue;
    const v = T.vorschlag(ix.hist(u.key), {b: u.b, geraet: u.geraet, reps: u.reps, saetze: u.soll, kgArt: u.kgArt, art: u.art, studioStufe: u.stufeM});
    const norm = fertigSaetze(u).filter(s => s.art === 'normal'), maxKg = Math.max(0, ...norm.map(s => s.kg)), maxW = Math.max(0, ...norm.map(s => s.wdh));
    if (v.richtung === 'hoch' && v.kg > maxKg + 0.01) hoch.push([u.name, kgT(v.kg, u.kgArt)]);
    else if (v.richtung !== 'runter') gleich.push([u.name, (u.kgArt === 'ohne' ? '' : kgT(v.kg, u.kgArt) + ' · ') + (Math.max(...v.wdh) > maxW ? 'Ziel ' + Math.max(...v.wdh) : u.muehe ? 'festigen' : 'wie heute (Mühe fehlte)')]);
  }
  S.zf = {...data, hoch: hoch.slice(0, 6), gleich: gleich.slice(0, 6)};
  zeige('zusammenfassung');
}

/* ---------- Fenster im Training ---------- */
function infoSheet(i) {
  const u = S.lauf.uebungen.find(x => x.i === Number(i)); if (!u) return;
  const vi = R.B[u.b].v.findIndex(v => v[0] === u.vkey); let cues = T.hinweise(u.b, u.vkey), grund = false;
  if (!cues.length && vi > 0) { cues = T.hinweise(u.b, R.B[u.b].v[0][0]); grund = cues.length > 0; }
  sheet(`<div class="eyebrow">${esc(u.muskel)} · ${u.art === 'haupt' ? 'Hauptübung' : 'Zusatzübung'}</div><h2>${esc(u.name)}</h2>
    ${F && F.hat(u.b) ? `<div class="figur"><svg id="figur" viewBox="0 0 300 250" role="img" aria-label="Bewegungsablauf"></svg></div>${vi > 0 ? '<p class="sheet-sub">Die Figur zeigt die Grundübung – die Bewegung ist gleich.</p>' : ''}` : ''}
    ${cues.length ? `${grund ? `<p class="sheet-sub">Hinweise der Grundübung (${esc(R.B[u.b].v[0][1])}) – gelten sinngemäß:</p>` : ''}<ul class="cues">${cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p class="sheet-sub">Für diese Variante gibt es noch keine genaue Anleitung.</p>'}
    <p class="sheet-sub">Schmerz heißt: sofort aufhören (⇄ → Tut weh). Fragen an ChatGPT kommen in Schritt 9.</p><button class="load-button" data-act="sheet-zu">Schließen</button>`);
  if (F && F.hat(u.b)) F.zeichne($('#figur'), u.b);
}
function menuSheet(i) {
  const L = S.lauf, u = L.uebungen.find(x => x.i === Number(i)); if (!u) return;
  S.menuI = u.i;
  const g = new Set(L.geraete), ix = verlaufIndex(L.eid);
  const info = (b, vk, geraet) => { const art = T.kgArt(b, vk); if (art === 'ohne') return 'ohne Gewicht';
    const key = T.schluessel(b, vk, geraet, L.studio), h = ix.hist(key);
    if (h.length) return 'zuletzt ' + kgT(T.besterSatz(h[h.length - 1].saetze).kg, art);
    const sc = T.schaetzung(ix.andere(b, key), {kgArt: art, reps: itemDaten(b, vk).reps, geraet}); return sc ? `≈ ${kgT(sc.kg, art)} geschätzt` : 'Gewicht im 1. Satz finden'; };
  const knopf = (b, v) => `<button class="vors-btn" data-act="lauf-tausch" data-i="${u.i}" data-b="${b}" data-vk="${v[0]}"><span>${esc(v[1])}</span><small>${info(b, v[0], v[3])}</small></button>`;
  const geraete = R.B[u.b].v.filter(v => v[0] !== u.vkey && v[2].every(k => g.has(k))).slice(0, 4);
  const muskel = T.gleicherMuskel(u.b, L.uebungen.map(x => x.b), L.geraete);
  const merkeName = esc(L.studioName);
  sheet(`<div class="eyebrow">${esc(u.name)} · ${merkeName}</div><div class="menu-kopf"><h2>Was ist los?</h2><button class="weh-chip" data-act="lauf-weh" data-i="${u.i}">✚ Tut weh</button></div>
    ${geraete.length ? `<div class="menu-gruppe"><div class="menu-titel">⇄ Gerät besetzt – anderes nehmen</div>${geraete.map(v => knopf(u.b, v)).join('')}</div>` : ''}
    ${muskel.length ? `<div class="menu-gruppe"><div class="menu-titel">↔ Andere Übung, gleicher Muskel</div>${muskel.map(m => knopf(m.b, R.B[m.b].v.find(v => v[0] === m.vkey))).join('')}</div>` : ''}
    <button class="schalter ${S.merken ? 'an' : ''}" data-act="lauf-merken" aria-pressed="${!!S.merken}"><span>Tausch in „${merkeName}“ immer so</span><i></i></button>
    ${offenSaetze(u).length ? `<button class="menu-btn" data-act="lauf-spaeter" data-i="${u.i}"><span class="ic">↓</span><span>Später machen<small>Kommt ans Ende. Jede Übung kannst du auch antippen und gleich machen.</small></span></button>` : ''}`);
}
function wehSheet(i) {
  const L = S.lauf, u = L.uebungen.find(x => x.i === Number(i)); if (!u) return;
  const sch = T.schonend(u.b, u.vkey, L.geraete);
  sheet(`<div class="eyebrow">${esc(u.name)}</div><h2>Tut weh – diese Übung heute nicht normal weitermachen.</h2>
    ${sch ? `<button class="menu-btn" data-act="lauf-schonend" data-i="${u.i}"><span class="ic">✓</span><span>Schonender weitermachen<span class="vors">${esc(sch.name)} · ca. 40 % leichter</span><small>Nur im schmerzfreien Bereich. Tut es weiter weh: aufhören.</small></span></button>`
      : u.kgArt !== 'ohne' ? `<button class="menu-btn" data-act="lauf-leichter40" data-i="${u.i}"><span class="ic">✓</span><span>Deutlich leichter weitermachen<span class="vors">ca. 40 % leichter</span><small>Nur im schmerzfreien Bereich. Tut es weiter weh: aufhören.</small></span></button>` : ''}
    <button class="menu-btn" data-act="lauf-auslassen" data-i="${u.i}"><span class="ic">✕</span><span>Heute auslassen<small>Nächstes Mal etwas leichter</small></span></button>
    <div class="warn-box">Hält der Schmerz an oder ist er stark: bitte ärztlich abklären.<br><b>Brustschmerz, Schwindel oder Atemnot: Training sofort beenden, im Notfall 112.</b></div>`);
}
function satzSheet(i, si) {
  const u = S.lauf.uebungen.find(x => x.i === Number(i)), s = u && u.saetze[Number(si)]; if (!s) return;
  const ed = S.satzEdit && S.satzEdit.i === u.i && S.satzEdit.si === Number(si) ? S.satzEdit : (S.satzEdit = {i: u.i, si: Number(si), art: s.art, kg: s.kg, wdh: s.wdh});
  const arten = [['normal', 'Normal'], ['auf', 'Aufwärmen'], ['drop', 'Drop-Satz']];
  sheet(`<div class="eyebrow">${esc(u.name)}</div><h2>Satz ändern</h2>
    <div class="satz-felder">${u.kgArt === 'ohne' ? '' : `<label><span>Gewicht (${T.KG_TEXT[u.kgArt]})</span><input id="sk" inputmode="decimal" value="${String(ed.kg).replace('.', ',')}"></label>`}
    <label><span>Wiederholungen</span><input id="sw" inputmode="numeric" value="${ed.wdh}"></label></div>
    <div class="sart">${arten.map(([k, t]) => `<button data-act="lauf-sart" data-v="${k}" class="${ed.art === k ? 'an' : ''}">${t}</button>`).join('')}</div>
    <p class="sheet-sub">Drop-Satz: direkt nach einem Satz mit weniger Gewicht weitermachen. Zählt nicht für Steigerung und Rekorde.</p>
    <button class="primary-button" data-act="lauf-satz-ok">Speichern<span>✓</span></button>
    <div class="pause-zeile"><span>Pause bei dieser Übung: <b>${mmss(pauseVon(u))} Min</b></span><button data-act="lauf-pause" data-v="-15">−15</button><button data-act="lauf-pause" data-v="15">+15</button></div>
    <button class="weg-button" data-act="lauf-satz-weg">${icon('trash', 18)}Satz löschen</button>`);
}
function ueberzugPruefen() {
  const L = S.lauf; if (!L || L.gefragt) return;
  const spaet = (Date.now() + restMin(L) * 60000 - endeGeplant(L)) / 60000;
  if (spaet <= 5 || !L.uebungen.some(u => !u.weg && offenSaetze(u).length)) return;
  L.gefragt = true; speichernLauf();
  const unberuehrt = L.uebungen.filter(u => !u.weg && !u.saetze.some(s => s.fertig));
  const zus = unberuehrt.filter(u => u.art === 'zusatz' && !u.w);
  const kuerzbar = L.uebungen.some(u => !u.weg && offenSaetze(u).length && u.saetze.filter(s => s.art !== 'auf').length > 2);
  const streich = unberuehrt.filter(u => u.art === 'zusatz').pop();
  sheet(`<h2>Du liegst ca. ${Math.round(spaet)} Min hinter dem Plan.</h2><p class="sheet-sub">Kein Problem. Willst du etwas kürzen?</p>
    ${zus.length >= 2 ? `<button class="menu-btn" data-act="ueb-wechsel"><span class="ic">⇄</span><span>Zusatzübungen im Wechsel<small>Spart Pausen, gleiche Sätze</small></span></button>` : ''}
    ${kuerzbar ? `<button class="menu-btn" data-act="ueb-satz"><span class="ic">−</span><span>1 Satz weniger je Übung<small>Mindestens 2 Sätze bleiben</small></span></button>` : ''}
    ${streich ? `<button class="menu-btn" data-act="ueb-streichen" data-v="${streich.i}"><span class="ic">✕</span><span>${esc(streich.name)} streichen<small>Letzte Zusatzübung fällt heute weg</small></span></button>` : ''}
    <button class="load-button" data-act="sheet-zu">Weiter so</button>`);
}
function naechsteOffen(L, abI) {
  const l = L.uebungen.filter(u => !u.weg), start = Math.max(0, l.findIndex(u => u.i === abI));
  for (let n = 1; n <= l.length; n++) { const u = l[(start + n) % l.length]; if (offenSaetze(u).length) return u.i; }
  return abI;
}
function scrollZuAktiv() {
  requestAnimationFrame(() => { const el = screenEl.querySelector('#aktiv .s-aktiv') || screenEl.querySelector('#aktiv .muehe') || screenEl.querySelector('#aktiv');
    if (!el) return; const r = el.getBoundingClientRect(), box = screenEl.getBoundingClientRect(), unten = box.bottom - (S.lauf && S.lauf.timer && !S.lauf.timer.weiter ? 110 : 20);
    if (r.bottom > unten || r.top < box.top) screenEl.scrollBy({top: r.bottom > unten ? r.bottom - unten + 10 : r.top - box.top - 10, behavior: 'smooth'}); });
}
function pauseMessen(L, now, u) {
  const t = L.timer; if (!t || t.auf || !u || !(t.ui === u.i || (t.w && t.w === u.w))) return;
  const ist = (t.weiter ? t.weiter - t.start : now - t.start - 40000) / 1000;
  if (ist > 5 && ist < 900) L.pausen.push({ist: Math.round(ist), soll: t.soll});
}
function tauschen(u, b, vkey, opt = {}) {
  const L = S.lauf, done = fertigSaetze(u);
  const nu = {...itemDaten(b, vkey), i: ++L.n, soll: Math.max(1, u.soll - done.filter(s => s.art === 'normal').length), w: u.w, planB: u.planB};
  const vorher = L.uebungen.filter(x => x !== u && x.saetze.some(s => s.fertig));
  uebungBauen(nu, L, verlaufIndex(L.eid), {erste: !vorher.some(x => x.art === 'haupt' && x.kgArt !== 'ohne'), warm: new Set(vorher.map(x => x.mk))});
  if (opt.schonend) { nu.schonend = true; nu.saetze = nu.saetze.filter(s => s.art !== 'auf'); nu.saetze.forEach(s => { s.kg = T.abrunden(nu.geraet, s.kg * 0.6, nu.stufeM); }); }
  L.tausch.push({von: u.name, zu: nu.name});
  const pos = L.uebungen.indexOf(u);
  if (u.saetze.some(s => s.fertig)) { u.saetze = u.saetze.filter(s => s.fertig); u.soll = done.filter(s => s.art === 'normal').length; u.w = null; L.uebungen.splice(pos + 1, 0, nu); }
  else L.uebungen.splice(pos, 1, nu);
  L.offen = nu.i;
  return nu;
}
async function satzSpeichern(u, s, si) {
  const L = S.lauf, nr = u.saetze.filter((x, j) => j <= si && x.art === s.art).length;
  const data = {einheit: L.eid, datum: L.datum, uebung: u.b, variante: u.vkey, schluessel: u.key, name: u.name, kgArt: u.kgArt, nr, art: s.art, kg: s.kg, wdh: s.wdh, zeit: s.fertig};
  const e = await G.speichern('satz', data, s.id);
  s.id = e.id;
  const row = {id: e.id, ...data}, j = S.saetze.findIndex(x => x.id === e.id);
  if (j >= 0) S.saetze[j] = row; else S.saetze.push(row);
}
async function haken(i, si) {
  const L = S.lauf, u = L.uebungen.find(x => x.i === Number(i)), s = u && u.saetze[Number(si)]; if (!s || s.fertig) return;
  const now = Date.now(); audioAn(); wach();
  pauseMessen(L, now, u);
  s.fertig = new Date(now).toISOString(); L.letzter = now;
  await satzSpeichern(u, s, Number(si));
  if (s.art === 'auf') L.timer = u.saetze.some(x => x.art === 'auf' && !x.fertig) || !offenSaetze(u).length ? {start: now, soll: 60, auf: true} : {start: now, soll: 90, auf: true};
  else {
    if (s.art === 'normal' && !L.erholung && !u.schonend) {
      const r = T.rekord(verlaufIndex(L.eid).rekAlt(u.key), s, u.kgArt === 'ohne');
      if (r) { const alt = u.saetze.find(x => x.id && x.id === u.rekordId); if (!alt || T.rekordWert(s) > T.rekordWert(alt)) u.rekordId = s.id;
        if (!u.rekordGezeigt) { u.rekordGezeigt = true; rekordZeigen(u, s); } }
    }
    const normal = u.saetze.filter(x => x.art === 'normal');
    const nx = normal.find(x => !x.fertig);
    if (s.art === 'normal' && nx && nx.vor !== undefined && nx.wdh === nx.vor) { const [lo0, hi0] = T.bereich(u.reps); nx.wdh = Math.min(Math.max(s.wdh, lo0), hi0 + 2); nx.vor = nx.wdh; }
    if (s === normal[0] && u.kgArt !== 'ohne' && !u.schonend) { const d = T.imTraining(s.wdh, u.reps), offen = normal.filter(x => !x.fertig);
      if (d && offen.length) { const neu = d === 'hoch' ? T.hoch(u.b, u.geraet, s.kg, u.stufeM) : T.runter(u.b, u.geraet, s.kg, u.stufeM);
        if (neu > 0) { offen.forEach(x => { x.kg = neu; }); toast(`${d === 'hoch' ? 'Zu leicht' : 'Zu schwer'}: nächste Sätze mit ${kgT(neu, u.kgArt)}`); } } }
    const p = u.w ? L.uebungen.find(x => x.w === u.w && x !== u && !x.weg && offenSaetze(x).length && fertigSaetze(x).length < fertigSaetze(u).length) : null;
    if (p) { L.offen = p.i; L.timer = null; }
    else {
      const gruppe = u.w ? L.uebungen.filter(x => x.w === u.w && !x.weg) : [u];
      L.timer = {start: now, soll: Math.max(...gruppe.map(pauseVon)), auf: false, ui: u.i, w: u.w || null};
      if (u.w) { const erste = gruppe.find(x => offenSaetze(x).length); if (erste) L.offen = erste.i; }
    }
  }
  await speichernLauf(); zeige('lauf', true); scrollZuAktiv(); ueberzugPruefen();
}

async function lauf(act, d, b) {
  const L = S.lauf, u = L && d.i ? L.uebungen.find(x => x.i === Number(d.i)) : null;
  const fertigZeichnen = async (scroll) => { await speichernLauf(); zeige('lauf', true); if (scroll) scrollZuAktiv(); };
  if (act === 'start') { if (S.lauf) { wach(); if (S.bl && S.bl.imTraining) { bwFortsetzen(); return zeige('beweg'); } return zeige('lauf'); } return starten(); }
  if (act === 'zf-fertig') { S.zf = null; return zeige('training'); }
  if (!L) return zeige('training');
  audioAn();
  switch (act) {
    case 'lauf-haken': return haken(d.i, d.s);
    case 'lauf-kg': { const s = u.saetze[Number(d.s)], alt = s.kg;
      const neu = Number(d.v) > 0 ? T.hoch(u.b, u.geraet, alt, u.stufeM) : T.runter(u.b, u.geraet, alt, u.stufeM);
      s.kg = neu; u.saetze.forEach((x, j) => { if (j > Number(d.s) && !x.fertig && x.art === s.art && Math.abs(x.kg - alt) < 0.01) x.kg = neu; });
      return fertigZeichnen(); }
    case 'lauf-wdh': { const s = u.saetze[Number(d.s)]; s.wdh = Math.max(0, s.wdh + Number(d.v)); return fertigZeichnen(); }
    case 'lauf-oeffne': L.offen = Number(d.v); await fertigZeichnen(); return scrollZuAktiv();
    case 'lauf-auf': u.aufOffen = !u.aufOffen; return fertigZeichnen();
    case 'lauf-muehe': u.muehe = d.v; if (L.offen === u.i && !offenSaetze(u).length) L.offen = naechsteOffen(L, u.i); return fertigZeichnen(true);
    case 'lauf-plus': { const l = u.saetze.filter(s => s.art !== 'auf'), letzte = l[l.length - 1] || {kg: 0, wdh: 10};
      u.saetze.push({art: 'normal', kg: letzte.kg, wdh: letzte.wdh, fertig: null}); L.offen = u.i; return fertigZeichnen(true); }
    case 'lauf-t': if (L.timer) L.timer.soll = Math.max(15, L.timer.soll + Number(d.v)); await speichernLauf(); return tick();
    case 'lauf-weiter': if (L.timer) L.timer.weiter = Date.now(); await speichernLauf(); return timerZeichnen();
    case 'lauf-info': return infoSheet(d.v);
    case 'lauf-menu': S.merken = false; return menuSheet(d.v);
    case 'lauf-merken': S.merken = !S.merken; return menuSheet(S.menuI);
    case 'lauf-tausch': {
      const nu = tauschen(u, d.b, d.vk);
      if (S.merken) { S.tausch = {...S.tausch, [L.studio]: {...(S.tausch[L.studio] || {}), [u.planB]: {b: d.b, vkey: d.vk}}}; await G.meta('tausch-studio', S.tausch); }
      sheetZu(); toast(`Getauscht: ${nu.name}${S.merken ? ' (gemerkt)' : ''}`); return fertigZeichnen(true); }
    case 'lauf-spaeter': { const pos = L.uebungen.indexOf(u); L.uebungen.splice(pos, 1); L.uebungen.push(u);
      if (L.offen === u.i) { const n = L.uebungen.find(x => x !== u && !x.weg && offenSaetze(x).length); L.offen = n ? n.i : u.i; } sheetZu(); toast(`${u.name} kommt ans Ende.`); return fertigZeichnen(true); }
    case 'lauf-weh': return wehSheet(d.i);
    case 'lauf-schonend': { const sch = T.schonend(u.b, u.vkey, L.geraete); L.schmerz.push(u.key); tauschen(u, sch.b, sch.vkey, {schonend: true}); sheetZu(); return fertigZeichnen(true); }
    case 'lauf-leichter40': L.schmerz.push(u.key); u.schonend = true; offenSaetze(u).forEach(s => { s.kg = T.abrunden(u.geraet, s.kg * 0.6, u.stufeM); }); sheetZu(); return fertigZeichnen(true);
    case 'lauf-auslassen': L.schmerz.push(u.key); u.saetze = u.saetze.filter(s => s.fertig); if (!u.saetze.length) u.weg = true; else u.soll = fertigSaetze(u).length;
      if (L.offen === u.i) L.offen = naechsteOffen(L, u.i); sheetZu(); toast('Ausgelassen. Nächstes Mal etwas leichter.'); return fertigZeichnen(true);
    case 'lauf-leichter': u.neuAufbau = true; offenSaetze(u).forEach(s => { s.kg = u.v.leichter; }); u.v.richtung = 'runter'; u.v.grund = '10 % leichter und neu aufbauen.'; return fertigZeichnen();
    case 'lauf-satz': S.satzEdit = null; return satzSheet(d.i, d.s);
    case 'lauf-sart': { const ed = S.satzEdit; satzFelder(ed); ed.art = d.v; return satzSheet(ed.i, ed.si); }
    case 'lauf-pause': { const ed = S.satzEdit, uu = L.uebungen.find(x => x.i === ed.i); satzFelder(ed);
      S.pausen = {...S.pausen, [uu.key]: Math.min(600, Math.max(30, pauseVon(uu) + Number(d.v)))}; await G.meta('pausen', S.pausen); return satzSheet(ed.i, ed.si); }
    case 'lauf-satz-ok': { const ed = S.satzEdit, uu = L.uebungen.find(x => x.i === ed.i), s = uu.saetze[ed.si]; if (!satzFelder(ed)) return;
      s.kg = ed.kg; s.wdh = ed.wdh; s.art = ed.art; if (s.fertig) await satzSpeichern(uu, s, ed.si);
      if (uu.rekordId === s.id && s.art !== 'normal') uu.rekordId = null;
      S.satzEdit = null; sheetZu(); return fertigZeichnen(); }
    case 'lauf-satz-weg': { const ed = S.satzEdit, uu = L.uebungen.find(x => x.i === ed.i), s = uu.saetze[ed.si];
      if (s.id) { await G.papierkorb(s.id, true); S.saetze = S.saetze.filter(x => x.id !== s.id); }
      if (uu.rekordId === s.id) uu.rekordId = null; uu.saetze.splice(ed.si, 1); S.satzEdit = null; sheetZu(); toast('Satz gelöscht (im Papierkorb).'); return fertigZeichnen(); }
    case 'ueb-wechsel': { let offen = null, n = 0;
      for (const x of L.uebungen) { if (x.weg || x.w || x.art !== 'zusatz' || x.saetze.some(s => s.fertig)) { offen = null; continue; } if (offen) { offen.w = x.w = 'u' + (++n); offen = null; } else offen = x; }
      sheetZu(); toast('Zusatzübungen jetzt im Wechsel.'); return fertigZeichnen(); }
    case 'ueb-satz': for (const x of L.uebungen) { if (x.weg) continue; const off = offenSaetze(x); if (off.length && x.saetze.filter(s => s.art !== 'auf').length > 2) { x.saetze.splice(x.saetze.lastIndexOf(off[off.length - 1]), 1); x.soll = Math.max(1, x.soll - 1); } }
      sheetZu(); toast('1 Satz weniger je Übung.'); return fertigZeichnen();
    case 'ueb-streichen': { const x = L.uebungen.find(y => y.i === Number(d.v)); if (x) { x.weg = true; x.saetze = []; } sheetZu(); toast('Gestrichen.'); return fertigZeichnen(); }
    case 'lauf-ende': { const offen = L.uebungen.filter(x => !x.weg).reduce((n, x) => n + offenSaetze(x).length, 0), getan = L.uebungen.some(x => x.saetze.some(s => s.fertig));
      return sheet(`<h2>Training beenden?</h2><p class="sheet-sub">${offen ? `Noch ${offen} ${offen === 1 ? 'Satz' : 'Sätze'} offen.` : 'Alles geschafft!'}</p>
        ${getan ? `<button class="primary-button" data-act="lauf-auswerten">Beenden und auswerten<span>›</span></button>` : `<button class="primary-button" data-act="lauf-verwerfen">Training verwerfen<span>✕</span></button>`}
        <button class="load-button" data-act="sheet-zu">Weiter trainieren</button>`); }
    case 'lauf-verwerfen': S.lauf = null; await G.meta('training-laeuft', null); schlafen(); if (S.bl && S.bl.imTraining) { S.bl = null; await G.meta('beweg-laeuft', null); } sheetZu(); zeige('training'); return toast('Training verworfen – nichts gespeichert.');
    case 'lauf-auswerten': { let n = 0, p = 0; for (const x of L.uebungen) { if (x.weg) continue; p += x.soll; n += fertigSaetze(x).filter(s => s.art === 'normal').length; }
      if (n < p / 2) return sheet(`<h2>Als Training zählen?</h2><p class="sheet-sub">Du hast ${n} von ${p} Sätzen gemacht. Zählt es, geht der Plan zum nächsten Training. Sonst bleibt dieser Tag dran – deine Sätze bleiben gespeichert.</p>
        <button class="primary-button" data-act="lauf-zaehlt" data-v="1">Ja, zählt<span>›</span></button><button class="load-button" data-act="lauf-zaehlt" data-v="0">Nein, nicht zählen</button>`);
      sheetZu(); return abschluss(true); }
    case 'lauf-zaehlt': sheetZu(); return abschluss(d.v === '1');
  }
}
function satzFelder(ed) {
  const k = $('#sk'), w = $('#sw');
  const kg = k ? zahl(k.value) : 0, wdh = w ? Math.round(zahl(w.value)) : NaN;
  if (k && !(kg >= 0 && kg <= 500)) { toast('Gewicht: bitte eine Zahl zwischen 0 und 500.'); return false; }
  if (!(wdh >= 0 && wdh <= 100)) { toast('Wiederholungen: bitte eine Zahl zwischen 0 und 100.'); return false; }
  ed.kg = Math.round(kg * 100) / 100; ed.wdh = wdh; return true;
}

/* ---------- Bedienung ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const {act, k, v} = b.dataset;
  if (act === 'tab') { if (!S.fertig) return toast('Bitte zuerst die Einrichtung abschließen.');
    if (S.entwurf && (S.screen === 'ziel' || S.screen === 'daten')) { S.profil = S.entwurf.profil; S.messung = S.entwurf.messung; toast('Einrichtung nicht gespeichert – alles wie vorher.'); }
    S.entwurf = null; if (S.screen === 'studio') S.studioEdit = null; sheetZu(); return zeige(v); }
  if (act === 'lauf-uebersicht') { sheetZu(); zeige('training'); return toast('Dein Training läuft weiter – „Training fortsetzen“ bringt dich zurück.'); }
  if (act === 'start' || act.startsWith('lauf') || act.startsWith('ueb-') || act === 'zf-fertig') return lauf(act, b.dataset, b);
  if (act.startsWith('f-')) return fort(act, v);
  if (act.startsWith('e-')) return essenAkt(act, v, b);
  if (act === 'bw-weiter-zeigen') { bwFortsetzen(); wach(); return zeige('beweg'); }
  if (act.startsWith('bw-')) return bw(act, v);
  if (act === 'mehr') return zeige('mehr');
  if (act === 'zurueck') return zurueck();
  if (act === 'zeige-willkommen') return zeige('willkommen');
  if (act === 'willkommen-ok') { await G.meta('home-hinweis', true); return zeige(S.fertig ? 'heute' : 'ziel'); }
  if (act === 'ziel') { S.profil.ziel = v; return zeige('ziel'); }
  if (act === 'einrichtung') { S.entwurf = {profil: {...S.profil}, messung: {...S.messung}}; return zeige('ziel'); }
  if (act === 'ziel-weiter') return zeige('daten');
  if (act === 'plus' || act === 'minus') {
    liesFeldEntwurf();
    const g = {tage: [1, 7, 1], minuten: [20, 120, 5]}[k], d = act === 'plus' ? g[2] : -g[2];
    S.profil[k] = Math.min(g[1], Math.max(g[0], Number(S.profil[k]) + d)); return zeige('daten');
  }
  if (act === 'seg') { liesFeldEntwurf(); S.profil[k] = v; return zeige('daten'); }
  if (act === 'fertig') { S.entwurf = null; return einrichtungSpeichern(); }
  if (act === 'sichern') return sichern();
  if (act === 'laden') return dateiEl.click();
  if (act === 'csv') return csv();
  // Plan (Schritt 2)
  if (act === 'sheet-zu') return sheetZu();
  if (act === 'begriff') return begriffSheet(v, b.dataset.zurueck);
  if (act === 'uebung') return uebungSheet(v);
  if (act === 'zeit') {
    await wahlSpeichern({zeit: v});
    S.zeitLog = [...S.zeitLog.filter(x => x.d !== heute()), {d: heute(), z: v}].slice(-30); await G.meta('zeit-log', S.zeitLog);
    return zeige('training', true);
  }
  if (act === 'doch') { await wahlSpeichern({doch: [...new Set([...(S.wahl.doch || []), v])]}); zeige('training', true); return toast('Kommt heute dazu.'); }
  if (act === 'statt') { await wahlSpeichern({statt: Number(v), doch: []}); zeige('training'); return toast(`Heute: ${R.TAGE[Number(v)].n}`); }
  if (act === 'studios') return studioSheet();
  if (act === 'studio-wahl') { S.studioAktiv = v; S.studioSeit = heute(); await G.meta('studio-aktiv', v); await G.meta('studio-seit', S.studioSeit); sheetZu(); return zeige('training'); }
  if (act === 'studio-neu' || act === 'studio-aendern') {
    const st = act === 'studio-aendern' ? studios().find(x => x.id === v) : null;
    S.studioEdit = st ? {id: st.id, eintragId: st.id === 'standard' ? st.eintragId : st.id, name: st.data.name, geraete: st.data.geraete.slice(), standard: !!st.data.standard}
                      : {id: null, name: '', geraete: [], standard: false};
    sheetZu(); return zeige('studio');
  }
  if (act === 'geraet') {
    S.studioEdit.name = $('#studio-name').value;
    const g = S.studioEdit.geraete; S.studioEdit.geraete = g.includes(v) ? g.filter(x => x !== v) : [...g, v];
    return zeige('studio');
  }
  if (act === 'studio-abbruch') return zurueck();
  if (act === 'studio-speichern') {
    const ed = S.studioEdit, name = $('#studio-name').value.trim();
    if (!name) { $('#studio-name').focus(); return toast('Bitte einen Namen eintragen, z. B. „Hotel Berlin“.'); }
    const data = {name, geraete: R.ALLE_GERAETE.filter(k => ed.geraete.includes(k)), standard: ed.standard};
    const eintrag = await G.speichern('studio', data, ed.eintragId || undefined);
    S.studios = [...S.studios.filter(e => e.id !== eintrag.id), eintrag];
    S.studioAktiv = ed.standard ? 'standard' : eintrag.id; S.studioSeit = heute();
    await G.meta('studio-aktiv', S.studioAktiv); await G.meta('studio-seit', S.studioSeit);
    S.studioEdit = null; return zeige('training');
  }
  if (act === 'studio-entfernen') { // kommt in den Papierkorb (nicht endgültig gelöscht)
    const id = S.studioEdit.eintragId; await G.papierkorb(id, true);
    S.studios = S.studios.filter(e => e.id !== id);
    if (S.studioAktiv === id) { S.studioAktiv = 'standard'; await G.meta('studio-aktiv', 'standard'); }
    S.studioEdit = null; zeige('training'); return toast('Studio entfernt.');
  }
});
// Getippte Werte nicht verlieren, wenn der Bildschirm neu gezeichnet wird.
function liesFeldEntwurf() {
  for (const inp of screenEl.querySelectorAll('[data-feld]')) { const n = zahl(inp.value); if (!Number.isFinite(n)) continue;
    if (inp.dataset.quelle === 'p') S.profil[inp.dataset.feld] = Math.round(n); else S.messung[inp.dataset.feld] = Math.round(n * 10) / 10; }
}
screenEl.addEventListener('change', e => { if (e.target.matches('[data-feld]') && S.screen === 'daten') { liesFeldEntwurf(); } });

/* ========== Bauschritt 4: Fortschritt + Wochenbericht (02.12.2026) ========== */
const FR = window.RegelnFortschritt;
const MUSKEL_NAME = {brust: 'Brust', ruecken: 'Rücken', seite: 'Schulter seitlich', bizeps: 'Bizeps', trizeps: 'Trizeps', quad: 'Oberschenkel vorne', ham: 'Oberschenkel hinten', po: 'Po', wade: 'Waden', bauch: 'Bauch'};
const FS = {kal: 0, alle: false, b: null, key: null, zeit: '3m'};
const ZEITRAUM = [['4w', '4 Wo', 28], ['3m', '3 Mon', 91], ['1j', '1 Jahr', 365], ['alles', 'Alles', 0]];
const datumKurz = t => `${+t.slice(8, 10)}.${+t.slice(5, 7)}.`;
const datumWt = t => new Date(t + 'T12:00:00').toLocaleDateString('de-DE', {weekday: 'short', day: 'numeric', month: 'numeric'});
function vorTagen(t) { const d = FR.tagNr(heute()) - FR.tagNr(t); return d <= 0 ? 'heute' : d === 1 ? 'gestern' : `vor ${d} Tagen`; }
const kw = v => de(Math.round(v * 2) / 2, 1);
const prozent = p => (p > 0.005 ? '+' : p < -0.005 ? '−' : '± ') + Math.abs(Math.round(p * 100)) + ' %';
const studioName = id => { if (!id) return ''; const st = studios().find(x => x.id === id); return st ? st.data.name : 'anderes Studio'; };
const satzKurz = s => s.kgArt === 'ohne' ? `${s.wdh} Wdh.` : `${de(s.kg, 2)} kg${s.kgArt === 'jeHand' ? ' je Hand' : s.kgArt === 'eine' ? ' (1 Hantel)' : ''} × ${s.wdh}`;

let F_CACHE = null;
function fDaten() { // einmal rechnen, solange sich Daten und Tag nicht ändern
  const k = [S.saetze.length, S.einheitenRoh.length, heute(), S.studioAktiv, S.einheitenRoh.length ? S.einheitenRoh[S.einheitenRoh.length - 1].eid : ''].join('|');
  if (F_CACHE && F_CACHE.k === k) return F_CACHE.d;
  const en = FR.einheitenNorm(S.einheitenRoh), sn = FR.saetzeNorm(S.saetze, en), ph = planHeute(), h = heute();
  const d = {en, sn, h, ph, ziel: ph.stand.proWoche, ue: FR.uebungen(sn, h), serie: FR.serie(en, h, ph.stand.proWoche)};
  d.bericht = berichtRechnen(d);
  F_CACHE = {k, d}; return d;
}
const sicher = (f, d) => { try { return f(d); } catch (e) { console.error(e); return `<p class="f-fuss">Dieser Teil konnte nicht angezeigt werden.</p>`; } };
// Wochenziel pro Muskel = Plan dieser Woche, alle Trainings in voller Länge
function zielMuskeln(ph) { return FR.zielAusPlan([0, 1, 2, 3].map(t => R.einheit(t, {...ph.opt, zeit: 'voll', doch: []}).items.filter(i => !i.weg))); }
function berichtRechnen(d) {
  const ix = verlaufIndex(null), still = [];
  for (const u of d.ue) { const v = u.haupt;
    if (FR.tagNr(d.h) - FR.tagNr(v.letzterTag) <= 14 && T.stillstand(ix.hist(v.key))) still.push({b: u.b, name: v.name}); }
  const st = d.ph.stand, n = st.proWoche;
  const erholungIn = st.erholung ? 0 : (R.WOCHEN - 1 - st.woche) * n + n - (st.trainingNr - 1);
  // Soll nur aus den gemachten Trainings der Berichtswoche (reisefreundlich)
  const w = FR.berichtsWoche(d.en, d.h, d.ziel), ist = FR.muskelnWoche(d.sn, w.key);
  const gemacht = d.en.filter(e => e.zaehlt && e.tag >= w.montag && e.tag <= w.sonntag && e.tagIdx >= 0 && e.tagIdx <= 3);
  const soll = FR.zielAusPlan(gemacht.map(e => R.einheit(e.tagIdx, {...d.ph.opt, erholung: e.erholung, zeit: e.zeitWahl || 'voll', doch: []}).items.filter(i => !i.weg)));
  let schwach = null, q = 0.7; // nur nennen, wenn ein Muskel klar zurückliegt
  for (const m of Object.keys(MUSKEL_NAME)) if (soll[m] > 0 && ist[m] / soll[m] < q) { q = ist[m] / soll[m]; schwach = MUSKEL_NAME[m]; }
  return FR.wochenbericht(d.en, d.sn, d.h, {ziel: d.ziel, stillstand: still, erholungIn, schwacherMuskel: schwach, zahl: x => de(x, 2)});
}

const bericht = d => d.bericht;
function fortschrittScreen() {
  const d = fDaten();
  if (!d.en.length && !d.sn.length) return kopf('Deine Woche', 'Fortschritt') + sicher(gewichtHtml) +
    `<div class="empty-tab"><div class="placeholder-icon tone-1">${icon('chart', 28)}</div><h2>Noch keine Daten</h2><p>Nach deinem ersten Training siehst du hier deine Woche, Kurven und Bestleistungen.</p></div>` + knopf('Zum Training', 'f-training');
  return kopf('Deine Woche', 'Fortschritt') + [berichtHtml, gewichtHtml, muskelHtml, uebungenHtml, kalenderHtml, abzeichenHtml].map(f => sicher(f, d)).join('');
}
function berichtHtml(d) {
  const b = bericht(d); if (!b) return '';
  const w = b.woche, z = b.zahlen, zeit = `${datumKurz(w.montag)}–${datumKurz(w.sonntag)}`;
  if (S.berichtGelesen === w.key && !S.berichtOffen) return `<button class="bericht-zeile" data-act="f-bericht-auf"><span class="list-icon">${icon('file', 18)}</span><span><b>Wochenbericht ${zeit}</b><small><span class="nw">${z.anzahl}/${z.ziel} Trainings</span> · <span class="nw">${z.saetze} Sätze</span>${z.rekorde ? ` · <span class="nw">${z.rekorde} 🏆</span>` : ''}</small></span>${icon('chevron', 17)}</button>`;
  return `<section class="bericht"><div class="bericht-kopf">Wochenbericht · ${zeit}</div>${b.leer ? `<h3>${b.titel}</h3>` : ''}
    <div class="bericht-zahlen"><div><b>${z.anzahl}/${z.ziel}</b><small>Trainings</small></div><div><b>${z.saetze}</b><small>Sätze</small></div><div><b>${z.rekorde}${z.rekorde ? ' 🏆' : ''}</b><small>${z.rekorde === 1 ? 'Rekord' : 'Rekorde'}</small></div></div>
    ${b.lob ? `<div class="bericht-punkt lob"><span>★</span><p>${b.lob.text}</p></div>` : ''}
    <div class="bericht-punkt neu"><span>→</span><p><b>Nächste Woche:</b> ${b.aenderung.text}</p></div>
    <button class="load-button" data-act="f-bericht-ok">Verstanden</button></section>`;
}
function muskelHtml(d) {
  const wk = FR.wocheKey(d.h), ist = FR.muskelnWoche(d.sn, wk), soll = zielMuskeln(d.ph);
  const l = d.en.filter(e => e.zaehlt && FR.wocheKey(e.tag) === wk), aus = l.reduce((a, e) => a + Math.max(0, e.geplant - e.saetze), 0);
  const lw = d.en.filter(e => e.zaehlt && e.tag >= FR.plusTage(FR.isoWoche(d.h).montag, -7) && e.tag < FR.isoWoche(d.h).montag).length;
  const status = !l.length ? `Neue Woche – noch kein Training${lw ? ` · letzte Woche ${lw}×` : ''}` : `${l.length} von ${d.ziel} Trainings · ${aus >= 3 ? `<span class="gelb">${aus} Sätze ausgelassen</span>` : '<b>im Plan ✓</b>'}`;
  const rows = Object.keys(MUSKEL_NAME).map(m => { const z = Math.round(soll[m]), i = Math.round(ist[m]);
    return `<div class="m-zeile"><span>${MUSKEL_NAME[m]}</span><span class="m-bar"><i style="width:${z ? Math.min(100, ist[m] / z * 100) : 0}%"></i></span><small>${i} von ${z}</small></div>`; }).join('');
  return `<div class="sec-label mit-hilfe">Muskeln diese Woche<button class="hilfe" data-act="f-muskel-hilfe" aria-label="Erklärung Muskeln">?</button></div>
    <section class="f-karte"><div class="m-status">${status}</div>${rows}
    <button class="f-link" data-act="f-muskel-wochen">Letzte Wochen ansehen${icon('chevron', 17)}</button></section>`;
}
function spark(pk) {
  const j = FR.tagNr(heute()), l = pk.filter(p => j - p.n <= 91 && !p.erholung && !p.schmerz).slice(-12); if (l.length < 2) return '<span class="spark"></span>';
  const lo = Math.min(...l.map(p => p.v)), hi = Math.max(...l.map(p => p.v)), x0 = l[0].n, x1 = l[l.length - 1].n;
  const pts = l.map(p => `${((p.n - x0) / ((x1 - x0) || 1) * 96 + 2).toFixed(1)},${(hi === lo ? 15 : 27 - (p.v - lo) / (hi - lo) * 24).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
function uebungenHtml(d) {
  const ue = d.ue; if (!ue.length) return '';
  const ki = FR.kraftIndex(d.sn, d.h);
  const kraft = ki ? `<button class="kraft-zeile" data-act="f-kraft"><span><small>Kraft gesamt</small><b class="${ki.gesamt >= 0.005 ? 'plus' : ''}">${prozent(ki.gesamt)}</b></span><span class="kraft-info">seit ${datumKurz(ki.seit)} · aus ${ki.n} ${ki.n === 1 ? 'Übung' : 'Übungen'}</span>${icon('chevron', 17)}</button>`
    : `<div class="kraft-zeile leer"><span><small>Kraft gesamt</small><b>–</b></span><span class="kraft-info">nach 1–2 Wochen Training</span></div>`;
  const rows = (FS.alle ? ue : ue.slice(0, 5)).map(u => { const v = u.haupt, s = v.besterSatz, t = v.trend;
    const unter = (v.kgArt === 'ohne' ? 'zuletzt ' + s.wdh + ' Wdh.' : (v.studio && v.studio !== 'standard' ? esc(studioName(v.studio)) + ' · ' : '') + 'zuletzt ' + satzKurz(s)) + ' · ' + vorTagen(v.letzterTag);
    const tt = t ? t.text : v.punkte.length < 2 ? 'neu' : '–';
    return `<button class="ue-zeile" data-act="f-uebung" data-v="${u.b}"><span class="ue-text"><b>${esc(u.name)}</b><small>${unter}</small></span><span class="t-${t ? t.ton : 'leer'}">${spark(v.punkte)}</span>
      <span class="ue-wert"><b>${v.kgArt === 'ohne' ? Math.round(v.wert) + '<em> Wdh.</em>' : kw(v.wert) + `<em> kg${v.kgArt === 'jeHand' ? ' je Hand' : ''}</em>`}</b><small class="t-${t ? t.ton : 'leer'}">${tt}</small></span></button>`; }).join('');
  return `<div class="sec-label mit-hilfe">Übungen<button class="hilfe" data-act="f-uebung-hilfe" aria-label="Erklärung Übungen">?</button></div>
    <section class="f-karte">${kraft}${rows}${ue.length > 5 ? `<button class="f-link" data-act="f-alle">${FS.alle ? 'Weniger zeigen' : `Alle ${ue.length} Übungen`}${icon('chevron', 17)}</button>` : ''}</section>
    <p class="f-fuss">Große Zahl = Kraft-Wert (so viel schaffst du ungefähr 1×). Trend = heute gegen vor ca. 5 Wochen. „?“ erklärt mehr.</p>`;
}
function kalenderHtml(d) {
  const k = FR.kalender(d.en, d.h, FS.kal), s = d.serie;
  const serie = s.wochen ? `<b>${s.wochen} ${s.wochen === 1 ? 'Woche' : 'Wochen'}</b><small class="block">in Folge trainiert${s.voll < s.wochen ? ` · davon ${s.voll} voll` : ''}</small>`
    : `<b>0 Wochen</b><small class="block">1 Training pro Woche hält die Serie</small>`;
  const zellen = k.wochen.flat().map(t => { const kl = [t.anzahl ? (t.erholung ? 'erh' : 'tr') : '', t.nichtGezaehlt ? 'grau' : '', t.heute ? 'heute' : '', t.zukunft ? 'zukunft' : ''].join(' ');
    const inhalt = `${t.nr}${t.rekord ? '<i>🏆</i>' : ''}${t.anzahl > 1 ? `<sup>${t.anzahl}</sup>` : ''}`;
    return t.anzahl || t.nichtGezaehlt ? `<button class="tag ${kl}" data-act="f-tag" data-v="${t.tag}" aria-label="${datumWt(t.tag)}">${inhalt}</button>` : `<span class="tag ${kl}">${inhalt}</span>`; }).join('');
  return `<div class="sec-label">Trainings-Kalender</div><section class="f-karte kal">
    <div class="kal-kopf"><div><small>Serie</small><div class="serie">${serie}</div></div>
    <div class="kal-pfeile"><button data-act="f-kal" data-v="1" aria-label="Frühere Wochen" ${k.aelter ? '' : 'disabled'}>‹</button><button data-act="f-kal" data-v="-1" aria-label="Spätere Wochen" ${FS.kal ? '' : 'disabled'}>›</button></div></div>
    <div class="kal-zeitraum">${monatJahr(k.von, k.bis)}</div>
    <div class="kal-grid">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<span class="wt">${x}</span>`).join('')}${zellen}</div>
    <p class="kal-legende"><span class="pkt tr"></span>Training · <span class="pkt erh"></span>Erholungswoche · 🏆 Rekord · <span class="pkt rand"></span>nicht gezählt · kleine 2 = 2 Trainings. Tag antippen = Details</p></section>`;
}
function monatJahr(a, b) { const m = t => new Date(t + 'T12:00:00').toLocaleDateString('de-DE', {month: 'short'}).replace('.', '');
  return (a.slice(5, 7) === b.slice(5, 7) ? m(b) : m(a) + ' – ' + m(b)) + ' ' + b.slice(0, 4) + ` · ${datumKurz(a)}–${datumKurz(b)}`; }
const ABZ_ICON = {erstes: '1', zehn: '10', rekord: '🏆', serie: '4W', block: '✓'};
function abzeichenHtml(d) {
  const ab = FR.abzeichen(d.en, d.serie, d.ziel);
  return `<div class="sec-label">Abzeichen · ${ab.filter(a => a.hat).length} von ${ab.length}</div>
    <button class="abz-reihe" data-act="f-abz">${ab.map(a => `<span class="abz ${a.hat ? 'hat' : ''}"><i>${ABZ_ICON[a.k]}</i><small>${a.name}</small></span>`).join('')}</button>`;
}

/* ---------- Blätter ---------- */
function kurve(pk, tage) {
  const j = FR.tagNr(heute()), l = tage ? pk.filter(p => j - p.n < tage) : pk;
  if (l.length < 2) return `<p class="sheet-sub kurve-leer">${l.length ? 'Ab dem 2. Training in diesem Zeitraum siehst du hier eine Kurve.' : 'In diesem Zeitraum kein Training.'}</p>`;
  const Wd = 320, H = 150, L = 6, Rr = 36, Tp = 10, Bt = 22, x0 = l[0].n, x1 = l[l.length - 1].n;
  let lo = Math.min(...l.map(p => p.v)), hi = Math.max(...l.map(p => p.v)); const pad = (hi - lo) * 0.12 || Math.max(1, hi * 0.05); lo -= pad; hi += pad;
  const X = n => L + (x1 === x0 ? 0.5 : (n - x0) / (x1 - x0)) * (Wd - L - Rr), Y = v => Tp + (1 - (v - lo) / (hi - lo)) * (H - Tp - Bt);
  const ohne = l[0].satz.kgArt === 'ohne', lab = v => ohne ? Math.round(v) : kw(v);
  const gitter = [hi - pad, (hi + lo) / 2, lo + pad].map(v => `<line x1="${L}" x2="${Wd - Rr + 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="#262a31"/><text x="${Wd - 2}" y="${Y(v) + 4}" text-anchor="end">${lab(v)}</text>`).join('');
  const linie = l.map(p => `${X(p.n).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
  const punkte = l.map((p, i) => `<circle cx="${X(p.n).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${p.rekord || i === l.length - 1 ? 5 : 3.5}" fill="${p.erholung ? '#9ca8dc' : p.schmerz ? '#dfb76c' : '#3ddc84'}" ${p.rekord ? 'stroke="#f5f7f7" stroke-width="2"' : ''}/>`).join('');
  const mitte = l[Math.floor(l.length / 2)].tag;
  return `<svg class="kurve" viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Kurve des Kraft-Werts">${gitter}<polyline points="${linie}" fill="none" stroke="#3ddc84" stroke-width="2.2" stroke-linejoin="round"/>${punkte}
    <text x="${L}" y="${H - 4}">${datumKurz(l[0].tag)}</text>${l.length > 2 ? `<text x="${(X(FR.tagNr(mitte))).toFixed(0)}" y="${H - 4}" text-anchor="middle">${datumKurz(mitte)}</text>` : ''}<text x="${Wd - Rr}" y="${H - 4}" text-anchor="end">${datumKurz(l[l.length - 1].tag)}</text></svg>
    <p class="kurve-legende"><span class="pkt tr"></span>Training · <span class="pkt erh"></span>Erholungswoche · <span class="pkt gelb"></span>tat weh · großer Punkt mit Rand = Rekord</p>`;
}
function uebungSheetF(b, key) {
  const d = fDaten(), u = d.ue.find(x => x.b === b); if (!u) return;
  const v = u.varianten.find(x => x.key === key) || u.haupt; FS.b = b; FS.key = v.key;
  const ohne = v.kgArt === 'ohne', tage = ZEITRAUM.find(z => z[0] === FS.zeit)[2], j = FR.tagNr(d.h);
  const imZr = v.punkte.filter(p => !tage || j - p.n < tage), g = imZr.filter(p => !p.erholung && !p.schmerz);
  const chips = u.varianten.length > 1 ? `<div class="chips">${u.varianten.map(x => `<button class="chip ${x.key === v.key ? 'an' : ''}" data-act="f-var" data-v="${x.key}"><b>${u.varianten.filter(y => y.name === x.name).length > 1 ? esc(studioName(x.studio)) : esc(x.name)}</b><small>${x.kgArt === 'ohne' ? Math.round(x.wert) + ' Wdh.' : kw(x.wert) + (x.kgArt === 'jeHand' ? ' je Hand' : '')}</small></button>`).join('')}</div>` : '';
  const seit = g.length >= 2 ? ` · seit ${datumKurz(g[0].tag)}: ${ohne ? Math.round(g[0].v) : kw(g[0].v)} → ${ohne ? Math.round(g[g.length - 1].v) : kw(g[g.length - 1].v)}` : '';
  const t = v.trend, bl = FR.bestleistungen(d.sn, v.key), lt = FR.letzteTrainings(d.sn, v.key);
  const kachel = (gross, klein) => `<div><b>${gross}</b><small>${klein}</small></div>`;
  const best = ohne ? kachel(`${bl.wdh.wdh} Wdh.`, `meiste Wdh. · ${datumKurz(bl.wdh.tag)}`) + kachel(`${bl.volumen.v} Wdh.`, `alle Sätze in 1 Training · ${datumKurz(bl.volumen.tag)}`)
    : kachel(`${kw(bl.kraft.v)} kg`, `Kraft-Wert · ${datumKurz(bl.kraft.tag)}`) + kachel(`${de(bl.schwer.kg, 2)} kg`, `schwerstes Gewicht · ${datumKurz(bl.schwer.tag)}`)
      + kachel(`${de(bl.wdh.kg, 2)} × ${bl.wdh.wdh}`, `meiste Wdh. · ${datumKurz(bl.wdh.tag)}`) + kachel(`${de(Math.round(bl.volumen.v), 0)} kg`, `Gesamtgewicht in 1 Training · ${datumKurz(bl.volumen.tag)}`);
  sheet(`<div class="eyebrow">Übung</div><h2>${esc(u.name)}</h2>${chips}
    <div class="gross-wert"><b>${ohne ? Math.round(v.wert) + ' Wdh.' : kw(v.wert) + ' kg'}</b>${t ? `<span class="t-${t.ton}">${t.text}${t.ton !== 'pause' ? ` in ${t.wochen} Wo.` : ''}</span>` : ''}</div>
    <p class="sheet-sub">${ohne ? 'Meiste Wiederholungen in einem Satz' : 'Kraft-Wert: so viel schaffst du ungefähr 1×' + (v.kgArt === 'jeHand' ? ' (je Hand)' : '')}${seit}</p>
    <div class="chips zeit">${ZEITRAUM.map(([k, n]) => `<button class="chip ${FS.zeit === k ? 'an' : ''}" data-act="f-zeit" data-v="${k}">${n}</button>`).join('')}</div>
    ${kurve(v.punkte, tage)}
    <div class="sec-label">Bestleistungen</div><div class="best-grid">${best}</div>
    <div class="sec-label">Letzte Trainings</div><div class="letzte">${lt.map(x => `<div><span>${datumWt(x.tag)}${x.rekord ? ' 🏆' : ''}${x.erholung ? ' <small>Erholung</small>' : ''}</span><b>${FR.satzText(x, kgFmt(v.kgArt))}</b></div>`).join('')}</div>
    <button class="load-button" data-act="sheet-zu">Schließen</button>`);
}
const kgFmt = art => n => de(n, 2) + ' kg' + (art === 'jeHand' ? ' je Hand' : art === 'eine' ? ' (1 Hantel)' : '');
function tagSheet(tg) {
  const d = fDaten(), l = d.en.filter(e => e.tag === tg); if (!l.length) return;
  const teile = l.map(e => { const s = d.sn.filter(x => x.eid === e.eid && x.art !== 'auf'), zt = x => x.zeit ? Date.parse(x.zeit) : x.nr, keys = [...new Set(s.slice().sort((a, b) => zt(a) - zt(b)).map(x => x.key))];
    const zeilen = keys.map(k => { const ss = s.filter(x => x.key === k).sort((a, b) => (a.art === 'drop') - (b.art === 'drop') || a.nr - b.nr);
      return `<div><span>${esc(ss[0].name)}</span><b>${FR.satzText({ohne: ss[0].kgArt === 'ohne', saetze: ss}, kgFmt(ss[0].kgArt))}</b></div>`; }).join('');
    const info = [`${zeitHM(Date.parse(e.start))} Uhr`, `${e.dauerIst} Min`, `${e.saetze} Sätze`, e.studioName && esc(e.studioName), e.erholung && 'Erholungswoche', !e.zaehlt && 'nicht gezählt (zählt nicht für Serie und Wochenziel)'].filter(Boolean).join(' · ');
    return `<h3 class="tag-titel">${esc(e.name)}</h3><p class="sheet-sub">${info}</p>${e.rekorde.length ? `<p class="tag-rek">🏆 Rekord: ${e.rekorde.map(esc).join(', ')}</p>` : ''}<div class="letzte">${zeilen || '<div><span>Keine Sätze gespeichert</span></div>'}</div><button class="weg-button" data-act="f-del" data-v="${esc(e.eid)}">${icon('trash', 18)}Dieses Training löschen</button>`; }).join('');
  const bwl = S.beweg.filter(x => x.ortTag === tg).map(x => `<div><span>${MB.ART_NAME[x.art] || 'Beweglichkeit'} · ${zeitHM(Date.parse(x.datum))} Uhr</span><b>${Math.max(1, Math.round(x.dauerSek / 60))} Min · ${x.erledigt}/${x.anzahl}</b></div>`).join('');
  sheet(`<div class="eyebrow">${datumWt(tg)}</div><h2>${l.length > 1 ? l.length + ' Trainings' : 'Training'}</h2>${teile}${bwl ? `<div class="sec-label">Aufwärmen, Dehnen, Beweglichkeit</div><div class="letzte">${bwl}</div>` : ''}<button class="load-button" data-act="sheet-zu">Schließen</button>`);
}
function muskelWochenSheet() {
  const d = fDaten(), soll = zielMuskeln(d.ph), mo = FR.isoWoche(d.h).montag;
  const wochen = Array.from({length: 8}, (_, i) => FR.isoWoche(FR.plusTage(mo, -7 * (7 - i))));
  const daten = wochen.map(w => FR.muskelnWoche(d.sn, w.key));
  const erh = wochen.map(w => { const l = d.en.filter(e => e.zaehlt && e.tag >= w.montag && e.tag <= w.sonntag); return l.length > 0 && l.every(e => e.erholung); });
  const rows = Object.keys(MUSKEL_NAME).map(m => { const z = Math.max(1, soll[m]);
    return `<div class="mw-zeile"><span>${MUSKEL_NAME[m]}</span><span class="mw-balken">${daten.map((x, i) => `<i class="${erh[i] ? 'erh' : x[m] >= z * 0.9 ? 'voll' : ''} ${i === 7 ? 'jetzt' : ''}" style="height:${Math.max(4, Math.min(100, x[m] / z * 100))}%"></i>`).join('')}</span><small>${Math.round(daten[6][m])}</small></div>`; }).join('');
  sheet(`<h2>Letzte 8 Wochen</h2><p class="sheet-sub">Arbeitssätze pro Muskel und Woche. Ganz rechts = diese Woche. Grün = Wochenziel (fast) erreicht, Blau = Erholungswoche. Reisewochen mit weniger Trainings sind normal.</p>
    <div class="mw-zeile mw-kopf"><span></span><span class="mw-achse"><small>${datumKurz(wochen[0].montag)}</small><small>diese Woche</small></span><small>letzte</small></div>${rows}<button class="load-button" data-act="sheet-zu">Schließen</button>`);
}
function kraftSheet() {
  const d = fDaten(), ki = FR.kraftIndex(d.sn, d.h); if (!ki) return;
  const rows = Object.keys(MUSKEL_NAME).filter(m => ki.muskeln[m]).map(m => `<div><span>${MUSKEL_NAME[m]}</span><b class="${ki.muskeln[m].pct >= 0.005 ? 'plus' : ''}">${prozent(ki.muskeln[m].pct)}</b></div>`).join('');
  sheet(`<h2>Kraft gesamt ${prozent(ki.gesamt)}</h2><p class="sheet-sub">So viel stärker bist du seit ${datumKurz(ki.seit)}: Kraft-Wert jeder Übung am Anfang gegen die letzten 4 Wochen, dann gemittelt. Erholungswoche und Trainings mit Schmerz zählen nicht.</p>
    <div class="sec-label">Pro Muskel</div><div class="letzte">${rows}</div><button class="load-button" data-act="sheet-zu">Schließen</button>`);
}
function abzSheet() {
  const d = fDaten(), ab = FR.abzeichen(d.en, FR.serie(d.en, d.h, d.ziel), d.ziel);
  sheet(`<h2>Abzeichen</h2><div class="abz-liste">${ab.map(a => `<div class="${a.hat ? 'hat' : ''}"><i>${ABZ_ICON[a.k]}</i><span><b>${a.name}</b><small>${a.hat ? (a.tag ? 'geschafft am ' + datumKurz(a.tag) : 'geschafft') : a.stand}</small></span></div>`).join('')}</div>
    <button class="load-button" data-act="sheet-zu">Schließen</button>`);
}
const F_HILFE = {
  muskel: ['Muskeln diese Woche', 'Gezählt werden <b>Arbeitssätze</b> – Aufwärmsätze nicht. Mittrainierte Muskeln (z. B. Trizeps beim Bankdrücken) zählen halb, ebenso Drop-Sätze (ein schneller Extra-Satz mit weniger Gewicht).<br><br>Der Strich am Ende ist dein Wochenziel laut Plan, wenn du alle Trainings voll machst. Dein Plan steigert langsam Richtung 10–12 Sätze pro Muskel; später sind 10–20 sinnvoll.<br><br>Weniger Trainings (z. B. auf Reisen) sind kein Problem – „ausgelassen“ zählt nur Sätze, die in gemachten Trainings gefehlt haben.'],
  uebung: ['Kraft-Wert und Trend', '<b>Kraft-Wert</b> = so viel schaffst du ungefähr 1× (geschätzt aus Gewicht und Wiederholungen, z. B. 65 kg × 9 ≈ 84,5). So kannst du Trainings mit verschiedenen Gewichten vergleichen. Ab 15 Wiederholungen wird wie mit 15 gerechnet.<br><br><b>Trend</b> = bester Wert der letzten 2 Wochen gegen vor 4–6 Wochen (am Anfang: gegen dein erstes Training). Unter ±2 % steht „± 0“. Erholungswoche und Trainings mit Schmerz zählen nicht.<br><br>Bei Übungen ohne Gewicht zählen die meisten Wiederholungen in einem Satz. Kurzhanteln: je Hand.']
};

async function fort(act, v) {
  if (act === 'f-training') return zeige('training');
  if (act === 'f-neustart') return neustartSheet();
  if (act === 'f-training-zu') { sheetZu(); return zeige('training'); }
  if (act === 'f-neustart-ok') return neustartAusfuehren();
  if (act === 'f-zurueck') return zurueckholen();
  if (act === 'f-del') return loeschSheet(v);
  if (act === 'f-del-ok') return loeschenAusfuehren(v);
  if (act === 'f-bericht-ok') { const b = fDaten().bericht; if (b) { S.berichtGelesen = b.woche.key; await G.meta('bericht-gelesen', b.woche.key); } S.berichtOffen = false; return zeige('fortschritt', true); }
  if (act === 'f-bericht-auf') { S.berichtOffen = true; return zeige('fortschritt', true); }
  if (act === 'f-alle') { FS.alle = !FS.alle; return zeige('fortschritt', true); }
  if (act === 'f-kal') { FS.kal = Math.max(0, FS.kal + Number(v)); return zeige('fortschritt', true); }
  if (act === 'f-uebung') { FS.zeit = '3m'; return uebungSheetF(v); }
  if (act === 'f-var') return uebungSheetF(FS.b, v);
  if (act === 'f-zeit') { FS.zeit = v; return uebungSheetF(FS.b, FS.key); }
  if (act === 'f-tag') return tagSheet(v);
  if (act === 'f-kraft') return kraftSheet();
  if (act === 'f-abz') return abzSheet();
  if (act === 'f-muskel-wochen') return muskelWochenSheet();
  if (act === 'f-muskel-hilfe' || act === 'f-uebung-hilfe') { const [t, x] = F_HILFE[act === 'f-muskel-hilfe' ? 'muskel' : 'uebung'];
    return sheet(`<h2>${t}</h2><p class="sheet-text">${x}</p><button class="load-button" data-act="sheet-zu">Verstanden</button>`); }
}
function berichtHinweis() { // für „Heute“
  try { if (!S.einheitenRoh.length) return ''; const b = fDaten().bericht; if (!b || S.berichtGelesen === b.woche.key) return '';
    return `<button class="notice ok" data-act="tab" data-v="fortschritt">${icon('chart', 22)}<span><b>Dein Wochenbericht ist da.</b> Antippen zum Lesen.</span></button>`;
  } catch (e) { return ''; }
}

/* ========== Neu starten / Training löschen (02.12.2026) – alles nur in den Papierkorb, zurückholbar ========== */
async function inPapierkorb(eintraege, text) {
  for (const e of eintraege) await G.papierkorb(e.id, true);
  S.papier = {datum: new Date().toISOString(), text, ids: eintraege.map(e => e.id),
    trainings: eintraege.filter(e => e.fach === 'einheit').length, saetze: eintraege.filter(e => e.fach === 'satz').length};
  await G.meta('papierkorb-letzt', S.papier);
  F_CACHE = null; await laden();
}
function neustartSheet() {
  if (S.lauf) return toast('Beende zuerst das laufende Training.');
  const n = S.einheitenRoh.length;
  sheet(`<h2>Trainings neu starten</h2>
    <p class="sheet-text">Alle <b>${n} ${n === 1 ? 'Training' : 'Trainings'}</b> mit ihren Sätzen kommen in den Papierkorb. Der Plan beginnt wieder bei Woche 1, Fortschritt und Kalender sind leer.<br><br>
    <b>Bleibt erhalten:</b> deine Daten (Ziel, Gewicht, Körperfett), Studios und Einstellungen.<br><br>
    Zuerst wird eine <b>Sicherung</b> gespeichert. Ohne Sicherung wird nichts gelöscht. Falls du es dir anders überlegst: unter Mehr „Gelöschte Trainings zurückholen“.</p>
    <button class="primary-button" data-act="f-neustart-ok">Sicherung speichern und neu starten<span>→</span></button>
    <button class="load-button" data-act="sheet-zu" style="margin-top:10px">Abbrechen</button>`);
}
async function neustartAusfuehren() {
  const obj = await G.sicherung();
  const ok = await teilen(JSON.stringify(obj, null, 1), `fitness-sicherung-vor-neustart-${heute()}.json`, 'application/json');
  if (!ok) { sheetZu(); return toast('Abgebrochen – nichts gelöscht.'); }
  S.letzteSicherung = new Date().toISOString(); await G.meta('letzte-sicherung', S.letzteSicherung);
  const weg = (await G.alle()).filter(e => !e.geloescht && (e.fach === 'einheit' || e.fach === 'satz' || e.fach === 'beweg'));
  if (S.bl) { S.bl = null; await G.meta('beweg-laeuft', null); }
  await inPapierkorb(weg, 'Neustart');
  await G.meta('bericht-gelesen', null); S.berichtGelesen = null;
  await G.meta('heute-wahl', null); S.wahl = {datum: heute(), zeit: null, statt: null, doch: []};
  zeige('mehr'); erfolgSheet('Neu gestartet', `<b>${S.papier.trainings} ${S.papier.trainings === 1 ? 'Training' : 'Trainings'}</b> und <b>${S.papier.saetze} Sätze</b> sind gelöscht (im Papierkorb). Die Sicherung ist gespeichert.<br><br>Jetzt sind <b>0 Trainings</b> gespeichert. Dein Plan beginnt wieder bei <b>Woche 1</b>.`, true);
}
function loeschSheet(eid) {
  const e = S.einheitenRoh.find(x => x.eid === eid); if (!e) return;
  sheet(`<h2>Training löschen?</h2><p class="sheet-text"><b>${esc(e.name)}</b> vom ${datumWt(datumVon(e.start || e.datum))} mit allen Sätzen kommt in den Papierkorb. Plan, Kurven und Rekorde rechnen dann ohne dieses Training. Zurückholen geht unter Mehr.</p>
    <button class="weg-button rot" data-act="f-del-ok" data-v="${esc(eid)}">${icon('trash', 18)}Ja, Training löschen</button>
    <button class="load-button" data-act="sheet-zu" style="margin-top:6px">Abbrechen</button>`);
}
async function loeschenAusfuehren(eid) {
  const weg = (await G.alle()).filter(e => !e.geloescht && ((e.fach === 'einheit' && e.data.eid === eid) || (e.fach === 'satz' && e.data.einheit === eid)));
  await inPapierkorb(weg, 'Training gelöscht');
  zeige(S.screen, true); erfolgSheet('Training gelöscht', `<b>1 Training</b> mit <b>${S.papier.saetze} Sätzen</b> ist gelöscht (im Papierkorb). Kurven, Kalender und Plan rechnen jetzt ohne dieses Training.<br><br>Noch gespeichert: <b>${S.einheitenRoh.length} ${S.einheitenRoh.length === 1 ? 'Training' : 'Trainings'}</b>.`);
}
// Deutliche Bestätigung, die stehen bleibt, bis man „OK“ tippt
function erfolgSheet(titel, text, zumTraining) {
  sheet(`<div class="erfolg-haken">${icon('check', 34)}</div><h2 class="mitte">${titel}</h2><p class="sheet-text mitte">${text}</p>
    ${zumTraining ? `<button class="primary-button" data-act="f-training-zu">Zum Training<span>→</span></button><button class="load-button" data-act="sheet-zu" style="margin-top:10px">OK</button>` : `<button class="primary-button" data-act="sheet-zu">OK<span>✓</span></button>`}`);
}
async function zurueckholen() {
  if (!S.papier || !S.papier.ids) return;
  for (const id of S.papier.ids) await G.papierkorb(id, false);
  S.papier = null; await G.meta('papierkorb-letzt', null);
  F_CACHE = null; await laden(); zeige('mehr'); erfolgSheet('Zurückgeholt', `Die gelöschten Trainings sind wieder da. Gespeichert sind jetzt <b>${S.einheitenRoh.length} ${S.einheitenRoh.length === 1 ? 'Training' : 'Trainings'}</b>.`);
}


/* ========== Bauschritt 5: Aufwärmen, Dehnen, Beweglichkeit (03.12.2026) ==========
   Ein Bildschirm „beweg“ für alle drei Arten. Laufstand im Meta „beweg-laeuft“ (übersteht App-Neustart, nach 2 Std verworfen),
   fertige Einheiten im Fach „beweg“. Aufwärmen gehört zum Training: Sekunden landen in einheit.vorlaufSek und werden
   für den Zeitfaktor herausgerechnet. Regeln: regeln-mobility.js, Plan: claude/05-plan-schritt5.md */
const MB = window.RegelnMobility;
const bwSchritte = b => MB.schritte(b.key, {schonen: b.schonen});
const bwSchonen = () => S.profil.beschwerden && S.profil.beschwerden !== 'Keine' || !!(S.lauf && S.lauf.schmerz && S.lauf.schmerz.length) || !!(S.zf && S.zf.schmerz && S.zf.schmerz.length);
const bwHeute = art => S.beweg.filter(x => x.ortTag === heute() && (!art || x.art === art));
function bwAblauf(art, o) { return MB.ablauf(art, {...o, schonen: bwSchonen()}); }
// Ablauf für heute (Beweglichkeit) bzw. zum Training passend
function bwOpt(art) {
  if (art === 'beweg') return {};
  if (art === 'aufwaermen' && S.lauf) return {tagIdx: S.lauf.tag, zeit: S.lauf.zeit, erholung: S.lauf.erholung};
  if (art === 'dehnen' && S.zf) return {tagIdx: S.zf.tag, zeit: S.zf.zeitWahl, erholung: S.zf.erholung};
  const ph = planHeute(); return {tagIdx: ph.e.tagIdx, zeit: ph.e.zeit, erholung: ph.stand.erholung};
}
async function bwStart(art) {
  audioAn(); sheetZu();
  if (S.bl && !S.bl.imTraining) await bwSpeichern(false);
  const o = bwOpt(art), key = MB.ablaufKey(art, o), jetzt = Date.now();
  S.bl = {art, key, schonen: bwSchonen(), i: 0, phase: 'vor', ab: jetzt, plus: 0, pause: null, start: jetzt, ist: 0, fertig: 0, imTraining: art === 'aufwaermen', tagIdx: o.tagIdx};
  await G.meta('beweg-laeuft', S.bl); wach(); zeige('beweg');
}
// Ergebnis speichern (auch Teil-Ergebnis). fertig = ganzer Ablauf geschafft
async function bwSpeichern(fertig) {
  const b = S.bl; if (!b) return null;
  if (b.gespeichert || b.gespeichertOk) { S.bl = null; await G.meta('beweg-laeuft', null); return {erledigt: 0, dauer: 0}; } // schon gespeichert (fertig)
  const l = bwSchritte(b), erl = MB.erledigt(b, l), ende = b.pause || Date.now();
  const sekIst = Math.round(b.ist || 0), dauer = Math.max(0, Math.round((ende - b.start) / 1000));
  S.bl = null; await G.meta('beweg-laeuft', null);
  if (!erl) return {erledigt: 0, dauer};
  const data = {datum: new Date(b.start).toISOString(), ortTag: datumVon(b.start), art: b.art, ablauf: b.key, sekGeplant: MB.summe(l), sekIst, dauerSek: dauer,
    erledigt: erl, anzahl: l.length ? l[l.length - 1].nr : 0, fertig: !!fertig};
  await G.speichern('beweg', data, undefined, MB.ART_NAME[b.art]);
  S.beweg.push(data);
  return {erledigt: erl, dauer};
}
// Aufwärmen fertig oder übersprungen → zurück ins Training
async function bwAufEnde(fertig) {
  const b = S.bl, L = S.lauf; const r = await bwSpeichern(fertig);
  if (L) { // Aufwärmzeit = Zeit seit Trainingsstart (inkl. Pausen), solange noch kein Satz gemacht ist
    const nochNichts = !L.uebungen.some(u => u.saetze.some(x => x.fertig));
    L.vorlaufSek = nochNichts ? Math.round((Date.now() - Date.parse(L.start)) / 1000) : (L.vorlaufSek || 0) + (r ? r.dauer : 0);
    L.aufAngebot = false; await speichernLauf(); }
  const e = S.bwEinst;
  if (fertig) e.skip = 0; else if (b) e.skip = (e.skip || 0) + 1;
  await G.meta('beweg-einst', e);
  zeige('lauf'); wach();
  if (!fertig && e.skip >= 2 && !e.gefragt) {
    e.gefragt = true; await G.meta('beweg-einst', e);
    return sheet(`<h2>Aufwärmen immer weglassen?</h2><p class="sheet-text">Du hast das Aufwärmen zweimal übersprungen. Soll es beim Trainingsstart nicht mehr automatisch kommen? Die Aufwärmsätze bei den Übungen bleiben. Ändern kannst du das jederzeit unter Mehr.</p>
      <button class="primary-button" data-act="bw-einst" data-v="auf-aus">Ja, weglassen<span>›</span></button><button class="load-button" data-act="sheet-zu">Nein, weiter anbieten</button>`);
  }
  toast(fertig ? 'Aufgewärmt – los geht’s!' : 'Aufwärmen übersprungen.');
}
// Zurück zum Ablauf: automatisch weiterlaufen lassen
function bwFortsetzen() { const b = S.bl; if (b && b.pause) { MB.pause(b, Date.now()); G.meta('beweg-laeuft', b); } }
function bwUebersicht() {
  const b = S.bl;
  if (b && !b.imTraining && b.i >= bwSchritte(b).length) return bw('bw-fertig'); // „Gut gemacht“-Bildschirm: einfach abschließen
  if (b && !b.pause) MB.pause(b, Date.now());
  if (b) G.meta('beweg-laeuft', b);
  sheetZu();
  if (b && b.imTraining) { zeige('training'); return toast('Pausiert. „Training fortsetzen“ bringt dich zurück zum Aufwärmen.'); }
  if (!S.lauf) schlafen();
  zeige(S.zf ? 'zusammenfassung' : 'heute'); toast('Pausiert – über die Karte auf „Heute“ geht es weiter.');
}
function bwRing(rest, ges) {
  const u = 2 * Math.PI * 56, anteil = ges > 0 ? Math.min(1, Math.max(0, rest / ges)) : 0;
  return `<svg viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="56" stroke="#2a2e36" stroke-width="9" fill="none"/><circle id="bw-bogen" cx="64" cy="64" r="56" stroke="#3ddc84" stroke-width="9" fill="none" stroke-dasharray="${u.toFixed(1)}" stroke-dashoffset="${(u * (1 - anteil)).toFixed(1)}" stroke-linecap="round" transform="rotate(-90 64 64)"/></svg>`;
}
SCREENS.beweg = function () {
  const b = S.bl; if (!b) return SCREENS[S.lauf ? 'lauf' : 'heute']();
  const l = bwSchritte(b), jetzt = Date.now(); MB.vorspulen(b, l, jetzt);
  const name = MB.ART_NAME[b.art], anz = l.length ? l[l.length - 1].nr : 0;
  const rechts = b.imTraining ? `<button class="bw-rechts" data-act="bw-skip">Überspringen</button>` : `<button class="bw-rechts" data-act="bw-beenden">Beenden</button>`;
  const kopfz = `<div class="bw-kopf">${zurueckKnopf('Übersicht', 'bw-uebersicht')}${rechts}</div>`;
  if (b.i >= l.length) { // geschafft
    const min = Math.max(1, Math.round(((b.pause || Date.now()) - b.start) / 60000));
    return `<div class="bw bw-ende"><div class="erfolg-haken">${icon('check', 34)}</div><h1>Gut gemacht!</h1><p class="bw-an">${name} geschafft: ${anz} Übungen in ${min} Min.${b.art === 'dehnen' ? ' Gute Erholung!' : ''}</p>
      <div class="bw-unten"><button class="primary-button" data-act="bw-fertig">${b.imTraining ? 'Zum Training' : 'Fertig'}<span>›</span></button></div></div>`;
  }
  const s = l[b.i], n = l[b.i + 1], vor = b.phase === 'vor', ges = MB.phaseDauer(b, l), rest = MB.rest(b, l, jetzt);
  const balken = Array.from({length: anz}, (_, k) => { const nr = k + 1; const voll = nr < s.nr ? 100 : nr > s.nr ? 0 : vor ? 0 : Math.round((1 - rest / ges) * 100); return `<i><b style="width:${voll}%"></b></i>`; }).join('');
  const ebeneWechsel = vor && b.i > 0 && l[b.i - 1].ebene !== s.ebene ? (s.ebene === 'b' ? 'Jetzt auf den Boden – Handtuch oder Matte hilft.' : 'Jetzt aufstehen.') : '';
  const warnGross = vor && b.i === 0 && (b.art !== 'aufwaermen' || b.schonen);
  const warnKlein = !vor && (b.schonen || (b.art !== 'aufwaermen' && s.nr === 1));
  const warnText = b.art === 'aufwaermen' ? 'Langsam – nur so weit, wie es nicht weh tut.' : 'Nur bis zu einem leichten Ziehen – nie in den Schmerz.';
  const rechtsTaste = vor ? 'Los ›' : s.seite === 0 ? 'Andere Seite ›' : n ? 'Weiter ›' : 'Fertig ›';
  const vorText = vor ? (s.wechsel ? 'Seite wechseln' : (b.i === 0 ? 'Gleich geht’s los: ' : 'Gleich: ') + s.n) : '';
  return `<div class="bw ${vor ? 'bw-vor' : ''}">${kopfz}
    <div class="bw-stand">${name} · ${s.nr} von ${anz}${b.pause ? ' · <span class="gelb">pausiert</span>' : ''}</div><div class="bw-balken">${balken}</div>
    ${vor ? `<div class="bw-gleich">${esc(vorText)}${ebeneWechsel ? `<small>${ebeneWechsel}</small>` : ''}</div>` : ''}
    <div class="bw-fig"><svg id="bw-fig" viewBox="0 -40 300 280" role="img" aria-label="${esc(s.n)}"></svg></div>
    ${s.seiteText ? `<div class="bw-seite">${esc(s.seiteText)}</div>` : ''}
    <h2 class="bw-name">${esc(s.n)}</h2><p class="bw-an">${esc(s.a)}</p>
    ${warnGross ? `<div class="bw-warn gross">${warnText}</div>` : warnKlein ? `<p class="bw-warn">${warnText}</p>` : ''}${vor && s.nr === 1 && b.art !== 'aufwaermen' && !s.wechsel ? '<p class="bw-gruen">Grün = hier soll es ziehen.</p>' : ''}
    <div class="bw-uhr"><div class="bw-ring">${bwRing(rest, ges)}<b id="bw-zeit">${vor ? Math.ceil(rest) : mmss(rest)}</b></div>${vor ? '' : `<button class="bw-plus" data-act="bw-plus">+15 Sek</button>`}</div>
    <p class="bw-danach">${vor ? (s.bew ? 'In Bewegung' : 'Halten') + ` · ${s.sek} Sek${s.seite !== null ? ' je Seite' : ''}` : n ? (n.nr === s.nr ? 'Danach: andere Seite' : 'Danach: ' + esc(n.n)) : 'Danach: geschafft!'}</p>
    <div class="bw-unten"><button class="bw-taste" data-act="bw-pause">${b.pause ? '▶ Fortsetzen' : '‖ Pause'}</button><button class="bw-taste gruen" data-act="bw-weiter">${rechtsTaste}</button></div></div>`;
};
let bwZeichenStand = '';
function bwNachZeichnen() {
  const b = S.bl; if (!b || S.screen !== 'beweg') return; const l = bwSchritte(b), s = l[b.i];
  bwZeichenStand = `${b.i}|${b.phase}|${!!b.pause}`;
  if (s && F && F.mobZeichne) F.mobZeichne($('#bw-fig'), s.key, s.seite === 1, !s.bew);
}
// Läuft alle 250 ms: Zeit weiterzählen, Ton, bei Wechsel neu zeichnen
function bwTick() {
  const b = S.bl; if (!b) return;
  const l = bwSchritte(b), ev = MB.vorspulen(b, l, Date.now());
  if (ev.length) {
    G.meta('beweg-laeuft', b);
    if (document.visibilityState === 'visible' && S.screen === 'beweg' && ev.some(e => e !== 'los')) { piep(); S.bwBlink = Date.now(); } // bei Stumm: grünes Blinken
    if (b.i >= l.length && b.imTraining && S.screen === 'beweg') return bwAufEnde(true);
    if (b.i >= l.length && !b.imTraining && !b.gespeichert) { b.gespeichert = true; bwSpeichernFertig(); }
  }
  if (S.screen !== 'beweg') return;
  if (`${b.i}|${b.phase}|${!!b.pause}` !== bwZeichenStand) return zeige('beweg', true);
  const z = $('#bw-zeit'), bogen = $('#bw-bogen'); if (!z || b.i >= l.length) return;
  const ring = screenEl.querySelector('.bw-ring'); if (ring) ring.classList.toggle('blink', !!S.bwBlink && Date.now() - S.bwBlink < 3000);
  const ges = MB.phaseDauer(b, l), rest = MB.rest(b, l, Date.now());
  z.textContent = b.phase === 'vor' ? Math.ceil(rest) : mmss(rest);
  if (bogen) { const u = 2 * Math.PI * 56; bogen.setAttribute('stroke-dashoffset', (u * (1 - Math.min(1, rest / ges))).toFixed(1)); }
  const akt = screenEl.querySelectorAll('.bw-balken b')[l[b.i].nr - 1]; if (akt && b.phase === 'lauf') akt.style.width = Math.round((1 - rest / ges) * 100) + '%';
}
setInterval(bwTick, 250);
// Ganzer Ablauf geschafft (Dehnen/Beweglichkeit): speichern, „Gut gemacht“ bleibt stehen bis „Fertig“
async function bwSpeichernFertig() {
  const b = S.bl; if (!b) return;
  const l = bwSchritte(b), erl = MB.erledigt(b, l);
  const data = {datum: new Date(b.start).toISOString(), ortTag: datumVon(b.start), art: b.art, ablauf: b.key, sekGeplant: MB.summe(l), sekIst: Math.round(b.ist || 0),
    dauerSek: Math.round((Date.now() - b.start) / 1000), erledigt: erl, anzahl: l.length ? l[l.length - 1].nr : 0, fertig: true};
  await G.speichern('beweg', data, undefined, MB.ART_NAME[b.art]); S.beweg.push(data);
  b.gespeichertOk = true; if (S.bl === b) await G.meta('beweg-laeuft', b);
}
async function bw(act, v) {
  const b = S.bl; audioAn();
  if (act === 'bw-start') return bwStart(v);
  if (act === 'bw-einst') {
    const e = S.bwEinst; if (v === 'auf-aus') { e.auf = false; sheetZu(); toast('Aufwärmen kommt nicht mehr automatisch.'); }
    else if (v === 'auf') e.auf = !e.auf; else if (v === 'deh') e.deh = !e.deh;
    if (v === 'auf' && e.auf) { e.skip = 0; e.gefragt = false; }
    await G.meta('beweg-einst', e); if (S.screen === 'mehr') zeige('mehr', true); return;
  }
  if (act === 'bw-auf-doch') { if (S.lauf) { S.lauf.aufAngebot = false; await speichernLauf(); } return bwStart('aufwaermen'); }
  if (!b) return zeige(S.lauf ? 'lauf' : 'heute');
  const l = bwSchritte(b), jetzt = Date.now();
  switch (act) {
    case 'bw-uebersicht': return bwUebersicht();
    case 'bw-pause': MB.pause(b, jetzt); await G.meta('beweg-laeuft', b); return zeige('beweg', true);
    case 'bw-plus': b.plus = (b.plus || 0) + 15; await G.meta('beweg-laeuft', b); return bwTick();
    case 'bw-weiter': { MB.vorspulen(b, l, jetzt); MB.weiter(b, l, jetzt); if (b.pause) MB.pause(b, jetzt); await G.meta('beweg-laeuft', b);
      if (b.i >= l.length) { if (b.imTraining) return bwAufEnde(true); if (!b.gespeichert) { b.gespeichert = true; await bwSpeichernFertig(); } }
      return zeige('beweg', true); }
    case 'bw-skip': return bwAufEnde(false);
    case 'bw-beenden': return sheet(`<h2>${MB.ART_NAME[b.art]} beenden?</h2><p class="sheet-text">${MB.erledigt(b, l) ? `Geschafft: ${MB.erledigt(b, l)} von ${l[l.length - 1].nr} Übungen – das wird gespeichert.` : 'Noch keine Übung geschafft – es wird nichts gespeichert.'}</p>
        <button class="primary-button" data-act="bw-beenden-ok">Beenden<span>›</span></button><button class="load-button" data-act="sheet-zu">Weitermachen</button>`);
    case 'bw-beenden-ok': sheetZu(); await bwSpeichern(false); return bwZurueck();
    case 'bw-fertig': if (b.imTraining) return bwAufEnde(true);
      if (!b.gespeichertOk) { if (!b.gespeichert) await bwSpeichernFertig(); } S.bl = null; await G.meta('beweg-laeuft', null); return bwZurueck(true);
  }
}
function bwZurueck(geschafft) {
  if (!S.lauf) schlafen();
  if (S.zf) { S.zf = null; zeige('training'); } else zeige(S.lauf ? 'lauf' : 'heute');
  if (geschafft) toast('Gespeichert.');
}
// Karten für „Heute“ und „Training“
function bwKarte() {
  try {
    const b = S.bl;
    if (b && !b.imTraining) return `<button class="placeholder-card live" data-act="bw-weiter-zeigen"><span class="placeholder-icon tone-1">${icon('stretch')}</span><span><strong>${MB.ART_NAME[b.art]} ${b.pause ? 'pausiert' : 'läuft'}</strong><small>Antippen zum Weitermachen</small></span>${icon('chevron', 18)}</button>`;
    if (S.lauf) return '';
    const fertigHeute = bwHeute('beweg').pop();
    if (fertigHeute) return `<div class="placeholder-card live"><span class="placeholder-icon tone-1">${icon('check')}</span><span><strong>${fertigHeute.fertig ? 'Heute erledigt' : 'Heute angefangen'}: Beweglichkeit</strong><small>${Math.max(1, Math.round(fertigHeute.dauerSek / 60))} Min · ${fertigHeute.erledigt} von ${fertigHeute.anzahl} Übungen</small></span></div>`;
    if (S.einheitenRoh.some(x => datumVon(x.datum) === heute())) return '';
    const a = bwAblauf('beweg'), erh = planHeute().stand.erholung;
    return `<button class="placeholder-card live ${erh ? 'bw-hervor' : ''}" data-act="bw-start" data-v="beweg"><span class="placeholder-icon tone-1">${icon('stretch')}</span><span><strong>Kein Training heute? Beweglichkeit · ${a.min} Min</strong><small>${erh ? 'Erholungswoche – ideal für Beweglichkeit. ' : ''}Hüfte, Rücken, Schultern – ohne Geräte, auch im Hotel</small></span>${icon('chevron', 18)}</button>`;
  } catch (e) { console.error(e); return ''; }
}
function bwZeile() {
  try { const a = bwAblauf('beweg');
    return `<div class="sec-label">An Tagen ohne Training</div><section class="ex-list"><button class="danach-row" data-act="bw-start" data-v="beweg"><span>Beweglichkeit · ohne Geräte <small>· ca. ${a.min} Min</small></span>${icon('chevron', 16)}</button></section>`;
  } catch (e) { return ''; }
}


/* ========== Bauschritt 6: Essen per Foto, Wasser, Einnahmen, anpassendes Kalorienziel (04.12.2026) ========== */
const EN = window.Ernaehrung, FE = window.FotoErkennung, LM = window.Lebensmittel;
const MZ = EN.MAHLZEIT_NAME, MZ_ICON = {frueh: '🍳', mittag: '🍗', abend: '🍝', snack: '🍎'};
const ES = {tag: null, essen: [], wasser: [], gewicht: [], einnahme: [], einlog: [], eigene: [], warte: [], einst: {}, kz: null, fav: [], zuletzt: {},
  schluessel: '', modell: '', erklaert: false, blut: null, nichtWerten: null, offen: {}, v: null, ofModus: null, suche: '', mzWahl: null, arbeitet: false, limitBis: 0, undo: null};
const ESSEN_FAECHER = ['essen', 'wasser', 'gewicht', 'einnahme', 'einlog', 'lebensmittel'];
const KAFFEE_IDS = ['kaffee', 'tee', 'kaffee-milch', 'cappuccino', 'latte'];
const eTag = () => EN.ortTag(Date.now());
const kcalT = n => de(Math.round(n), 0);
const bildOk = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

async function ladenEssen(alle) {
  const roh = f => alle.filter(e => e.fach === f).map(e => ({id: e.id, ...e.data}));
  ES.essen = roh('essen'); ES.wasser = roh('wasser'); ES.gewicht = roh('gewicht'); ES.einnahme = roh('einnahme'); ES.einlog = roh('einlog');
  ES.eigene = roh('lebensmittel'); ES.warte = (await G.meta('foto-warte')) || [];
  ES.einst = {fenster: {von: '12:00', bis: '20:00'}, nurEiweiss: false, kaffeeWasser: true, shakeG: 30, shakeKcal: 120, shakeAnzahl: null, kreatin: true, kreatinMenge: '5 g', csvOhneEinnahme: true, ...((await G.meta('essen-einst')) || {})};
  ES.kz = (await G.meta('kcal-ziel')) || null;
  ES.fav = (await G.meta('essen-fav')) || []; ES.zuletzt = (await G.meta('essen-zuletzt')) || {};
  ES.schluessel = (await G.meta('ki-schluessel')) || ''; ES.modell = (await G.meta('ki-modell')) || '';
  ES.erklaert = !!(await G.meta('ki-erklaert')); ES.blut = (await G.meta('blutwerte')) || null; ES.nichtWerten = (await G.meta('woche-nicht-werten')) || null;
  ES.checkinGelesen = (await G.meta('checkin-gelesen')) || null; ES.limitBis = (await G.meta('ki-limit')) || 0; ES.schlFehler = !!(await G.meta('ki-schluessel-fehler'));
  if (ES.nichtWerten && typeof ES.nichtWerten === 'string') ES.nichtWerten = {von: ES.nichtWerten, bis: EN.plusTage(ES.nichtWerten, 6)};
  if (!ES.tag || ES.tag > eTag()) ES.tag = eTag();
  ES.heuteStand = eTag();
  await checkinPruefen();
}
/* Wartende Fotos: eigener Zwischenspeicher (Meta, ohne Verlauf, nicht in der Sicherung) – wird nach der Auswertung wirklich geleert */
async function warteSetzen(l) { ES.warte = l.slice(-20); await G.meta('foto-warte', ES.warte); }
async function warteNeu(d) { const w = {id: neueId(), ...d}; await warteSetzen([...ES.warte, w]); return w; }
async function warteAendern(id, patch) { await warteSetzen(ES.warte.map(w => w.id === id ? {...w, ...patch} : w)); }
async function warteWeg(id) { await warteSetzen(ES.warte.filter(w => w.id !== id)); }

/* ---------- Ziele ---------- */
function eWerte() {
  const tr = EN.trend(ES.gewicht, eTag());
  const letztes = [...ES.gewicht].sort((a, b) => b.ortTag.localeCompare(a.ortTag))[0];
  const w = tr && tr.tage >= 3 ? tr.wert : letztes ? letztes.kg : zahl(S.messung.w) || 88;
  const mess = {w: zahl(S.messung.w), bf: zahl(S.messung.bf)};
  const g = EN.grund(S.profil, w, mess, ES.kz && ES.kz.phase);
  if (ES.kz && g.phase !== ES.kz.phase) { ES.kz.phase = g.phase; ES.kz.phaseSeit = eTag(); kzSichern(); } // Phasenwechsel merken (Abstand + 7 Tage ohne Steigung)
  const kcal = ES.kz && ES.kz.ziel ? ES.kz.ziel : EN.zielAus(g.verbrauch, g);
  const eiweiss = EN.eiweiss(w, g.mager);
  const tg = ES.tag || eTag(), trainingHeute = (tg === eTag() && !!S.lauf) || S.einheitenRoh.some(x => (x.ortTag || datumVon(x.datum)) === tg);
  return {w, g, kcal, eiweiss, tr, wasser: EN.wasser(w, trainingHeute ? Number(S.profil.minuten) || 60 : 0), wasserTraining: EN.wasser(w, Number(S.profil.minuten) || 60), trainingHeute,
    shakes: ES.einst.shakeAnzahl ?? EN.shakes(eiweiss)};
}
const tagEssen = t => ES.essen.filter(e => e.ortTag === t).sort((a, b) => a.datum.localeCompare(b.datum));
function tagWasser(t) { let ml = ES.wasser.filter(x => x.ortTag === t).reduce((s, x) => s + x.ml, 0);
  if (ES.einst.kaffeeWasser) ml += tagEssen(t).filter(e => KAFFEE_IDS.includes(e.lm)).reduce((s, e) => s + (e.gramm || 0), 0);
  return ml; }
async function kzSichern() { await G.meta('kcal-ziel', ES.kz); }
async function kzStart() { // erster Tag mit Daten = Start für den Check-in
  if (ES.kz) return; const v = eWerte();
  ES.kz = {start: eTag(), ziel: v.kcal, verbrauch: v.g.verbrauch, phase: v.g.phase, phaseSeit: null, datum: null, verlauf: [], offen: null}; await kzSichern(); }

/* ---------- Check-in (Sonntag, erster Aufruf, höchstens 1 pro 6 Tage) ---------- */
async function checkinPruefen() {
  if (!ES.kz) return;
  const t = eTag(), seit = ES.kz.datum ? EN.tagNr(t) - EN.tagNr(ES.kz.datum) : 99;
  const wt = (new Date(EN.tagNr(t) * 864e5).getUTCDay() + 6) % 7; // Mo=0 … So=6
  if (seit < 6 || !(wt === 6 || seit >= 8)) return;
  if (ES.kz.offen && ES.kz.offen.tag === t) return;
  const v = eWerte(), essen = new Map(), nurShake = new Map();
  for (const e of ES.essen) { essen.set(e.ortTag, (essen.get(e.ortTag) || 0) + (e.kcal || 0)); if (e.quelle !== 'shake') nurShake.set(e.ortTag, false); else if (!nurShake.has(e.ortTag)) nurShake.set(e.ortTag, true); }
  for (const [tg, nur] of nurShake) if (nur) essen.delete(tg); // nur Shakes eingetragen = kein echter Tag
  const nw = ES.nichtWerten, aus = new Set();
  if (nw && nw.von) for (let n = EN.tagNr(nw.von); n <= EN.tagNr(nw.bis); n++) aus.add(EN.tagVon(n));
  const wocheNicht = [...aus].some(x => x >= EN.plusTage(t, -7) && x < t);
  const c = EN.checkin({heute: t, start: ES.kz.start, essen, gew: ES.gewicht, zielAlt: v.kcal, verbrauchAlt: ES.kz.verbrauch, g: v.g, nichtWerten: wocheNicht, nurEiweiss: ES.einst.nurEiweiss, aus, ab: ES.kz.phaseSeit});
  if (c.status === 'sammeln' || c.status === 'ruht') return;
  ES.kz.datum = t;
  if (c.status === 'neu' || c.status === 'bleibt') {
    ES.kz.verbrauch = c.verbrauch; ES.kz.ziel = c.ziel;
    ES.kz.verlauf = [...(ES.kz.verlauf || []), {tag: t, ziel: c.ziel, verbrauch: c.verbrauch, schnitt: c.schnitt, proWoche: Math.round(c.proWoche * 100) / 100}].slice(-52);
  }
  ES.kz.offen = {...c, tag: t, nr: (ES.kz.verlauf || []).length}; await kzSichern();
}
function checkinKarte() {
  const o = ES.kz && ES.kz.offen; if (!o) return '';
  const v = eWerte();
  if (o.status === 'luecken') return `<section class="e-karte e-checkin"><div class="e-titel">Wochen-Check-in</div><p class="e-text">Ziel bleibt ${kcalT(v.kcal)} Kalorien – es fehlen Tage (${o.essenTage} von 14 mit Essen, ${o.gewTage} Gewichte). Schätzen hilft mehr als weglassen.</p><button class="save-button" data-act="e-checkin-ok">Verstanden</button></section>`;
  if (o.status === 'nichtGewertet') return `<section class="e-karte e-checkin"><div class="e-titel">Wochen-Check-in</div><p class="e-text">Diese Woche wird nicht gewertet – Ziel bleibt ${kcalT(v.kcal)} Kalorien.</p><button class="save-button" data-act="e-checkin-ok">Verstanden</button></section>`;
  const tx = EN.checkinText(o, v.g), pw = o.proWoche;
  return `<section class="e-karte e-checkin"><div class="e-titel">Wochen-Check-in · ${tx.lob}</div>
    <div class="e-drei"><div><b>${kcalT(o.schnitt)}</b><span>im Schnitt gegessen</span></div><div><b>${pw > 0 ? '+' : pw < 0 ? '−' : '±'}${de(Math.abs(pw), 1)} kg</b><span>Gewicht pro Woche</span></div><div><b>${kcalT(o.verbrauch)}</b><span>so viel verbrauchst du</span></div></div>
    <p class="e-text">${tx.grund} ${o.status === 'neu' ? `<b>Neues Ziel: ${kcalT(o.ziel)} Kalorien</b> (${o.diff > 0 ? '+' : '−'}${Math.abs(o.diff)}).` : `<b>Ziel bleibt ${kcalT(o.ziel)} Kalorien.</b>`} Eiweiß bleibt ${v.eiweiss} g.</p>
    <button class="save-button" data-act="e-checkin-ok">Verstanden</button><button class="e-link" data-act="e-hilfe" data-v="checkin">Wie wird das gerechnet?</button></section>`;
}
function sammelnKarte() {
  if (!ES.kz || ES.kz.verlauf && ES.kz.verlauf.length || ES.einst.nurEiweiss) return '';
  const tag = EN.tagNr(eTag()) - EN.tagNr(ES.kz.start) + 1; if (tag > 21) return '';
  return `<p class="e-fuss">Daten sammeln · Tag ${tag} von 21 – danach passt sich dein Kalorienziel jeden Sonntag an. <button class="e-link inline" data-act="e-hilfe" data-v="checkin">Wie?</button></p>`;
}

/* ---------- Reiter Essen ---------- */
function ring(wert, ziel, farbe, gross, klein, ca) {
  const p = ziel > 0 ? Math.min(1, wert / ziel) : 0, ueber = ziel > 0 && wert > ziel * 1.03;
  return `<div class="e-ring" style="--p:${Math.round(p * 360)}deg;--f:${ueber && farbe !== '#3ddc84' ? '#dfb76c' : farbe}"><i>${ca ? '<small>ca.</small>' : ''}<b>${gross}</b><small>${klein}</small></i></div>`;
}
function essenScreen() {
  const t = ES.tag, v = eWerte(), heuteT = t === eTag();
  const liste = tagEssen(t), s = EN.summe(liste), ml = tagWasser(t);
  const datumT = heuteT ? 'Heute' : t === EN.plusTage(eTag(), -1) ? 'Gestern' : datumWt(t);
  const kopfE = `<header class="topbar e-top"><div><h1>Essen</h1></div><div class="e-dnav"><button class="icon-button" data-act="e-tag" data-v="-1" aria-label="Tag zurück">‹</button><span>${datumT}</span><button class="icon-button" data-act="e-tag" data-v="1" aria-label="Tag vor" ${heuteT ? 'disabled' : ''}>›</button><button class="icon-button" data-act="mehr" aria-label="Mehr öffnen">${icon('settings', 20)}</button></div></header>`;
  const hinweise = [];
  if (heuteT && !ES.gewicht.some(g => g.ortTag === t)) hinweise.push(`<button class="notice" data-act="e-gewicht"><span><b>Gewicht heute eintragen</b> · morgens, nach der Toilette</span>${icon('chevron', 16)}</button>`);
  const bereit = ES.warte.filter(w => w.ergebnis), wartend = ES.warte.filter(w => !w.ergebnis);
  if (bereit.length) hinweise.push(`<button class="notice ok" data-act="e-warte-zeigen" data-v="${bereit[0].id}"><span><b>${bereit.length === 1 ? '1 Foto ausgewertet' : bereit.length + ' Fotos ausgewertet'}</b> – bitte kurz bestätigen</span>${icon('chevron', 16)}</button>`);
  if (wartend.length) hinweise.push(`<button class="notice" data-act="e-warte-liste"><span><b>${wartend.length === 1 ? '1 Foto wartet' : wartend.length + ' Fotos warten'}</b> ${ES.limitBis > Date.now() ? `· Tageslimit erreicht, wieder ab ${zeitHM(ES.limitBis)} Uhr` : !navigator.onLine ? '· auf Internet' : !ES.schluessel || ES.schlFehler ? '· Foto-Erkennung prüfen' : warteLaeuft ? '· wird ausgewertet …' : '· antippen zum Auswerten'}</span>${icon('chevron', 16)}</button>`);
  if (heuteT && S.profil.ernaehrung === 'Intervallfasten') { const f = EN.essfenster(ES.einst.fenster, new Date().getHours() * 60 + new Date().getMinutes()); if (f) hinweise.push(`<p class="e-fenster ${f.offen ? 'offen' : ''}">⏱ ${f.text}</p>`); }
  const nurE = ES.einst.nurEiweiss;
  const kcalRest = v.kcal - s.kcal, eRest = v.eiweiss - s.eiweiss;
  const kcalText = kcalRest >= 0 ? `noch ${kcalT(kcalRest)}` : `${kcalT(-kcalRest)} über dem Ziel`;
  const mahl = ['frueh', 'mittag', 'abend', 'snack'].map(m => { const l = liste.filter(e => e.mahlzeit === m); if (!l.length) return '';
    const sm = EN.summe(l), auf = ES.offen[t + m];
    return `<button class="e-mz" data-act="e-mz" data-v="${m}" aria-expanded="${!!auf}"><span>${MZ_ICON[m]} ${MZ[m]}</span><span class="e-mz-w">${nurE ? '' : kcalT(sm.kcal) + ' Kal. · '}${sm.eiweiss} g ${auf ? '▴' : '▾'}</span></button>` +
      (auf ? l.map(e => `<button class="e-eintrag" data-act="e-eintrag" data-v="${e.id}">${bildOk(e.bild) ? `<img src="${bildOk(e.bild)}" alt="">` : '<span class="e-punkt"></span>'}<span><b>${esc(e.name)}</b><small>${esc(e.portion || '')}${e.quelle === 'schaetzung' ? ' · geschätzt' : e.quelle === 'foto' ? ' · per Foto' : ''}</small></span><span class="e-mz-w">${nurE ? '' : kcalT(e.kcal) + ' Kal. · '}${e.eiweiss} g</span></button>`).join('') : ''); }).join('');
  const leerTag = !liste.length && heuteT;
  const ringe = `<section class="e-karte"><div class="e-ringe">
      <div>${ring(s.eiweiss, v.eiweiss, '#3ddc84', s.eiweiss + ' g', 'von ' + v.eiweiss, s.eiweiss > 0)}<b>Eiweiß</b><span>${eRest > 0 ? 'noch ' + eRest + ' g' : 'Ziel erreicht ✓'}</span></div>
      ${nurE ? '' : `<div>${ring(s.kcal, v.kcal, '#c9ccd3', kcalT(s.kcal), 'von ' + kcalT(v.kcal))}<b>Kalorien</b><span class="${kcalRest < -v.kcal * 0.03 ? 'gelb' : ''}">${kcalText}</span></div>`}
    </div>${kcalRest < -v.kcal * 0.03 && !nurE ? `<p class="e-fuss">Ein Tag ändert nichts – der Wochenschnitt zählt.</p>` : ''}
    ${leerTag ? `<p class="e-text e-start">Trag einfach ein, was du isst – nichts muss perfekt sein. Foto genügt. Oder schnell:</p><div class="e-wrap e-mitte">${['kaffee-milch', 'eier2', 'skyr'].map(id => { const x = LM.nachId(id); return `<button class="e-chip" data-act="e-plus" data-v="${id}">+ ${esc(x.n)}</button>`; }).join('')}</div>` : ''}${mahl ? `<div class="e-mzliste">${mahl}</div>` : ''}</section>`;
  const wasserK = `<section class="e-karte"><button class="e-zeile" data-act="e-wasser-liste"><b>Wasser</b><span>${de(ml / 1000, 2)} von ${de(v.wasser / 1000, 2)} l</span></button><div class="e-bar blau"><i style="width:${Math.min(100, ml / v.wasser * 100)}%"></i></div>
    ${ml > 6000 ? `<p class="e-fuss gelb">Mehr als 6 l – mehr als nötig. Nicht mehr als ca. 1 l pro Stunde trinken.</p>` : ''}
    <div class="e-zwei"><button class="load-button" data-act="e-wasser" data-v="250">+ 250 ml</button><button class="load-button" data-act="e-wasser" data-v="500">+ 500 ml</button></div>${v.trainingHeute || !heuteT ? '' : `<p class="e-fuss">An Trainingstagen ${de(v.wasserTraining / 1000, 2)} l.</p>`}</section>`;
  return kopfE + hinweise.join('') + checkinKarte() + ringe + wasserK + einnahmenKarte(t) + sammelnKarte() + `<div class="e-platz"></div>`;
}
function essenNachZeigen(name) {
  let d = $('#essen-dock');
  if (!d) { d = document.createElement('div'); d.id = 'essen-dock'; $('.phone').appendChild(d); }
  const an = name === 'essen';
  d.hidden = !an; toastEl.classList.toggle('ueber-dock', an);
  if (!an) { const u = $('#undo'); if (u) u.classList.remove('show'); }
  d.innerHTML = an ? `<button class="e-foto-btn" data-act="e-foto">📷 Essen fotografieren</button><button class="e-ohne-btn" data-act="e-ohne">Ohne<br>Foto</button>` : '';
  if (an && ES.letzterScreen !== 'essen') wartePruefen(); // nur beim Betreten, nicht bei jedem Neuzeichnen
  if (name !== ES.letzterScreen) toastEl.classList.remove('show'); // alte Meldungen nicht mitnehmen
  ES.letzterScreen = name;
}

/* ---------- Einnahmen ---------- */
function faellig(e, t) {
  if (!e.aktiv) return false;
  if (e.phasen && e.phasen.length && !e.phasen.some(p => p.von && p.bis && t >= p.von && t <= p.bis)) return false;
  const h = e.haeufigkeit || {art: 'taeglich'};
  if (h.art === 'alle' && h.x > 1) { const ab = (e.phasen && e.phasen[0] && e.phasen[0].von) || h.ab || t; return ((EN.tagNr(t) - EN.tagNr(ab)) % h.x + h.x) % h.x === 0; }
  if (h.art === 'wochentage') return (h.tage || []).includes((new Date(EN.tagNr(t) * 864e5).getUTCDay() + 6) % 7);
  return true;
}
const logVon = (id, t) => ES.einlog.find(l => l.einnahme === id && l.ortTag === t);
function einnahmenKarte(t) {
  const v = eWerte(), kreise = [];
  for (let i = 1; i <= Math.max(v.shakes, ...ES.einlog.filter(l => l.ortTag === t && /^shake\d+$/.test(l.einnahme)).map(l => +l.einnahme.slice(5))); i++) kreise.push(['shake' + i, 'Shake ' + i]);
  if (ES.einst.kreatin) kreise.push(['kreatin', 'Kreatin']);
  for (const e of ES.einnahme.filter(x => x.art === 'supplement' && faellig(x, t))) kreise.push([e.id, e.name]);
  const meds = ES.einnahme.filter(x => x.art === 'medikament' && faellig(x, t));
  if (!kreise.length && !meds.length) return '';
  const jetzt = new Date().getHours() * 60 + new Date().getMinutes();
  const medRows = meds.map(m => { const l = logVon(m.id, t), [hh, mm] = String(m.uhrzeit || '').split(':').map(Number), spaet = t === eTag() && !l && m.uhrzeit && jetzt > hh * 60 + (mm || 0);
    return `<button class="e-med" data-act="e-abhaken" data-v="${m.id}" aria-pressed="${!!l}"><span><b>${esc(m.name)}${m.uhrzeit ? ' · ' + esc(m.uhrzeit) + ' Uhr' : ''}</b><small class="${spaet ? 'gelb' : ''}">${l ? 'erledigt ✓' : spaet ? 'noch offen' : esc(m.menge || '')}</small></span><i class="e-kreis ${l ? 'an' : ''} ${spaet ? 'gelb' : ''}">${l ? '✓' : ''}</i></button>`; }).join('');
  return `<section class="e-karte"><div class="e-zeile"><b>Einnahmen heute</b><button class="e-link" data-act="e-einnahmen">Bearbeiten ›</button></div>
    <div class="e-kreise">${kreise.map(([id, n]) => { const l = logVon(id, t); return `<button class="e-kr" data-act="e-abhaken" data-v="${id}" aria-pressed="${!!l}"><i class="e-kreis ${l ? 'an' : ''}">${l ? '✓' : ''}</i><span>${esc(n)}</span></button>`; }).join('')}</div>${medRows ? `<div class="e-meds">${medRows}</div>` : ''}</section>`;
}
async function abhaken(id) {
  const t = ES.tag, l = logVon(id, t);
  if (l) { await G.papierkorb(l.id, true); if (l.essenId) await G.papierkorb(l.essenId, true); }
  else { let essenId = null;
    if (id.startsWith('shake')) { await kzStart(); const ms = eMs(t);
      const e = await G.speichern('essen', {datum: new Date(ms).toISOString(), ortTag: t, tz: new Date().getTimezoneOffset(), mahlzeit: EN.mahlzeitVon(ms), lm: 'shake', name: 'Proteinshake', portion: `1 Shake · ${ES.einst.shakeG} g Eiweiß`, menge: 1, gramm: 330, kcal: ES.einst.shakeKcal, eiweiss: ES.einst.shakeG, kh: 3, fett: 2, quelle: 'shake'});
      essenId = e.id; }
    const lg = await G.speichern('einlog', {ortTag: t, einnahme: id, datum: new Date().toISOString(), essenId});
    await eNeu(); zeige('essen', true);
    const nm = id === 'kreatin' ? 'Kreatin' : (ES.einnahme.find(x => x.id === id) || {}).name || 'Eintrag';
    return rueckgaengig(id.startsWith('shake') ? `${id.replace('shake', 'Shake ')}: +${ES.einst.shakeG} g Eiweiß` : `${esc(nm)} abgehakt`, async () => { await G.papierkorb(lg.id, true); if (essenId) await G.papierkorb(essenId, true); await eNeu(); zeige('essen', true); }); }
  await eNeu(); zeige('essen', true);
}
const eMs = t => t === eTag() ? Date.now() : Date.parse(t + 'T12:00:00');
async function eNeu() { const alle = (await G.alle()).filter(e => !e.geloescht); await ladenEssen(alle); }

function einnahmenSheet() {
  const v = eWerte(), sup = ES.einnahme.filter(x => x.art === 'supplement' && x.aktiv), meds = ES.einnahme.filter(x => x.art === 'medikament' && x.aktiv);
  const medHtml = meds.map(m => { const ph = (m.phasen || []).filter(p => p.von && p.bis);
    const t = eTag(), lauf = ph.find(p => t >= p.von && t <= p.bis);
    const a = ph.length ? ph[0].von : null, b = ph.length ? ph[ph.length - 1].bis : null, span = a && b ? Math.max(1, EN.tagNr(b) - EN.tagNr(a) + 1) : 0;
    const leiste = span ? `<div class="e-tl">${ph.map((p, i) => `<i style="flex:${EN.tagNr(p.bis) - EN.tagNr(p.von) + 1};background:${['#3ddc84', '#9ca8dc', '#dfb76c', '#7c838b'][i % 4]}"></i>`).join('')}</div>
      <div class="e-tl-txt">${ph.map(p => `<span>${esc(p.name || 'Phase')} · bis ${datumKurz(p.bis)}</span>`).join('')}</div>` : '';
    return `<button class="e-plan" data-act="e-med-form" data-v="${m.id}"><span><b>${esc(m.name)}</b><small>${esc(m.menge || '')}${m.uhrzeit ? ' · ' + esc(m.uhrzeit) + ' Uhr' : ''} · ${haeufigT(m.haeufigkeit)}</small></span>${icon('chevron', 16)}</button>${leiste}${lauf ? `<p class="e-fuss">Läuft: ${esc(lauf.name || 'Phase')} · noch ${EN.tagNr(lauf.bis) - EN.tagNr(t)} Tage</p>` : ''}`; }).join('');
  sheet(`<h2>Einnahmen</h2>
    <div class="sec-label">Shakes</div>
    <div class="e-karte"><div class="e-zeile"><span>Pro Tag</span><div class="stepper"><button data-act="e-shake-n" data-v="-1" aria-label="weniger">−</button><strong>${v.shakes}</strong><button data-act="e-shake-n" data-v="1" aria-label="mehr">+</button></div></div>
      <p class="e-fuss">Vorschlag: ${EN.shakes(v.eiweiss)} (bei ${v.eiweiss} g Eiweiß-Ziel). Shakes sind ein Lebensmittel, kein Muss.</p>
      <div class="e-zwei e-shakef"><label class="e-feld"><span>Eiweiß pro Shake (g)</span><input id="e-shake-g" inputmode="numeric" value="${ES.einst.shakeG}"></label><label class="e-feld"><span>Kalorien pro Shake</span><input id="e-shake-k" inputmode="numeric" value="${ES.einst.shakeKcal}"></label></div>
      <p class="e-fuss">Mit Wasser ca. 120 Kal., mit Milch ca. 250.</p><button class="load-button" data-act="e-shake-speichern">Shake-Werte speichern</button></div>
    <div class="sec-label mit-hilfe">Nahrungsergänzung <button class="e-link inline" data-act="e-hilfe" data-v="supps">Was hilft wirklich?</button></div>
    <div class="e-karte"><button class="schalter ${ES.einst.kreatin ? 'an' : ''}" data-act="e-kreatin" aria-pressed="${!!ES.einst.kreatin}"><span>Kreatin (Vorschlag)<small class="block e-klein">${esc(ES.einst.kreatinMenge)} täglich, Zeitpunkt egal</small></span><i></i></button>
      ${sup.map(s => `<div class="e-zeile"><span>${esc(s.name)}<small class="block e-klein">${esc(s.menge || '')}</small></span><button class="e-link" data-act="e-sup-weg" data-v="${s.id}">Entfernen</button></div>`).join('')}
      <button class="e-link" data-act="e-sup-neu">+ Eigene hinzufügen</button></div>
    <div class="sec-label">Eigener Einnahme-Plan</div>
    <div class="e-karte">${medHtml || '<p class="e-fuss">Noch nichts eingetragen.</p>'}
      <div class="e-zeile"><span>Blutwerte-Termin</span><input type="date" id="e-blut" value="${esc(ES.blut || '')}" aria-label="Blutwerte-Termin"></div>
      <button class="load-button" data-act="e-blut-speichern">Termin speichern</button>
      <button class="load-button" data-act="e-med-form">+ Eintrag</button>
      <p class="e-fuss">Nur deine eigenen Angaben – die App schlägt nichts vor. Mengen und Änderungen nur nach ärztlicher Absprache. Geht nie an ChatGPT oder Gemini.</p></div>`);
}
const WT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
function haeufigT(h) { h = h || {art: 'taeglich'}; return h.art === 'alle' ? `alle ${h.x} Tage` : h.art === 'wochentage' ? (h.tage || []).map(i => WT[i]).join(', ') || 'keine Tage' : 'täglich'; }
function medForm(id) {
  const m = id ? ES.einnahme.find(x => x.id === id) : null, h = (m && m.haeufigkeit) || {art: 'taeglich', x: 2, tage: []};
  ES.medEdit = {id: m ? m.id : null, phasen: m && m.phasen ? m.phasen.map(p => ({...p})) : [], h: {...h, tage: [...(h.tage || [])]}};
  medFormZeigen(m);
}
function medFormZeigen(m) {
  const ed = ES.medEdit, w = id => (document.getElementById(id) || {}).value;
  const val = (k, d) => w('e-m-' + k) ?? (m ? m[k] ?? '' : d);
  sheet(`<h2>${ed.id ? 'Eintrag ändern' : 'Neuer Eintrag'}</h2>
    <p class="sheet-sub">Nur deine eigenen Angaben (z. B. vom Arzt). Die App schlägt keine Namen oder Mengen vor. Erinnerungen siehst du nur in der App – für einen Wecker das iPhone nutzen.</p>
    <label class="e-feld"><span>Name</span><input id="e-m-name" value="${esc(val('name', ''))}" placeholder="darf neutral sein, z. B. „Plan morgens“" autocomplete="off" maxlength="40"></label>
    <label class="e-feld"><span>Menge</span><input id="e-m-menge" value="${esc(val('menge', ''))}" placeholder="eigene Angabe mit Einheit" autocomplete="off" maxlength="40"></label>
    <div class="e-feld"><span>Wie oft</span><div class="segments">${[['taeglich', 'täglich'], ['alle', 'alle x Tage'], ['wochentage', 'Wochentage']].map(([k, n]) => `<button data-act="e-m-h" data-v="${k}" class="${ed.h.art === k ? 'active' : ''}">${n}</button>`).join('')}</div></div>
    ${ed.h.art === 'alle' ? `<label class="e-feld"><span>Alle wie viele Tage?</span><input id="e-m-x" inputmode="numeric" value="${ed.h.x || 2}"></label>` : ''}
    ${ed.h.art === 'wochentage' ? `<div class="e-wt">${WT.map((n, i) => `<button data-act="e-m-wt" data-v="${i}" class="${ed.h.tage.includes(i) ? 'active' : ''}">${n}</button>`).join('')}</div>` : ''}
    <label class="e-feld"><span>Uhrzeit (optional)</span><input type="time" id="e-m-uhrzeit" value="${esc(val('uhrzeit', ''))}"></label>
    <div class="sec-label">Phasen (optional)</div>
    ${ed.phasen.map((p, i) => `<div class="e-phase"><input class="e-ph-name" data-ph="${i}" data-k="name" value="${esc(p.name || '')}" placeholder="Name" maxlength="20"><button data-act="e-m-ph-weg" data-v="${i}" aria-label="Phase entfernen">✕</button><label><span>von</span><input type="date" data-ph="${i}" data-k="von" value="${esc(p.von || '')}"></label><label><span>bis</span><input type="date" data-ph="${i}" data-k="bis" value="${esc(p.bis || '')}"></label></div>`).join('')}
    <button class="e-link" data-act="e-m-ph-neu">+ Phase</button>
    <label class="e-feld"><span>Vom Arzt bestätigt am</span><input type="date" id="e-m-arztDatum" value="${esc(val('arztDatum', ''))}"></label>
    <label class="e-feld"><span>Notiz</span><input id="e-m-notiz" value="${esc(val('notiz', ''))}" maxlength="120" autocomplete="off"></label>
    <button class="save-button" data-act="e-m-speichern">Speichern</button>
    ${ed.id ? `<button class="weg-button" data-act="e-m-weg">${icon('trash', 18)}Eintrag entfernen</button>` : ''}`);
}
function medFelderLesen() { for (const inp of sheetEl.querySelectorAll('[data-ph]')) ES.medEdit.phasen[+inp.dataset.ph][inp.dataset.k] = inp.value; }

/* ---------- Foto: Auswerten ---------- */
let fotoInputs = null;
function fotoInput(kamera) {
  if (!fotoInputs) { fotoInputs = {};
    for (const k of ['kamera', 'wahl']) { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.hidden = true; if (k === 'kamera') i.setAttribute('capture', 'environment');
      i.addEventListener('change', () => { const f = i.files[0]; i.value = ''; if (f) fotoGewaehlt(f, k === 'kamera'); }); document.body.appendChild(i); fotoInputs[k] = i; } }
  return fotoInputs[kamera ? 'kamera' : 'wahl'];
}
async function fotoGewaehlt(datei, kamera) {
  sheetZu();
  let bild; try { bild = await FE.verkleinern(datei); } catch (e) { return toast('Das Foto konnte nicht gelesen werden.'); }
  const ms = kamera ? Date.now() : (bild.ms || Date.now()), t = EN.ortTag(ms);
  const mz = ES.mzWahl || EN.mahlzeitVon(ms);
  const w = await warteNeu({datum: new Date(ms).toISOString(), ortTag: t, mahlzeit: kamera ? mz : EN.mahlzeitVon(ms), b64: bild.b64, mime: bild.mime, vorschau: bild.vorschau, alt: !kamera && Date.now() - ms > 3 * 3600e3});
  await kzStart(); await eNeu();
  if (!navigator.onLine) { zeige('essen'); return toast('Kein Internet – das Foto wird ausgewertet, sobald du wieder online bist.'); }
  if (ES.limitBis > Date.now()) { zeige('essen'); return toast(`Tageslimit erreicht – das Foto wartet bis ${zeitHM(ES.limitBis)} Uhr.`); }
  auswertenStart({warteId: w.id});
}
function laNaechste() { // Gemini-Tageslimit springt um Mitternacht Pacific-Zeit zurück
  try { const f = new Intl.DateTimeFormat('en-US', {timeZone: 'America/Los_Angeles', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'}).formatToParts(new Date());
    const h = +f.find(x => x.type === 'hour').value, m = +f.find(x => x.type === 'minute').value;
    return Date.now() + ((24 * 60 - (h * 60 + m)) * 60000); } catch (e) { return Date.now() + 12 * 3600e3; }
}
async function anfrageMitErsatz(o) {
  const modelle = [ES.modell || FE.MODELL, FE.ERSATZ].filter((m, i, a) => a.indexOf(m) === i);
  let letzter;
  for (const m of modelle) {
    for (let versuch = 0; versuch < 3; versuch++) {
      try { const r = await FE.anfrage({...o, schluessel: ES.schluessel, modell: m}); return {...r, modell: m}; }
      catch (e) { letzter = e;
        if (e.art === 'server' && versuch < 2) { await new Promise(r => setTimeout(r, 2500)); continue; }
        if (e.art === 'minute' && versuch < 1) { if (ES.v) { ES.v.hinweis = 'Kurz warten – zu viele Fotos in einer Minute …'; fotoZeichnen(); } await new Promise(r => setTimeout(r, 60000)); if (o.signal && o.signal.aborted) throw new FE.FotoFehler('abbruch'); continue; }
        if (e.art === 'minute') letzter = new FE.FotoFehler('tag', e.message); // wieder 429 nach Wartezeit = Kontingent leer
        break; }
    }
    if (!['tag', 'modell'].includes(letzter.art)) break;
  }
  throw letzter;
}
async function auswertenStart(o) {
  const w = o.warteId ? ES.warte.find(x => x.id === o.warteId) : null;
  const ac = new AbortController();
  ES.mzWahl = null;
  ES.v = {status: 'warten', warteId: o.warteId || null, text: o.text || '', bild: w ? 'data:' + w.mime + ';base64,' + w.b64 : null, ortTag: w ? w.ortTag : (o.ortTag || eTag()), datum: w ? w.datum : new Date().toISOString(),
    mahlzeit: w ? w.mahlzeit : (ES.mzWahl || EN.mahlzeitVon(Date.now())), alt: w && w.alt, ac, start: Date.now(), faktor: 'alles', teile: [], hinweis: ''};
  zeige('foto');
  const lang = setTimeout(() => { if (ES.v && ES.v.status === 'warten' && ES.v.ac === ac) { ES.v.lang = true; fotoZeichnen(); } }, 20000);
  try {
    const r = await anfrageMitErsatz({bild: w ? {b64: w.b64, mime: w.mime} : null, text: o.text, kontext: {mahlzeit: MZ[ES.v.mahlzeit], ernaehrung: S.profil.ernaehrung}, signal: ac.signal});
    clearTimeout(lang); if (!ES.v || ES.v.ac !== ac) return;
    ergebnisZeigen(FE.pruefen(r.daten), r);
  } catch (e) {
    clearTimeout(lang); if (!ES.v || ES.v.ac !== ac) return;
    fehlerZeigen(e);
  }
}
function ergebnisZeigen(p, r) {
  const v = ES.v; v.roh = r.roh; v.modell = r.modell;
  if (!p.ok) { v.status = 'fehler'; v.fehler = 'lesen'; return fotoZeichnen(); }
  if (!p.istEssen) { v.status = 'fehler'; v.fehler = 'keinEssen'; return fotoZeichnen(); }
  if (FE.nurWasser(p)) { v.status = 'wasser'; v.ml = FE.wasserMl(p.teile[0]) || 250; return fotoZeichnen(); }
  v.status = 'vorschau'; v.teile = p.teile; v.basis = p.teile.map(t => ({...t})); v.rueckfrage = p.rueckfrage; v.warnungen = p.warnungen; v.teller = p.tellerAnzahl;
  if (v.warteId) warteAendern(v.warteId, {ergebnis: {teile: p.teile, rueckfrage: p.rueckfrage, roh: r.roh, modell: r.modell}});
  fotoZeichnen();
}
function fehlerZeigen(e) {
  const v = ES.v;
  if (e.art === 'abbruch') return;
  if (e.art === 'schluessel') { ES.schlFehler = true; G.meta('ki-schluessel-fehler', true); const wid = v.warteId; ES.v = null; zeige('essen'); return einrichtungSheet(); }
  if (e.art === 'tag') { ES.limitBis = laNaechste(); G.meta('ki-limit', ES.limitBis); }
  v.status = 'fehler'; v.fehler = e.art; fotoZeichnen();
}
const FEHLER_TEXT = {netz: ['Kein Internet', 'Das Foto wartet und wird ausgewertet, sobald du wieder online bist.'], zeit: ['Dauert zu lange', 'Google antwortet gerade nicht. Das Foto wartet und wird später ausgewertet.'],
  server: ['Google ist gerade überlastet', 'Das Foto wartet und wird später ausgewertet.'], tag: ['Tageslimit erreicht', 'Für heute ist die kostenlose Auswertung aufgebraucht.'],
  minute: ['Zu viele Fotos auf einmal', 'Bitte in einer Minute nochmal versuchen.'], modell: ['Modell nicht gefunden', 'Unter Mehr → Foto-Erkennung den Modellnamen prüfen.'],
  format: ['Antwort nicht lesbar', 'Bitte nochmal versuchen oder beschreiben.'], lesen: ['Antwort nicht lesbar', 'Bitte nochmal versuchen oder beschreiben.'],
  keinEssen: ['Kein Essen erkannt', 'Auf dem Foto ist kein Essen zu sehen. Nochmal fotografieren oder beschreiben.']};
function fotoScreen() {
  const v = ES.v; if (!v) return '';
  const mzKnopf = `<button class="e-mzsel" data-act="e-v-mz">${MZ[v.mahlzeit]} · ${v.ortTag === eTag() ? 'heute' : datumWt(v.ortTag)} ${v.datum ? '· ' + zeitHM(Date.parse(v.datum)) : ''} ▾</button>`;
  const stern = v.status === 'vorschau' ? `<button class="e-stern ${v.fav ? 'an' : ''}" data-act="e-v-fav" aria-label="Als Favorit merken" aria-pressed="${!!v.fav}">${v.fav ? '★' : '☆'}</button>` : '<span class="e-vplatz"></span>';
  const kopfV = (links, act) => `<div class="e-vkopf"><button class="zurueck-btn" data-act="${act}">‹ ${links}</button>${mzKnopf}${stern}</div>`;
  const bild = v.bild ? `<img class="e-vbild" src="${v.bild}" alt="Dein Foto">` : v.text ? `<p class="e-vtext">„${esc(v.text)}“</p>` : '';
  if (v.status === 'warten') return kopfV('Abbrechen', 'e-v-abbrechen') + `<div class="e-vwarte">${bild}<div class="e-spin"></div><b>Wird ausgewertet …</b><span>${v.hinweis || 'meist 3–8 Sekunden'}</span></div>` +
    (v.lang ? `<section class="e-karte"><p class="e-text">Dauert länger als sonst.</p><div class="e-zwei">${v.warteId && !v.zurueck ? `<button class="load-button" data-act="e-v-spaeter">Später auswerten</button>` : ''}<button class="load-button" data-act="e-v-schaetzen">Schätzen</button></div></section>` : '');
  if (v.status === 'fehler') { const [t, x] = FEHLER_TEXT[v.fehler] || ['Das hat nicht geklappt', 'Bitte nochmal versuchen.'];
    const wartet = ['netz', 'zeit', 'server', 'tag'].includes(v.fehler) && v.warteId;
    return kopfV(wartet ? 'Zurück' : 'Verwerfen', wartet ? 'e-v-spaeter' : 'e-v-verwerfen') + bild + `<section class="e-karte"><div class="e-titel">${t}</div><p class="e-text">${x}${v.fehler === 'tag' ? ` Wieder ab ca. ${zeitHM(ES.limitBis)} Uhr.` : ''}</p>
      <div class="e-zwei">${wartet ? `<button class="load-button" data-act="e-v-spaeter">Später auswerten</button>` : v.fehler === 'keinEssen' && v.bild ? `<button class="load-button" data-act="e-v-neu">Neues Foto</button>` : `<button class="load-button" data-act="e-v-nochmal">Nochmal</button>`}<button class="load-button" data-act="e-v-schaetzen">Schätzen</button></div>
      ${v.fehler === 'keinEssen' || v.fehler === 'lesen' ? `<button class="e-link" data-act="e-beschreiben">Stattdessen beschreiben</button>` : ''}</section>`; }
  if (v.status === 'wasser') return kopfV('Verwerfen', 'e-v-verwerfen') + bild + `<section class="e-karte"><div class="e-titel">Wasser erkannt</div><p class="e-text">Zum Wasser zählen?</p><div class="stepper e-mitte"><button data-act="e-v-ml" data-v="-50">−</button><strong>${v.ml} ml</strong><button data-act="e-v-ml" data-v="50">+</button></div><button class="save-button" data-act="e-v-wasser">Zum Wasser zählen</button></section>`;
  const s = EN.summe(v.teile), nurE = ES.einst.nurEiweiss;
  const rf = v.rueckfrage ? `<section class="e-karte e-rf"><div class="e-titel">Kurze Frage</div><p class="e-text">${esc(v.rueckfrage.frage)}</p><div class="e-wrap">${v.rueckfrage.antworten.map((a, i) => `<button class="load-button" data-act="e-v-rf" data-v="${i}">${esc(a)}</button>`).join('')}</div></section>` : '';
  const teller = v.teller > 1 ? `<p class="e-fuss gelb">Mehrere Teller erkannt – gewertet wurde der vordere. Falsch? Unten „Etwas dazu sagen“, z. B. „meiner ist der linke“.</p>` : '';
  const alt = v.alt ? `<p class="e-fuss gelb">Foto ist älter als 3 Stunden – Mahlzeit und Tag oben prüfen.</p>` : '';
  const gross = v.teile.some(t => t.pruefen) || s.kcal > 2500 ? `<p class="e-fuss gelb">Ungewöhnlich viel – bitte kurz prüfen.</p>` : '';
  return kopfV('Verwerfen', 'e-v-verwerfen') + bild + rf + teller + alt + gross +
    `<section class="e-karte e-teile">${v.teile.map((t, i) => `<button class="e-teil" data-act="e-v-teil" data-v="${i}"><span><b>${esc(t.name)}</b><small>${esc(t.menge || (t.gramm ? 'ca. ' + t.gramm + ' g' : ''))}${t.sicher === 'niedrig' ? ' · <span class="gelb">unsicher – antippen zum Prüfen</span>' : ''}</small></span><span class="e-mz-w">${nurE ? '' : kcalT(t.kcal) + ' Kal.<br>'}<b class="gruen">${t.eiweiss} g Eiweiß</b></span>${icon('chevron', 16)}</button>`).join('')}
      <button class="e-teil e-hinzu" data-act="e-v-hinzu">+ Teil hinzufügen</button>
      <div class="e-teil e-summe"><span><b>Zusammen</b><small>Kohlenhydrate ${s.kh} g · Fett ${s.fett} g</small></span><span class="e-mz-w">${nurE ? '' : '<b>' + kcalT(s.kcal) + ' Kal.</b><br>'}<b class="gruen">ca. ${s.eiweiss} g Eiweiß</b></span></div></section>
    <div class="e-frage">Wie viel hast du gegessen?</div>
    <div class="e-seg4">${[['haelfte', 'Hälfte'], ['dreiviertel', '¾'], ['alles', 'Alles'], ['mehr', 'Mehr']].map(([k, n]) => `<button data-act="e-v-faktor" data-v="${k}" class="${v.faktor === k ? 'active' : ''}" aria-pressed="${v.faktor === k}">${n}</button>`).join('')}</div>
    <div class="e-sagen"><input id="e-v-sagen" placeholder="🎤 Etwas dazu sagen" maxlength="160" autocomplete="off" enterkeyhint="send"><button class="load-button" data-act="e-v-sagen">Neu schätzen</button></div>
    <p class="e-fuss">Z. B. „mit Sahnesoße“ oder „nur halbe Portion“. Ungefähr reicht – die App gleicht das über die Wochen aus. Grob geschätzt, kein medizinischer Rat.</p>
    <div class="e-vfuss"><button class="save-button e-stimmt" data-act="e-v-ok">Stimmt so</button></div>`;
}
function fotoZeichnen() { if (S.screen === 'foto') zeige('foto', true); }
function faktorAnwenden() { const v = ES.v, f = FE.FAKTOR[v.faktor] || 1; v.teile = v.basis.map(t => t.fest ? {...t} : FE.mal(t, f)); }
async function korrektur(text) {
  const v = ES.v; const vorher = JSON.stringify({teile: v.teile.map(({fest, ...x}) => x)});
  v.zurueck = {teile: v.teile, basis: v.basis, faktor: v.faktor, rueckfrage: v.rueckfrage};
  v.status = 'warten'; v.hinweis = 'Schätzung wird angepasst …'; const ac = new AbortController(); v.ac = ac; v.lang = false; fotoZeichnen();
  try { const r = await anfrageMitErsatz({korrektur: text, vorher, bild: null, kontext: {mahlzeit: MZ[v.mahlzeit], ernaehrung: S.profil.ernaehrung}, signal: ac.signal});
    if (!ES.v || ES.v.ac !== ac) return; v.faktor = 'alles'; v.rueckfrage = null; v.zurueck = null; ergebnisZeigen(FE.pruefen(r.daten), r); }
  catch (e) { if (!ES.v || ES.v.ac !== ac) return; if (e.art === 'abbruch') return; Object.assign(v, v.zurueck || {}); v.zurueck = null; v.status = 'vorschau'; v.hinweis = ''; fotoZeichnen(); toast(FEHLER_TEXT[e.art] ? FEHLER_TEXT[e.art][0] + ' – Schätzung bleibt.' : 'Hat nicht geklappt – Schätzung bleibt.'); }
}
async function fotoSpeichern() {
  const v = ES.v; if (!v || v.speichert) return; v.speichert = true;
  const gruppe = neueId(), ids = [], vorschau = v.warteId ? (ES.warte.find(x => x.id === v.warteId) || {}).vorschau || null : null;
  if (v.warteId) await warteWeg(v.warteId);
  for (const [i, t] of v.teile.entries()) {
    const e = await G.speichern('essen', {datum: v.datum, ortTag: v.ortTag, tz: new Date().getTimezoneOffset(), mahlzeit: v.mahlzeit, gruppe, lm: t.lm || null, name: t.name, portion: t.menge || (t.gramm ? 'ca. ' + t.gramm + ' g' : ''),
      menge: 1, gramm: t.gramm, kcal: t.kcal, eiweiss: t.eiweiss, kh: t.kh, fett: t.fett, quelle: t.quelle || (v.bild ? 'foto' : 'text'), bild: i === 0 ? vorschau : null,
      modell: v.modell || null, promptVersion: FE.PROMPT_VERSION, roh: i === 0 ? (v.roh || '').slice(0, 2000) : undefined});
    ids.push(e.id);
  }
  if (v.fav) await favMahlzeit(v);
  ES.v = null; ES.tag = v.ortTag; await kzStart(); await eNeu(); zeige('essen');
  rueckgaengig(`${v.teile.length === 1 ? esc(v.teile[0].name) : MZ[v.mahlzeit]} eingetragen`, async () => { for (const id of ids) await G.papierkorb(id, true); await eNeu(); zeige('essen', true); });
}
async function favMahlzeit(v) { // ganze Foto-Mahlzeit als eigenes Lebensmittel merken
  const s = EN.summe(v.teile);
  const e = await G.speichern('lebensmittel', {name: v.teile.map(t => t.name).join(', ').slice(0, 60), portion: '1 Portion', gramm: v.teile.reduce((a, t) => a + (t.gramm || 0), 0), kcal: s.kcal, eiweiss: s.eiweiss, kh: s.kh, fett: s.fett});
  ES.fav = [...new Set([...ES.fav, e.id])]; await G.meta('essen-fav', ES.fav);
}
let warteLaeuft = false;
async function wartePruefen() { // wartende Fotos still auswerten, wenn möglich
  if (warteLaeuft || !ES.schluessel || ES.schlFehler || !navigator.onLine || ES.limitBis > Date.now() || (ES.warteSperreBis || 0) > Date.now()) return;
  const offen = ES.warte.filter(w => !w.ergebnis && !(ES.v && ES.v.warteId === w.id)); if (!offen.length) return;
  warteLaeuft = true;
  try { for (const w of offen) {
    try { const r = await anfrageMitErsatz({bild: {b64: w.b64, mime: w.mime}, kontext: {mahlzeit: MZ[w.mahlzeit], ernaehrung: S.profil.ernaehrung}});
      const p = FE.pruefen(r.daten);
      await warteAendern(w.id, {ergebnis: p.ok ? {teile: p.istEssen ? p.teile : [], keinEssen: !p.istEssen, rueckfrage: p.rueckfrage, roh: r.roh, modell: r.modell} : {fehler: 'lesen'}});
    } catch (e) { if (e.art === 'tag') { ES.limitBis = laNaechste(); await G.meta('ki-limit', ES.limitBis); break; }
      if (e.art === 'schluessel') { ES.schlFehler = true; await G.meta('ki-schluessel-fehler', true); break; }
      ES.warteSperreBis = Date.now() + 5 * 60000; break; } // Netz/Server/Minute: frühestens in 5 Min wieder
  } } finally { warteLaeuft = false; await eNeu(); if (S.screen === 'essen' && sheetEl.hidden) zeige('essen', true); }
}
function warteZeigen(id) {
  const w = ES.warte.find(x => x.id === id); if (!w || !w.ergebnis) return;
  const er = w.ergebnis;
  ES.v = {status: 'vorschau', warteId: w.id, bild: 'data:' + w.mime + ';base64,' + w.b64, ortTag: w.ortTag, datum: w.datum, mahlzeit: w.mahlzeit, alt: w.alt, faktor: 'alles',
    teile: (er.teile || []).map(t => ({...t})), basis: (er.teile || []).map(t => ({...t})), teller: 1, rueckfrage: er.rueckfrage, roh: er.roh, modell: er.modell, ac: new AbortController()};
  if (er.keinEssen || er.fehler || !ES.v.teile.length) { ES.v.status = 'fehler'; ES.v.fehler = er.keinEssen ? 'keinEssen' : 'lesen'; }
  zeige('foto');
}

/* ---------- Rückgängig-Leiste ---------- */
let undoTimer;
function rueckgaengig(text, fn) {
  let el = $('#undo'); if (!el) { el = document.createElement('div'); el.id = 'undo'; el.className = 'e-undo'; $('.phone').appendChild(el); }
  ES.undo = fn; el.innerHTML = `<span>${text}</span><button data-act="e-undo">Rückgängig</button>`; el.classList.add('show');
  clearTimeout(undoTimer); undoTimer = setTimeout(() => { el.classList.remove('show'); ES.undo = null; }, 5000);
}

/* ---------- Ohne Foto ---------- */
function eintragWerte(x, menge, inGramm) { // Listen-/Eigenes Lebensmittel × Menge
  const r = v => Math.round((v || 0) * menge), g = x.g || x.gramm;
  return {name: x.n || x.name, portion: inGramm && g ? `${Math.round(g * menge)} g` : menge === 1 ? (x.p || x.portion || '') : `${de(menge, 2)} × ${x.p || x.portion || 'Portion'}`, gramm: r(x.g || x.gramm), kcal: r(x.kcal), eiweiss: r(x.e ?? x.eiweiss), kh: r(x.kh), fett: r(x.f ?? x.fett)};
}
const eigenAlsLm = e => ({id: e.id, n: e.name, p: e.portion, g: e.gramm, kcal: e.kcal, e: e.eiweiss, kh: e.kh, f: e.fett, eigen: true});
function lmFinden(id) { const x = LM.nachId(id); if (x) return x; const e = ES.eigene.find(z => z.id === id); return e ? eigenAlsLm(e) : null; }
async function lmEintragen(id, menge, quelle) {
  const x = lmFinden(id); if (!x) return;
  const z0 = ES.zuletzt[id], w = {...eintragWerte(x, menge, z0 && z0.gramm), lm: id, quelle: quelle || (x.eigen ? 'eigen' : id.startsWith('s-') ? 'schaetzung' : 'liste')};
  ES.zuletzt[id] = {menge, gramm: !!(z0 && z0.gramm), ms: Date.now()}; await G.meta('essen-zuletzt', ES.zuletzt);
  if (ES.ofModus && ES.v) { // in die Foto-Vorschau
    const t = {name: w.name, menge: w.portion, gramm: w.gramm, kcal: w.kcal, eiweiss: w.eiweiss, kh: w.kh, fett: w.fett, sicher: 'hoch', lm: id, quelle: w.quelle};
    t.fest = true; // selbst gewählte Menge – wird von Hälfte/¾/Mehr nicht verändert
    if (ES.ofModus.art === 'ersetzen') ES.v.basis[ES.ofModus.i] = t; else ES.v.basis.push(t);
    faktorAnwenden(); ES.ofModus = null; sheetZu(); return zeige('foto', true);
  }
  const t = ES.tag, ms = eMs(t), mz = ES.mzWahl || EN.mahlzeitVon(ms);
  const e = await G.speichern('essen', {datum: new Date(ms).toISOString(), ortTag: t, tz: new Date().getTimezoneOffset(), mahlzeit: mz, menge, ...w}); ES.mzWahl = null;
  await kzStart(); await eNeu(); sheetZu(); zeige('essen', true);
  rueckgaengig(`${esc(w.name)} eingetragen`, async () => { await G.papierkorb(e.id, true); await eNeu(); zeige('essen', true); });
}
function lmZeile(x) { const z = ES.zuletzt[x.id], m = z ? z.menge : 1, w = eintragWerte(x, m, z && z.gramm);
  return `<div class="e-lm"><button class="e-lm-text" data-act="e-lm" data-v="${x.id}"><b>${ES.fav.includes(x.id) ? '★ ' : ''}${esc(w.name)}</b><small>${esc(w.portion)}</small></button><span class="e-mz-w">${ES.einst.nurEiweiss ? '' : kcalT(w.kcal) + ' Kal.<br>'}<b class="gruen">${w.eiweiss} g Eiweiß</b></span><button class="e-plus" data-act="e-plus" data-v="${x.id}" aria-label="${esc(w.name)} sofort eintragen">+</button></div>`; }
function ohneListeHtml() {
  const q = ES.suche.trim(), veg = S.profil.ernaehrung === 'Vegetarisch';
  if (q) { const l = [...ES.eigene.map(eigenAlsLm).filter(x => x.n.toLowerCase().includes(q.toLowerCase())), ...LM.suche(q, {veg})];
    return l.length ? l.slice(0, 40).map(lmZeile).join('') : `<p class="e-fuss">Nichts gefunden. ${navigator.onLine && ES.schluessel && !ES.ofModus ? '<button class="e-link inline" data-act="e-beschreiben">Beschreiben</button> oder' : ''} <button class="e-link inline" data-act="e-zahlen">Nur Zahlen</button>.</p>`; }
  const zuletzt = Object.entries(ES.zuletzt).sort((a, b) => b[1].ms - a[1].ms).map(([id]) => lmFinden(id)).filter(Boolean).slice(0, 8);
  const favs = ES.fav.map(lmFinden).filter(x => x && !zuletzt.includes(x));
  return (ES.ofModus && ES.ofModus.art === 'ersetzen' ? `<div class="e-zwei"><button class="load-button" data-act="e-zahlen">Nur Zahlen</button></div>` : `<div class="sec-label">Schätzen (Restaurant, Hotel) – geht ohne Internet</div>
    <div class="e-wrap">${LM.SCHAETZ.map(x => `<button class="e-chip" data-act="e-plus" data-v="${x.id}">${esc(x.n)}</button>`).join('')}</div>
    <div class="e-zwei"><button class="load-button" data-act="e-zahlen">Nur Zahlen</button><button class="load-button" data-act="e-eigen-neu">+ Eigenes</button></div>`) +
    (zuletzt.length ? `<div class="sec-label">Zuletzt</div>${zuletzt.map(lmZeile).join('')}` : '') + (favs.length ? `<div class="sec-label">Favoriten</div>${favs.map(lmZeile).join('')}` : '') +
    `<div class="sec-label">Alle Lebensmittel</div>${LM.suche('', {veg}).map(lmZeile).join('')}`;
}
function ohneSheet(modus, mz) {
  ES.ofModus = modus || null; ES.suche = ''; if (!modus) ES.mzWahl = mz || null;
  const t = ES.tag, mzNow = ES.mzWahl || EN.mahlzeitVon(eMs(t)), online = navigator.onLine && ES.schluessel;
  const gestern = tagEssen(EN.plusTage(t, -1)).filter(e => e.mahlzeit === mzNow && e.quelle !== 'shake');
  sheet(`<h2>${modus ? (modus.art === 'ersetzen' ? `${esc((ES.v.teile[modus.i] || {}).name || 'Teil')} ersetzen durch …` : 'Teil hinzufügen') : 'Ohne Foto'}</h2>
    ${modus ? '' : `<div class="e-chips">${['frueh', 'mittag', 'abend', 'snack'].map(m => `<button data-act="e-mzwahl" data-v="${m}" class="${mzNow === m ? 'active' : ''}">${MZ[m]}</button>`).join('')}</div>
    <div class="e-kacheln"><button data-act="e-beschreiben" ${online ? '' : 'disabled'}><span>🎤</span>Beschreiben<small>${online ? 'die App rechnet' : 'braucht Internet'}</small></button>
      <button data-act="e-foto-wahl" ${ES.schluessel ? '' : 'disabled'}><span>🖼</span>Aus Fotos<small>Foto von vorhin</small></button>
      <button data-act="e-gestern" ${gestern.length ? '' : 'disabled'}><span>↺</span>Wie gestern<small>${gestern.length ? MZ[mzNow] + ' · ' + kcalT(EN.summe(gestern).kcal) + ' Kal.' : 'gestern kein ' + MZ[mzNow]}</small></button></div>`}
    <input class="e-suche" id="e-suche" type="search" placeholder="🔍 Lebensmittel suchen" autocomplete="off" enterkeyhint="search">
    <div id="e-ohne-liste">${ohneListeHtml()}</div>`);
  const s = $('#e-suche'); if (s) s.addEventListener('input', () => { ES.suche = s.value; $('#e-ohne-liste').innerHTML = ohneListeHtml(); });
}
function mengeSheet(id) {
  const x = lmFinden(id); if (!x) return;
  const z = ES.zuletzt[id]; ES.mg = {id, art: z && z.gramm && x.g ? 'g' : 'p', menge: z ? z.menge : 1};
  mengeZeigen();
}
function mengeZeigen() {
  const x = lmFinden(ES.mg.id), m = ES.mg, w = eintragWerte(x, m.menge, m.art === 'g'), gramm = Math.round((x.g || 0) * m.menge);
  sheet(`<h2>${esc(x.n)} <button class="e-stern ${ES.fav.includes(x.id) ? 'an' : ''}" data-act="e-fav" data-v="${x.id}" aria-label="Favorit">${ES.fav.includes(x.id) ? '★' : '☆'}</button></h2>
    ${x.g ? `<div class="segments e-tog"><button data-act="e-mg-art" data-v="p" class="${m.art === 'p' ? 'active' : ''}">Portion</button><button data-act="e-mg-art" data-v="g" class="${m.art === 'g' ? 'active' : ''}">Gramm</button></div>` : ''}
    <p class="sheet-sub e-mitte">1 Portion = ${esc(x.p)}${x.g && !String(x.p).includes(x.g + ' g') ? ` (${x.g} g)` : ''}</p>
    <div class="stepper e-gross"><button data-act="e-mg" data-v="-1" aria-label="weniger">−</button><strong>${m.art === 'g' ? gramm + ' g' : de(m.menge, 2)}</strong><button data-act="e-mg" data-v="1" aria-label="mehr">+</button></div>
    ${m.art === 'g' ? `<label class="e-feld"><span>Gramm eintippen</span><input id="e-mg-g" inputmode="numeric" value="${gramm}"></label>` : ''}
    <p class="e-mitte e-gross-t">${ES.einst.nurEiweiss ? '' : kcalT(w.kcal) + ' Kalorien · '}<b class="gruen">${w.eiweiss} g Eiweiß</b></p><p class="e-fuss e-mitte">Kohlenhydrate ${w.kh} g · Fett ${w.fett} g</p>
    <button class="save-button" data-act="e-mg-ok">${ES.ofModus ? (ES.ofModus.art === 'ersetzen' ? 'Ersetzen' : 'Hinzufügen') : 'Eintragen'}</button>`);
  const gi = $('#e-mg-g'); if (gi) gi.addEventListener('change', () => { const g = zahl(gi.value); if (g > 0 && x.g) { ES.mg.menge = g / x.g; mengeZeigen(); } });
}
function zahlenSheet() {
  sheet(`<h2>Nur Zahlen</h2><p class="sheet-sub">Z. B. von der Speisekarte oder Verpackung.</p>
    <label class="e-feld"><span>Was? (optional)</span><input id="e-z-name" placeholder="z. B. Abendessen Restaurant" maxlength="50" autocomplete="off"></label>
    <label class="e-feld"><span>Kalorien</span><input id="e-z-kcal" inputmode="numeric"></label>
    <label class="e-feld"><span>Eiweiß (g)</span><input id="e-z-e" inputmode="numeric"></label>
    <button class="save-button" data-act="e-z-ok">Eintragen</button>`);
}
function eigenSheet() {
  sheet(`<h2>Eigenes Lebensmittel</h2><p class="sheet-sub">Werte z. B. von der Verpackung. Wird als Favorit gemerkt.</p>
    <label class="e-feld"><span>Name</span><input id="e-l-name" maxlength="50" autocomplete="off"></label>
    <label class="e-feld"><span>Portion</span><input id="e-l-p" placeholder="z. B. 1 Becher" maxlength="30" autocomplete="off"></label>
    <label class="e-feld"><span>Gramm pro Portion (optional)</span><input id="e-l-g" inputmode="numeric"></label>
    <label class="e-feld"><span>Kalorien pro Portion</span><input id="e-l-kcal" inputmode="numeric"></label>
    <label class="e-feld"><span>Eiweiß pro Portion (g)</span><input id="e-l-e" inputmode="numeric"></label>
    <label class="e-feld"><span>Kohlenhydrate / Fett (optional)</span><span class="e-felder"><input id="e-l-kh" inputmode="numeric" aria-label="Kohlenhydrate"> g · <input id="e-l-f" inputmode="numeric" aria-label="Fett"> g</span></label>
    <button class="save-button" data-act="e-l-ok">Speichern und eintragen</button>`);
}
function beschreibenSheet() {
  sheet(`<h2>Beschreiben</h2><p class="sheet-sub">Sag einfach, was du gegessen hast – Diktier-Taste auf der Tastatur. Die App rechnet.</p>
    <textarea id="e-b-text" class="e-area" rows="3" maxlength="300" placeholder="z. B. zwei Eier, eine Scheibe Vollkornbrot, Kaffee mit Milch"></textarea>
    <button class="save-button" data-act="e-b-ok">Ausrechnen</button>`);
  setTimeout(() => { const a = $('#e-b-text'); if (a) a.focus(); }, 250);
}
function eintragSheet(id) {
  const e = ES.essen.find(x => x.id === id); if (!e) return; ES.ed = {id, f: 1, mz: e.mahlzeit};
  eintragZeigen();
}
function eintragZeigen() {
  const e = ES.essen.find(x => x.id === ES.ed.id), f = ES.ed.f, r = v => Math.round((v || 0) * f);
  sheet(`<h2>${esc(e.name)}</h2><p class="sheet-sub">${esc(e.portion || '')} · ${MZ[e.mahlzeit]} · ${zeitHM(Date.parse(e.datum))} Uhr${e.quelle === 'foto' ? ' · per Foto' : ''}</p>
    ${bildOk(e.bild) ? `<img class="e-ebild" src="${bildOk(e.bild)}" alt="">` : ''}
    <div class="e-frage">Menge ändern</div><div class="e-seg4">${[[0.5, 'Hälfte'], [0.75, '¾'], [1, 'Alles'], [1.25, 'Mehr']].map(([k, n]) => `<button data-act="e-ed-f" data-v="${k}" class="${f === k ? 'active' : ''}">${n}</button>`).join('')}</div>
    <p class="e-mitte e-gross-t">${kcalT(r(e.kcal))} Kalorien · <b class="gruen">${r(e.eiweiss)} g Eiweiß</b></p>
    <div class="e-chips">${['frueh', 'mittag', 'abend', 'snack'].map(m => `<button data-act="e-ed-mz" data-v="${m}" class="${ES.ed.mz === m ? 'active' : ''}">${MZ[m]}</button>`).join('')}</div>
    <button class="save-button" data-act="e-ed-ok">Speichern</button>
    <button class="weg-button" data-act="e-ed-weg">${icon('trash', 18)}Entfernen</button>`);
}
function gewichtSheet() {
  const l = [...ES.gewicht].sort((a, b) => b.ortTag.localeCompare(a.ortTag))[0], vorschlag = l ? l.kg : zahl(S.messung.w);
  sheet(`<h2>Gewicht heute</h2><p class="sheet-sub">Morgens, nach der Toilette, vor dem Essen – dann sind die Werte vergleichbar. Die App rechnet mit dem Trend, nicht mit dem Tageswert.</p>
    <label class="e-feld"><span>Gewicht</span><span><input id="e-g-kg" inputmode="decimal" value="${String(vorschlag).replace('.', ',')}" aria-label="Gewicht in kg"> kg</span></label>
    <button class="save-button" data-act="e-g-ok">Speichern</button>`);
  setTimeout(() => { const i = $('#e-g-kg'); if (i) { i.focus(); i.select(); } }, 250);
}
function wasserSheet() {
  const l = ES.wasser.filter(x => x.ortTag === ES.tag).sort((a, b) => a.datum.localeCompare(b.datum));
  const kaffee = ES.einst.kaffeeWasser ? tagEssen(ES.tag).filter(e => KAFFEE_IDS.includes(e.lm)) : [];
  sheet(`<h2>Wasser ${ES.tag === eTag() ? 'heute' : datumWt(ES.tag)}</h2>
    ${l.length ? l.map(x => `<div class="e-zeile"><span>${zeitHM(Date.parse(x.datum))} Uhr · ${x.ml} ml</span><button class="e-link" data-act="e-wasser-weg" data-v="${x.id}">Entfernen</button></div>`).join('') : '<p class="e-fuss">Noch nichts eingetragen.</p>'}
    ${kaffee.length ? `<p class="e-fuss">Dazu ${kaffee.reduce((s, e) => s + (e.gramm || 0), 0)} ml Kaffee/Tee (zählt mit, änderbar unter Essen-Einstellungen).</p>` : ''}
    <div class="e-zwei"><button class="load-button" data-act="e-wasser" data-v="250">+ 250 ml</button><button class="load-button" data-act="e-wasser" data-v="500">+ 500 ml</button></div>`);
}

/* ---------- Einrichtung Foto-Erkennung + Einstellungen ---------- */
function einrichtungSheet(ohneFotoAngebot) {
  const k = ES.schlFehler ? '' : ES.schluessel, maske = k ? k.slice(0, 4) + '••••••••' + k.slice(-3) : '';
  sheet(`<h2>Foto-Erkennung</h2>
    ${ohneFotoAngebot ? `<button class="load-button" data-act="e-ohne">Jetzt ohne Foto eintragen</button>` : ''}
    ${k ? '' : `<div class="e-karte"><div class="e-titel">Einmal einrichten (ca. 3 Min)</div><p class="e-fuss">Kostenlos mit deinem Google-Konto (ab 18). Geht auch am Mac – dann dort kopieren und hier einfügen.</p>
      <ol class="e-schritte"><li>„Google AI Studio öffnen“ antippen und mit Google anmelden.</li><li>Auf <b>„Get API key“</b>, dann <b>„Create API key“</b> tippen. Ein <b>neues Projekt ohne Zahlungsdaten</b> wählen – dann bleibt es sicher kostenlos.</li><li>Schlüssel kopieren, zurück in diese App, unten einfügen.</li></ol>
      <a class="load-button" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio öffnen ↗</a></div>`}
    ${ES.schlFehler ? `<p class="notice"><span><b>Dein Schlüssel funktioniert nicht.</b> Bitte in Google AI Studio einen neuen erstellen und hier einfügen.</span></p>` : ''}
    <div class="e-karte"><div class="e-zeile"><b>Dein Schlüssel</b>${k ? '<span class="gruen">Eingerichtet ✓</span>' : ''}</div>
      ${k ? `<p class="e-schl">${esc(maske)}</p><div class="e-zwei"><button class="load-button" data-act="e-k-test">Testen</button><button class="load-button" data-act="e-k-weg">Entfernen</button></div><p class="e-meldung" id="e-k-meldung"></p><button class="save-button" data-act="e-foto">📷 Jetzt Essen fotografieren</button>`
          : `<input id="e-k" class="e-suche" placeholder="Hier einfügen …" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="e-meldung" id="e-k-meldung"></p><button class="save-button" data-act="e-k-ok">Einfügen und testen</button>`}
      <p class="e-fuss">Bleibt nur auf diesem iPhone – nicht in der Sicherung, nie auf GitHub.</p>
      <details class="e-erw"><summary>Erweitert</summary><label class="e-feld"><span>Modell</span><input id="e-k-modell" value="${esc(ES.modell || FE.MODELL)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="e-fuss">Ersatz bei Tageslimit: ${FE.ERSATZ}. Nur ändern, wenn Google ein Modell abschaltet.</p></details></div>
    <p class="e-fuss">Das Foto wird nach der Auswertung in der App gelöscht, nur ein kleines Vorschaubild bleibt. Google nutzt es nicht zum Trainieren (EU-Regel). Körperdaten und Medikamente gehen nie mit.</p>`);
}
function kMeldung(text, gut) { const m = $('#e-k-meldung'); if (m) { m.textContent = text; m.className = 'e-meldung ' + (gut ? 'gruen' : 'rot'); } else toast(text); }
async function schluesselTesten(k) {
  kMeldung('Teste …', true);
  try { const r = await FE.anfrage({schluessel: k, modell: ES.modell || FE.MODELL, text: '1 Apfel', kontext: {mahlzeit: 'Snack'}});
    const p = FE.pruefen(r.daten); if (!p.ok) throw new FE.FotoFehler('format');
    return {ok: true}; }
  catch (e) { if (e.art === 'tag' || e.art === 'minute') return {ok: true, hinweis: 'Schlüssel geht – Limit gerade erreicht.'}; return {ok: false, art: e.art}; }
}
const TEST_FEHLER = {schluessel: 'Schlüssel ungültig – bitte nochmal kopieren.', netz: 'Kein Internet.', modell: 'Modell nicht gefunden – Modellname prüfen.', server: 'Google ist gerade überlastet – später testen.', zeit: 'Keine Antwort – später testen.', format: 'Antwort unklar – später nochmal testen.'};
function essenEinstSheet() {
  const v = eWerte(), ein = ES.einst, hat = ES.einnahme.some(x => x.art === 'medikament' && x.aktiv);
  const nw = ES.nichtWerten, wocheNicht = !!(nw && nw.bis >= eTag());
  sheet(`<h2>Essen-Einstellungen</h2>
    <div class="sec-label">Deine Ziele</div><div class="e-karte">
      <div class="e-zeile"><span>Kalorien</span><b>${kcalT(v.kcal)}</b></div><p class="e-fuss">${ES.kz && ES.kz.verlauf && ES.kz.verlauf.length ? `Angepasst beim Check-in am ${datumKurz(ES.kz.datum)} (Verbrauch ca. ${kcalT(ES.kz.verbrauch)}).` : `Start: Verbrauch ca. ${kcalT(v.g.verbrauch)} (Grundumsatz × Training) ${v.g.tempoKcal < 0 ? '−' : '+'} ${Math.abs(v.g.tempoKcal)} für ${de(Math.abs(EN.TEMPO[v.g.phase] * 100), 2)} % Gewicht pro Woche.`} Phase: ${v.g.phaseName}.</p>
      <div class="e-zeile"><span>Eiweiß</span><b>${v.eiweiss} g</b></div><p class="e-fuss">1,8 g pro kg Körpergewicht – bei viel Körperfett zählt die fettfreie Masse.</p>
      <div class="e-zeile"><span>Wasser</span><b>${de(v.wasser / 1000, 2)} l</b></div><p class="e-fuss">35 ml pro kg, an Trainingstagen + 0,6 l pro Stunde Training.</p></div>
    <button class="schalter ${ein.nurEiweiss ? 'an' : ''}" data-act="e-einst" data-v="nurEiweiss" aria-pressed="${!!ein.nurEiweiss}"><span>Nur Eiweiß zählen<small class="block e-klein">Kalorien ausgeblendet, Check-in ruht</small></span><i></i></button>
    <button class="schalter ${ein.kaffeeWasser ? 'an' : ''}" data-act="e-einst" data-v="kaffeeWasser" aria-pressed="${!!ein.kaffeeWasser}"><span>Kaffee und Tee zählen als Wasser</span><i></i></button>
    <button class="schalter ${wocheNicht ? 'an' : ''}" data-act="e-nicht-werten" aria-pressed="${!!wocheNicht}"><span>Diese Woche nicht werten<small class="block e-klein">${wocheNicht ? `bis ${datumKurz(nw.bis)} – ` : ''}z. B. Urlaub oder krank – Ziel bleibt, die Tage zählen nicht mit</small></span><i></i></button>
    ${S.profil.ernaehrung === 'Intervallfasten' ? `<div class="e-karte"><div class="e-zeile"><span>Essfenster</span><span class="e-felder"><input type="time" id="e-f-von" value="${esc(ein.fenster.von)}" aria-label="von"> – <input type="time" id="e-f-bis" value="${esc(ein.fenster.bis)}" aria-label="bis"></span></div><button class="load-button" data-act="e-f-ok">Essfenster speichern</button></div>` : ''}
    <button class="schalter ${ein.csvOhneEinnahme ? 'an' : ''}" data-act="e-einst" data-v="csvOhneEinnahme" aria-pressed="${!!ein.csvOhneEinnahme}"><span>Einnahme-Plan nicht in die CSV</span><i></i></button>
    ${hat ? `<button class="weg-button" data-act="e-plan-weg">${icon('trash', 18)}Einnahme-Plan entfernen</button>` : ''}`);
}
const E_HILFE = {
  checkin: ['Wie passt sich das Ziel an?', 'Jeden Sonntag vergleicht die App, was du gegessen hast, mit deinem Gewichts-Trend der letzten Wochen. Daraus ergibt sich, wie viel du wirklich verbrauchst. Das neue Ziel = Verbrauch minus (oder plus) dein Tempo. Es ändert sich höchstens um 150 Kalorien pro Woche. Gleichbleibende Schätzfehler (z. B. Fotos schätzen immer etwas zu wenig) gleichen sich so aus – schwankende nicht. Darum: lieber grob schätzen als weglassen. Der erste Check-in kommt nach 21 Tagen.'],
  supps: ['Was hilft wirklich?', '<b>Gut belegt:</b> Kreatin 3–5 g täglich (Zeitpunkt egal; bei Nierenerkrankung vorher ärztlich klären), Eiweißpulver (= ein Lebensmittel wie ein Shake), Koffein vor dem Training (ca. 3–6 mg pro kg, höchstens ca. 400 mg am Tag, nicht spät am Tag).<br><br><b>Nur bei Mangel – ärztlich prüfen lassen:</b> Vitamin D, Eisen. B12 bei veganer Ernährung immer.<br><br><b>Kaum belegt:</b> z. B. BCAA, Fatburner.<br><br>Keine medizinische Empfehlung.']
};

/* ---------- Heute + Fortschritt ---------- */
function essenKarte() {
  try { const t = eTag(), v = eWerte(), s = EN.summe(tagEssen(t)), ml = tagWasser(t);
    return `<button class="placeholder-card live" data-act="tab" data-v="essen"><span class="placeholder-icon tone-2">${icon('food')}</span><span><strong>Eiweiß ${s.eiweiss}/${v.eiweiss} g${ES.einst.nurEiweiss ? '' : ` · Kalorien ${kcalT(s.kcal)}/${kcalT(v.kcal)}`}</strong><small>Wasser ${de(ml / 1000, 2)}/${de(v.wasser / 1000, 2)} l${s.kcal ? '' : ' · Essen per Foto eintragen'}</small></span>${icon('chevron', 18)}</button>`;
  } catch (e) { console.error(e); return ''; }
}
function essenHinweise() {
  const h = [];
  try { if (ES.kz && ES.kz.offen) h.push(`<button class="notice ok" data-act="tab" data-v="essen"><span><b>Dein Wochen-Check-in ist da.</b> Antippen zum Ansehen.</span>${icon('chevron', 16)}</button>`);
    if (ES.blut) { const d = EN.tagNr(ES.blut) - EN.tagNr(eTag()); if (d >= 0 && d <= 3) h.push(`<button class="notice" data-act="e-einnahmen"><span><b>Blutwerte-Termin ${d === 0 ? 'heute' : d === 1 ? 'morgen' : 'am ' + datumWt(ES.blut)}.</b></span>${icon('chevron', 16)}</button>`); }
  } catch (e) { console.error(e); }
  return h.join('');
}
function gewichtHtml() {
  if (ES.gewicht.length < 2) return '';
  const t = eTag(), tr = EN.trend(ES.gewicht, t), von = EN.plusTage(t, -55), vl = tr.verlauf.filter(x => x.ortTag >= von);
  if (vl.length < 2) return '';
  const ws = vl.flatMap(x => [x.wert, x.roh].filter(y => y > 0)), lo = Math.min(...ws) - 0.3, hi = Math.max(...ws) + 0.3;
  const X = i => 8 + i / (vl.length - 1) * 284, Y = w => 8 + (hi - w) / (hi - lo) * 84;
  const linie = vl.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x.wert).toFixed(1)}`).join(' ');
  const punkte = vl.map((x, i) => x.roh ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(x.roh).toFixed(1)}" r="2.2" fill="#5d646d"/>` : '').join('');
  const pw = tr.proWoche;
  return `<div class="sec-label">Körpergewicht</div><section class="f-karte e-gew"><div class="e-zeile"><b>${de(tr.wert, 1)} kg <small class="e-klein">Trend</small></b><span>${pw === null ? 'Trend nach ca. 2 Wochen' : (pw > 0.05 ? '+' : pw < -0.05 ? '−' : '±') + de(Math.abs(pw), 1) + ' kg pro Woche'}</span></div>
    <svg viewBox="0 0 300 100" class="e-svg" role="img" aria-label="Gewichtsverlauf"><text x="296" y="12" text-anchor="end" class="e-ax">${de(hi - 0.3, 1)} kg</text><text x="296" y="96" text-anchor="end" class="e-ax">${de(lo + 0.3, 1)} kg</text><text x="8" y="96" class="e-ax">${datumKurz(vl[0].ortTag)}</text><path d="${linie}" fill="none" stroke="#3ddc84" stroke-width="2.5" stroke-linecap="round"/>${punkte}</svg>
    <p class="f-fuss">Grüne Linie = Trend (Wasserschwankungen geglättet), Punkte = deine Tageswerte. Letzte 8 Wochen.</p></section>`;
}

/* ---------- Aktionen ---------- */
const SPERRE = new Set(['e-abhaken', 'e-wasser', 'e-gestern', 'e-l-ok', 'e-z-ok', 'e-plus', 'e-mg-ok', 'e-v-wasser', 'e-g-ok', 'e-ed-ok', 'e-ed-weg', 'e-s-ok', 'e-m-speichern', 'e-plan-weg-ok']);
async function essenAkt(act, v, b) {
  if (SPERRE.has(act)) { if (ES.arbeitet) return; ES.arbeitet = true; try { return await essenAktIntern(act, v, b); } finally { ES.arbeitet = false; } }
  return essenAktIntern(act, v, b);
}
async function essenAktIntern(act, v, b) {
  switch (act) {
    case 'e-tag': { const n = EN.plusTage(ES.tag, Number(v)); if (n > eTag()) return; ES.tag = n; return zeige('essen'); }
    case 'e-mz': ES.offen[ES.tag + v] = !ES.offen[ES.tag + v]; return zeige('essen', true);
    case 'e-foto': if (!ES.schluessel || ES.schlFehler) return einrichtungSheet(true);
      if (!ES.erklaert) return sheet(`<h2>Bevor es losgeht</h2><p class="sheet-text">Das Foto geht zur Auswertung an Google (Gemini). In der App wird es danach gelöscht, nur ein kleines Vorschaubild bleibt. Google nutzt es nicht zum Trainieren (EU-Regel). Körperdaten und Medikamente gehen nie mit.</p><button class="save-button" data-act="e-erklaert">Verstanden – Foto machen</button>`);
      ES.mzWahl = null; return fotoInput(true).click();
    case 'e-erklaert': ES.erklaert = true; await G.meta('ki-erklaert', true); sheetZu(); ES.mzWahl = null; return fotoInput(true).click();
    case 'e-foto-wahl': if (!ES.schluessel) return einrichtungSheet(true); return fotoInput(false).click();
    case 'e-ohne': return ohneSheet();
    case 'e-mzwahl': ES.mzWahl = v; for (const x of sheetEl.querySelectorAll('[data-act="e-mzwahl"]')) x.classList.toggle('active', x.dataset.v === v); return;
    case 'e-plus': { const z = ES.zuletzt[v]; return lmEintragen(v, z ? z.menge : 1); }
    case 'e-lm': return mengeSheet(v);
    case 'e-mg-art': ES.mg.art = v; return mengeZeigen();
    case 'e-mg': { const x = lmFinden(ES.mg.id), d = Number(v);
      if (ES.mg.art === 'g' && x.g) { const g = Math.max(10, Math.round(x.g * ES.mg.menge / 10) * 10 + d * 10); ES.mg.menge = g / x.g; }
      else ES.mg.menge = Math.max(0.5, Math.round((ES.mg.menge + d * 0.5) * 2) / 2);
      return mengeZeigen(); }
    case 'e-mg-ok': { const gi = $('#e-mg-g'), x = lmFinden(ES.mg.id); if (gi && x.g) { const g = zahl(gi.value); if (g > 0) ES.mg.menge = g / x.g; }
      ES.zuletzt[ES.mg.id] = {menge: ES.mg.menge, gramm: ES.mg.art === 'g', ms: Date.now()}; return lmEintragen(ES.mg.id, ES.mg.menge); }
    case 'e-fav': ES.fav = ES.fav.includes(v) ? ES.fav.filter(x => x !== v) : [...ES.fav, v]; await G.meta('essen-fav', ES.fav); return mengeZeigen();
    case 'e-gestern': { const t = ES.tag, mz = ES.mzWahl || EN.mahlzeitVon(eMs(t)), l = tagEssen(EN.plusTage(t, -1)).filter(e => e.mahlzeit === mz && e.quelle !== 'shake'), ids = [];
      for (const e of l) { const {id, ...d} = e; const n = await G.speichern('essen', {...d, datum: new Date(eMs(t)).toISOString(), ortTag: t, mahlzeit: mz, gruppe: null, bild: d.bild || null, roh: undefined}); ids.push(n.id); }
      await kzStart(); await eNeu(); sheetZu(); zeige('essen', true);
      return rueckgaengig(`${MZ[mz]} wie gestern eingetragen`, async () => { for (const id of ids) await G.papierkorb(id, true); await eNeu(); zeige('essen', true); }); }
    case 'e-zahlen': return zahlenSheet();
    case 'e-z-ok': { const kcal = zahl($('#e-z-kcal').value), e = zahl($('#e-z-e').value) || 0;
      if (!(kcal >= 0 && kcal <= 5000) || !(e >= 0 && e <= 300) || !(kcal > 0 || e > 0)) return toast('Bitte Kalorien (bis 5.000) und/oder Eiweiß eintragen.');
      const t = ES.tag, ms = eMs(t), w = {name: ($('#e-z-name').value || '').trim().slice(0, 50) || 'Eigene Angabe', portion: '', gramm: 0, kcal: Math.round(kcal || 0), eiweiss: Math.round(e), kh: 0, fett: 0};
      if (ES.ofModus && ES.v) { const nt = {...w, menge: '', sicher: 'hoch', quelle: 'schnell', fest: true}; if (ES.ofModus.art === 'ersetzen') ES.v.basis[ES.ofModus.i] = nt; else ES.v.basis.push(nt); faktorAnwenden(); ES.ofModus = null; sheetZu(); return zeige('foto', true); }
      const n = await G.speichern('essen', {datum: new Date(ms).toISOString(), ortTag: t, tz: new Date().getTimezoneOffset(), mahlzeit: ES.mzWahl || EN.mahlzeitVon(ms), lm: null, menge: 1, quelle: 'schnell', ...w});
      await kzStart(); await eNeu(); sheetZu(); zeige('essen', true);
      return rueckgaengig('Eingetragen', async () => { await G.papierkorb(n.id, true); await eNeu(); zeige('essen', true); }); }
    case 'e-eigen-neu': return eigenSheet();
    case 'e-l-ok': { const n = ($('#e-l-name').value || '').trim(), kcal = zahl($('#e-l-kcal').value), e = zahl($('#e-l-e').value);
      if (!n || !(kcal >= 0 && kcal <= 5000) || !(e >= 0 && e <= 300)) return toast('Bitte Name, Kalorien und Eiweiß eintragen.');
      const neu = await G.speichern('lebensmittel', {name: n.slice(0, 50), portion: ($('#e-l-p').value || '1 Portion').trim().slice(0, 30), gramm: zahl($('#e-l-g').value) || 0, kcal: Math.round(kcal), eiweiss: Math.round(e), kh: Math.round(zahl($('#e-l-kh').value) || 0), fett: Math.round(zahl($('#e-l-f').value) || 0)});
      ES.fav = [...ES.fav, neu.id]; await G.meta('essen-fav', ES.fav); await eNeu(); return lmEintragen(neu.id, 1, 'eigen'); }
    case 'e-beschreiben': if (!ES.schluessel) return einrichtungSheet(true); if (!navigator.onLine) return toast('Beschreiben braucht Internet – bitte schätzen.'); return beschreibenSheet();
    case 'e-b-ok': { const tx = ($('#e-b-text').value || '').trim(); if (tx.length < 3) return toast('Bitte kurz beschreiben, was du gegessen hast.'); sheetZu(); await kzStart(); return auswertenStart({text: tx, ortTag: ES.tag}); }
    case 'e-eintrag': return eintragSheet(v);
    case 'e-ed-f': ES.ed.f = Number(v); return eintragZeigen();
    case 'e-ed-mz': ES.ed.mz = v; return eintragZeigen();
    case 'e-ed-ok': { const e = ES.essen.find(x => x.id === ES.ed.id), f = ES.ed.f, r = x => Math.round((x || 0) * f), {id, ...d} = e;
      await G.speichern('essen', {...d, mahlzeit: ES.ed.mz, kcal: r(d.kcal), eiweiss: r(d.eiweiss), kh: r(d.kh), fett: r(d.fett), gramm: r(d.gramm), portion: f === 1 ? d.portion : `${de(f, 2)} × ${d.portion || 'Portion'}`}, id);
      await eNeu(); sheetZu(); return zeige('essen', true); }
    case 'e-ed-weg': { const id = ES.ed.id, l = ES.einlog.find(x => x.essenId === id); await G.papierkorb(id, true); if (l) await G.papierkorb(l.id, true); await eNeu(); sheetZu(); zeige('essen', true);
      return rueckgaengig(`${esc((ES.essen.find(x => x.id === id) || {}).name || 'Eintrag')} entfernt`, async () => { await G.papierkorb(id, false); if (l) await G.papierkorb(l.id, false); await eNeu(); zeige('essen', true); }); }
    case 'e-undo': { const fn = ES.undo; ES.undo = null; const el = $('#undo'); if (el) el.classList.remove('show'); if (fn) await fn(); return; }
    case 'e-wasser': { const n = await G.speichern('wasser', {ortTag: ES.tag, ml: Number(v), datum: new Date(eMs(ES.tag)).toISOString(), tz: new Date().getTimezoneOffset()}); await kzStart(); await eNeu();
      if (!sheetEl.hidden) wasserSheet(); zeige('essen', true);
      return rueckgaengig(`+${v} ml Wasser`, async () => { await G.papierkorb(n.id, true); await eNeu(); if (!sheetEl.hidden) wasserSheet(); zeige('essen', true); }); }
    case 'e-wasser-liste': return wasserSheet();
    case 'e-wasser-weg': await G.papierkorb(v, true); await eNeu(); wasserSheet(); return zeige('essen', true);
    case 'e-gewicht': return gewichtSheet();
    case 'e-g-ok': { const kg = zahl($('#e-g-kg').value); if (!(kg >= 35 && kg <= 250)) return toast('Bitte ein Gewicht zwischen 35 und 250 kg eintragen.');
      const t = eTag(), alt = ES.gewicht.find(g => g.ortTag === t);
      await G.speichern('gewicht', {ortTag: t, kg: Math.round(kg * 10) / 10, datum: new Date().toISOString(), tz: new Date().getTimezoneOffset()}, alt ? alt.id : undefined);
      await kzStart(); await eNeu();
      if (ES.kz && !(ES.kz.verlauf && ES.kz.verlauf.length)) { const v2 = eWerte(); ES.kz.ziel = EN.zielAus(v2.g.verbrauch, v2.g); ES.kz.verbrauch = v2.g.verbrauch; await kzSichern(); } // vor dem 1. Check-in: Startziel mit echtem Gewicht
      F_CACHE = null; sheetZu(); zeige(S.screen === 'essen' ? 'essen' : S.screen, true); return toast('Gewicht gespeichert.'); }
    case 'e-abhaken': return abhaken(v);
    case 'e-einnahmen': return einnahmenSheet();
    case 'e-shake-n': { const n = Math.max(0, Math.min(4, eWerte().shakes + Number(v))); ES.einst.shakeAnzahl = n; await G.meta('essen-einst', ES.einst); einnahmenSheet(); return zeige(S.screen, true); }
    case 'e-shake-speichern': { const g = zahl($('#e-shake-g').value), k = zahl($('#e-shake-k').value); if (!(g > 0 && g <= 80 && k > 0 && k <= 800)) return toast('Bitte Eiweiß (bis 80 g) und Kalorien (bis 800) eintragen.');
      ES.einst.shakeG = Math.round(g); ES.einst.shakeKcal = Math.round(k); await G.meta('essen-einst', ES.einst); toast('Gespeichert.'); return einnahmenSheet(); }
    case 'e-kreatin': ES.einst.kreatin = !ES.einst.kreatin; await G.meta('essen-einst', ES.einst); einnahmenSheet(); return zeige(S.screen, true);
    case 'e-sup-neu': return sheet(`<h2>Nahrungsergänzung</h2><p class="sheet-sub">Was du selbst nimmst – die App bewertet es nicht.</p><label class="e-feld"><span>Name</span><input id="e-s-name" maxlength="30" autocomplete="off"></label><label class="e-feld"><span>Menge (optional)</span><input id="e-s-menge" maxlength="30" autocomplete="off"></label><button class="save-button" data-act="e-s-ok">Hinzufügen</button>`);
    case 'e-s-ok': { const n = ($('#e-s-name').value || '').trim(); if (!n) return toast('Bitte einen Namen eintragen.');
      await G.speichern('einnahme', {art: 'supplement', name: n.slice(0, 30), menge: ($('#e-s-menge').value || '').trim().slice(0, 30), haeufigkeit: {art: 'taeglich'}, aktiv: true}); await eNeu(); einnahmenSheet(); return zeige(S.screen, true); }
    case 'e-sup-weg': await G.papierkorb(v, true); await eNeu(); einnahmenSheet(); return zeige(S.screen, true);
    case 'e-blut-speichern': ES.blut = $('#e-blut').value || null; await G.meta('blutwerte', ES.blut); return toast(ES.blut ? 'Termin gespeichert – 3 Tage vorher erscheint ein Hinweis auf Heute.' : 'Termin entfernt.');
    case 'e-med-form': return medForm(v);
    case 'e-m-h': medFelderLesen(); ES.medEdit.h.art = v; return medFormZeigen(ES.medEdit.id ? ES.einnahme.find(x => x.id === ES.medEdit.id) : null);
    case 'e-m-wt': { medFelderLesen(); const i = Number(v), l = ES.medEdit.h.tage; ES.medEdit.h.tage = l.includes(i) ? l.filter(x => x !== i) : [...l, i].sort(); return medFormZeigen(ES.medEdit.id ? ES.einnahme.find(x => x.id === ES.medEdit.id) : null); }
    case 'e-m-ph-neu': medFelderLesen(); ES.medEdit.phasen.push({name: 'Phase ' + (ES.medEdit.phasen.length + 1), von: '', bis: ''}); return medFormZeigen(ES.medEdit.id ? ES.einnahme.find(x => x.id === ES.medEdit.id) : null);
    case 'e-m-ph-weg': medFelderLesen(); ES.medEdit.phasen.splice(Number(v), 1); return medFormZeigen(ES.medEdit.id ? ES.einnahme.find(x => x.id === ES.medEdit.id) : null);
    case 'e-m-speichern': { medFelderLesen(); const val = k => ($('#e-m-' + k) || {}).value || '', name = val('name').trim();
      if (!name) return toast('Bitte einen Namen eintragen (darf neutral sein).');
      const ph = ES.medEdit.phasen.filter(p => p.von || p.bis);
      if (ph.some(p => !p.von || !p.bis || p.bis < p.von)) return toast('Bei jeder Phase bitte „von“ und „bis“ eintragen (bis nach von).');
      const h = {...ES.medEdit.h}; if (h.art === 'alle') { h.x = Math.max(2, Math.min(60, Math.round(zahl(val('x')) || 2))); h.ab = h.ab || eTag(); }
      if (h.art === 'wochentage' && !h.tage.length) return toast('Bitte mindestens einen Wochentag wählen.');
      await G.speichern('einnahme', {art: 'medikament', name: name.slice(0, 40), menge: val('menge').trim().slice(0, 40), haeufigkeit: h, uhrzeit: val('uhrzeit'), phasen: ph.sort((a, b) => a.von.localeCompare(b.von)), arztDatum: val('arztDatum'), notiz: val('notiz').trim().slice(0, 120), aktiv: true}, ES.medEdit.id || undefined);
      ES.medEdit = null; await eNeu(); einnahmenSheet(); return zeige(S.screen, true); }
    case 'e-m-weg': await G.papierkorb(ES.medEdit.id, true); ES.medEdit = null; await eNeu(); einnahmenSheet(); zeige(S.screen, true); return toast('Entfernt (im Papierkorb).');
    case 'e-checkin-ok': ES.kz.offen = null; await kzSichern(); return zeige(S.screen, true);
    case 'e-hilfe': { const [t, x] = E_HILFE[v] || ['', '']; return sheet(`<h2>${t}</h2><p class="sheet-text">${x}</p><button class="load-button" data-act="sheet-zu">Verstanden</button>`); }
    case 'e-warte-zeigen': return warteZeigen(v);
    case 'e-warte-liste': { const l = ES.warte.filter(w => !w.ergebnis);
      if (ES.schlFehler) return einrichtungSheet();
      if (navigator.onLine && ES.schluessel && !(ES.limitBis > Date.now()) && l[0]) return auswertenStart({warteId: l[0].id});
      return sheet(`<h2>Wartende Fotos</h2><p class="sheet-sub">${!ES.schluessel ? 'Erst die Foto-Erkennung einrichten.' : !navigator.onLine ? 'Werden ausgewertet, sobald du wieder online bist.' : `Tageslimit – wieder ab ${zeitHM(ES.limitBis)} Uhr.`}</p>
        ${l.map(w => `<div class="e-zeile"><span><img class="e-mini" src="${bildOk(w.vorschau)}" alt=""> ${MZ[w.mahlzeit]} · ${datumWt(w.ortTag)}</span><button class="e-link" data-act="e-warte-weg" data-v="${w.id}">Verwerfen</button></div>`).join('')}
        ${!ES.schluessel ? '<button class="save-button" data-act="e-einrichtung">Foto-Erkennung einrichten</button>' : ''}`); }
    case 'e-warte-weg': await warteWeg(v); await eNeu(); sheetZu(); return zeige('essen', true);
    // Foto-Vorschau
    case 'e-v-abbrechen': if (ES.v) ES.v.ac.abort();
      if (ES.v && ES.v.zurueck) { Object.assign(ES.v, ES.v.zurueck, {zurueck: null, status: 'vorschau', hinweis: ''}); return zeige('foto', true); }
      return fotoSpaeterOderWeg(true);
    case 'e-v-spaeter': if (ES.v) ES.v.ac.abort(); ES.v = null; zeige('essen'); return toast('Das Foto wartet und wird später ausgewertet.');
    case 'e-v-verwerfen': if (ES.v) { ES.v.ac.abort(); if (ES.v.warteId) await warteWeg(ES.v.warteId); } ES.v = null; await eNeu(); return zeige('essen');
    case 'e-v-neu': if (ES.v) { ES.v.ac.abort(); if (ES.v.warteId) await warteWeg(ES.v.warteId); } ES.v = null; zeige('essen'); return fotoInput(true).click();
    case 'e-v-nochmal': { const w = ES.v && ES.v.warteId; const tx = ES.v && ES.v.text; if (w) return auswertenStart({warteId: w}); if (tx) return auswertenStart({text: tx, ortTag: ES.v.ortTag}); return; }
    case 'e-v-schaetzen': { const mz = ES.v ? ES.v.mahlzeit : null; if (ES.v) { ES.v.ac.abort(); if (ES.v.warteId) await warteWeg(ES.v.warteId); ES.tag = ES.v.ortTag; } ES.v = null; await eNeu(); zeige('essen'); return ohneSheet(null, mz); }
    case 'e-v-faktor': ES.v.faktor = v; faktorAnwenden(); return zeige('foto', true);
    case 'e-v-teil': return teilSheet(Number(v));
    case 'e-v-hinzu': return ohneSheet({art: 'hinzu'});
    case 'e-v-rf': { const a = ES.v.rueckfrage.antworten[Number(v)]; return korrektur(`Antwort auf die Frage „${ES.v.rueckfrage.frage}“: ${a}`); }
    case 'e-v-sagen': { const tx = ($('#e-v-sagen').value || '').trim(); if (tx.length < 2) return toast('Bitte kurz sagen, was anders ist.'); if (!navigator.onLine) return toast('Dafür braucht es Internet.'); return korrektur(tx); }
    case 'e-v-ok': return fotoSpeichern();
    case 'e-v-fav': ES.v.fav = !ES.v.fav; if (ES.v.fav) toast('Wird beim Speichern als Favorit gemerkt.'); return zeige('foto', true);
    case 'e-v-mz': return sheet(`<h2>Mahlzeit und Tag</h2><div class="e-chips">${['frueh', 'mittag', 'abend', 'snack'].map(m => `<button data-act="e-v-mz-w" data-v="${m}" class="${ES.v.mahlzeit === m ? 'active' : ''}">${MZ[m]}</button>`).join('')}</div>
      <div class="sec-label">Tag</div><div class="e-chips">${[0, -1, -2].map(d => { const t = EN.plusTage(eTag(), d); return `<button data-act="e-v-tag-w" data-v="${t}" class="${ES.v.ortTag === t ? 'active' : ''}">${d === 0 ? 'Heute' : d === -1 ? 'Gestern' : datumWt(t)}</button>`; }).join('')}</div>
      <button class="save-button" data-act="sheet-zu">Fertig</button>`);
    case 'e-v-mz-w': ES.v.mahlzeit = v; for (const x of sheetEl.querySelectorAll('[data-act="e-v-mz-w"]')) x.classList.toggle('active', x.dataset.v === v); return zeige('foto', true);
    case 'e-v-tag-w': ES.v.ortTag = v; if (v !== EN.ortTag(Date.parse(ES.v.datum))) ES.v.datum = new Date(Date.parse(v + 'T12:00:00')).toISOString(); ES.v.alt = false; for (const x of sheetEl.querySelectorAll('[data-act="e-v-tag-w"]')) x.classList.toggle('active', x.dataset.v === v); return zeige('foto', true);
    case 'e-v-ml': ES.v.ml = Math.max(50, Math.min(3000, ES.v.ml + Number(v))); return zeige('foto', true);
    case 'e-v-wasser': { const v2 = ES.v; await G.speichern('wasser', {ortTag: v2.ortTag, ml: v2.ml, datum: v2.datum, tz: new Date().getTimezoneOffset()}); if (v2.warteId) await warteWeg(v2.warteId); ES.v = null; await eNeu(); zeige('essen'); return toast(`+${v2.ml} ml Wasser`); }
    case 'e-t-art': ES.tl.art = v; return teilZeigen();
    case 'e-t-g': { const t = ES.v.teile[ES.tl.i]; const g = Math.max(5, (ES.tl.g || t.gramm || 100) + Number(v) * (ES.tl.art === 'g' ? 10 : Math.max(10, Math.round((t.gramm || 100) * 0.25 / 5) * 5))); ES.tl.g = g; return teilZeigen(); }
    case 'e-t-ok': { const gi = $('#e-t-gi'); if (gi) { const g = zahl(gi.value); if (g > 0) ES.tl.g = g; }
      const i = ES.tl.i; if (ES.tl.g) ES.v.basis[i] = {...FE.aufGramm(ES.v.basis[i], ES.tl.g), fest: true}; faktorAnwenden(); sheetZu(); return zeige('foto', true); }
    case 'e-t-weg': { const i = ES.tl.i; ES.v.basis.splice(i, 1); faktorAnwenden(); sheetZu(); if (!ES.v.basis.length) { ES.v.status = 'fehler'; ES.v.fehler = 'keinEssen'; } return zeige('foto', true); }
    case 'e-t-ersetzen': return ohneSheet({art: 'ersetzen', i: ES.tl.i});
    // Einrichtung, Einstellungen
    case 'e-einrichtung': return einrichtungSheet();
    case 'e-k-ok': { const k = ($('#e-k').value || '').trim(), m = ($('#e-k-modell').value || '').trim();
      if (k.length < 20 || /\s/.test(k)) return kMeldung('Das sieht nicht nach einem Schlüssel aus – bitte nochmal kopieren.');
      if (m && m !== FE.MODELL) { ES.modell = m; await G.meta('ki-modell', m); }
      const r = await schluesselTesten(k); if (!r.ok) return kMeldung(TEST_FEHLER[r.art] || 'Test fehlgeschlagen.');
      ES.schluessel = k; ES.schlFehler = false; ES.warteSperreBis = 0; await G.meta('ki-schluessel', k); await G.meta('ki-schluessel-fehler', false); einrichtungSheet(); kMeldung(r.hinweis || 'Eingerichtet ✓ – du kannst jetzt Essen fotografieren.', true); wartePruefen(); return; }
    case 'e-k-test': { const m = ($('#e-k-modell').value || '').trim(); if (m) { ES.modell = m === FE.MODELL ? '' : m; await G.meta('ki-modell', ES.modell); }
      const r = await schluesselTesten(ES.schluessel); if (!r.ok && r.art === 'schluessel') { ES.schlFehler = true; await G.meta('ki-schluessel-fehler', true); einrichtungSheet(); }
      return kMeldung(r.ok ? (r.hinweis || 'Funktioniert ✓') : (TEST_FEHLER[r.art] || 'Test fehlgeschlagen.'), r.ok); }
    case 'e-k-weg': ES.schluessel = ''; ES.schlFehler = false; await G.meta('ki-schluessel', ''); await G.meta('ki-schluessel-fehler', false); einrichtungSheet(); return toast('Schlüssel entfernt.');
    case 'e-essen-einst': return essenEinstSheet();
    case 'e-einst': ES.einst[v] = !ES.einst[v]; await G.meta('essen-einst', ES.einst);
      if (v === 'nurEiweiss' && !ES.einst.nurEiweiss && ES.kz) { ES.kz = {...ES.kz, start: eTag(), verlauf: [], ziel: null, offen: null, datum: null}; await kzSichern(); } // nach dem Ausschalten neu sammeln
      return essenEinstSheet();
    case 'e-nicht-werten': { const nw = ES.nichtWerten, an = !!(nw && nw.bis >= eTag()); const tt = eTag(), mo = EN.plusTage(tt, -((new Date(EN.tagNr(tt) * 864e5).getUTCDay() + 6) % 7)); ES.nichtWerten = an ? null : {von: mo, bis: EN.plusTage(mo, 6)}; /* diese Kalenderwoche Mo–So */ await G.meta('woche-nicht-werten', ES.nichtWerten); return essenEinstSheet(); }
    case 'e-f-ok': ES.einst.fenster = {von: $('#e-f-von').value || '12:00', bis: $('#e-f-bis').value || '20:00'}; await G.meta('essen-einst', ES.einst); return toast('Essfenster gespeichert.');
    case 'e-plan-weg': return sheet(`<h2>Einnahme-Plan entfernen?</h2><p class="sheet-text">Alle Einträge deines eigenen Einnahme-Plans und die Haken kommen in den Papierkorb (in der Sicherung zurückholbar).</p><button class="weg-button" data-act="e-plan-weg-ok">${icon('trash', 18)}Ja, entfernen</button><button class="load-button" data-act="sheet-zu">Abbrechen</button>`);
    case 'e-plan-weg-ok': { const meds = ES.einnahme.filter(x => x.art === 'medikament'); const ids = new Set(meds.map(m => m.id));
      for (const m of meds) await G.papierkorb(m.id, true); for (const l of ES.einlog.filter(l => ids.has(l.einnahme))) await G.papierkorb(l.id, true);
      ES.blut = null; await G.meta('blutwerte', null); await eNeu(); sheetZu(); return toast('Einnahme-Plan entfernt.'); }
  }
}
async function fotoSpaeterOderWeg() { const v = ES.v; ES.v = null; if (v && v.warteId) { zeige('essen'); return toast('Abgebrochen – das Foto wartet. Antippen zum Auswerten oder Verwerfen.'); } zeige('essen'); }
function teilSheet(i) { const t = ES.v.teile[i]; ES.tl = {i, art: 'g', g: t.gramm || 0}; teilZeigen(); }
function teilZeigen() {
  const t = ES.v.teile[ES.tl.i], g = ES.tl.g || t.gramm, n = t.gramm ? FE.aufGramm(t, g) : t;
  sheet(`<h2>${esc(t.name)}</h2><p class="sheet-sub">${esc(t.menge || '')} · geschätzt</p>
    ${t.gramm ? `<div class="stepper e-gross"><button data-act="e-t-g" data-v="-1" aria-label="weniger">−</button><strong>${Math.round(g)} g</strong><button data-act="e-t-g" data-v="1" aria-label="mehr">+</button></div>
    <label class="e-feld"><span>Gramm eintippen</span><input id="e-t-gi" inputmode="numeric" value="${Math.round(g)}"></label>
    <p class="e-mitte e-gross-t">${kcalT(n.kcal)} Kalorien · <b class="gruen">${n.eiweiss} g Eiweiß</b></p><p class="e-fuss e-mitte">Kohlenhydrate ${n.kh} g · Fett ${n.fett} g</p>
    <button class="save-button" data-act="e-t-ok">Übernehmen</button>` : ''}
    <div class="e-zwei"><button class="load-button" data-act="e-t-ersetzen">Ersetzen durch …</button><button class="load-button rot" data-act="e-t-weg">Entfernen</button></div>`);
  const gi = $('#e-t-gi'); if (gi) gi.addEventListener('change', () => { const x = zahl(gi.value); if (x > 0) { ES.tl.g = x; teilZeigen(); } });
}
window.addEventListener('online', () => { if (S.fertig) wartePruefen(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.fertig) { const t = eTag(); if (ES.tag && ES.tag < t && (S.screen !== 'essen' || ES.tag === ES.heuteStand)) ES.tag = t; ES.heuteStand = t; checkinPruefen().then(() => { if (S.screen === 'heute' || S.screen === 'essen') zeige(S.screen, true); }); wartePruefen(); } });

/* ---------- Wischen vom linken Rand nach rechts = zurück (wie bei iPhone-Apps) ---------- */
let wisch = null;
document.addEventListener('touchstart', e => { const t = e.touches[0]; wisch = t && t.clientX < 28 ? {x: t.clientX, y: t.clientY} : null; }, {passive: true});
document.addEventListener('touchend', e => { if (!wisch) return; const t = e.changedTouches[0], dx = t.clientX - wisch.x, dy = Math.abs(t.clientY - wisch.y); wisch = null;
  if (dx > 70 && dy < 60) zurueck(); }, {passive: true});

/* ---------- Start ---------- */
(async () => {
  await G.start();
  await laden();
  if (S.bl) bwWegPruefen();
  try { if (navigator.storage && navigator.storage.persist) S.dauerhaft = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { S.dauerhaft = false; }
  const hinweisGesehen = await G.meta('home-hinweis');
  if (!S.fertig) zeige(!alsApp() && !hinweisGesehen ? 'willkommen' : 'ziel');
  else if (S.bl && !(S.bl.imTraining && S.lauf) && Date.now() - (S.bl.pause || S.bl.ab) > 2 * 3600e3) { await bwSpeichern(false); zeige(S.lauf ? 'lauf' : 'heute'); } // alter Ablauf: Geschafftes speichern
  else if (S.bl && !S.bl.imTraining) { zeige('beweg'); wach(); toast('Weiter geht’s – du warst mittendrin.'); }
  else if (S.lauf) { // Training lief noch (App war zu): nach 4 Std ohne Haken automatisch beenden
    if (!autoEnde()) { if (S.bl && S.bl.imTraining) { zeige('beweg'); wach(); } else { zeige('lauf'); wach(); scrollZuAktiv(); } toast('Dein Training läuft noch – weiter geht’s.'); }
  }
  else zeige('heute');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
