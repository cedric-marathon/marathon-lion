import { useState, useEffect } from "react";

/* ─── PROFIL CÉDRIC ─── */
const PROFILE = {
  age: 28, height: 176, startWeight: 85, startFat: 30,
  startDate: "2026-03-17", // Lundi de départ
  marathonDate: "2026-10-04", // Marathon de Lyon
  city: "Lyon", knee: "gauche", terrain: "piste",
  trackLength: 400, // mètres
  sessionsTime: "18h30", // après 17h30 boulot
};

/* ─── UTILS ─── */
const fcmax = 220 - PROFILE.age; // 192
function calcZones() {
  return [
    { z:1, name:"Récupération",   min:Math.round(fcmax*.50), max:Math.round(fcmax*.60), color:"#60a5fa", usage:"Marche retour au calme" },
    { z:2, name:"Aérobie",        min:Math.round(fcmax*.60), max:Math.round(fcmax*.70), color:"#34d399", usage:"Footing facile — 70% du volume" },
    { z:3, name:"Seuil",          min:Math.round(fcmax*.70), max:Math.round(fcmax*.80), color:"#fbbf24", usage:"Tempo vendredi" },
    { z:4, name:"Lactique",       min:Math.round(fcmax*.80), max:Math.round(fcmax*.90), color:"#f97316", usage:"Fractionné jeudi" },
    { z:5, name:"VO2max",         min:Math.round(fcmax*.90), max:fcmax,                  color:"#ef4444", usage:"Sprint final uniquement" },
  ];
}
const ZONES = calcZones();
const Z2 = ZONES[1], Z3 = ZONES[2], Z4 = ZONES[3];

function getGoal(w, bestPace) {
  if (w < 78 && bestPace && bestPace < 360) return { label:"Sub 4h00", pace:341, str:"5'41\"" };
  if (w < 80 && bestPace && bestPace < 390) return { label:"Sub 4h15", pace:362, str:"6'02\"" };
  return { label:"Sub 4h30", pace:382, str:"6'22\"" };
}
function fmtPace(s) { return `${Math.floor(s/60)}'${String(s%60).padStart(2,"0")}"`; }
function toTours(km) { return Math.round(km * 1000 / PROFILE.trackLength); }
function getPhase(w) { return PHASES.find(p => w>=p.r[0] && w<=p.r[1]) || PHASES[0]; }
function getWeekNum() { return Math.max(1, Math.min(28, Math.ceil((new Date()-new Date(PROFILE.startDate))/(7*86400000)))); }
function daysLeft() { return Math.ceil((new Date(PROFILE.marathonDate)-new Date())/86400000); }
function todayIdx() { return (new Date().getDay()+6)%7; }
function nextWed() {
  const t=new Date(), d=(3-t.getDay()+7)%7||7, w=new Date(t);
  w.setDate(t.getDate()+d);
  return w.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
}
function estimateFat(wLost) {
  const fKg = PROFILE.startWeight*(PROFILE.startFat/100) - wLost*0.75;
  return Math.max(10,(fKg/(PROFILE.startWeight-wLost)*100)).toFixed(1);
}

/* ─── PHASES ─── */
const PHASES = [
  { name:"Base",         r:[1,4],   color:"#34d399", desc:"Construire les bases" },
  { name:"Développement",r:[5,10],  color:"#fbbf24", desc:"Augmenter le volume" },
  { name:"Spécifique",   r:[11,18], color:"#f97316", desc:"Allure marathon" },
  { name:"Affinage",     r:[19,24], color:"#60a5fa", desc:"Réduire et affûter" },
  { name:"J-Semaine",    r:[25,28], color:"#e879f9", desc:"Dernière ligne droite" },
];

/* ─── PROGRAMME ─── */
// Échauffement genou obligatoire
const KNEE_WARMUP = `ÉCHAUFFEMENT GENOU GAUCHE (5min — OBLIGATOIRE)\n• Rotation rotule assis 20×/sens\n• Élévation jambe tendue 15×\n• Mini-squat 90° lent 10×\n• Marche montée de genoux 2min\n→ Si douleur franche : arrêt séance, glace 15min`;

// Bloc abdos progressif
function absBlock(w) {
  if (w <= 8) return `\nABDOMINAUX (12min)\n① Gainage frontal 3×45s\n② Gainage latéral 2×30s/côté\n③ Crunch bicycle 3×15\n④ Relevé de genoux suspendu 3×12`;
  if (w <= 16) return `\nABDOMINAUX (15min)\n① Gainage frontal 3×60s\n② Gainage latéral 3×45s/côté\n③ Crunch rotation 3×20\n④ Relevé de jambes 3×15\n⑤ Dragon flag négatif 3×6`;
  return `\nABDOMINAUX (15min)\n① Gainage dynamique 3×60s\n② Windshield wiper 3×12\n③ Hollow body hold 3×45s\n④ Relevé de jambes lesté 3×15\n⑤ Ab wheel rollout 3×10`;
}

function buildWeek(w, goalPace) {
  const ep = fmtPace(Math.round(goalPace*1.20));
  const tp = fmtPace(Math.round(goalPace*1.06));
  const fp = fmtPace(Math.round(goalPace*0.90));
  const mp = fmtPace(goalPace);

  let longKm, fracReps, fracDur, tempoMin, easyKm;
  if (w<=4)       { longKm=14+w;                  fracReps=5; fracDur=3; tempoMin=15+w;       easyKm=7+w*.5; }
  else if (w<=10) { longKm=19+(w-5)*1.5;           fracReps=6+Math.floor((w-5)/2); fracDur=4; tempoMin=22+(w-5)*3; easyKm=9+w*.4; }
  else if (w<=18) { longKm=Math.min(34,26+(w-11)); fracReps=8; fracDur=5; tempoMin=35+(w-11)*2; easyKm=11+(w-11)*.3; }
  else if (w<=24) { longKm=Math.max(22,34-(w-19)*2); fracReps=6; fracDur=4; tempoMin=25; easyKm=10; }
  else            { longKm=Math.max(10,22-(w-25)*4); fracReps=5; fracDur=3; tempoMin=15; easyKm=8; }
  longKm = Math.round(longKm*10)/10;
  easyKm = Math.round(easyKm*10)/10;
  const easyTours = toTours(easyKm);
  const longTours = toTours(longKm);
  const fracKm = Math.round((fracReps*.7+4)*10)/10;

  return [
    {
      day:"Lun", type:"gym", icon:"🏋️", label:"Salle A — Force + Abdos",
      time:"18h30", duration:65, km:null, fcZone:null,
      detail:`${KNEE_WARMUP}\n\nFORCE (3 tours — charge progressive)\n① Gobelet squat 4×12 — tempo 3s descente, pause bas\n② Hip thrust 4×15 — serrer fessiers au max\n③ Romanian deadlift 3×12 — dos droit\n④ Step-up banc 3×15/jambe — genou gauche contrôlé\n⑤ Mollets unilatéraux 3×20/jambe${absBlock(w)}\n\nRETOUR AU CALME\n• Étirements ischio 2×45s\n• Étirements psoas-iliaque 2×45s\n• Glaçage genou gauche 10min si gêne`
    },
    {
      day:"Mar", type:"run", icon:"🏃", label:"Footing aérobie — piste",
      time:"18h30", duration:Math.round(easyKm*(goalPace*1.2)/60), km:easyKm,
      tours:easyTours, fcZone:`${Z2.min}–${Z2.max} bpm`,
      detail:`${KNEE_WARMUP}\n\n${easyKm} km — ${easyTours} tours de piste\nAllure : ${ep}/km · Zone 2 : ${Z2.min}–${Z2.max} bpm\n\n⚠️ Tu dois parler en phrases complètes\nSi genou chauffe → marche 1 tour, reprends\n\nÉCHAUFF : 2 tours marche active\nCOURSE : allure strictement conversationnelle\nFIN : 2 tours marche + étirements mollets\n\n🔥 Zone 2 = brûle les graisses en priorité`
    },
    {
      day:"Mer", type:"gym", icon:"🏋️", label:"Salle B — Gainage & Mobilité + Abdos",
      time:"18h30", duration:55, km:null, fcZone:null,
      detail:`${KNEE_WARMUP}\n\nMOBILITÉ (10min)\n• Cat-cow 10 reps\n• Hip circles 10/côté\n• Leg swings contrôlés 10/jambe\n\nSTABILITÉ FONCTIONNELLE (3 tours)\n① Pont fessier unilatéral 3×15/jambe\n② Planche avec toucher épaules 3×45s\n③ Mountain climbers 3×30s\n④ VMO squat 1/4 amplitude 3×20 — renforce le genou${absBlock(w)}\n\nSOUPLESSE (10min)\n• Pigeon 60s/côté\n• Quad stretch 45s/jambe\n• Rouleau mousse mollets + IT band\n\n💡 VMO squat = muscle stabilisateur du genou — priorité`
    },
    {
      day:"Jeu", type:"frac", icon:"⚡",
      label: w<=4?"Fractionné intro":w<=10?"Fractionné volume":"Fractionné intensif",
      time:"18h30", duration:55, km:fracKm,
      tours:toTours(fracKm), fcZone:`${Z4.min}–${Z4.max} bpm`,
      detail:`${KNEE_WARMUP}\n\nÉCHAUFFEMENT (15min)\n• 5 tours trot très facile\n• Gammes : talons-fesses, montées genoux, 3 accélérations\n\nFRACTIONNÉ\n${fracReps}×${fracDur}min à ${fp}/km · Zone 4 : ${Z4.min}–${Z4.max} bpm\n→ Récup : ${fracDur<=3?"2min":"90s"} trot entre chaque\n→ Environ ${Math.round(fracDur*1000/goalPace*0.9)} tours par répétition\n\n⚠️ Difficile de parler mais tenir toute la durée\nSi genou : réduire à ${fracReps-1} répétitions\n\nRETOUR (3 tours faciles + étirements)`
    },
    {
      day:"Ven", type:"tempo", icon:"🔥",
      label: w<=6?"Tempo découverte":w<=14?"Tempo marathon":"Tempo spécifique",
      time:"18h30", duration:55, km:Math.round((tempoMin/(goalPace/60)+3)*10)/10,
      tours:toTours(Math.round((tempoMin/(goalPace/60)+3)*10)/10), fcZone:`${Z3.min}–${Z3.max} bpm`,
      detail:`${KNEE_WARMUP}\n\nÉCHAUFFEMENT : 4 tours faciles\n\nTEMPO : ${tempoMin}min à ${tp}/km\n→ Zone 3 : ${Z3.min}–${Z3.max} bpm\n→ 2-3 mots max possible\n→ Environ ${Math.round(tempoMin*1000/(goalPace*1.06)/PROFILE.trackLength)} tours\n\n${w>=10?`SEGMENT MARATHON : 5 derniers tours à ${mp}/km\n→ Mémoriser cette sensation\n`:""}\nRETOUR : 3 tours très faciles\n\n🎯 Vendredi = sentir l'allure marathon dans les jambes`
    },
    {
      day:"Sam", type:"long", icon:"🌄", label:"Sortie longue — piste",
      time:"18h30", duration:Math.round(longKm*(goalPace*1.22)/60), km:longKm,
      tours:longTours, fcZone:`${Z2.min-10}–${Z2.max} bpm`,
      detail:`${KNEE_WARMUP}\n\n${longKm} km — ${longTours} tours de piste\nAllure libre : ${ep}/km · Zone 1-2\n\nRAVITAILLEMENT\n• 1 gel ou 2 dattes toutes les 45min\n• 200ml eau toutes les 20min\n• Sel si > 2h\n\n${w>=14?`SEGMENT FINAL\n→ Les ${toTours(5)} derniers tours à allure marathon ${mp}\n`:""}\n${w>=20?"⚠️ SORTIE MAX — récup totale dimanche\n→ 40g glucides dans les 30min après\n":""}\n💡 Genou : surveiller à partir du ${Math.round(longTours/2)}ème tour`
    },
    {
      day:"Dim", type:"rest", icon:"😴", label:"Récupération totale",
      time:"Toute la journée", duration:0, km:null, fcZone:null,
      detail:`REPOS COMPLET\n\n• Marche légère 20min max\n• Étirements doux 20min\n• Rouleau mousse mollets + IT band\n• Glaçage préventif genou gauche 10min\n• Hydratation : 2,5L minimum\n• Sommeil : 8h minimum\n\n🥘 BATCHCOOKING DU DIMANCHE\n→ Voir onglet Batch pour le plan complet\n\n⚖️ Pesée mercredi matin — protocole strict`
    },
  ];
}

