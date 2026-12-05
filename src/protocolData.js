// Daily Performance & Grooming Protocol – Inhalte
//
// Aufgabentypen:
//   check    – einfaches Abhaken (optional mit Timer)
//   water    – Abhaken fügt Wasser zum Tagesziel hinzu
//   hydration – verknüpft mit dem Wasser-Widget (zählt anteilig)
//   sets     – Satz-Zähler mit Satz-Timer (zählt anteilig)
//   counter  – Wochen-Zähler (setzt sich montags zurück)
//   interval – „alle X Tage“-Aufgabe mit Fälligkeitsanzeige

export const WATER_GOAL = 2500   // ml – Ziel ist erreicht
export const WATER_MAX = 3000    // ml – oberes Ende des Zielbereichs

export const KATEGORIEN = [
  { id: 'morgens', label: 'Morgens', title: 'Morning Protocol', icon: 'Sunrise' },
  { id: 'tag',     label: 'Tag',     title: 'All-Day Habits & Nutrition', icon: 'Sun' },
  { id: 'abends',  label: 'Abends',  title: 'Evening Protocol', icon: 'Moon' },
  { id: 'woche',   label: 'Woche',   title: 'Weekly & Training Protocol', icon: 'CalendarDays' },
]

export const AUFGABEN = {
  morgens: [
    {
      id: 'kaelte',
      type: 'check',
      title: 'Kälte-Reset & Lymphdrainage',
      tag: '30 Sek.',
      timer: { seconds: 30, label: 'Kälte', autoCheck: true },
      detail: '30 Sek. Gesicht mit eiskaltem Wasser waschen + sanfte Lymphdrainage mit den Fingern von der Nasenmitte über die Wangenknochen Richtung Ohren und den Hals hinunter.',
    },
    {
      id: 'skincare_am',
      type: 'check',
      title: 'Morning Skincare Routine',
      tag: '4 Schritte',
      steps: [
        'Gesicht mit lauwarmem Wasser reinigen',
        '5 % Koffein-Augenserum auftragen (gegen Schwellungen)',
        'Leichte Feuchtigkeitscreme',
        'Sonnenschutz (SPF 30–50, auch bis zur Augenpartie)',
      ],
    },
    {
      id: 'wasser_am',
      type: 'water',
      water: 500,
      title: 'Morning Hydration Kickstart',
      tag: '+500 ml',
      detail: 'Direkt nach dem Aufstehen 500 ml Wasser trinken (zählt automatisch zum Tages-Wasserziel).',
    },
  ],

  tag: [
    {
      id: 'hydration',
      type: 'hydration',
      title: 'Hydration-Ziel: 2,5 – 3,0 Liter',
      detail: 'Konstant über den Tag verteilt trinken, um Wassereinlagerungen im Gesicht vorzubeugen.',
    },
    {
      id: 'elektrolyte',
      type: 'check',
      title: 'Elektrolyt-Balance',
      tag: 'Natrium ↓ Kalium ↑',
      detail: 'Kein Fast Food, keine Chips/Fertigprodukte; stattdessen täglich kaliumreiche Lebensmittel (z. B. Banane, Kartoffeln, Spinat, Avocado).',
    },
    {
      id: 'clean',
      type: 'check',
      title: 'Clean Nutrition & Protein-Ziel',
      tag: '0 g Zucker',
      detail: '1,6–2,0 g Protein pro kg Körpergewicht; 0 g zugesetzter Zucker und keine Softdrinks.',
      proteinHint: true,
    },
    {
      id: 'nase',
      type: 'check',
      title: 'Nasenatmung & Zungenruhelage',
      tag: 'Ganztägig',
      detail: 'Im Alltag konsequent durch die Nase atmen, Lippen locker geschlossen, gesamte Zunge entspannt flach am Gaumen.',
    },
    {
      id: 'chin',
      type: 'sets',
      title: 'Chin Tucks',
      tag: '3 × 15',
      sets: 3,
      reps: 15,
      hold: 3,
      timer: { seconds: 45, label: 'Satz' },
      detail: '3 Sätze à 15 Wiederholungen (Kinn gerade nach hinten ziehen, 3 Sekunden halten). Der Satz-Timer zählt die Wiederholungen im 3-Sekunden-Takt mit.',
    },
    {
      id: 'kauen',
      type: 'check',
      title: 'Kaumuskulatur smart belasten',
      tag: 'max. 15 Min.',
      timer: { seconds: 15 * 60, label: 'Kaugummi', alarm: true },
      detail: 'Feste, unverarbeitete Lebensmittel (z. B. Fleisch, Nüsse, rohes Gemüse) gleichmäßig beidseitig kauen; falls Kaugummi, maximal 15–20 Min. zuckerfrei (sofort stoppen bei Kieferermüdung).',
    },
  ],

  abends: [
    {
      id: 'skincare_pm',
      type: 'check',
      title: 'Evening Skincare & Eye Recovery',
      tag: '3 Schritte',
      steps: [
        'Milder Reinigungsschaum (Cleanser)',
        'Niacinamid-Serum',
        'Feuchtigkeitscreme + Hyaluron-/Niacinamid-Pflege für die Augenpartie',
      ],
    },
    {
      id: 'augen',
      type: 'check',
      title: 'Augenschutz & Screen-Hygiene',
      tag: 'Nicht reiben',
      detail: 'Augen nicht reiben; bei trockener Bildschirmarbeit befeuchtende Augentropfen nutzen.',
    },
    {
      id: 'schlaf',
      type: 'check',
      title: 'Sleep Optimization',
      tag: '8+ Std.',
      detail: 'Feste Schlafenszeiten einhalten und mit einem leicht erhöhten Kissen schlafen, um nächtliche Lymphstaus unter den Augen zu vermeiden.',
    },
  ],

  woche: [
    {
      id: 'kraft',
      type: 'counter',
      title: 'Krafttraining',
      tag: '3–4× / Woche',
      min: 3,
      max: 4,
      syncTraining: true,
      detail: 'Ganzkörper-/Split-Training mit Fokus auf seitliche Schultern (Seitheben), oberen Rücken (Rudern, Face Pulls) und Körperfett-Reduktion bei gleichzeitigem Muskelaufbau.',
    },
    {
      id: 'nacken',
      type: 'counter',
      title: 'Gezieltes Nackentraining',
      tag: '2–3× / Woche',
      min: 2,
      max: 3,
      detail: 'Kontrollierte Neck Curls & Neck Extensions (3 Sätze à 15–20 saubere Wiederholungen, langsames Tempo, Fokus auf Technik).',
    },
    {
      id: 'haare',
      type: 'counter',
      title: 'Haircare Routine',
      tag: '2–3× / Woche',
      min: 2,
      max: 3,
      detail: 'Haare nur 2–3x/Woche mit Shampoo waschen (sonst nur Wasser), immer Conditioner in die Spitzen geben; Styling mit Sea Salt Spray & Matte Clay / Texture Powder.',
    },
    {
      id: 'kissen',
      type: 'interval',
      title: 'Hygiene: Kissenbezug wechseln',
      tag: 'alle 4–5 Tage',
      minDays: 4,
      maxDays: 5,
      detail: 'Frischen Kissenbezug aufziehen für reine Haut.',
    },
    {
      id: 'friseur',
      type: 'interval',
      title: 'Grooming: Friseur-Termin',
      tag: 'alle 3–4 Wochen',
      minDays: 21,
      maxDays: 28,
      detail: 'Textured Crop / Messy Fringe mit sauber verblendetem Low/Mid Taper Fade auffrischen.',
    },
  ],
}

export const TAEGLICHE_AUFGABEN = [...AUFGABEN.morgens, ...AUFGABEN.tag, ...AUFGABEN.abends]

// Anteil (0–1), zu dem eine tägliche Aufgabe erledigt ist
export function taskFraction(task, day) {
  if (task.type === 'hydration') return Math.min(1, (day.water || 0) / WATER_GOAL)
  if (task.type === 'sets') return Math.min(1, (day.sets?.[task.id] || 0) / task.sets)
  return day.checks?.[task.id] ? 1 : 0
}

export function isTaskDone(task, day) {
  return taskFraction(task, day) >= 1
}

export function dayPercent(day) {
  const sum = TAEGLICHE_AUFGABEN.reduce((s, t) => s + taskFraction(t, day), 0)
  return Math.round((sum / TAEGLICHE_AUFGABEN.length) * 100)
}
