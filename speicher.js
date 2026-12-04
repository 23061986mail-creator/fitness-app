/* Gedächtnis-Baustein für andere Seiten (gleiche Datenbank wie gedaechtnis.html, Schritt 3).
   Kopie des getesteten Codes aus gedaechtnis.html, damit die Trainer-Seite dasselbe Tagebuch nutzt. */
(() => {
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

/* ========== GEDÄCHTNIS (wiederverwendbar für alle Schritte) ==========
   Ein Fach pro Art: profil, messung, satz. Jeder Eintrag: id, fach, data, quelle, erstellt, geaendert, version, geloescht.
   Korrigieren legt die alte Fassung in "verlauf". Nichts wird endgültig gelöscht. */
const META_SICHERN = ['einrichtung-fertig', 'block-resets', 'zeit-log', 'tausch-studio', 'pausen', 'bericht-gelesen', 'beweg-einst', 'essen-einst', 'kcal-ziel', 'essen-fav', 'essen-zuletzt', 'blutwerte', 'woche-nicht-werten']; // nie: ki-schluessel, foto-warte
const G = (() => {
  let db = null, mem = {eintraege: new Map(), verlauf: [], meta: new Map()};
  const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  function open() {
    return new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('kein IndexedDB'));
      const r = indexedDB.open('fitness-gedaechtnis', 1);
      r.onupgradeneeded = () => { const d = r.result;
        d.createObjectStore('eintraege', {keyPath: 'id'}).createIndex('fach', 'fach');
        d.createObjectStore('verlauf', {keyPath: 'vid', autoIncrement: true});
        d.createObjectStore('meta', {keyPath: 'k'}); };
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  function run(stores, mode, fn) {
    return new Promise((res, rej) => { const t = db.transaction(stores, mode); let out;
      t.oncomplete = () => res(out); t.onerror = t.onabort = () => rej(t.error);
      Promise.resolve(fn(t)).then(v => out = v, rej); });
  }
  const api = {
    dauerhaft: true,
    async start() { try { db = await open(); } catch (e) { db = null; api.dauerhaft = false; } return api.dauerhaft; },
    async alle() { if (!db) return [...mem.eintraege.values()]; return run(['eintraege'], 'readonly', t => req(t.objectStore('eintraege').getAll())); },
    async verlauf() { if (!db) return mem.verlauf.slice(); return run(['verlauf'], 'readonly', t => req(t.objectStore('verlauf').getAll())); },
    async meta(k, v) {
      if (v === undefined) { if (!db) return mem.meta.get(k); const r = await run(['meta'], 'readonly', t => req(t.objectStore('meta').get(k))); return r ? r.v : undefined; }
      if (!db) { mem.meta.set(k, v); return; } return run(['meta'], 'readwrite', t => { t.objectStore('meta').put({k, v}); });
    },
    async _put(neu, alt) {
      if (!db) { if (alt) mem.verlauf.push({id: alt.id, alt, ersetzt: new Date().toISOString()}); mem.eintraege.set(neu.id, neu); return neu; }
      await run(['eintraege', 'verlauf'], 'readwrite', t => {
        if (alt) t.objectStore('verlauf').add({id: alt.id, alt, ersetzt: new Date().toISOString()});
        t.objectStore('eintraege').put(neu); });
      return neu;
    },
    async hole(id) { if (!db) return mem.eintraege.get(id); return run(['eintraege'], 'readonly', t => req(t.objectStore('eintraege').get(id))); },
    async speichern(fach, data, id, notiz) {
      const jetzt = new Date().toISOString();
      const alt = id ? await api.hole(id) : null;
      const neu = alt ? {...alt, data, geaendert: jetzt, version: alt.version + 1}
                      : {id: newId(), fach, data, quelle: 'du hast gesagt', notiz: notiz || '', erstellt: jetzt, geaendert: jetzt, version: 1, geloescht: false};
      return api._put(neu, alt);
    },
    async papierkorb(id, rein) { const alt = await api.hole(id); if (!alt) return;
      return api._put({...alt, geloescht: rein, geaendert: new Date().toISOString(), version: alt.version + 1}, alt); },
    async sicherung() { const meta = {}; for (const k of META_SICHERN) { const v = await api.meta(k); if (v !== undefined && v !== null) meta[k] = v; }
      return {format: 'fitness-gedaechtnis', version: 1, erstellt: new Date().toISOString(), eintraege: await api.alle(), verlauf: await api.verlauf(), meta}; },
    async laden(obj) {
      if (!obj || obj.format !== 'fitness-gedaechtnis' || !Array.isArray(obj.eintraege)) throw new Error('Das ist keine Sicherung dieser App.');
      const ok = e => e && typeof e.id === 'string' && ['profil', 'messung', 'satz', 'checkin', 'geraet', 'einheit', 'studio', 'beweg', 'essen', 'wasser', 'gewicht', 'einnahme', 'einlog', 'lebensmittel'].includes(e.fach) && e.data && typeof e.data === 'object' && typeof e.geaendert === 'string';
      let neu = 0, aktual = 0, gleich = 0;
      const vorhanden = new Map((await api.alle()).map(e => [e.id, e]));
      for (const e of obj.eintraege) { if (!ok(e)) continue;
        const h = vorhanden.get(e.id);
        if (!h) { await api._put(e, null); neu++; }
        else if (e.geaendert > h.geaendert) { await api._put(e, h); aktual++; }
        else gleich++; }
      const vk = new Set((await api.verlauf()).map(v => v.id + '|' + v.alt?.version));
      for (const v of (Array.isArray(obj.verlauf) ? obj.verlauf : [])) {
        if (!v || !ok(v.alt) || vk.has(v.id + '|' + v.alt.version)) continue;
        const rec = {id: v.id, alt: v.alt, ersetzt: v.ersetzt};
        if (db) await run(['verlauf'], 'readwrite', t => { t.objectStore('verlauf').add(rec); }); else mem.verlauf.push(rec);
      }
      // Einstellungen (Schritt 3): fehlende übernehmen, Listen und Tabellen zusammenführen – nichts überschreiben
      for (const k of META_SICHERN) { const v = obj.meta && obj.meta[k]; if (v === undefined || v === null) continue;
        const cur = await api.meta(k);
        if (cur === undefined || cur === null) await api.meta(k, v);
        else if (Array.isArray(cur) && Array.isArray(v)) { const s = new Set(cur.map(x => JSON.stringify(x))); await api.meta(k, [...cur, ...v.filter(x => !s.has(JSON.stringify(x)))]); }
        else if (typeof cur === 'object' && typeof v === 'object') await api.meta(k, {...v, ...cur}); }
      return {neu, aktual, gleich};
    }
  };
  return api;
})();
window.Gedaechtnis = G;
})();
