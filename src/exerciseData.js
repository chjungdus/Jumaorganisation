// Anleitungen zu allen Übungen im Trainingsplan.
// demo = Name der Animation in components/ExerciseDemo.jsx
// names = alle Schreibweisen, unter denen die Übung gefunden wird (klein geschrieben wird verglichen)

export const EXERCISES = [
  {
    id: 'chestpress',
    names: ['Chest Press', 'Brustpresse'],
    demo: 'chestpress',
    muscles: 'Brust, vordere Schulter, Trizeps',
    setup: 'Sitzhöhe so einstellen, dass die Griffe auf Höhe der mittleren Brust sind. Rücken und Kopf liegen fest an der Lehne, die Füße stehen flach auf dem Boden.',
    steps: [
      'Griffe fassen und die Schulterblätter nach hinten unten ziehen.',
      'Gleichmäßig nach vorn drücken, bis die Arme fast gestreckt sind. Die Ellbogen nicht ganz durchdrücken.',
      'Oben kurz halten, dann in 2–3 Sekunden langsam zurückkommen, bis du eine leichte Dehnung in der Brust spürst.',
    ],
    tips: [
      'Schultern nicht nach vorn hochziehen.',
      'Kein Hohlkreuz: Po und Rücken bleiben am Polster.',
      'Das Gewicht so wählen, dass die letzten Wiederholungen schwer, aber sauber sind.',
    ],
  },
  {
    id: 'inclinepress',
    names: ['Schrägdrücken (Maschine)', 'Schrägdrücken', 'Schrägbankdrücken', 'Incline Press'],
    demo: 'inclinepress',
    muscles: 'Obere Brust, vordere Schulter, Trizeps',
    setup: 'Die Maschine drückt schräg nach oben. Sitz so einstellen, dass die Griffe knapp unter Schulterhöhe starten. Rücken fest an der Lehne.',
    steps: [
      'Griffe fassen, Brust raus, Schulterblätter zusammen.',
      'Schräg nach oben vorn drücken, bis die Arme fast gestreckt sind.',
      'Langsam kontrolliert zurück, bis die Hände wieder auf Brusthöhe sind.',
    ],
    tips: [
      'Nicht mit dem Kopf nach vorn gehen, der Nacken bleibt locker an der Lehne.',
      'Ellbogen zeigen leicht nach unten, nicht ganz auf Schulterhöhe nach außen.',
    ],
  },
  {
    id: 'butterfly',
    names: ['Butterfly', 'Butterfly (Maschine)', 'Brust Butterfly', 'Fliegende'],
    demo: 'butterfly',
    muscles: 'Brust (innen), vordere Schulter',
    setup: 'Sitz so einstellen, dass die Griffe auf Brusthöhe sind. Arme leicht gebeugt, Rücken an der Lehne.',
    steps: [
      'Griffe fassen, Brust nach vorn, Schultern nach hinten unten.',
      'Die Arme in einem weiten Bogen vor der Brust zusammenführen, die Ellbogen bleiben leicht gebeugt.',
      'Kurz zusammendrücken und langsam wieder öffnen, bis du eine Dehnung in der Brust spürst.',
    ],
    tips: [
      'Nicht zu weit nach hinten öffnen, das belastet die Schultern.',
      'Die Bewegung kommt aus der Brust, nicht aus den Händen.',
    ],
  },
  {
    id: 'latpulldown',
    names: ['Lat Pulldown', 'Latzug', 'Latziehen'],
    demo: 'latpulldown',
    muscles: 'Breiter Rückenmuskel, Bizeps, hintere Schulter',
    setup: 'Das Oberschenkelpolster so einstellen, dass du fest sitzt und nicht hochgezogen wirst.',
    steps: [
      'Stange etwas breiter als schulterbreit greifen und den Oberkörper leicht nach hinten lehnen.',
      'Zuerst die Schulterblätter nach unten ziehen, dann die Stange zur oberen Brust ziehen.',
      'Die Ellbogen zeigen nach unten, nicht nach hinten.',
      'Langsam hochlassen, bis die Arme fast gestreckt sind und du den Rücken dehnst.',
    ],
    tips: [
      'Nicht mit Schwung aus dem Rücken ziehen.',
      'Die Stange nie hinter den Kopf ziehen.',
      'Denk daran, die Ellbogen zur Hüfte zu führen, nicht die Hände zur Brust.',
    ],
  },
  {
    id: 'latnarrow',
    names: ['Latzug (enger Griff)', 'Latzug eng', 'Latzug enger Griff'],
    demo: 'latpulldown',
    muscles: 'Breiter Rückenmuskel (unten), Bizeps',
    setup: 'Enger oder V-Griff einhängen. Oberschenkelpolster fest einstellen.',
    steps: [
      'Griff fassen und den Oberkörper leicht nach hinten lehnen.',
      'Den Griff zur Brust ziehen, die Ellbogen laufen nah am Körper nach unten.',
      'Unten kurz die Schulterblätter zusammendrücken, dann langsam wieder hoch.',
    ],
    tips: [
      'Nicht mit dem ganzen Oberkörper hin und her schaukeln.',
      'Oben die Arme fast ganz strecken, damit der Rücken richtig gedehnt wird.',
    ],
  },
  {
    id: 'fixedlat',
    names: ['Fixed Lat Pulldown', 'Latzug (Maschine)', 'Latzugmaschine', 'Fixed Latzug'],
    demo: 'fixedlatpulldown',
    muscles: 'Breiter Rückenmuskel, Bizeps, hintere Schulter',
    setup: 'Sitz so einstellen, dass du die Griffe mit fast gestreckten Armen erreichst. Oberschenkelpolster fest auf die Beine.',
    steps: [
      'Griffe fassen, aufrecht sitzen und die Brust leicht rausdrücken.',
      'Zuerst die Schulterblätter nach unten ziehen, dann die Griffe nach unten ziehen.',
      'Die Ellbogen nach unten zur Hüfte führen, bis die Griffe etwa auf Kinn- bis Brusthöhe sind.',
      'Langsam hochlassen, bis die Arme fast gestreckt sind und du den Rücken dehnst.',
    ],
    tips: [
      'Die Maschine führt die Bahn, also nicht mit dem Oberkörper nach hinten schwingen.',
      'Unten kurz halten und den Rücken bewusst anspannen.',
      'Du kannst auch einarmig ziehen, wenn eine Seite schwächer ist.',
    ],
  },
  {
    id: 'fixedlatnarrow',
    names: ['Fixed Lat Pulldown (enger Griff)', 'Latzug Maschine eng', 'Fixed Lat Pulldown eng'],
    demo: 'fixedlatpulldown',
    muscles: 'Breiter Rückenmuskel (unten), Bizeps',
    setup: 'Sitz und Oberschenkelpolster wie beim normalen Fixed Lat Pulldown einstellen. Die engen bzw. neutralen Griffe nehmen (Handflächen zeigen zueinander).',
    steps: [
      'Enge Griffe fassen und aufrecht sitzen.',
      'Die Griffe nach unten ziehen, die Ellbogen laufen nah am Körper nach unten.',
      'Unten kurz die Schulterblätter zusammendrücken, dann langsam wieder hoch.',
    ],
    tips: [
      'Nicht mit dem Oberkörper schaukeln, die Brust bleibt oben.',
      'Oben die Arme fast ganz strecken, damit der Rücken richtig gedehnt wird.',
    ],
  },
  {
    id: 'verticalrownarrow',
    names: ['Vertical Row (enger Griff)', 'Vertical Row eng', 'Rudermaschine eng'],
    demo: 'verticalrow',
    muscles: 'Breiter Rückenmuskel, mittlerer Rücken, Bizeps',
    setup: 'Brustpolster so einstellen, dass du aufrecht sitzt. Die engen, senkrechten Griffe nehmen (Handflächen zeigen zueinander).',
    steps: [
      'Brust fest ans Polster, Griffe fassen und Schultern tief halten.',
      'Die Ellbogen eng am Körper nach hinten Richtung Hüfte ziehen.',
      'Schulterblätter zusammendrücken, eine Sekunde halten, dann langsam zurück.',
    ],
    tips: [
      'Die Brust bleibt am Polster, nicht nach hinten kippen.',
      'Mit dem engen Griff arbeitet mehr der Lat, mit dem breiten Griff (Pull A) mehr der obere Rücken.',
    ],
  },
  {
    id: 'verticalrow',
    names: ['Vertical Row', 'Rudern (Maschine)', 'Rudermaschine', 'Rudern'],
    demo: 'verticalrow',
    muscles: 'Mittlerer Rücken, breiter Rückenmuskel, Bizeps',
    setup: 'Brustpolster so einstellen, dass du aufrecht sitzt und die Griffe bei gestreckten Armen gut greifbar sind.',
    steps: [
      'Brust fest ans Polster, Griffe fassen und Schultern tief halten.',
      'Die Ellbogen nach hinten an den Körper ziehen und die Schulterblätter zusammendrücken.',
      'Eine Sekunde halten, dann langsam zurück, bis die Arme gestreckt sind.',
    ],
    tips: [
      'Nicht mit dem Oberkörper nach hinten kippen, die Brust bleibt am Polster.',
      'Schultern nicht zu den Ohren hochziehen.',
    ],
  },
  {
    id: 'cablerow',
    names: ['Kabelrudern', 'Kabelrudern (enger Griff)', 'Kabelrudern sitzend', 'Rudern am Kabel'],
    demo: 'cablerow',
    muscles: 'Mittlerer Rücken, breiter Rückenmuskel, Bizeps',
    setup: 'Füße fest auf der Fußplatte, Knie leicht gebeugt. Rücken gerade und Brust raus.',
    steps: [
      'Griff fassen und mit geradem Rücken aufrecht hinsetzen, die Arme sind gestreckt.',
      'Den Griff zum Bauchnabel ziehen und die Ellbogen eng an den Körper nach hinten führen.',
      'Schulterblätter zusammendrücken, kurz halten, dann langsam nach vorn lassen.',
    ],
    tips: [
      'Kein runder Rücken: auch beim Zurücklassen den Rücken gerade halten.',
      'Oberkörper bleibt ruhig, nur leicht nach hinten lehnen.',
    ],
  },
  {
    id: 'facepull',
    names: ['Face Pulls', 'Face Pull'],
    demo: 'facepull',
    muscles: 'Hintere Schulter, oberer Rücken, Rotatorenmanschette',
    setup: 'Kabel mit Seil auf Gesichtshöhe einstellen. Ein paar Schritte zurücktreten, Füße schulterbreit.',
    steps: [
      'Seil mit beiden Händen fassen, Daumen zeigen zu dir.',
      'Das Seil zum Gesicht ziehen und die Hände links und rechts neben die Ohren bringen. Die Ellbogen sind dabei hoch.',
      'Kurz halten, dann langsam wieder strecken.',
    ],
    tips: [
      'Ein leichtes Gewicht reicht, hier zählt die saubere Ausführung.',
      'Nicht mit dem Körper nach hinten lehnen.',
    ],
  },
  {
    id: 'shoulderpress',
    names: ['Schulterdrücken (Maschine)', 'Schulterdrücken', 'Schulterdrücken (Kurzhantel)', 'Shoulder Press'],
    demo: 'shoulderpress',
    muscles: 'Schultern, Trizeps',
    setup: 'Sitz so einstellen, dass die Griffe auf Schulterhöhe starten. Rücken fest an der Lehne.',
    steps: [
      'Griffe fassen, die Ellbogen sind unter den Händen.',
      'Nach oben drücken, bis die Arme fast gestreckt sind.',
      'Langsam wieder bis auf Schulterhöhe absenken.',
    ],
    tips: [
      'Nicht ins Hohlkreuz gehen, Bauch leicht anspannen.',
      'Die Schultern nicht zu den Ohren hochziehen.',
    ],
  },
  {
    id: 'lateralraise',
    names: ['Seitheben', 'Seitheben (Kurzhantel)'],
    demo: 'lateralraise',
    muscles: 'Seitliche Schulter',
    setup: 'Leichte Kurzhanteln, Füße hüftbreit, Oberkörper aufrecht. Die Ellbogen sind leicht gebeugt.',
    steps: [
      'Die Hanteln seitlich neben dem Körper halten.',
      'Die Arme seitlich bis auf Schulterhöhe anheben, nicht höher.',
      'Oben kurz halten und in 2–3 Sekunden langsam wieder absenken.',
    ],
    tips: [
      'Kein Schwung aus dem Oberkörper, lieber weniger Gewicht.',
      'Der Ellbogen führt die Bewegung, nicht die Hand.',
      'Schultern unten lassen und nicht hochziehen.',
    ],
  },
  {
    id: 'lateralraisecable',
    names: ['Seitheben am Kabel', 'Seitheben Kabel'],
    demo: 'lateralraisecable',
    muscles: 'Seitliche Schulter',
    setup: 'Kabel ganz unten einhängen und seitlich zum Kabel stehen. Mit der entfernten Hand den Griff fassen.',
    steps: [
      'Den Arm quer vor dem Körper starten, der Ellbogen ist leicht gebeugt.',
      'Den Arm seitlich bis auf Schulterhöhe anheben.',
      'Oben kurz halten und langsam wieder absenken. Danach die Seite wechseln.',
    ],
    tips: [
      'Das Kabel hält die Spannung dauerhaft, deshalb unten nicht ganz ablegen.',
      'Der Oberkörper bleibt aufrecht und ruhig.',
    ],
  },
  {
    id: 'reversebutterfly',
    names: ['Reverse Butterfly', 'Reverse Fly', 'Reverse Flys'],
    demo: 'reversebutterfly',
    muscles: 'Hintere Schulter, oberer Rücken',
    setup: 'Auf der Maschine mit der Brust zum Polster sitzen. Sitzhöhe so einstellen, dass die Griffe auf Schulterhöhe sind.',
    steps: [
      'Griffe fassen, die Arme sind leicht gebeugt.',
      'Die Arme in einem weiten Bogen nach hinten öffnen und die Schulterblätter zusammenziehen.',
      'Kurz halten und langsam wieder nach vorn lassen.',
    ],
    tips: [
      'Brust bleibt am Polster, nicht mit Schwung arbeiten.',
      'Nicht mit den Händen ziehen, die Ellbogen führen nach hinten.',
    ],
  },
  {
    id: 'biceps',
    names: ['Bizepscurls', 'Bizeps Curls', 'Bizeps-Curls', 'Bizepscurl'],
    demo: 'curl',
    muscles: 'Bizeps',
    setup: 'Aufrecht stehen, Hanteln mit Handflächen nach vorn halten. Die Ellbogen liegen am Körper.',
    steps: [
      'Die Hanteln durch Beugen der Ellbogen nach oben zu den Schultern curlen.',
      'Oben kurz anspannen.',
      'In 2–3 Sekunden langsam wieder ganz absenken.',
    ],
    tips: [
      'Die Ellbogen bleiben am Körper und wandern nicht nach vorn.',
      'Nicht mit dem Rücken schwingen, lieber weniger Gewicht.',
    ],
  },
  {
    id: 'hammer',
    names: ['Hammercurls', 'Hammer Curls', 'Hammercurl'],
    demo: 'hammer',
    muscles: 'Bizeps, Oberarmmuskel, Unterarm',
    setup: 'Aufrecht stehen, Hanteln so halten, dass die Handflächen zueinander zeigen (wie beim Halten eines Hammers).',
    steps: [
      'Die Hanteln mit unverändertem Griff nach oben zu den Schultern curlen.',
      'Oben kurz halten.',
      'Langsam wieder ganz absenken.',
    ],
    tips: [
      'Handgelenke gerade halten und nicht abknicken.',
      'Ellbogen am Körper lassen.',
    ],
  },
  {
    id: 'triceps',
    names: ['Trizepsdrücken', 'Trizepsdrücken am Kabel', 'Trizeps Pushdown', 'Trizeps'],
    demo: 'pushdown',
    muscles: 'Trizeps',
    setup: 'Kabel oben einhängen, Seil oder Stange greifen. Leicht nach vorn lehnen, Füße hüftbreit.',
    steps: [
      'Die Ellbogen an den Körper legen, die Hände sind auf Brusthöhe.',
      'Die Arme nach unten durchstrecken, bis sie gerade sind.',
      'Unten kurz anspannen, dann langsam wieder hoch bis etwa 90° im Ellbogen.',
    ],
    tips: [
      'Die Ellbogen bleiben fest am Körper, nur der Unterarm bewegt sich.',
      'Nicht mit dem Oberkörper auf das Gewicht drücken.',
    ],
  },
  {
    id: 'overheadtriceps',
    names: ['Überkopf-Trizepsdrücken am Kabel', 'Überkopf-Trizepsdrücken', 'Overhead Trizeps', 'Overhead Triceps Extension', 'French Press am Kabel'],
    demo: 'overheadtriceps',
    muscles: 'Trizeps, besonders der lange Kopf',
    setup: 'Seil am Kabelzug etwa auf Brust- bis Hüfthöhe einhängen. Mit dem Rücken zum Kabel stellen, das Seil über den Kopf nehmen, ein Fuß steht einen Schritt vor dem anderen. Oberkörper leicht nach vorn lehnen.',
    steps: [
      'Die Oberarme zeigen schräg nach oben, die Hände sind hinter dem Kopf und die Ellbogen stark gebeugt. Du spürst eine Dehnung hinten am Oberarm.',
      'Die Arme nach vorn oben durchstrecken, bis sie gerade sind.',
      'Oben kurz anspannen und langsam wieder zurück in die Dehnung hinter dem Kopf.',
    ],
    tips: [
      'Die Oberarme bleiben ruhig neben dem Kopf, nur der Unterarm bewegt sich.',
      'Die Ellbogen nicht weit nach außen gehen lassen.',
      'Die Dehnung hinter dem Kopf ist der wichtigste Teil, sie nicht abkürzen.',
    ],
  },
  {
    id: 'reversecurl',
    names: ['Reverse Curls', 'Reverse Curl'],
    demo: 'reversecurl',
    muscles: 'Unterarm, Oberarmmuskel',
    setup: 'Stange oder SZ-Stange mit Obergriff fassen (Handrücken zeigen nach oben). Aufrecht stehen, Ellbogen am Körper.',
    steps: [
      'Die Stange mit dem Obergriff nach oben curlen.',
      'Oben kurz halten, die Handgelenke bleiben gerade.',
      'Langsam wieder ganz absenken.',
    ],
    tips: [
      'Leichtes Gewicht nehmen, Unterarme sind schwächer als der Bizeps.',
      'Handgelenke nicht nach unten abknicken lassen.',
    ],
  },
  {
    id: 'wristcurl',
    names: ['Handgelenkcurls', 'Handgelenkcurl', 'Wrist Curls', 'Wrist Curl'],
    demo: 'wristcurl',
    muscles: 'Unterarm (Handgelenkbeuger)',
    setup: 'Auf eine Bank oder einen Stuhl setzen. Die Unterarme liegen mit den Handflächen nach oben auf den Oberschenkeln, die Hände ragen über die Knie hinaus. In den Händen eine leichte Kurzhantel oder SZ-Stange.',
    steps: [
      'Das Handgelenk nach unten sinken lassen, bis die Finger die Hantel fast loslassen und du eine Dehnung im Unterarm spürst.',
      'Die Hantel nur mit dem Handgelenk nach oben curlen, so hoch wie möglich.',
      'Oben kurz anspannen und langsam wieder absenken.',
    ],
    tips: [
      'Die Unterarme bleiben fest auf den Oberschenkeln, nur die Hände bewegen sich.',
      'Mit leichtem Gewicht und vielen Wiederholungen (12–20) arbeiten.',
      'Die volle Bewegung nutzen, auch unten in der Dehnung.',
    ],
  },
  {
    id: 'legpress',
    names: ['Beinpresse', 'Leg Press'],
    demo: 'legpress',
    muscles: 'Oberschenkel vorn, Po',
    setup: 'Sitz so einstellen, dass die Knie in der unteren Position etwa 90° gebeugt sind. Füße schulterbreit mittig auf die Platte.',
    steps: [
      'Rücken und Po fest am Polster, Griffe festhalten.',
      'Die Platte mit der ganzen Fußfläche wegdrücken, bis die Beine fast gestreckt sind.',
      'Langsam wieder zurücklassen, bis die Knie etwa 90° gebeugt sind.',
    ],
    tips: [
      'Knie nie ganz durchdrücken und nicht nach innen kippen lassen.',
      'Po bleibt unten am Sitz, sonst rundet sich der untere Rücken.',
      'Fersen bleiben auf der Platte.',
    ],
  },
  {
    id: 'legcurl',
    names: ['Leg Curl sitzend', 'Leg Curl', 'Beinbeuger'],
    demo: 'legcurl',
    muscles: 'Oberschenkel hinten',
    setup: 'Sitz so einstellen, dass das Kniegelenk auf Höhe der Maschinenachse ist. Das Polster liegt knapp über den Fersen.',
    steps: [
      'Das Oberschenkelpolster fest andrücken, Rücken an der Lehne.',
      'Die Fersen unter dich ziehen, bis die Beine stark gebeugt sind.',
      'Kurz anspannen und in 2–3 Sekunden langsam wieder nach vorn lassen.',
    ],
    tips: [
      'Hüfte bleibt auf dem Sitz, nicht nach vorn schieben.',
      'Nicht mit Schwung arbeiten.',
    ],
  },
  {
    id: 'legextension',
    names: ['Beinstrecker', 'Leg Extension'],
    demo: 'legextension',
    muscles: 'Oberschenkel vorn',
    setup: 'Sitz so einstellen, dass das Kniegelenk auf Höhe der Achse ist. Das Polster liegt knapp über den Knöcheln.',
    steps: [
      'Rücken an die Lehne, Griffe seitlich festhalten.',
      'Die Beine nach vorn strecken, bis sie fast gerade sind.',
      'Oben kurz anspannen und langsam wieder absenken.',
    ],
    tips: [
      'Das Gewicht nicht hochschleudern.',
      'Nicht ganz durchdrücken, damit das Knie geschont wird.',
    ],
  },
  {
    id: 'adductor',
    names: ['Adduktorenmaschine', 'Adduktoren', 'Adduktoren-Maschine', 'Hip Adduction', 'Beine zusammendrücken'],
    demo: 'adductor',
    muscles: 'Oberschenkel innen (Adduktoren)',
    setup: 'Hinsetzen, Rücken an die Lehne, die Füße auf die Fußrasten. Die Polster liegen innen an den Knien. Den Startwinkel so einstellen, dass du innen eine leichte Dehnung spürst, aber keinen Schmerz.',
    steps: [
      'Griffe seitlich festhalten, Oberkörper bleibt ruhig an der Lehne.',
      'Die Beine gleichmäßig zusammendrücken, bis die Polster fast aneinander sind.',
      'Kurz halten und in 2–3 Sekunden langsam wieder öffnen, bis du die Dehnung innen spürst.',
    ],
    tips: [
      'Das Gewicht nicht aufknallen oder zurückschnellen lassen.',
      'Am Anfang leichter starten: Die Adduktoren sind direktes Training nicht gewohnt und bekommen schnell Muskelkater.',
      'Wichtig für Fußballer: Kräftige Adduktoren schützen vor Leistenzerrungen.',
    ],
  },
  {
    id: 'gobletsquat',
    names: ['Goblet Squats', 'Goblet Squat', 'Kniebeuge mit Kurzhantel'],
    demo: 'gobletsquat',
    muscles: 'Oberschenkel vorn, Po',
    setup: 'Eine Kurzhantel senkrecht an einem Ende mit beiden Händen vor der Brust halten. Füße etwas mehr als schulterbreit, Fußspitzen leicht nach außen.',
    steps: [
      'Brust raus, Bauch fest, die Hantel bleibt dicht am Körper.',
      'Hüfte nach hinten unten setzen, bis die Oberschenkel etwa waagerecht sind. Die Ellbogen gehen dabei zwischen die Knie.',
      'Über die ganze Fußsohle kräftig hochdrücken, bis du wieder aufrecht stehst.',
    ],
    tips: [
      'Die Knie zeigen in Richtung Fußspitzen und kippen nicht nach innen.',
      'Die Fersen bleiben am Boden.',
      'Vor dem Spiel lieber mittelschwer bleiben und nicht bis zum Versagen gehen.',
    ],
  },
  {
    id: 'calfstanding',
    names: ['Wadenheben stehend', 'Wadenheben', 'Calf Raises'],
    demo: 'calfstanding',
    muscles: 'Waden (großer Wadenmuskel)',
    setup: 'Mit den Fußballen auf der Kante der Wadenmaschine oder einer Stufe stehen, Fersen hängen frei. Beine gestreckt.',
    steps: [
      'Die Fersen ganz nach unten in die Dehnung senken und dort 1–2 Sekunden halten.',
      'Auf die Zehenspitzen hochdrücken, so hoch wie möglich.',
      'Oben kurz anspannen und langsam wieder absenken.',
    ],
    tips: [
      'Die volle Bewegung nutzen: unten dehnen, oben hoch.',
      'Nicht federn oder wippen.',
      'Ruhig auch bis zum Versagen gehen, die Waden vertragen das gut.',
    ],
  },
  {
    id: 'calfpress',
    names: ['Wadendrücken an der Beinpresse', 'Wadendrücken', 'Calf Press'],
    demo: 'calfpress',
    muscles: 'Waden',
    setup: 'In die Beinpresse setzen und nur die Fußballen unten auf die Kante der Platte stellen, die Fersen hängen frei. Die Beine fast gestreckt, aber nicht ganz durchgedrückt. Die Sicherung bleibt eingerastet bzw. die Griffe zu.',
    steps: [
      'Die Fersen Richtung Körper kommen lassen, bis du die Wade dehnst, und 1–2 Sekunden halten.',
      'Die Platte nur mit den Fußballen wegdrücken, so weit es geht (wie auf die Zehenspitzen gehen).',
      'Oben kurz anspannen und langsam zurück in die Dehnung.',
    ],
    tips: [
      'Die Knie bewegen sich nicht, nur das Fußgelenk arbeitet.',
      'Mit den Füßen nicht von der Platte rutschen, lieber etwas weniger Gewicht.',
      'Nicht wippen, unten immer kurz halten.',
    ],
  },
  {
    id: 'calfseated',
    names: ['Wadenheben sitzend (Multipresse oder Kurzhantel)', 'Wadenheben sitzend', 'Seated Calf Raise'],
    demo: 'calfseated',
    muscles: 'Tiefe Wadenmuskulatur (Soleus)',
    setup: 'Auf eine Bank setzen, die Knie sind etwa 90° gebeugt. Die Fußballen stehen auf einer Hantelscheibe oder Stufe, die Fersen hängen frei. Gewicht auf die Knie: an der Multipresse die Stange (mit Polster oder Handtuch), sonst eine schwere Kurzhantel oder Hantelscheibe.',
    steps: [
      'Die Fersen ganz nach unten in die Dehnung senken und 1–2 Sekunden halten.',
      'Die Fersen so hoch wie möglich heben, das Gewicht drückt dabei die Knie nach oben.',
      'Oben kurz anspannen und langsam zurück in die Dehnung.',
    ],
    tips: [
      'Das Knie bleibt gebeugt, nur so arbeitet vor allem der Soleus.',
      'An der Multipresse die Sicherung benutzen und die Stange zum Schluss wieder einhängen.',
      'Der Soleus mag viele Wiederholungen: lieber 15–20 saubere als wenige schwere.',
    ],
  },
  {
    id: 'crunchmachine',
    names: ['Crunches am Kabel (kniend)', 'Crunches am Kabel', 'Kabelcrunch', 'Crunch-Maschine', 'Bauchmaschine', 'Crunch Maschine', 'Ab Crunch'],
    demo: 'cablecrunch',
    muscles: 'Gerader Bauchmuskel (Sixpack)',
    setup: 'Seil oben am Kabelzug einhängen. Vor dem Kabelzug hinknien (Matte unter die Knie), das Seil mit beiden Händen greifen und die Hände neben den Kopf nehmen.',
    steps: [
      'Hüfte bleibt ruhig über den Knien, Bauch anspannen.',
      'Den Oberkörper nach vorn unten einrollen, als würdest du die Rippen Richtung Becken ziehen. Die Ellbogen gehen Richtung Knie.',
      'Unten kurz anspannen und ausatmen, dann langsam wieder aufrichten, bis du den Bauch leicht gedehnt spürst.',
    ],
    tips: [
      'Rücken rund machen ist hier richtig, nicht gerade bleiben.',
      'Nicht mit den Armen ziehen und nicht mit der Hüfte nach hinten setzen, die Bewegung kommt aus dem Bauch.',
      'Falls ihr eine Crunch-Maschine habt, geht die genauso. Wichtig ist nur, das Gewicht zu steigern.',
    ],
  },
  {
    id: 'crunch',
    names: ['Crunches', 'Crunch', 'Bauch'],
    demo: 'crunch',
    muscles: 'Gerader Bauchmuskel',
    setup: 'Auf den Rücken legen, die Knie sind gebeugt, die Füße stehen auf dem Boden. Hände seitlich an den Kopf oder vor die Brust.',
    steps: [
      'Den Bauch anspannen und den Oberkörper nur wenige Zentimeter einrollen, die Schulterblätter gehen vom Boden.',
      'Oben kurz anspannen und ausatmen.',
      'Langsam wieder absenken, ohne den Kopf ganz abzulegen.',
    ],
    tips: [
      'Nicht am Nacken ziehen, der Blick geht zur Decke.',
      'Der untere Rücken bleibt auf dem Boden.',
    ],
  },
]

