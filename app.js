/* Fitness-Coach – Grundgerüst (Bauschritt 1, 01.12.2026).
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
  warn: '<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.5M12 17.2v.3"/>'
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
           screen: 'heute', vorher: 'heute', letzteSicherung: null, dauerhaft: null};

async function laden() {
  const alle = (await G.alle()).filter(e => !e.geloescht);
  const neueste = f => alle.filter(e => e.fach === f).sort((a, b) => (b.data.datum || b.geaendert).localeCompare(a.data.datum || a.geaendert))[0] || null;
  S.profilEintrag = neueste('profil'); S.messEintrag = neueste('messung');
  S.profil = {...START.profil, ...(S.profilEintrag ? S.profilEintrag.data : {})};
  if (!ZIELE.includes(S.profil.ziel)) S.profil.ziel = 'muskulös';
  S.messung = S.messEintrag ? {...S.messEintrag.data} : {...START.messung};
  S.fertig = !!(await G.meta('einrichtung-fertig'));
  S.letzteSicherung = (await G.meta('letzte-sicherung')) || null;
}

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
const knopf = (text, act) => `<div class="bottom-action"><button class="primary-button" data-act="${act}">${text}<span>→</span></button></div>`;

function figur(i) {
  const w = [{s: 27, t: 15, l: 10}, {s: 24, t: 14, l: 9}, {s: 22, t: 12, l: 8}, {s: 29, t: 20, l: 12}][i];
  return `<svg class="body-figure" viewBox="0 0 80 106" aria-hidden="true"><circle cx="40" cy="13" r="8" fill="currentColor"/><path d="M40 23 C${40 - w.s} 23 ${40 - w.s} 34 ${40 - w.t} 56 L${40 - w.t + 3} 68 L${40 - w.l} 99 L40 99 L${40 + w.l} 99 L${40 + w.t - 3} 68 L${40 + w.t} 56 C${40 + w.s} 34 ${40 + w.s} 23 40 23Z" fill="currentColor"/></svg>`;
}

const SCREENS = {
  willkommen() {
    const st = [['share', 'Unten in Safari auf Teilen tippen'], ['plus', '„Zum Home-Bildschirm“ wählen'], ['phone', 'Oben rechts „Hinzufügen“']];
    return kopf('Hey Kenan', 'Willkommen') +
      `<div class="welcome-mark"><span>K</span></div>
       <div class="intro"><h2>Mach die App zu deiner App.</h2><p>Füge sie zum Home-Bildschirm hinzu. So bleiben deine Daten sicher, auch wenn Safari Speicher bereinigt. Danach die App immer über das neue Symbol öffnen.</p></div>
       <div class="steps">${st.map(([i, t], n) => `<div class="step"><span class="step-number">${n + 1}</span><span class="step-icon">${icon(i, 20)}</span><strong>${t}</strong></div>`).join('')}</div>` +
      knopf(S.fertig ? 'Verstanden' : 'Erledigt – weiter', 'willkommen-ok');
  },
  ziel() {
    const w = weg(S.profil.ziel, zahl(S.messung.bf), zahl(S.messung.w));
    return kopf('Welcher Körper ist dein Ziel?', 'Einrichtung · 1 von 2') +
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
    return `<div class="setup-screen">` + kopf('Passt das so?', 'Einrichtung · 2 von 2') +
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
    const karten = [['coach', 'Tagesform-Ampel + Tipps', 'Kommt in Schritt 7 und 8'], ['dumbbell', 'Training von heute', 'Kommt in Schritt 2 und 3'], ['food', 'Essen & Wasser', 'Kommt in Schritt 6']];
    return kopf('Heute', datum) + hinweise.join('') +
      `<div class="today-list">${karten.map(([i, t, s], n) => `<div class="placeholder-card"><span class="placeholder-icon tone-${n}">${icon(i)}</span><span><strong>${t}</strong><small>${s}</small></span>${icon('chevron', 18)}</div>`).join('')}</div>
       <section class="goal-summary"><div class="summary-head"><span class="green-dot"></span><span>DEIN AKTUELLER PLAN</span></div>
       <h3>Ziel: ${ZIEL_NAME[S.profil.ziel]}</h3>
       <div class="summary-tags"><span>${w.phase}</span><span>${S.profil.tage} × ${S.profil.minuten} Min</span><span>${S.profil.ort}</span><span>${de(S.messung.w)} kg · ${de(S.messung.bf)} %</span></div></section>`;
  },
  training: () => leer('Training', 'dumbbell', 0, 'Dein Trainingsplan', 'Der Plan-Generator kommt in Schritt 2, das Eintragen der Sätze in Schritt 3.'),
  essen: () => leer('Essen', 'food', 2, 'Essen & Wasser', 'Kalorien, Eiweiß und Wasser kommen in Schritt 6.'),
  fortschritt: () => leer('Fortschritt', 'chart', 1, 'Deine Kurven', 'Bestleistungen, Kurven und Wochenbericht kommen in Schritt 4.'),
  coach: () => leer('Coach', 'coach', 0, 'Frag deinen Coach', 'Die Übergabe an die ChatGPT-App kommt in Schritt 9.'),
  mehr() {
    const letzte = S.letzteSicherung ? new Date(S.letzteSicherung).toLocaleDateString('de-DE', {day: 'numeric', month: 'long', year: 'numeric'}) : 'noch nie';
    const status = S.dauerhaft ? `<div><span class="list-icon success">${icon('check', 18)}</span><span>Speicher-Status</span><strong>dauerhaft ✓</strong></div>`
      : `<button data-act="zeige-willkommen"><span class="list-icon warn">${icon('warn', 18)}</span><span>Speicher-Status</span><strong class="warn">${alsApp() ? 'nicht bestätigt' : 'Home-Bildschirm fehlt'}</strong></button>`;
    return kopf('Mehr', 'Einstellungen', `<button class="text-button" data-act="zurueck">Fertig</button>`) +
      `<section class="backup-card"><div class="backup-icon">${icon('download', 24)}</div><h2>Datensicherung</h2>
       <p>Letzte Sicherung: <strong>${letzte}</strong></p>
       <button class="save-button" data-act="sichern">${icon('download', 19)}Sicherung speichern</button>
       <button class="load-button" data-act="laden">${icon('upload', 19)}Sicherung laden</button>
       <small>Speichert eine Datei, z. B. in iCloud Drive („In Dateien sichern“). Am besten einmal pro Woche.</small></section>
       <section class="more-list">
       <button data-act="einrichtung"><span class="list-icon">${icon('edit', 19)}</span><span>Einrichtung ändern</span>${icon('chevron', 17)}</button>
       <button data-act="csv"><span class="list-icon">${icon('file', 19)}</span><span>Export als CSV</span>${icon('chevron', 17)}</button>
       ${status}
       <a href="alt-start.html"><span class="list-icon">${icon('archive', 19)}</span><span>Alte Seiten (Archiv)</span>${icon('chevron', 17)}</a>
       </section><p class="privacy-note">Deine Daten bleiben auf diesem Gerät.</p>`;
  }
};
function leer(titel, i, ton, h, t) {
  return kopf(titel) + `<div class="empty-tab"><div class="placeholder-icon tone-${ton}">${icon(i, 28)}</div><h2>${h}</h2><p>${t}</p></div>`;
}

/* ---------- Anzeigen ---------- */
const TABS = [['heute', 'Heute', 'home'], ['training', 'Training', 'dumbbell'], ['essen', 'Essen', 'food'], ['fortschritt', 'Fortschritt', 'chart'], ['coach', 'Coach', 'coach']];
function zeige(name) {
  if (name !== 'mehr' && S.screen !== 'mehr') S.vorher = S.screen;
  if (name === 'mehr' && S.screen !== 'mehr') S.vorher = S.screen;
  S.screen = name;
  screenEl.innerHTML = SCREENS[name]();
  screenEl.scrollTop = 0;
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
  const alle = (await G.alle()).sort((a, b) => a.erstellt.localeCompare(b.erstellt));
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

/* ---------- Bedienung ---------- */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const {act, k, v} = b.dataset;
  if (act === 'tab') { if (!S.fertig) return toast('Bitte zuerst die Einrichtung abschließen.'); return zeige(v); }
  if (act === 'mehr') return zeige('mehr');
  if (act === 'zurueck') return zeige(S.fertig ? (S.vorher === 'mehr' ? 'heute' : S.vorher) : 'ziel');
  if (act === 'zeige-willkommen') return zeige('willkommen');
  if (act === 'willkommen-ok') { await G.meta('home-hinweis', true); return zeige(S.fertig ? 'heute' : 'ziel'); }
  if (act === 'ziel') { S.profil.ziel = v; return zeige('ziel'); }
  if (act === 'ziel-weiter' || act === 'einrichtung') return zeige(act === 'einrichtung' ? 'ziel' : 'daten');
  if (act === 'plus' || act === 'minus') {
    liesFeldEntwurf();
    const g = {tage: [1, 7, 1], minuten: [20, 120, 5]}[k], d = act === 'plus' ? g[2] : -g[2];
    S.profil[k] = Math.min(g[1], Math.max(g[0], Number(S.profil[k]) + d)); return zeige('daten');
  }
  if (act === 'seg') { liesFeldEntwurf(); S.profil[k] = v; return zeige('daten'); }
  if (act === 'fertig') return einrichtungSpeichern();
  if (act === 'sichern') return sichern();
  if (act === 'laden') return dateiEl.click();
  if (act === 'csv') return csv();
});
// Getippte Werte nicht verlieren, wenn der Bildschirm neu gezeichnet wird.
function liesFeldEntwurf() {
  for (const inp of screenEl.querySelectorAll('[data-feld]')) { const n = zahl(inp.value); if (!Number.isFinite(n)) continue;
    if (inp.dataset.quelle === 'p') S.profil[inp.dataset.feld] = Math.round(n); else S.messung[inp.dataset.feld] = Math.round(n * 10) / 10; }
}
screenEl.addEventListener('change', e => { if (e.target.matches('[data-feld]') && S.screen === 'daten') { liesFeldEntwurf(); } });

/* ---------- Start ---------- */
(async () => {
  await G.start();
  await laden();
  try { if (navigator.storage && navigator.storage.persist) S.dauerhaft = (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch (e) { S.dauerhaft = false; }
  const hinweisGesehen = await G.meta('home-hinweis');
  if (!S.fertig) zeige(!alsApp() && !hinweisGesehen ? 'willkommen' : 'ziel');
  else zeige('heute');
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