/* ─── BATCHCOOKING ─── */
const BATCH = {
  duration: "~1h30",
  intro: "Prépare tout le dimanche soir. Tu n'as plus à réfléchir la semaine — juste assembler en 5min.",
  prep: [
    {
      cat: "🍚 Féculents (45min four + plaques)",
      color: "#fbbf24",
      items: [
        { name:"Riz basmati", qty:"500g cru → ~1,2kg cuit", how:"Cuisson normale. Divise en 5 boîtes de 240g. Frigo 5 jours.", use:"Déjeuner lundi→vendredi" },
        { name:"Patate douce", qty:"1kg → couper en cubes", how:"Four 200° 25min avec huile olive + sel. Boîte unique.", use:"Post-salle lundi + mercredi" },
        { name:"Pâtes complètes", qty:"400g cru", how:"Al dente uniquement. Boîte hermétique. 4 jours max.", use:"Dîner après course (mar, jeu, ven)" },
      ]
    },
    {
      cat: "🥩 Protéines (30min)",
      color: "#ef4444",
      items: [
        { name:"Poulet grillé", qty:"1kg filets", how:"Poêle grill 6min/face, herbes de Provence + ail. 5 portions de 200g.", use:"Déjeuner × 5 jours" },
        { name:"Bœuf haché 5%", qty:"400g", how:"Poêle + sauce tomate. 2 portions de 200g. Frigo 3 jours.", use:"Dîner sortie longue + 1 soir" },
        { name:"Œufs durs", qty:"8 œufs", how:"10min eau bouillante. Coquille non pelée = 1 semaine frigo.", use:"Salade déjeuner + collation" },
      ]
    },
    {
      cat: "🥦 Légumes (20min)",
      color: "#34d399",
      items: [
        { name:"Brocoli + carottes vapeur", qty:"600g + 400g", how:"Cuit-vapeur 12min. Boîte unique. 4 jours frigo.", use:"Accompagnement tous les repas" },
        { name:"Épinards frais", qty:"200g", how:"Ne pas cuire — prêts à l'emploi. Juste laver.", use:"Salade + poêlée rapide 3min" },
        { name:"Betterave cuite", qty:"4 pièces", how:"Achetée cuite. Couper en dés, boîte fermée.", use:"Dîner post-sortie longue" },
      ]
    },
    {
      cat: "🫙 Prêt à l'emploi (10min)",
      color: "#60a5fa",
      items: [
        { name:"Fromage blanc 0%", qty:"1kg → 5 portions", how:"Divise en 5 ramequins avec couvercle.", use:"Soir × 5 jours" },
        { name:"Amandes + dattes", qty:"Doser par 30g + 2", how:"Prépare 5 sachets hebdo. Pas de pesée chaque jour.", use:"Collation 16h × 5 jours" },
        { name:"Vinaigrette maison", qty:"1 bocal", how:"4 cuil. olive + 2 citron + moutarde + sel. Tient 2 semaines.", use:"Salade chaque midi" },
      ]
    },
  ],
  rapide: [
    { name:"Saumon / poisson blanc", time:"10min", how:"Toujours frais, jamais préparé à l'avance. Poêle + citron." },
    { name:"Salade composée", time:"5min", how:"Assemble avec ce qui est déjà prêt : riz + poulet + légumes + vinaigrette." },
    { name:"Omelette", time:"5min", how:"2 œufs + épinards + fromage. Dépannage rapide." },
    { name:"Shake récup post-course", time:"2min", how:"500ml lait végétal + banane + 1 cuil. beurre cacahuète. Blender." },
  ],
  weekly: {
    lundi:   { midi:"Riz + poulet + légumes vapeur", soir:"Post-salle : patate douce + poulet + brocoli" },
    mardi:   { midi:"Salade : riz + thon + épinards + vinaigrette", soir:"Pâtes + saumon (frais, 10min)" },
    mercredi:{ midi:"Riz + œuf dur + légumes + vinaigrette", soir:"Post-salle : patate douce + bœuf haché" },
    jeudi:   { midi:"Salade composée + poulet froid", soir:"Pâtes + poulet + épinards sautés" },
    vendredi:{ midi:"Riz + thon + betterave", soir:"Pâtes + saumon frais + épinards (post-tempo)" },
    samedi:  { midi:"Récup sortie longue : pâtes + bœuf + sauce tomate", soir:"Poisson blanc + légumes rôtis" },
    dimanche:{ midi:"Repas libre (resto OK)", soir:"Léger : œufs + salade + pain complet" },
  }
};

/* ─── NUTRITION CALORIE CYCLING ─── */
const MEALS = {
  run:  { label:"Course / Fractionné / Tempo", cal:2780, deficit:false, macros:{p:180,g:310,l:85}, plan:[
    { t:"17h00", name:"Pré-séance (30min avant)", icon:"⚡", kcal:270, items:["1 banane mûre","30g beurre de cacahuète","200ml eau","→ Léger — séance le soir"] },
    { t:"20h00", name:"Dîner récupération", icon:"🍝", kcal:850, items:["150g pâtes complètes cuites","150g saumon grillé citron","Épinards sautés ail-olive","→ Protéines dans les 45min post-effort"] },
    { t:"12h30", name:"Déjeuner (bureau)", icon:"☀️", kcal:680, items:["Boîte batch : riz + poulet + légumes","Vinaigrette maison","1 fruit"] },
    { t:"7h30",  name:"Petit-déjeuner", icon:"🌅", kcal:450, items:["80g flocons d'avoine + lait végétal","1 banane ou fruits","Café"] },
    { t:"22h00", name:"Caséine soir", icon:"🌙", kcal:180, items:["200g fromage blanc 0%","Miel + amandes"] },
  ]},
  gym:  { label:"Salle de sport", cal:2600, deficit:false, macros:{p:180,g:290,l:85}, plan:[
    { t:"7h30",  name:"Petit-déjeuner", icon:"🌅", kcal:520, items:["2 œufs + 2 blancs","2 tranches pain complet","½ avocat","Café"] },
    { t:"12h30", name:"Déjeuner (bureau)", icon:"☀️", kcal:620, items:["Boîte batch : riz + poulet + légumes","Vinaigrette","Yaourt nature"] },
    { t:"17h00", name:"Pré-salle (1h avant)", icon:"⚡", kcal:250, items:["1 banane","30g beurre cacahuète","200ml eau"] },
    { t:"20h00", name:"Post-salle — 30min max", icon:"💪", kcal:680, items:["Boîte batch : patate douce + poulet/bœuf","Brocoli vapeur","→ Fenêtre anabolique : 30min max"] },
    { t:"22h30", name:"Caséine", icon:"🌙", kcal:180, items:["Fromage blanc 0%","Baies surgelées"] },
  ]},
  long: { label:"Sortie longue", cal:3300, deficit:false, macros:{p:170,g:420,l:85}, plan:[
    { t:"17h00", name:"Pré-séance", icon:"⚡", kcal:380, items:["2 tranches pain complet","Beurre cacahuète","Jus d'orange 200ml","→ PAS de gras ni fibres lourds"] },
    { t:"Pendant", name:"Ravitaillement", icon:"💧", kcal:300, items:["1 gel/2 dattes toutes les 45min","200ml eau toutes les 20min","Électrolytes si > 1h30"] },
    { t:"20h30", name:"Récup immédiate", icon:"🥛", kcal:380, items:["Shake : 500ml lait végétal + banane","→ Fenêtre anabolique : 30min MAX"] },
    { t:"21h00", name:"Dîner récup", icon:"🍝", kcal:950, items:["Boîte batch : pâtes + bœuf sauce tomate","Salade verte","Parmesan 20g"] },
    { t:"22h30", name:"Caséine", icon:"🌙", kcal:180, items:["Fromage blanc 0%","Miel"] },
  ]},
  rest: { label:"Jour repos — Déficit actif", cal:2100, deficit:true, macros:{p:165,g:200,l:70}, plan:[
    { t:"8h00",  name:"Petit-déjeuner léger", icon:"🌅", kcal:380, items:["2 œufs brouillés","1 tranche pain complet","Café","→ Glucides réduits : pas d'effort aujourd'hui"] },
    { t:"12h30", name:"Déjeuner protéiné", icon:"🥗", kcal:580, items:["Boîte batch : poulet + légumes + salade","Vinaigrette légère","Œuf dur"] },
    { t:"16h00", name:"Collation légère", icon:"🍎", kcal:160, items:["1 pomme","20g amandes","→ Favorise la lipolyse en déficit"] },
    { t:"19h30", name:"Dîner léger", icon:"🌿", kcal:600, items:["200g poisson blanc","Légumes vapeur batch","→ PAS de pâtes/riz ce soir"] },
    { t:"21h30", name:"Caséine", icon:"🌙", kcal:160, items:["Fromage blanc 0%","→ Préserve le muscle pendant le déficit"] },
  ]},
};