// KI-Bilder (public/uebungen): pro Übung ein Bild, Varianten nutzen das Bild der Grundübung
const IMAGES = {
  chestpress: 'chestpress', inclinepress: 'inclinepress', butterfly: 'butterfly',
  fixedlat: 'fixedlat', fixedlatnarrow: 'fixedlat', verticalrow: 'verticalrow', verticalrownarrow: 'verticalrow',
  shoulderpress: 'shoulderpress', lateralraise: 'lateralraise', lateralraisecable: 'lateralraisecable',
  reversebutterfly: 'reversebutterfly', biceps: 'biceps', hammer: 'hammer', triceps: 'triceps',
  overheadtriceps: 'overheadtriceps', reversecurl: 'reversecurl', legpress: 'legpress', legcurl: 'legcurl',
  legextension: 'legextension', adductor: 'adductor', calfstanding: 'calfstanding', calfpress: 'calfpress',
  calfseated: 'calfseated', crunchmachine: 'crunchmachine',
}
// Bewegungspfeile und pulsierende Muskeln auf den Bildern, Koordinaten in % des (quadratischen) Bildes.
// arrows: SVG-Pfade in Richtung der Arbeitsphase · glow: [x, y, Radius] auf dem roten Muskel
export const MOTION = {
  chestpress: { arrows: ['M52 22 L74 22'], glow: [[42, 36, 6]] },
  shoulderpress: { arrows: ['M33 36 L33 9'], glow: [[42, 33, 4.5], [62, 30, 4.5]] },
  butterfly: { arrows: ['M9 31 Q16 46 35 44'], glow: [[51, 35, 6]] },
  lateralraise: { arrows: ['M38 50 Q22 47 14 29', 'M62 50 Q78 47 86 29'], glow: [[36, 23, 4.5], [65, 23, 4.5]] },
  triceps: { arrows: ['M48 37 L48 57'], glow: [[34, 36, 5]] },
  inclinepress: { arrows: ['M60 35 L75 20'], glow: [[46, 35, 5]] },
  lateralraisecable: { arrows: ['M31 48 Q15 45 12 27'], glow: [[45, 26, 5]] },
  overheadtriceps: { arrows: ['M63 25 L63 6'], glow: [[38, 25, 4.5], [53, 28, 4.5]] },
  crunchmachine: { arrows: ['M23 31 Q15 46 26 59'], glow: [[49, 56, 5]] },
  fixedlat: { arrows: ['M23 15 L23 37', 'M77 15 L77 37'], glow: [[37, 42, 6], [50, 44, 5]] },
  verticalrow: { arrows: ['M79 49 L58 49'], glow: [[38, 40, 7]] },
  reversebutterfly: { arrows: ['M34 45 Q24 45 11 37', 'M73 45 Q83 45 95 37'], glow: [[33, 29, 4.5], [55, 28, 4.5]] },
  biceps: { arrows: ['M23 45 Q17 32 24 18', 'M77 45 Q83 32 76 18'], glow: [[43, 30, 4], [61, 30, 4]] },
  hammer: { arrows: ['M25 47 Q19 36 26 22', 'M71 47 Q77 36 70 22'], glow: [[42, 33, 4], [60, 30, 4]] },
  reversecurl: { arrows: ['M29 53 Q24 41 31 28'], glow: [[42, 35, 4], [60, 35, 4]] },
  legpress: { arrows: ['M67 57 L86 40'], glow: [[45, 45, 6]] },
  legcurl: { arrows: ['M81 65 Q79 81 63 85'], glow: [[54, 58, 5]] },
  legextension: { arrows: ['M73 83 Q88 81 93 64'], glow: [[52, 50, 6]] },
  adductor: { arrows: ['M20 56 L34 56', 'M80 56 L66 56'], glow: [[40, 55, 5], [60, 55, 5]] },
  calfstanding: { arrows: ['M33 89 L33 73'], glow: [[44, 65, 5]] },
  calfpress: { arrows: ['M31 59 L17 50'], glow: [[46, 46, 4]] },
  calfseated: { arrows: ['M29 91 L29 77'], glow: [[49, 66, 5]] },
}

EXERCISES.forEach(ex => {
  if (!IMAGES[ex.id]) return
  ex.image = `/uebungen/${IMAGES[ex.id]}.webp`
  ex.motion = MOTION[IMAGES[ex.id]]
})

const NAME_MAP = new Map()
EXERCISES.forEach(ex => ex.names.forEach(n => NAME_MAP.set(n.trim().toLowerCase(), ex)))

export function findExercise(name) {
  if (!name) return null
  const key = String(name).trim().toLowerCase()
  return NAME_MAP.get(key) || NAME_MAP.get(key.replace(/\s*\(.*\)\s*$/, '')) || null
}
