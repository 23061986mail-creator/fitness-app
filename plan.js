/* Trainingsplan als Daten (aus Schritt 2, code/trainingsplan.html). Feste Werte, keine KI. */
(() => {
const BIG = '+5 kg', MID = '+2,5 kg', SMALL = 'kleinste Stufe', DB = 'nächste Kurzhantel';
const EX = {
  bank: {n:'Bankdrücken', sets:3, reps:'6–10', pause:'2 Min', step:MID, target:'Brust', cues:['Schulterblätter zusammen und nach unten, Füße fest am Boden.','Stange kontrolliert zur unteren Brust, Ellbogen etwa 45–60° vom Körper.','Im Rack mit Sicherheitsablagen trainieren.']},
  rowc: {n:'Rudern am Kabel', sets:3, reps:'8–12', pause:'2 Min', step:MID, target:'Rücken', cues:['Brust raus, Oberkörper ruhig, kein Schwung.','Mit den Ellbogen nach hinten ziehen, Schulterblätter zusammen.','Langsam zurück, bis die Arme lang sind.']},
  ohp: {n:'Schulterdrücken Kurzhantel', sets:3, reps:'8–12', pause:'2 Min', step:MID, target:'Schultern', cues:['Sitzend, Rücken an der Lehne, Bauch fest.','Hanteln von Schulterhöhe nach oben drücken, oben nicht zusammenschlagen.','Kein Hohlkreuz.']},
  lat: {n:'Latzug', sets:3, reps:'8–12', pause:'90 Sek', step:SMALL, target:'seitlicher Rücken', cues:['Brust raus, leicht nach hinten lehnen.','Stange zur oberen Brust ziehen, nie in den Nacken.','Oben die Arme lang werden lassen.']},
  curl: {n:'Bizepscurls', sets:2, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Bizeps', cues:['Ellbogen bleiben fest an der Seite.','Kontrolliert hoch, langsam runter.','Kein Schwung aus dem Rücken.']},
  tri: {n:'Trizeps am Kabel', sets:2, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Trizeps', cues:['Ellbogen fest neben dem Körper.','Nach unten strecken, bis die Arme gerade sind.','Nur die Unterarme bewegen sich.']},
  squat: {n:'Kniebeuge', sets:3, reps:'6–10', pause:'2 Min', step:BIG, target:'Oberschenkel vorne und Po', cues:['Füße schulterbreit, Knie zeigen in Richtung Fußspitzen.','Brust aufrecht, Bauch fest, Po nach hinten unten.','Im Rack mit Sicherheitsablagen trainieren.']},
  rdl: {n:'Rumänisches Kreuzheben', sets:3, reps:'8–12', pause:'2 Min', step:BIG, target:'Oberschenkel hinten und Po', cues:['Knie nur leicht gebeugt, Rücken gerade.','Po nach hinten schieben, Stange dicht an den Beinen.','Runter bis kurz unter die Knie, dann Hüfte nach vorn.']},
  press: {n:'Beinpresse', sets:3, reps:'10–15', pause:'2 Min', step:BIG, target:'Oberschenkel und Po', cues:['Rücken und Po bleiben am Polster.','Knie nicht ganz durchstrecken.','Langsam runter, bis die Knie etwa 90° haben.']},
  curlleg: {n:'Beinbeuger liegend', sets:3, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Oberschenkel hinten', cues:['Hüfte bleibt auf dem Polster.','Fersen Richtung Po ziehen, kurz halten.','Langsam zurück.']},
  calf: {n:'Wadenheben stehend', sets:3, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Waden', cues:['Ganz hoch auf die Zehen, oben 1 Sekunde halten.','Unten die Ferse tief sinken lassen.','Ruhig, ohne Federn.']},
  plank: {n:'Unterarmstütz (Plank)', sets:3, reps:'30–45 Sek', pause:'60 Sek', step:'+5 Sek', target:'Bauch', sek:true, cues:['Ellbogen unter den Schultern.','Körper eine gerade Linie von Kopf bis Fuß.','Bauch und Po fest anspannen.']},
  incline: {n:'Schrägbankdrücken Kurzhantel', sets:3, reps:'8–12', pause:'2 Min', step:DB, target:'obere Brust', cues:['Bank auf etwa 30° stellen.','Schulterblätter zusammen, Hanteln über der oberen Brust.','Kontrolliert runter bis auf Brusthöhe.']},
  latn: {n:'Latzug eng', sets:3, reps:'6–10', pause:'90 Sek', step:SMALL, target:'seitlicher Rücken', cues:['Enger Griff (V-Griff), Brust raus.','Griff zur oberen Brust ziehen, Ellbogen dicht am Körper.','Oben die Arme lang werden lassen.']},
  dbrow: {n:'Einarmiges Kurzhantelrudern', sets:3, reps:'8–12', pause:'90 Sek', step:DB, target:'Rücken', cues:['Hand und Knie auf der Bank, Rücken gerade.','Hantel Richtung Hüfte ziehen, Ellbogen dicht am Körper.','Unten den Arm lang werden lassen.']},
  fly: {n:'Butterfly an der Maschine', sets:2, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Brust', cues:['Sitz so einstellen, dass die Griffe auf Brusthöhe sind.','Arme leicht gebeugt vor der Brust zusammenführen.','Nicht weiter zurück als bis zur Schulterlinie.']},
  lateral: {n:'Seitheben', sets:3, reps:'12–15', pause:'60–90 Sek', step:SMALL, target:'Schulter seitlich', cues:['Arme leicht gebeugt seitlich heben.','Nur bis Schulterhöhe.','Schultern unten lassen.']},
  face: {n:'Face Pulls', sets:2, reps:'12–15', pause:'60–90 Sek', step:SMALL, target:'hintere Schulter', cues:['Seil auf Gesichtshöhe.','Zum Gesicht ziehen, Ellbogen hoch und nach außen.','Kurz halten, langsam zurück.']},
  hammer: {n:'Hammercurls', sets:2, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Bizeps und Unterarm', cues:['Daumen zeigen nach oben.','Ellbogen fest an der Seite.','Langsam runter.']},
  hip: {n:'Hip Thrust', sets:3, reps:'8–12', pause:'2 Min', step:BIG, target:'Po', cues:['Oberer Rücken auf der Bank, Füße hüftbreit.','Hüfte hoch, bis Oberkörper und Oberschenkel eine Linie sind.','Oben Po fest, Kinn Richtung Brust.']},
  bulg: {n:'Bulgarische Kniebeuge', sets:3, reps:'8–12 je Bein', pause:'2 Min', step:DB, target:'Oberschenkel vorne und Po', cues:['Hinterer Fuß auf der Bank, vorderer Fuß weit genug vorn.','Senkrecht runter, bis das hintere Knie fast den Boden berührt.','Vorderes Knie zeigt Richtung Fußspitze.']},
  ext: {n:'Beinstrecker', sets:3, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Oberschenkel vorne', cues:['Knie auf Höhe des Drehpunkts der Maschine.','Oben kurz halten.','Langsam zurück.']},
  curlseat: {n:'Beinbeuger sitzend', sets:3, reps:'10–15', pause:'60–90 Sek', step:SMALL, target:'Oberschenkel hinten', cues:['Oberschenkel-Polster fest einstellen.','Fersen nach unten hinten ziehen, kurz halten.','Langsam zurück.']},
  calfseat: {n:'Wadenheben sitzend', sets:3, reps:'12–15', pause:'60 Sek', step:SMALL, target:'Waden', cues:['Polster auf den Oberschenkeln, Fußballen auf der Kante.','Ganz hoch, oben kurz halten.','Unten tief dehnen.']},
  crunch: {n:'Bauchpresse am Kabel', sets:3, reps:'10–15', pause:'60 Sek', step:SMALL, target:'Bauch', cues:['Kniend, Seil neben dem Kopf.','Oberkörper einrollen, Ellbogen Richtung Knie.','Hüfte bleibt stehen.']}
};
const DAYS = [
  {n:'1 · Oberkörper A', ex:['bank','rowc','ohp','lat','curl','tri']},
  {n:'2 · Unterkörper A', ex:['squat','rdl','press','curlleg','calf','plank']},
  {n:'3 · Oberkörper B', ex:['incline','latn','dbrow','fly','lateral','face','hammer']},
  {n:'4 · Unterkörper B', ex:['hip','bulg','ext','curlseat','calfseat','crunch']}
];
const REGELN = 'Jeder Satz endet, wenn noch etwa 2 saubere Wiederholungen drin wären. Alle Sätze an der oberen Wiederholungszahl sauber geschafft: nächstes Mal schwerer. Hilfe- und halbe Wiederholungen zählen nicht als sauber. Zweimal die untere Zahl nicht geschafft: Gewicht 10 Prozent runter. Startgewichte werden nicht erfunden, sondern erfragt. Bankdrücken und Kniebeuge nur im Rack mit Sicherheitsablagen. Schmerz heißt: sofort aufhören.';
window.Plan = {EX, DAYS, REGELN};
})();