/* ─── SHOPPING ─── */
const SHOPPING = [
  { cat:"🥩 Protéines", items:[
    { name:"Filets de poulet", qty:"2 kg", tip:"Base batchcooking × 2 semaines" },
    { name:"Saumon (frais ou surgelé)", qty:"800 g", tip:"Frais seulement — jamais en batch" },
    { name:"Thon au naturel", qty:"8 boîtes", tip:"Déjeuner rapide bureau" },
    { name:"Bœuf haché 5% MG", qty:"800 g", tip:"Batch sauce tomate × 2" },
    { name:"Œufs", qty:"2 douzaines", tip:"Durs en batch + omelette dépannage" },
    { name:"Fromage blanc 0%", qty:"2 kg", tip:"Caséine soir × 14 jours" },
    { name:"Poisson blanc (cabillaud)", qty:"600 g", tip:"Dîner jours repos" },
  ]},
  { cat:"🌾 Glucides", items:[
    { name:"Riz basmati", qty:"2 kg", tip:"Batch dimanche × 2 semaines" },
    { name:"Pâtes complètes", qty:"1,5 kg", tip:"Post-course / post-fractionné" },
    { name:"Flocons d'avoine", qty:"1 kg", tip:"Petit-déj quotidien" },
    { name:"Pain complet aux graines", qty:"2 paquets", tip:"Matin + pré-salle" },
    { name:"Patate douce", qty:"2 kg", tip:"Batch four × post-salle" },
    { name:"Bananes mûres", qty:"3 régimes", tip:"Pré-séance + shake récup" },
    { name:"Dattes Medjool", qty:"500 g", tip:"Ravitaillement piste + collation" },
  ]},
  { cat:"🥑 Lipides saines", items:[
    { name:"Avocats", qty:"6 pièces", tip:"Petit-déj + salade" },
    { name:"Amandes nature", qty:"500 g", tip:"Sachets collation pré-dosés" },
    { name:"Huile d'olive extra-vierge", qty:"1 L", tip:"Cuisson + vinaigrette batch" },
    { name:"Beurre de cacahuète naturel", qty:"2 pots", tip:"Pré-séance + shake" },
    { name:"Noix de cajou", qty:"300 g", tip:"Fer + zinc + collation" },
  ]},
  { cat:"🥦 Légumes", items:[
    { name:"Brocoli", qty:"1 kg", tip:"Batch vapeur — se conserve 4 jours" },
    { name:"Carottes", qty:"1 kg", tip:"Batch vapeur avec le brocoli" },
    { name:"Épinards frais", qty:"600 g", tip:"Crus en salade ou 3min poêle" },
    { name:"Patate douce", qty:"2 kg", tip:"(voir glucides — double usage)" },
    { name:"Betterave cuite", qty:"4 pièces", tip:"Post-sortie longue — nitrates" },
    { name:"Courgettes", qty:"1 kg", tip:"Rôties au four avec la patate douce" },
    { name:"Tomates cerises", qty:"500 g", tip:"Salade bureau — antioxydants" },
  ]},
  { cat:"🫙 Épicerie & Sport", items:[
    { name:"Miel pur d'acacia", qty:"1 pot", tip:"Fromage blanc soir + matin" },
    { name:"Lait végétal avoine/soja", qty:"4 L", tip:"Shake récup + avoine" },
    { name:"Sauce tomate sans sucre", qty:"4 bocaux", tip:"Bœuf haché batch" },
    { name:"Moutarde de Dijon", qty:"1 pot", tip:"Vinaigrette batch" },
    { name:"Citrons", qty:"6 pièces", tip:"Vinaigrette + saumon + eau détox" },
    { name:"Curcuma + poivre noir", qty:"1 chacun", tip:"Anti-inflammatoire — genou ++" },
    { name:"Gels énergétiques", qty:"10 unités", tip:"Sorties > 1h — 1 toutes les 45min" },
    { name:"Eau pétillante magnésium", qty:"12 L", tip:"Post-effort — minéraux" },
  ]},
];

/* ─── PHYSIQUE MILESTONES ─── */
const MILESTONES = [
  { m:1, w:"~83kg", f:"~27%", look:"Silhouette qui s'affine, légèreté perceptible", color:"#60a5fa" },
  { m:2, w:"~81kg", f:"~25%", look:"Visage plus défini, taille plus fine, jambes toniques", color:"#34d399" },
  { m:3, w:"~79kg", f:"~23%", look:"Épaules marquées, ventre plus plat, début de définition", color:"#fbbf24" },
  { m:5, w:"~77kg", f:"~21%", look:"Physique athlétique visible, abdos qui se dessinent à l'effort", color:"#f97316" },
  { m:7, w:"~75kg", f:"~19%", look:"Transformation complète. Physique de coureur athlétique. Abdos visibles si nutrition suivie.", color:"#e879f9" },
];

