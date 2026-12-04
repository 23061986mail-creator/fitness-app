/* Offline-Lebensmittel (Bauschritt 6): Notlösung ohne Foto/Internet. Werte pro Portion, gerundet nach üblichen Nährwerttabellen.
   Feste IDs (nie ändern – Favoriten hängen daran). Spalten: id, Name, Portion, Gramm, kcal, Eiweiß, KH, Fett, vegetarisch(1/0). */
(() => {
const L = [
['ei', 'Ei, gekocht', '1 Stück', 60, 85, 7, 0, 6, 1], ['eier2', 'Rührei aus 2 Eiern', '1 Portion', 130, 200, 13, 1, 16, 1],
['brot-vk', 'Vollkornbrot', '1 Scheibe', 50, 110, 4, 19, 1, 1], ['broetchen', 'Brötchen', '1 Stück', 55, 145, 5, 28, 1, 1],
['toast', 'Toast', '1 Scheibe', 25, 65, 2, 12, 1, 1], ['haferflocken', 'Haferflocken', '50 g', 50, 185, 7, 30, 3, 1],
['muesli', 'Müsli', '1 Schale (60 g)', 60, 225, 6, 38, 5, 1], ['butter', 'Butter', '1 TL', 5, 37, 0, 0, 4, 1],
['marmelade', 'Marmelade', '1 TL', 10, 25, 0, 6, 0, 1], ['honig', 'Honig', '1 TL', 10, 30, 0, 8, 0, 1],
['nutella', 'Nuss-Nugat-Creme', '1 EL', 15, 80, 1, 9, 5, 1], ['erdnussbutter', 'Erdnussbutter', '1 EL', 15, 90, 4, 2, 7, 1],
['kaese', 'Käse (Gouda)', '1 Scheibe', 25, 90, 6, 0, 7, 1], ['frischkaese', 'Frischkäse', '1 EL', 20, 50, 1, 1, 5, 1],
['schinken', 'Kochschinken', '1 Scheibe', 20, 22, 4, 0, 1, 0], ['salami', 'Salami', '3 Scheiben', 20, 75, 4, 0, 7, 0],
['putenaufschnitt', 'Putenbrust-Aufschnitt', '2 Scheiben', 30, 32, 6, 0, 1, 0],
['skyr', 'Skyr natur', '1 Becher (150 g)', 150, 95, 17, 6, 0, 1], ['quark', 'Magerquark', '250 g', 250, 170, 30, 10, 1, 1],
['joghurt', 'Naturjoghurt 3,5 %', '150 g', 150, 100, 6, 7, 5, 1], ['griech-joghurt', 'Griechischer Joghurt 10 %', '150 g', 150, 180, 8, 6, 15, 1],
['huettenkaese', 'Hüttenkäse', '200 g', 200, 200, 25, 6, 9, 1], ['proteinpudding', 'Proteinpudding', '1 Becher (200 g)', 200, 150, 20, 14, 2, 1],
['milch', 'Milch 1,5 %', '1 Glas (200 ml)', 200, 95, 7, 10, 3, 1], ['hafermilch', 'Hafermilch', '1 Glas (200 ml)', 200, 90, 1, 13, 3, 1],
['kaffee-milch', 'Kaffee mit Milch', '1 Tasse', 200, 25, 1, 2, 1, 1], ['cappuccino', 'Cappuccino', '1 Tasse', 200, 70, 4, 6, 3, 1],
['latte', 'Latte macchiato', '1 Glas', 300, 120, 7, 10, 6, 1], ['kaffee', 'Kaffee schwarz', '1 Tasse', 200, 2, 0, 0, 0, 1],
['tee', 'Tee ohne Zucker', '1 Tasse', 250, 2, 0, 0, 0, 1], ['zucker', 'Zucker', '1 TL', 5, 20, 0, 5, 0, 1],
['shake-wasser', 'Proteinshake mit Wasser', '1 Shake (30 g Pulver)', 330, 120, 24, 3, 2, 1], ['shake-milch', 'Proteinshake mit Milch', '1 Shake (30 g + 300 ml)', 330, 260, 34, 18, 6, 1],
['proteinriegel', 'Proteinriegel', '1 Riegel', 60, 210, 20, 18, 7, 1],
['haehnchen', 'Hähnchenbrust, gebraten', '150 g', 150, 250, 45, 0, 7, 0], ['pute', 'Putenbrust, gebraten', '150 g', 150, 230, 45, 0, 5, 0],
['rind-steak', 'Rindersteak', '200 g', 200, 360, 54, 0, 16, 0], ['hack', 'Rinderhack, gebraten', '125 g', 125, 300, 28, 0, 21, 0],
['schnitzel', 'Schnitzel, paniert', '1 Stück (150 g)', 150, 390, 30, 18, 22, 0], ['bratwurst', 'Bratwurst', '1 Stück', 100, 300, 13, 1, 27, 0],
['lachs', 'Lachs, gebraten', '150 g', 150, 310, 32, 0, 20, 0], ['thunfisch', 'Thunfisch (Dose, natur)', '1 Dose (140 g)', 140, 150, 34, 0, 1, 0],
['fischstaebchen', 'Fischstäbchen', '5 Stück', 150, 300, 18, 27, 13, 0], ['garnelen', 'Garnelen', '150 g', 150, 145, 30, 0, 2, 0],
['tofu', 'Tofu natur', '150 g', 150, 180, 20, 3, 10, 1], ['linsen', 'Linsen, gekocht', '200 g', 200, 230, 18, 34, 1, 1],
['kichererbsen', 'Kichererbsen, gekocht', '200 g', 200, 280, 15, 40, 5, 1], ['bohnen', 'Kidneybohnen', '200 g', 200, 220, 14, 34, 1, 1],
['reis', 'Reis, gekocht', '200 g', 200, 260, 5, 57, 1, 1], ['nudeln', 'Nudeln, gekocht', '250 g', 250, 370, 13, 75, 2, 1],
['kartoffeln', 'Kartoffeln, gekocht', '250 g', 250, 180, 5, 38, 0, 1], ['pommes', 'Pommes', '1 Portion (150 g)', 150, 450, 5, 52, 24, 1],
['bratkartoffeln', 'Bratkartoffeln', '250 g', 250, 330, 6, 42, 15, 1], ['couscous', 'Couscous, gekocht', '200 g', 200, 225, 8, 46, 1, 1],
['wrap', 'Wrap (Fladen)', '1 Stück', 60, 180, 5, 30, 4, 1], ['salat-gemischt', 'Gemischter Salat ohne Dressing', '1 Schale', 150, 30, 2, 4, 0, 1],
['dressing', 'Salatdressing (Öl)', '2 EL', 30, 130, 0, 2, 13, 1], ['gemuese', 'Gemüse, gedünstet', '200 g', 200, 70, 4, 10, 1, 1],
['brokkoli', 'Brokkoli', '200 g', 200, 70, 6, 6, 1, 1], ['oel', 'Öl zum Braten', '1 EL', 10, 90, 0, 0, 10, 1],
['tomatensosse', 'Tomatensoße', '1 Portion (150 g)', 150, 90, 3, 12, 3, 1], ['sahnesosse', 'Sahnesoße', '1 Portion (100 g)', 100, 200, 2, 6, 19, 1],
['apfel', 'Apfel', '1 mittelgroß', 180, 95, 0, 22, 0, 1], ['banane', 'Banane', '1 Stück', 120, 105, 1, 24, 0, 1],
['orange', 'Orange', '1 Stück', 180, 85, 2, 17, 0, 1], ['beeren', 'Beeren', '1 Schale (150 g)', 150, 60, 1, 12, 0, 1],
['trauben', 'Weintrauben', '150 g', 150, 105, 1, 24, 0, 1], ['nuesse', 'Nüsse gemischt', '1 Handvoll (30 g)', 30, 185, 6, 4, 16, 1],
['mandeln', 'Mandeln', '1 Handvoll (30 g)', 30, 175, 6, 2, 15, 1], ['avocado', 'Avocado', '1/2 Stück', 80, 130, 2, 2, 12, 1],
['schokolade', 'Schokolade', '1 Riegel/4 Stück (25 g)', 25, 135, 2, 14, 8, 1], ['chips', 'Chips', '1 Handvoll (30 g)', 30, 160, 2, 15, 10, 1],
['kuchen', 'Kuchen', '1 Stück', 120, 400, 5, 50, 20, 1], ['keks', 'Kekse', '3 Stück', 30, 145, 2, 20, 6, 1],
['eis', 'Eis', '2 Kugeln', 100, 210, 3, 25, 11, 1], ['croissant', 'Croissant', '1 Stück', 60, 245, 5, 26, 13, 1],
['pizza-tk', 'Pizza (Tiefkühl)', '1 ganze', 350, 850, 35, 100, 33, 0], ['doener', 'Döner', '1 Stück', 400, 750, 38, 70, 34, 0],
['burger', 'Burger', '1 Stück', 250, 550, 28, 45, 28, 0], ['currywurst', 'Currywurst mit Soße', '1 Portion', 200, 500, 17, 18, 40, 0],
['sushi', 'Sushi', '8 Stück', 240, 380, 15, 70, 5, 0], ['falafel', 'Falafel im Brot', '1 Stück', 300, 600, 18, 70, 26, 1],
['lasagne', 'Lasagne', '1 Portion', 350, 560, 30, 45, 28, 0], ['spaghetti-bolo', 'Spaghetti Bolognese', '1 Teller', 450, 650, 32, 85, 18, 0],
['chili', 'Chili con Carne', '1 Teller', 400, 480, 32, 40, 20, 0], ['suppe', 'Gemüsesuppe', '1 Teller', 350, 150, 5, 20, 5, 1],
['cola', 'Cola', '0,33 l', 330, 140, 0, 35, 0, 1], ['cola-zero', 'Cola Zero', '0,33 l', 330, 1, 0, 0, 0, 1],
['saft', 'Orangensaft', '1 Glas (200 ml)', 200, 90, 1, 18, 0, 1], ['schorle', 'Apfelschorle', '1 Glas (300 ml)', 300, 70, 0, 16, 0, 1],
['bier', 'Bier', '0,5 l', 500, 210, 2, 16, 0, 1], ['wein', 'Wein', '1 Glas (200 ml)', 200, 160, 0, 4, 0, 1],
['energy', 'Energydrink', '1 Dose (250 ml)', 250, 115, 0, 28, 0, 1], ['isodrink', 'Sportgetränk', '0,5 l', 500, 120, 0, 30, 0, 1],
];
const LISTE = L.map(([id, n, p, g, kcal, e, kh, f, veg]) => ({id, n, p, g, kcal, e, kh, f, veg: !!veg}));
// Schätz-Tasten (Restaurant, Hotel, unterwegs) – Richtwerte, bewusst eher großzügig
const SCHAETZ = [
  {id: 's-rest-klein', n: 'Restaurant klein', p: 'kleines Gericht', kcal: 550, e: 25, kh: 50, f: 25},
  {id: 's-rest-normal', n: 'Restaurant normal', p: 'normales Hauptgericht', kcal: 850, e: 35, kh: 80, f: 40},
  {id: 's-rest-gross', n: 'Restaurant groß', p: 'große Portion', kcal: 1200, e: 45, kh: 110, f: 60},
  {id: 's-hotel', n: 'Hotel-Frühstück', p: 'Buffet, normal', kcal: 750, e: 35, kh: 70, f: 35},
  {id: 's-doener', n: 'Döner', p: '1 Stück', kcal: 750, e: 38, kh: 70, f: 34},
  {id: 's-pizza', n: 'Pizza', p: '1 ganze (Restaurant)', kcal: 1000, e: 40, kh: 120, f: 38},
  {id: 's-burger', n: 'Burger mit Pommes', p: '1 Menü ohne Getränk', kcal: 1000, e: 35, kh: 100, f: 50},
  {id: 's-pasta', n: 'Pasta', p: '1 Teller (Restaurant)', kcal: 850, e: 30, kh: 110, f: 30},
  {id: 's-salat', n: 'Salat mit Fleisch', p: 'große Schüssel mit Dressing', kcal: 550, e: 40, kh: 20, f: 33},
  {id: 's-snack', n: 'Snack unterwegs', p: 'Brötchen, Riegel o. Ä.', kcal: 350, e: 12, kh: 45, f: 13},
];
function suche(q, opt = {}) {
  const s = String(q || '').toLowerCase().trim();
  let l = LISTE;
  if (s) l = l.filter(x => x.n.toLowerCase().includes(s) || x.id.includes(s));
  if (opt.veg) l = [...l].sort((a, b) => (b.veg - a.veg) || (b.e / b.kcal) - (a.e / a.kcal));
  return l;
}
const nachId = id => LISTE.find(x => x.id === id) || SCHAETZ.find(x => x.id === id) || null;
const api = {LISTE, SCHAETZ, suche, nachId};
if (typeof module !== 'undefined') module.exports = api; else window.Lebensmittel = api;
})();