/* ─── DESIGN SYSTEM ─── */
const G = {
  bg:"#0c0c10", border:"rgba(255,255,255,0.08)",
  accent:"#34d399", dim:"rgba(52,211,153,0.12)",
  text:"#f0f0ea", muted:"#70706a",
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  ::-webkit-scrollbar{display:none;}
  input,button{outline:none;font-family:'Sora',sans-serif;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
  .fu{animation:fadeUp 0.3s ease forwards}
  .press:active{transform:scale(0.97)}
  .pulse{animation:pulse 2s infinite}
`;

function Bar({v,max,color=G.accent,h=4}) {
  return <div style={{width:"100%",height:h,background:"rgba(255,255,255,0.07)",borderRadius:99,overflow:"hidden"}}>
    <div style={{width:`${Math.min(100,v/max*100)}%`,height:"100%",background:color,borderRadius:99,transition:"width 0.8s ease"}}/>
  </div>;
}
function Ring({pct,color,size=60,stroke=5}) {
  const r=(size-stroke)/2,c=2*Math.PI*r;
  return <svg width={size} height={size} style={{transform:"rotate(-90deg)",flexShrink:0}}>
    <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke}/>
    <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
      strokeDasharray={`${pct/100*c} ${c}`} strokeLinecap="round" style={{transition:"stroke-dasharray 0.8s ease"}}/>
  </svg>;
}
function Chip({children,color=G.accent,sm}) {
  return <span style={{display:"inline-flex",alignItems:"center",padding:sm?"2px 8px":"3px 10px",borderRadius:99,background:`${color}18`,color,fontSize:sm?10:11,fontFamily:"'JetBrains Mono',monospace",whiteSpace:"nowrap"}}>{children}</span>;
}
function Card({children,s={}}) {
  return <div style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${G.border}`,borderRadius:20,padding:18,...s}}>{children}</div>;
}
function ST({children}) {
  return <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted,letterSpacing:"0.15em",textTransform:"uppercase",marginBottom:12}}>{children}</div>;
}
function Acc({title,children,color=G.accent,badge}) {
  const [open,setOpen]=useState(false);
  return (
    <div style={{marginBottom:7}}>
      <div onClick={()=>setOpen(!open)} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 16px",background:"rgba(255,255,255,0.04)",border:`1px solid ${G.border}`,borderRadius:open?"16px 16px 0 0":16,cursor:"pointer"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:13,fontWeight:600}}>{title}</span>
          {badge&&<Chip color={color} sm>{badge}</Chip>}
        </div>
        <span style={{color:G.muted,fontSize:11,transition:"transform 0.2s",transform:open?"rotate(180deg)":"none"}}>▾</span>
      </div>
      {open&&<div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${G.border}`,borderTop:"none",borderRadius:"0 0 16px 16px",padding:"14px 16px"}}>{children}</div>}
    </div>
  );
}

const TABS = [
  {id:"today",icon:"📍",label:"Aujourd'hui"},
  {id:"week",icon:"📅",label:"Semaine"},
  {id:"batch",icon:"🥘",label:"Batch"},
  {id:"nutrition",icon:"🥗",label:"Nutrition"},
  {id:"physique",icon:"💪",label:"Physique"},
  {id:"zones",icon:"❤️",label:"Zones"},
  {id:"shop",icon:"🛒",label:"Courses"},
  {id:"stats",icon:"📊",label:"Stats"},
];

export default function App() {
  const [tab,setTab]=useState("today");
  const [week,setWeek]=useState(getWeekNum());
  const [weights,setWeights]=useState(()=>{
    try{const s=localStorage.getItem("cedric_weights");return s?JSON.parse(s):[{date:"17/03/2026",val:85}];}
    catch{return [{date:"17/03/2026",val:85}];}
  });
  const [bestPace,setBestPace]=useState(()=>{
    try{const s=localStorage.getItem("cedric_bestPace");return s?parseInt(s):null;}
    catch{return null;}
  });
  const [perfs,setPerfs]=useState(()=>{
    try{const s=localStorage.getItem("cedric_perfs");return s?JSON.parse(s):{};}
    catch{return {};}
  });
  const [logI,setLogI]=useState(null);
  const [lf,setLf]=useState({km:"",time:"",feel:3,note:""});
  const [showW,setShowW]=useState(false);
  const [wIn,setWIn]=useState("");
  const [mealTab,setMealTab]=useState("run");
  const [shopDone,setShopDone]=useState(()=>{
    try{const s=localStorage.getItem("cedric_shop");return s?JSON.parse(s):{};}
    catch{return {};}
  });
  const [batchDone,setBatchDone]=useState(()=>{
    try{const s=localStorage.getItem("cedric_batch");return s?JSON.parse(s):{};}
    catch{return {};}
  });
  const [expDay,setExpDay]=useState(null);
  const [expMeal,setExpMeal]=useState(null);
  const [expShop,setExpShop]=useState(null);
  const [expZone,setExpZone]=useState(null);

  const cw=weights[weights.length-1].val;
  const wLost=PROFILE.startWeight-cw;
  const goal=getGoal(cw,bestPace);
  const wp=buildWeek(week,goal.pace);
  const phase=getPhase(week);
  const ti=todayIdx();
  const todaySess=wp[ti];
  const dl=daysLeft();
  const pct=Math.round(week/28*100);
  const weekKm=wp.reduce((a,d)=>a+(d.km||0),0);
  const loggedN=Object.keys(perfs).filter(k=>k.startsWith(`w${week}-`)).length;
  const feels=["😰","😕","😐","😊","🔥"];
  const estFat=parseFloat(estimateFat(wLost));
  const tc=t=>({run:"#34d399",gym:"#f97316",frac:"#ef4444",tempo:"#fbbf24",long:"#60a5fa",rest:"#888880"}[t]||G.accent);

  const saveLog=()=>{
    const sess=wp[logI];
    if(sess?.type==="run"&&lf.km&&lf.time){
      const p=lf.time.split(":").map(Number);
      const s=p[0]*3600+(p[1]||0)*60;
      const pace=Math.round(s/parseFloat(lf.km));
      setBestPace(prev=>prev?Math.min(prev,pace):pace);
    }
    setPerfs(p=>({...p,[`w${week}-${logI}`]:{...lf,date:new Date().toLocaleDateString("fr-FR")}}));
    setLogI(null); setLf({km:"",time:"",feel:3,note:""});
  };

  const addWeight=()=>{
    const v=parseFloat(wIn);
    if(v>40&&v<200) setWeights(w=>[...w,{date:new Date().toLocaleDateString("fr-FR"),val:v}]);
    setWIn(""); setShowW(false);
  };

  // Persistance localStorage
  useEffect(()=>{try{localStorage.setItem("cedric_perfs",JSON.stringify(perfs));}catch{}},[perfs]);
  useEffect(()=>{try{localStorage.setItem("cedric_weights",JSON.stringify(weights));}catch{}},[weights]);
  useEffect(()=>{try{localStorage.setItem("cedric_shop",JSON.stringify(shopDone));}catch{}},[shopDone]);
  useEffect(()=>{try{localStorage.setItem("cedric_batch",JSON.stringify(batchDone));}catch{}},[batchDone]);
  useEffect(()=>{try{if(bestPace)localStorage.setItem("cedric_bestPace",String(bestPace));}catch{}},[bestPace]);

  const mealTypeForToday = todaySess?.type==="rest"?"rest":todaySess?.type==="long"?"long":todaySess?.type==="gym"?"gym":"run";

  return (
    <div style={{fontFamily:"'Sora',sans-serif",background:G.bg,minHeight:"100vh",maxWidth:430,margin:"0 auto",color:G.text,overflowX:"hidden",position:"relative"}}>
      <style>{CSS}</style>

      {/* Glows */}
      <div style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"none"}}>
        <div style={{position:"absolute",top:-80,right:-60,width:250,height:250,borderRadius:"50%",background:"radial-gradient(circle, rgba(52,211,153,0.09) 0%, transparent 70%)"}}/>
        <div style={{position:"absolute",bottom:100,left:-80,width:200,height:200,borderRadius:"50%",background:"radial-gradient(circle, rgba(249,115,22,0.06) 0%, transparent 70%)"}}/>
      </div>

      {/* ── HEADER ── */}
      <div style={{position:"relative",zIndex:1,padding:"52px 20px 0"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
          <div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.accent,letterSpacing:"0.2em",textTransform:"uppercase",marginBottom:5}}>
              Marathon de Lyon · 4 Oct 2026
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
              <div style={{fontSize:27,fontWeight:800,letterSpacing:"-0.03em"}}>{goal.label}</div>
              {goal.label!=="Sub 4h30"&&<span className="pulse" style={{fontSize:10,background:"rgba(52,211,153,0.2)",color:G.accent,padding:"3px 8px",borderRadius:99,fontFamily:"'JetBrains Mono',monospace"}}>↑ UPGRADÉ</span>}
            </div>
            <div style={{fontSize:11,color:G.muted,marginTop:4}}>{goal.str}/km · FC max {fcmax} bpm · Piste 400m</div>
          </div>
          <div style={{position:"relative",width:58,height:58,flexShrink:0}}>
            <Ring pct={pct} color={phase.color} size={58} stroke={5}/>
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              <div style={{fontSize:14,fontWeight:800,color:phase.color}}>{dl}</div>
              <div style={{fontSize:7,color:G.muted,letterSpacing:"0.06em"}}>JOURS</div>
            </div>
          </div>
        </div>

        {/* Dual goal */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:8}}>
          <div style={{background:"rgba(52,211,153,0.07)",border:"1px solid rgba(52,211,153,0.22)",borderRadius:12,padding:"10px 12px"}}>
            <div style={{fontSize:9,color:G.accent,fontFamily:"'JetBrains Mono',monospace",letterSpacing:"0.12em",marginBottom:3}}>🏃 MARATHON</div>
            <div style={{fontSize:14,fontWeight:700}}>{goal.label}</div>
            <div style={{fontSize:10,color:G.muted}}>S{week}/28 · ~{Math.round(weekKm)}km</div>
          </div>
          <div style={{background:"rgba(249,115,22,0.07)",border:"1px solid rgba(249,115,22,0.22)",borderRadius:12,padding:"10px 12px"}}>
            <div style={{fontSize:9,color:"#f97316",fontFamily:"'JetBrains Mono',monospace",letterSpacing:"0.12em",marginBottom:3}}>💪 PHYSIQUE</div>
            <div style={{fontSize:14,fontWeight:700}}>{estFat}% MG</div>
            <div style={{fontSize:10,color:G.muted}}>Cible : 18-20%</div>
          </div>
        </div>
        <Bar v={week} max={28} color={phase.color} h={2}/>
      </div>

      {/* ── TABS ── */}
      <div style={{position:"sticky",top:0,zIndex:10,background:`${G.bg}f2`,backdropFilter:"blur(16px)",padding:"12px 20px 0"}}>
        <div style={{display:"flex",gap:6,overflowX:"auto",paddingBottom:14}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} className="press" style={{
              flexShrink:0,padding:"8px 13px",borderRadius:11,border:"none",cursor:"pointer",
              fontSize:12,fontWeight:tab===t.id?700:400,
              background:tab===t.id?G.accent:"rgba(255,255,255,0.05)",
              color:tab===t.id?"#0c0c10":G.muted,transition:"all 0.2s",
            }}>{t.icon} {t.label}</button>
          ))}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div style={{position:"relative",zIndex:1,padding:"4px 20px 120px"}}>

        {/* ═══ TODAY ═══ */}
        {tab==="today"&&todaySess&&(
          <div className="fu">
            <Card s={{marginBottom:12,padding:20}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
                <div style={{flex:1,paddingRight:10}}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted,letterSpacing:"0.1em",marginBottom:5}}>
                    {new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}).toUpperCase()}
                  </div>
                  <div style={{fontSize:20,fontWeight:800,letterSpacing:"-0.02em",lineHeight:1.2}}>{todaySess.icon} {todaySess.label}</div>
                  <div style={{fontSize:12,color:G.muted,marginTop:4}}>🕕 {todaySess.time}</div>
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:5,alignItems:"flex-end"}}>
                  <Chip color={tc(todaySess.type)}>{todaySess.duration>0?`${todaySess.duration}min`:"Repos"}</Chip>
                  {todaySess.fcZone&&<Chip color="#e879f9" sm>{todaySess.fcZone}</Chip>}
                  {todaySess.tours&&<Chip color="#60a5fa" sm>{todaySess.tours} tours</Chip>}
                </div>
              </div>

              <div style={{background:"rgba(255,255,255,0.03)",border:`1px solid ${G.border}`,borderRadius:14,padding:14,marginBottom:14,fontSize:12,color:"#b8b8b0",lineHeight:1.8,whiteSpace:"pre-line"}}>
                {todaySess.detail}
              </div>

              {todaySess.type!=="rest"&&(
                <>
                  {perfs[`w${week}-${ti}`] ? (
                    <div>
                      <div style={{background:"rgba(52,211,153,0.12)",border:"1px solid rgba(52,211,153,0.35)",borderRadius:14,padding:"14px 16px",marginBottom:10}}>
                        <div style={{fontSize:13,fontWeight:700,color:G.accent,marginBottom:8}}>✅ Séance validée !</div>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                          {perfs[`w${week}-${ti}`].km&&(
                            <div style={{background:"rgba(255,255,255,0.05)",borderRadius:10,padding:"10px 8px",textAlign:"center"}}>
                              <div style={{fontSize:18,fontWeight:800,color:G.accent}}>{perfs[`w${week}-${ti}`].km} km</div>
                              <div style={{fontSize:10,color:G.muted,marginTop:2}}>Distance</div>
                            </div>
                          )}
                          {perfs[`w${week}-${ti}`].time&&(
                            <div style={{background:"rgba(255,255,255,0.05)",borderRadius:10,padding:"10px 8px",textAlign:"center"}}>
                              <div style={{fontSize:18,fontWeight:800,color:G.accent}}>{perfs[`w${week}-${ti}`].time}</div>
                              <div style={{fontSize:10,color:G.muted,marginTop:2}}>Durée</div>
                            </div>
                          )}
                        </div>
                        {perfs[`w${week}-${ti}`].feel&&(
                          <div style={{textAlign:"center",fontSize:28,marginTop:10}}>{feels[perfs[`w${week}-${ti}`].feel-1]}</div>
                        )}
                        {perfs[`w${week}-${ti}`].note&&(
                          <div style={{fontSize:12,color:G.muted,marginTop:8,fontStyle:"italic"}}>"{perfs[`w${week}-${ti}`].note}"</div>
                        )}
                      </div>
                      <button onClick={()=>setLogI(ti)} className="press" style={{
                        width:"100%",padding:12,borderRadius:14,border:`1px solid ${G.border}`,
                        background:"transparent",color:G.muted,fontSize:13,cursor:"pointer",
                      }}>✏️ Modifier</button>
                    </div>
                  ) : (
                    <button onClick={()=>setLogI(ti)} className="press" style={{
                      width:"100%",padding:15,borderRadius:14,border:"none",
                      background:G.accent,color:"#0c0c10",fontSize:15,fontWeight:700,cursor:"pointer",
                    }}>✓ Enregistrer ma séance</button>
                  )}
                </>
              )}
            </Card>

            {/* Rappel pesée mardi */}
            {ti===1&&(
              <Card s={{marginBottom:12,border:"1px solid rgba(52,211,153,0.22)",background:"rgba(52,211,153,0.05)"}}>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <div style={{fontSize:22}}>⚖️</div>
                  <div>
                    <div style={{fontSize:13,fontWeight:700,color:G.accent}}>Pesée demain matin — mercredi</div>
                    <div style={{fontSize:11,color:G.muted,marginTop:2}}>À jeun · Après toilettes · En caleçon · Même heure</div>
                  </div>
                </div>
              </Card>
            )}

            {/* Genou alert */}
            <Card s={{marginBottom:12,border:"1px solid rgba(249,115,22,0.2)",background:"rgba(249,115,22,0.05)"}}>
              <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
                <div style={{fontSize:20}}>🦵</div>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:"#f97316"}}>Genou gauche — protocole</div>
                  <div style={{fontSize:11,color:"#b0907a",marginTop:4,lineHeight:1.6}}>
                    Échauffement genou OBLIGATOIRE avant chaque séance (inclus dans le programme). Gêne légère OK. Douleur franche → arrêt + glace 15min. Consulte un kiné du sport avant de démarrer.
                  </div>
                </div>
              </div>
            </Card>

            {/* Nutrition + bureau */}
            <Card>
              <ST>🥗 NUTRITION · {MEALS[mealTypeForToday].label.toUpperCase()}</ST>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:24,fontWeight:800,color:MEALS[mealTypeForToday].deficit?"#f97316":G.accent}}>
                    {MEALS[mealTypeForToday].cal.toLocaleString()} kcal
                  </div>
                  {MEALS[mealTypeForToday].deficit&&<Chip color="#f97316" sm>🔥 Déficit actif</Chip>}
                </div>
                <button onClick={()=>{setMealTab(mealTypeForToday);setTab("nutrition");}} style={{padding:"10px 14px",borderRadius:12,border:`1px solid ${G.border}`,background:"transparent",color:G.accent,fontSize:12,cursor:"pointer",fontWeight:600}}>Menu →</button>
              </div>
            </Card>
          </div>
        )}

        {/* ═══ SEMAINE ═══ */}
        {tab==="week"&&(
          <div className="fu">
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <button onClick={()=>setWeek(w=>Math.max(1,w-1))} className="press" style={{width:40,height:40,borderRadius:12,border:`1px solid ${G.border}`,background:"rgba(255,255,255,0.05)",color:G.text,fontSize:20,cursor:"pointer"}}>‹</button>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:17,fontWeight:700}}>Semaine {week}</div>
                <Chip color={phase.color}>{phase.name} · ~{Math.round(weekKm)} km</Chip>
              </div>
              <button onClick={()=>setWeek(w=>Math.min(28,w+1))} className="press" style={{width:40,height:40,borderRadius:12,border:`1px solid ${G.border}`,background:"rgba(255,255,255,0.05)",color:G.text,fontSize:20,cursor:"pointer"}}>›</button>
            </div>

            <Card s={{marginBottom:12}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
                {[
                  {l:"Volume course",v:`${Math.round(weekKm)} km`},
                  {l:"Séances logées",v:`${loggedN}/5`},
                  {l:"Allure cible",v:goal.str},
                ].map(s=>(
                  <div key={s.l} style={{textAlign:"center"}}>
                    <div style={{fontSize:14,fontWeight:800,color:G.accent}}>{s.v}</div>
                    <div style={{fontSize:10,color:G.muted,marginTop:3}}>{s.l}</div>
                  </div>
                ))}
              </div>
            </Card>

            {wp.map((s,i)=>{
              const key=`w${week}-${i}`, perf=perfs[key];
              const isToday=i===ti&&week===getWeekNum(), exp=expDay===i, c=tc(s.type);
              return (
                <div key={i} style={{marginBottom:7}}>
                  <div onClick={()=>setExpDay(exp?null:i)} style={{
                    display:"flex",alignItems:"center",gap:12,padding:"13px 16px",
                    background:isToday?`${c}0e`:"rgba(255,255,255,0.04)",
                    border:`1px solid ${isToday?`${c}35`:G.border}`,
                    borderRadius:exp?"16px 16px 0 0":16,cursor:"pointer"
                  }}>
                    <div style={{width:36,height:36,borderRadius:10,background:`${c}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{s.icon}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:"flex",gap:5,alignItems:"center",marginBottom:2,flexWrap:"wrap"}}>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted}}>{s.day}</span>
                        <span style={{fontSize:10,color:G.muted}}>· {s.time}</span>
                        {isToday&&<Chip color={c} sm>Maintenant</Chip>}
                        {perf&&<Chip color="#34d399" sm>✓</Chip>}
                        {s.tours&&<Chip color="#60a5fa" sm>{s.tours} tours</Chip>}
                      </div>
                      <div style={{fontSize:13,fontWeight:600}}>{s.label}</div>
                      {perf?(
                        <div style={{fontSize:11,color:"#34d399",marginTop:2}}>{perf.km&&`${perf.km}km`}{perf.time&&` · ${perf.time}`} {feels[perf.feel-1]}</div>
                      ):(
                        <div style={{fontSize:11,color:G.muted,marginTop:2}}>{s.duration>0?`${s.duration}min`:""}{s.fcZone?` · ${s.fcZone}`:""}</div>
                      )}
                    </div>
                    <span style={{color:G.muted,fontSize:11,transition:"transform 0.2s",transform:exp?"rotate(180deg)":"none",flexShrink:0}}>▾</span>
                  </div>
                  {exp&&(
                    <div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${G.border}`,borderTop:"none",borderRadius:"0 0 16px 16px",padding:"14px 16px"}}>
                      <div style={{fontSize:11,color:"#b0b0a0",lineHeight:1.8,whiteSpace:"pre-line",marginBottom:12}}>{s.detail}</div>
                      {s.type!=="rest"&&(
                        <button onClick={e=>{e.stopPropagation();setLogI(i);setExpDay(null);}} className="press" style={{width:"100%",padding:11,borderRadius:12,border:`1px solid ${c}40`,background:`${c}12`,color:c,fontSize:13,fontWeight:600,cursor:"pointer"}}>
                          {perf?"✏️ Modifier":"✓ Logger cette séance"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ BATCHCOOKING ═══ */}
        {tab==="batch"&&(
          <div className="fu">
            <div style={{marginBottom:14}}>
              <div style={{fontSize:19,fontWeight:800,marginBottom:4}}>🥘 Batchcooking dimanche</div>
              <div style={{fontSize:12,color:G.muted}}>1h30 le dimanche → zéro réflexion toute la semaine</div>
            </div>

            {/* Timer */}
            <Card s={{marginBottom:14,border:"1px solid rgba(52,211,153,0.2)",background:"rgba(52,211,153,0.06)"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:13,fontWeight:700,color:G.accent}}>Durée totale estimée</div>
                  <div style={{fontSize:28,fontWeight:800}}>1h 30min</div>
                </div>
                <div style={{textAlign:"right",fontSize:11,color:G.muted,lineHeight:1.8}}>
                  <div>Four : 25min</div>
                  <div>Plaques : 30min</div>
                  <div>Assemblage : 20min</div>
                </div>
              </div>
            </Card>

            {/* Checklist prep */}
            {BATCH.prep.map((cat,ci)=>{
              const catDone=cat.items.filter((_,ii)=>batchDone[`b${ci}-${ii}`]).length;
              return (
                <Acc key={ci} title={cat.cat} color={cat.color} badge={`${catDone}/${cat.items.length}`}>
                  {cat.items.map((item,ii)=>{
                    const k=`b${ci}-${ii}`, checked=!!batchDone[k];
                    return (
                      <div key={ii} onClick={()=>setBatchDone(s=>({...s,[k]:!s[k]}))} style={{
                        display:"flex",gap:12,padding:"11px 0",
                        borderBottom:ii<cat.items.length-1?`1px solid ${G.border}`:"none",
                        cursor:"pointer",opacity:checked?.45:1,transition:"opacity 0.2s"
                      }}>
                        <div style={{width:22,height:22,borderRadius:6,flexShrink:0,border:`2px solid ${checked?G.accent:"rgba(255,255,255,0.18)"}`,background:checked?G.accent:"transparent",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}>
                          {checked&&<span style={{color:"#0c0c10",fontSize:11,fontWeight:900}}>✓</span>}
                        </div>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                            <div style={{fontSize:13,fontWeight:600,textDecoration:checked?"line-through":"none"}}>{item.name}</div>
                            <Chip color={cat.color} sm>{item.qty}</Chip>
                          </div>
                          <div style={{fontSize:11,color:G.muted,marginTop:3,lineHeight:1.5}}>{item.how}</div>
                          <div style={{fontSize:10,color:cat.color,marginTop:2}}>→ {item.use}</div>
                        </div>
                      </div>
                    );
                  })}
                </Acc>
              );
            })}

            {/* Rapide semaine */}
            <Card s={{marginTop:14,marginBottom:14}}>
              <ST>⚡ RAPIDE EN SEMAINE (jamais en batch)</ST>
              {BATCH.rapide.map((r,i)=>(
                <div key={i} style={{display:"flex",gap:12,padding:"9px 0",borderBottom:i<BATCH.rapide.length-1?`1px solid ${G.border}`:"none"}}>
                  <Chip color={G.accent} sm>{r.time}</Chip>
                  <div>
                    <div style={{fontSize:13,fontWeight:600}}>{r.name}</div>
                    <div style={{fontSize:11,color:G.muted,marginTop:2}}>{r.how}</div>
                  </div>
                </div>
              ))}
            </Card>

            {/* Plan semaine */}
            <Card>
              <ST>📅 PLAN REPAS SEMAINE</ST>
              {Object.entries(BATCH.weekly).map(([day,meals],i,arr)=>(
                <div key={day} style={{padding:"10px 0",borderBottom:i<arr.length-1?`1px solid ${G.border}`:"none"}}>
                  <div style={{fontSize:11,color:G.accent,fontFamily:"'JetBrains Mono',monospace",marginBottom:5,textTransform:"uppercase"}}>{day}</div>
                  <div style={{fontSize:12,color:"#b0b0a0",marginBottom:3}}>🌞 {meals.midi}</div>
                  <div style={{fontSize:12,color:"#b0b0a0"}}>🌙 {meals.soir}</div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ═══ NUTRITION ═══ */}
        {tab==="nutrition"&&(
          <div className="fu">
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
              {Object.entries({run:"🏃 Course",gym:"🏋️ Salle",long:"🌄 Long",rest:"🌿 Repos"}).map(([k,label])=>(
                <button key={k} onClick={()=>setMealTab(k)} className="press" style={{
                  padding:"12px 8px",borderRadius:14,border:`1px solid ${mealTab===k?G.accent+"50":G.border}`,
                  fontSize:12,cursor:"pointer",fontWeight:mealTab===k?700:400,
                  background:mealTab===k?G.dim:"rgba(255,255,255,0.05)",
                  color:mealTab===k?G.accent:G.muted,transition:"all 0.2s"
                }}>
                  {label}
                  {MEALS[k].deficit&&<span style={{display:"block",fontSize:10,color:"#f97316",marginTop:2}}>Déficit actif</span>}
                </button>
              ))}
            </div>

            <Card s={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div>
                  <ST>{MEALS[mealTab].label.toUpperCase()}</ST>
                  <div style={{fontSize:30,fontWeight:800,color:MEALS[mealTab].deficit?"#f97316":G.accent}}>{MEALS[mealTab].cal.toLocaleString()}</div>
                </div>
                <div style={{fontSize:11,color:G.muted,lineHeight:2,textAlign:"right"}}>
                  <div>Prot. <span style={{color:G.text,fontWeight:700}}>{MEALS[mealTab].macros.p}g</span></div>
                  <div>Gluc. <span style={{color:G.text,fontWeight:700}}>{MEALS[mealTab].macros.g}g</span></div>
                  <div>Lip. <span style={{color:G.text,fontWeight:700}}>{MEALS[mealTab].macros.l}g</span></div>
                </div>
              </div>
              {MEALS[mealTab].deficit&&(
                <div style={{background:"rgba(249,115,22,0.08)",border:"1px solid rgba(249,115,22,0.2)",borderRadius:10,padding:"10px 12px",fontSize:12,color:"#f0b070",lineHeight:1.6}}>
                  🔥 Déficit ~300 kcal · Glucides réduits · Protéines maintenues → brûle les graisses sans perdre le muscle
                </div>
              )}
            </Card>

            {MEALS[mealTab].plan.map((meal,i)=>{
              const exp=expMeal===i;
              return (
                <div key={i} style={{marginBottom:7}}>
                  <div onClick={()=>setExpMeal(exp?null:i)} style={{
                    display:"flex",alignItems:"center",gap:12,padding:"13px 16px",
                    background:"rgba(255,255,255,0.04)",border:`1px solid ${G.border}`,
                    borderRadius:exp?"16px 16px 0 0":16,cursor:"pointer"
                  }}>
                    <div style={{width:36,height:36,borderRadius:10,background:G.dim,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>{meal.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted}}>{meal.t}</div>
                      <div style={{fontSize:13,fontWeight:600}}>{meal.name}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:15,fontWeight:800,color:G.accent}}>{meal.kcal}</div>
                      <div style={{fontSize:10,color:G.muted}}>kcal</div>
                    </div>
                    <span style={{color:G.muted,fontSize:11,marginLeft:6,transition:"transform 0.2s",transform:exp?"rotate(180deg)":"none"}}>▾</span>
                  </div>
                  {exp&&(
                    <div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${G.border}`,borderTop:"none",borderRadius:"0 0 16px 16px",padding:"12px 16px"}}>
                      {meal.items.map((item,j)=>(
                        <div key={j} style={{fontSize:12,padding:"5px 0",color:item.startsWith("→")?"#34d399":"#b0b0a0",borderBottom:j<meal.items.length-1?`1px solid ${G.border}`:"none",lineHeight:1.5}}>
                          {item.startsWith("→")?item:`· ${item}`}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ PHYSIQUE ═══ */}
        {tab==="physique"&&(
          <div className="fu">
            <Card s={{marginBottom:12}}>
              <ST>📊 SITUATION ACTUELLE</ST>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14}}>
                {[
                  {l:"Poids",v:`${cw}kg`,c:G.text},
                  {l:"MG estimée",v:`${estFat}%`,c:estFat<22?"#34d399":"#f97316"},
                  {l:"Perdu",v:wLost>0?`-${wLost.toFixed(1)}kg`:"—",c:wLost>0?"#34d399":G.muted},
                ].map(s=>(
                  <div key={s.l} style={{background:"rgba(255,255,255,0.04)",borderRadius:14,padding:"14px 8px",textAlign:"center"}}>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:10,color:G.muted,marginTop:4}}>{s.l}</div>
                  </div>
                ))}
              </div>
              <div style={{marginBottom:8}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:11}}>
                  <span style={{color:G.muted}}>Masse grasse</span>
                  <span style={{color:"#f97316"}}>{estFat}% → cible 18-20%</span>
                </div>
                <div style={{position:"relative",height:8,background:"rgba(255,255,255,0.06)",borderRadius:99}}>
                  <div style={{position:"absolute",left:0,top:0,height:"100%",width:`${estFat}%`,background:"linear-gradient(90deg,#f97316,#fbbf24)",borderRadius:99,transition:"width 0.8s"}}/>
                  <div style={{position:"absolute",left:"20%",top:-3,width:2,height:14,background:"#34d399",borderRadius:1}}/>
                  <div style={{position:"absolute",left:"18%",top:-3,width:2,height:14,background:"#60a5fa",borderRadius:1}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",marginTop:3,fontSize:10,color:G.muted}}>
                  <span>10%</span><span style={{color:"#60a5fa"}}>▲18% abdos</span><span style={{color:"#34d399"}}>▲20% cible</span><span>30%</span>
                </div>
              </div>
            </Card>

            <Card s={{marginBottom:12}}>
              <ST>🗓 TIMELINE TRANSFORMATION</ST>
              {MILESTONES.map((m,i)=>(
                <div key={i} style={{display:"flex",gap:14,padding:"11px 0",borderBottom:i<MILESTONES.length-1?`1px solid ${G.border}`:"none"}}>
                  <div style={{width:40,flexShrink:0,textAlign:"center"}}>
                    <div style={{width:36,height:36,borderRadius:10,background:`${m.color}18`,border:`1px solid ${m.color}30`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 4px"}}>
                      <span style={{fontSize:12,fontWeight:800,color:m.color}}>M{m.m}</span>
                    </div>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",gap:6,marginBottom:4,flexWrap:"wrap"}}>
                      <Chip color={m.color} sm>{m.w}</Chip>
                      <Chip color={m.color} sm>{m.f}</Chip>
                    </div>
                    <div style={{fontSize:12,color:"#b0b0a0",lineHeight:1.55}}>{m.look}</div>
                  </div>
                </div>
              ))}
            </Card>

            <Card>
              <ST>🔄 CALORIE CYCLING</ST>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
                {[
                  {l:"Course/Fractionné",cal:"2 780",note:"Maintien + perf",c:G.accent},
                  {l:"Salle",cal:"2 600",note:"Maintien + muscle",c:"#f97316"},
                  {l:"Sortie longue",cal:"3 300",note:"Surplus récup",c:"#fbbf24"},
                  {l:"Repos",cal:"2 100",note:"-300 kcal → sèche",c:"#60a5fa"},
                ].map(d=>(
                  <div key={d.l} style={{background:"rgba(255,255,255,0.04)",borderRadius:12,padding:"12px",border:`1px solid ${d.c}18`}}>
                    <div style={{fontSize:10,color:d.c,fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>{d.l}</div>
                    <div style={{fontSize:16,fontWeight:800}}>{d.cal} kcal</div>
                    <div style={{fontSize:10,color:G.muted,marginTop:2}}>{d.note}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:11,color:"#a0a090",background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 12px",lineHeight:1.65}}>
                📐 Déficit hebdomadaire ~600 kcal → perte ~80-100g graisse/semaine → ~400g/mois. Lent mais préserve le muscle et les performances marathon.
              </div>
            </Card>
          </div>
        )}

        {/* ═══ ZONES ═══ */}
        {tab==="zones"&&(
          <div className="fu">
            <Card s={{marginBottom:12}}>
              <ST>❤️ ZONES FC — FC MAX {fcmax} BPM</ST>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14}}>
                {[
                  {l:"FC max",v:`${fcmax}`,c:"#ef4444"},
                  {l:"Zone 2",v:`${Z2.min}–${Z2.max}`,c:"#34d399"},
                  {l:"Zone 4",v:`${Z4.min}–${Z4.max}`,c:"#f97316"},
                ].map(s=>(
                  <div key={s.l} style={{background:"rgba(255,255,255,0.04)",borderRadius:12,padding:"12px 8px",textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:800,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:10,color:G.muted,marginTop:3}}>{s.l}</div>
                  </div>
                ))}
              </div>
              <div style={{fontSize:11,color:G.muted,background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 12px",lineHeight:1.6}}>
                💡 Sans montre : teste la conversation. Zone 2 = phrases complètes possibles. Zone 4 = impossible de parler. Garmin Fenix 8 recommandé pour suivi précis + bivouac.
              </div>
            </Card>

            {ZONES.map((z,i)=>(
              <div key={i} style={{marginBottom:7}}>
                <div onClick={()=>setExpZone(expZone===i?null:i)} style={{
                  display:"flex",alignItems:"center",gap:12,padding:"14px 16px",
                  background:"rgba(255,255,255,0.04)",border:`1px solid ${G.border}`,
                  borderRadius:expZone===i?"16px 16px 0 0":16,cursor:"pointer"
                }}>
                  <div style={{width:36,height:36,borderRadius:10,background:`${z.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                    <div style={{width:14,height:14,borderRadius:"50%",background:z.color}}/>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:13,fontWeight:700,color:z.color}}>Z{z.z} — {z.name}</div>
                    <div style={{fontSize:11,color:G.muted,marginTop:2}}>{z.usage}</div>
                  </div>
                  <div style={{textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:15,fontWeight:800,color:z.color,fontFamily:"'JetBrains Mono',monospace"}}>{z.min}–{z.max}</div>
                    <div style={{fontSize:10,color:G.muted}}>bpm · {z.pct}</div>
                  </div>
                </div>
                {expZone===i&&(
                  <div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${G.border}`,borderTop:"none",borderRadius:"0 0 16px 16px",padding:"14px 16px",fontSize:12,color:"#b0b0a0",lineHeight:1.7}}>
                    {["Récup active · Dimanche uniquement · Élimine les toxines sans fatiguer","TA ZONE PRINCIPALE · 70% du volume · Brûle les graisses en priorité · Améliore le moteur aérobie · Tous tes footings faciles","Zone seuil · Améliore l'endurance à allure élevée · Séances tempo vendredi","Zone lactique · Développe la résistance à la fatigue · Séances fractionnées jeudi","VO2max · Effort maximal · Insoutenable > 2min · Sprint final uniquement"][i]}
                  </div>
                )}
              </div>
            ))}

            <Card s={{marginTop:14}}>
              <ST>🏃 ALLURES CIBLES — {goal.label}</ST>
              {[
                {l:"Zone 2 — Footing",pace:Math.round(goal.pace*1.20),c:"#34d399"},
                {l:"Zone 3 — Tempo",pace:Math.round(goal.pace*1.06),c:"#fbbf24"},
                {l:"Allure marathon",pace:goal.pace,c:G.text},
                {l:"Fractionné / 10k",pace:Math.round(goal.pace*.90),c:"#ef4444"},
              ].map((a,i,arr)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<arr.length-1?`1px solid ${G.border}`:"none"}}>
                  <span style={{fontSize:13,color:G.muted}}>{a.l}</span>
                  <span style={{fontSize:15,fontWeight:800,color:a.c,fontFamily:"'JetBrains Mono',monospace"}}>{fmtPace(a.pace)}/km</span>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* ═══ COURSES ═══ */}
        {tab==="shop"&&(
          <div className="fu">
            <div style={{marginBottom:14}}>
              <div style={{fontSize:19,fontWeight:800,marginBottom:4}}>🛒 Courses · 2 semaines</div>
              <div style={{fontSize:12,color:G.muted}}>Optimisé batchcooking dimanche · {cw}kg · Marathon + Physique</div>
            </div>
            <Card s={{marginBottom:14}}>
              {(()=>{
                const total=SHOPPING.reduce((a,c)=>a+c.items.length,0);
                const done=Object.values(shopDone).filter(Boolean).length;
                return <>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
                    <span style={{fontSize:13,color:G.muted}}>Progression</span>
                    <span style={{fontSize:13,fontWeight:700,color:G.accent}}>{done}/{total} articles</span>
                  </div>
                  <Bar v={done} max={total} h={6}/>
                </>;
              })()}
            </Card>
            {SHOPPING.map((cat,ci)=>{
              const exp=expShop===ci;
              const catDone=cat.items.filter((_,ii)=>shopDone[`${ci}-${ii}`]).length;
              return (
                <div key={ci} style={{marginBottom:7}}>
                  <div onClick={()=>setExpShop(exp?null:ci)} style={{
                    display:"flex",alignItems:"center",justifyContent:"space-between",
                    padding:"14px 16px",background:"rgba(255,255,255,0.04)",
                    border:`1px solid ${G.border}`,borderRadius:exp?"16px 16px 0 0":16,cursor:"pointer"
                  }}>
                    <div style={{fontSize:14,fontWeight:700}}>{cat.cat}</div>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontSize:12,color:catDone===cat.items.length?G.accent:G.muted}}>{catDone}/{cat.items.length}</span>
                      <span style={{color:G.muted,fontSize:11,transition:"transform 0.2s",transform:exp?"rotate(180deg)":"none"}}>▾</span>
                    </div>
                  </div>
                  {exp&&(
                    <div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${G.border}`,borderTop:"none",borderRadius:"0 0 16px 16px"}}>
                      {cat.items.map((item,ii)=>{
                        const k=`${ci}-${ii}`, checked=!!shopDone[k];
                        return (
                          <div key={ii} onClick={()=>setShopDone(s=>({...s,[k]:!s[k]}))} style={{
                            display:"flex",alignItems:"center",gap:12,padding:"12px 16px",
                            borderBottom:ii<cat.items.length-1?`1px solid ${G.border}`:"none",
                            cursor:"pointer",opacity:checked?.42:1,transition:"opacity 0.2s"
                          }}>
                            <div style={{width:22,height:22,borderRadius:6,flexShrink:0,border:`2px solid ${checked?G.accent:"rgba(255,255,255,0.18)"}`,background:checked?G.accent:"transparent",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.2s"}}>
                              {checked&&<span style={{color:"#0c0c10",fontSize:11,fontWeight:900}}>✓</span>}
                            </div>
                            <div style={{flex:1}}>
                              <div style={{fontSize:13,fontWeight:600,textDecoration:checked?"line-through":"none"}}>{item.name}</div>
                              <div style={{fontSize:11,color:G.muted,marginTop:2}}>{item.qty} · {item.tip}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ═══ STATS ═══ */}
        {tab==="stats"&&(
          <div className="fu">
            <Card s={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                <ST>⚖️ SUIVI DU POIDS</ST>
                <button onClick={()=>setShowW(true)} style={{padding:"5px 12px",borderRadius:10,border:`1px solid ${G.border}`,background:"transparent",color:G.accent,fontSize:11,cursor:"pointer",fontWeight:600}}>+ Pesée</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14}}>
                {[
                  {l:"Poids",v:`${cw}kg`,c:G.text},
                  {l:"Perdu",v:wLost>0?`-${wLost.toFixed(1)}kg`:"—",c:wLost>0?"#34d399":G.muted},
                  {l:"MG est.",v:`${estFat}%`,c:estFat<22?"#34d399":"#f97316"},
                ].map(s=>(
                  <div key={s.l} style={{background:"rgba(255,255,255,0.04)",borderRadius:14,padding:"14px 8px",textAlign:"center"}}>
                    <div style={{fontSize:18,fontWeight:800,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:10,color:G.muted,marginTop:4}}>{s.l}</div>
                  </div>
                ))}
              </div>
              {weights.slice(-5).reverse().map((w,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${G.border}`,fontSize:12}}>
                  <span style={{color:G.muted}}>{w.date}</span>
                  <span style={{fontWeight:700,color:i===0?G.accent:G.text}}>{w.val} kg</span>
                </div>
              ))}
              <div style={{background:"rgba(52,211,153,0.07)",border:"1px solid rgba(52,211,153,0.2)",borderRadius:12,padding:"12px 14px",marginTop:12}}>
                <div style={{fontSize:12,color:G.accent,fontWeight:700,marginBottom:5}}>📅 Pesée — chaque mercredi matin</div>
                <div style={{fontSize:11,color:"#a0a090",lineHeight:1.65}}>À jeun · Après toilettes · En caleçon · Même heure<br/>Prochaine : <span style={{color:G.accent}}>{nextWed()}</span></div>
              </div>
            </Card>

            <Card s={{marginBottom:12}}>
              <ST>🎯 ADAPTATION AUTO</ST>
              {[
                {cond:"Poids > 82kg",ok:cw>82,label:"Sub 4h30 — programme actuel",c:G.accent},
                {cond:"< 80kg + allure < 6'30\"",ok:cw<80&&bestPace&&bestPace<390,label:"Sub 4h15 — débloqué",c:"#fbbf24"},
                {cond:"< 78kg + allure < 6'00\"",ok:cw<78&&bestPace&&bestPace<360,label:"Sub 4h00 — débloqué",c:"#f97316"},
              ].map((c,i)=>(
                <div key={i} style={{display:"flex",gap:12,alignItems:"center",padding:"10px 0",borderBottom:i<2?`1px solid ${G.border}`:"none"}}>
                  <div style={{width:10,height:10,borderRadius:"50%",background:c.ok?c.c:"rgba(255,255,255,0.15)",flexShrink:0,boxShadow:c.ok?`0 0 8px ${c.c}`:"none",transition:"all 0.3s"}}/>
                  <div>
                    <div style={{fontSize:13,fontWeight:c.ok?700:400,color:c.ok?c.c:G.muted}}>{c.label}</div>
                    <div style={{fontSize:11,color:G.muted}}>{c.cond}</div>
                  </div>
                </div>
              ))}
            </Card>

            <Card s={{marginBottom:12}}>
              <ST>📈 PERFORMANCES</ST>
              {Object.keys(perfs).length===0?(
                <div style={{textAlign:"center",padding:"20px 0",color:G.muted,fontSize:13}}>Aucune séance logée encore.<br/><span style={{fontSize:12,color:"#555"}}>Commence lundi !</span></div>
              ):Object.entries(perfs).slice(-6).reverse().map(([key,perf])=>{
                const parts=key.split("-"), wNum=parseInt(parts[0].replace("w","")), idx=parseInt(parts[1]);
                const sName=buildWeek(wNum,goal.pace)[idx]?.day||"?";
                return (
                  <div key={key} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:`1px solid ${G.border}`}}>
                    <div>
                      <div style={{fontSize:13,fontWeight:600}}>{sName}</div>
                      <div style={{fontSize:11,color:G.muted}}>{perf.date} · {parts[0]}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      {perf.km&&<div style={{fontSize:13,color:G.accent,fontWeight:700}}>{perf.km}km · {perf.time}</div>}
                      <div style={{fontSize:16}}>{feels[perf.feel-1]}</div>
                    </div>
                  </div>
                );
              })}
            </Card>

            <Card>
              <ST>🏅 RÉCAP</ST>
              {[
                {l:"Marathon",v:"Lyon · 4 Oct 2026",c:G.accent},
                {l:"Objectif",v:goal.label,c:G.accent},
                {l:"Allure cible",v:`${goal.str}/km`,c:G.text},
                {l:"Séances",v:"Soir 18h30 · Piste 400m",c:G.text},
                {l:"Salle",v:"2×/semaine · Confirmé",c:"#f97316"},
                {l:"Genou gauche",v:"Protocole actif",c:"#fbbf24"},
                {l:"MG cible",v:"18-20%",c:"#f97316"},
                {l:"Abdos visibles",v:"~15% MG",c:"#e879f9"},
              ].map((o,i,arr)=>(
                <div key={o.l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<arr.length-1?`1px solid ${G.border}`:"none"}}>
                  <span style={{fontSize:13,color:G.muted}}>{o.l}</span>
                  <span style={{fontSize:13,fontWeight:700,color:o.c}}>{o.v}</span>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>

      {/* ── LOG MODAL ── */}
      {logI!==null&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.82)",zIndex:100,display:"flex",alignItems:"flex-end",backdropFilter:"blur(10px)"}}>
          <div style={{background:"#13131a",borderRadius:"24px 24px 0 0",padding:"20px 20px 38px",width:"100%",maxWidth:430,margin:"0 auto",border:`1px solid ${G.border}`}}>
            <div style={{width:34,height:4,background:"rgba(255,255,255,0.12)",borderRadius:99,margin:"0 auto 18px"}}/>
            <div style={{fontSize:17,fontWeight:800,marginBottom:6}}>📝 {wp[logI]?.label}</div>
            {wp[logI]?.fcZone&&<div style={{fontSize:11,color:"#e879f9",marginBottom:6}}>Zone cible : {wp[logI].fcZone}</div>}
            {wp[logI]?.tours&&<div style={{fontSize:11,color:"#60a5fa",marginBottom:14}}>Distance : {wp[logI].tours} tours de piste ({wp[logI].km}km)</div>}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[{l:"Distance (km)",k:"km",p:"Ex: 8.5"},{l:"Durée (h:mm)",k:"time",p:"Ex: 0:48"}].map(f=>(
                <div key={f.k}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted,letterSpacing:"0.1em",marginBottom:6}}>{f.l}</div>
                  <input value={lf[f.k]} onChange={e=>setLf(p=>({...p,[f.k]:e.target.value}))} placeholder={f.p}
                    style={{width:"100%",padding:"12px 13px",borderRadius:12,background:"rgba(255,255,255,0.05)",border:`1px solid ${G.border}`,color:G.text,fontSize:15}}/>
                </div>
              ))}
            </div>
            {wp[logI]?.type==="run"&&(
              <div style={{background:"rgba(52,211,153,0.07)",border:"1px solid rgba(52,211,153,0.18)",borderRadius:10,padding:"10px 12px",marginBottom:14,fontSize:11,color:"#a0c0a0",lineHeight:1.6}}>
                💡 Footing facile → km + durée = calcul allure réelle → adapte l'objectif marathon automatiquement
              </div>
            )}
            <div style={{marginBottom:14}}>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:G.muted,letterSpacing:"0.1em",marginBottom:8}}>RESSENTI</div>
              <div style={{display:"flex",gap:7}}>
                {feels.map((f,i)=>(
                  <button key={i} onClick={()=>setLf(p=>({...p,feel:i+1}))} className="press" style={{
                    flex:1,padding:"12px 4px",borderRadius:12,border:"none",cursor:"pointer",fontSize:20,
                    background:lf.feel===i+1?G.dim:"rgba(255,255,255,0.05)",
                    outline:lf.feel===i+1?`2px solid ${G.accent}`:"none",transition:"all 0.15s"
                  }}>{f}</button>
                ))}
              </div>
            </div>
            <input value={lf.note} onChange={e=>setLf(p=>({...p,note:e.target.value}))} placeholder="Note (genou, météo, sensations...)"
              style={{width:"100%",padding:"12px 13px",borderRadius:12,background:"rgba(255,255,255,0.05)",border:`1px solid ${G.border}`,color:G.text,fontSize:13,marginBottom:16}}/>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setLogI(null)} className="press" style={{flex:1,padding:15,borderRadius:14,border:`1px solid ${G.border}`,background:"transparent",color:G.muted,fontSize:14,cursor:"pointer"}}>Annuler</button>
              <button onClick={saveLog} className="press" style={{flex:2,padding:15,borderRadius:14,border:"none",background:G.accent,color:"#0c0c10",fontSize:15,fontWeight:700,cursor:"pointer"}}>Enregistrer ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── WEIGHT MODAL ── */}
      {showW&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.82)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",padding:20,backdropFilter:"blur(10px)"}}>
          <div style={{background:"#13131a",borderRadius:20,padding:"24px 20px",width:"100%",maxWidth:290,border:`1px solid ${G.border}`}}>
            <div style={{fontSize:17,fontWeight:800,marginBottom:5}}>⚖️ Pesée mercredi</div>
            <div style={{fontSize:11,color:G.muted,marginBottom:16}}>À jeun · Après toilettes · En caleçon</div>
            <input value={wIn} onChange={e=>setWIn(e.target.value)} type="number" placeholder="kg"
              style={{width:"100%",padding:14,borderRadius:12,background:"rgba(255,255,255,0.05)",border:`1px solid ${G.border}`,color:G.text,fontSize:24,textAlign:"center",marginBottom:12}}/>
            {wIn&&parseFloat(wIn)<cw&&(
              <div style={{background:"rgba(52,211,153,0.1)",border:"1px solid rgba(52,211,153,0.25)",borderRadius:10,padding:10,marginBottom:12,fontSize:13,color:G.accent,textAlign:"center"}}>
                🎉 -{(cw-parseFloat(wIn)).toFixed(1)} kg perdu !
              </div>
            )}
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setShowW(false)} className="press" style={{flex:1,padding:13,borderRadius:12,border:`1px solid ${G.border}`,background:"transparent",color:G.muted,cursor:"pointer"}}>Annuler</button>
              <button onClick={addWeight} className="press" style={{flex:1,padding:13,borderRadius:12,border:"none",background:G.accent,color:"#0c0c10",fontWeight:700,cursor:"pointer"}}>OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
