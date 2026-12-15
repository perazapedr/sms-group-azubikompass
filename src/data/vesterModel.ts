import { LearningProfile, LearningType, TrainingPhase, VesterQuestion, VesterTypeMetadata } from '../types';

export const LEARNING_TYPE_ORDER: LearningType[] = [
  'visuell',
  'auditiv',
  'haptisch',
  'kommunikativ',
];

export const VESTER_TYPES: Record<LearningType, VesterTypeMetadata> = {
  visuell: {
    id: 'visuell',
    name: 'Visueller Lerntyp',
    shortName: 'Visuell',
    subtitle: 'Lernen durch Sehen, Strukturieren & Bilder',
    color: '#2563EB',
    softBg: '#EFF6FF',
    borderColor: '#BFDBFE',
    description:
      'Du nimmst neue Fachinhalte am effektivsten auf, wenn Zusammenhänge bildlich, räumlich oder farblich strukturiert dargestellt sind. Schaubilder, Diagramme und klare Gliederungen verankern Wissen bei dir besonders langfristig.',
    retentionMechanism:
      'Bildhafte Anker, räumliche Anordnung auf einer Seite und konsistente Farbcodierungen sorgen für starken Wiedererkennungswert im Langzeitgedächtnis.',
    longTermStrategies: [
      'Verwandle komplexe Fachtexte in eigene Flussdiagramme, Sketchnotes oder 1-Seiten-Mindmaps.',
      'Nutze ein festes Farbschema (z. B. Blau = Fachbegriff, Grün = Praxisbeispiel, Orange = Fehlerquelle).',
      'Vergleiche Konzepte in übersichtlichen 2-Spalten-Tabellen statt in langen Fließtexten.',
      'Visualisiere Prozessschritte als Ablaufkette mit Symbolen und prüfe sie nach 3 Tagen aus dem Kopf.',
    ],
    recommendedFormats: [
      'Mindmaps & Concept-Maps',
      'Prozessdiagramme & Tabellen',
      'Farbig markierte Strukturkarten',
      'Infografiken & Schaubilder',
    ],
    avoidPitfalls: [
      'Unstrukturierte Textwände ohne Absätze oder visuelle Anker lesen.',
      'Reines Zuhören ohne eigene Skizze oder Mitschrift.',
    ],
    spacedRepetitionPlan: [
      { dayLabel: 'Tag 1', activity: 'Kernbegriffe als übersichtliche Skizze oder Mindmap auf einer Seite visualisieren.' },
      { dayLabel: 'Tag 3', activity: 'Das Diagramm verdeckt aus dem Gedächtnis neu zeichnen und Lücken farbig markieren.' },
      { dayLabel: 'Tag 7', activity: 'Die eigene Übersicht mit einem Praxisfall aus dem Betrieb verknüpfen.' },
      { dayLabel: 'Tag 21', activity: 'Kompakte 1-Minuten-Sichtprüfung aller Farbkarten vor der nächsten Lernphase.' },
    ],
  },
  auditiv: {
    id: 'auditiv',
    name: 'Auditiver Lerntyp',
    shortName: 'Auditiv',
    subtitle: 'Lernen durch Hören, Sprechen & Klangmuster',
    color: '#0D9488',
    softBg: '#F0FDFA',
    borderColor: '#99F6E4',
    description:
      'Du merkst dir Fachwissen besonders gut über gesprochene Erklärungen, eigenes lautes Formulieren und akustische Struktur. Wenn du Inhalte hörst oder dir selbst erklärst, bleiben Zusammenhänge nachhaltig hängen.',
    retentionMechanism:
      'Gesprochene Sprache, Tonfall, Rhythmus und das aktive laute Reproduzieren festigen neuronale Abrufpfade deutlich stärker als stilles Lesen.',
    longTermStrategies: [
      'Lies schwierige Fachpassagen halblaut vor oder nutze die integrierte Vorlese-Funktion.',
      'Nimm dir 60-Sekunden-Sprachnotizen auf, in denen du ein Thema in eigenen Worten zusammenfasst.',
      'Formuliere Merksätze, Eselsbrücken oder kurze Frage-Antwort-Schleifen zum lauten Durchsprechen.',
      'Lerne in einer ruhigen Umgebung ohne ablenkende Hintergrundstimmen oder Musik mit Text.',
    ],
    recommendedFormats: [
      'Vorlese-Modus & eigene Sprachmemos',
      'Lautes Zusammenfassen (Feynman-Methode)',
      'Fach-Podcasts & mündliche Erklärungen',
      'Rhythmische Merksätze & Akronyme',
    ],
    avoidPitfalls: [
      'Lernen bei lauter Gesprächskulisse oder Musik mit Gesang.',
      'Stilles Überfliegen ohne die Kernpunkte einmal selbst auszusprechen.',
    ],
    spacedRepetitionPlan: [
      { dayLabel: 'Tag 1', activity: 'Lernimpuls anhören und das Thema in einer 60-Sekunden-Sprachnotiz selbst erklären.' },
      { dayLabel: 'Tag 3', activity: 'Eigene Sprachnotiz anhören und spontan ein neues Praxisbeispiel laut ergänzen.' },
      { dayLabel: 'Tag 7', activity: 'Ohne Vorlage drei zentrale Prüfungsfragen laut beantworten.' },
      { dayLabel: 'Tag 21', activity: 'Mündlicher Kurz-Check (2 Minuten) zur freien Wiedergabe im Fachgesprächsstil.' },
    ],
  },
  haptisch: {
    id: 'haptisch',
    name: 'Haptisch-Motorischer Lerntyp',
    shortName: 'Haptisch / Motorisch',
    subtitle: 'Lernen durch Tun, Ausprobieren & Bewegung',
    color: '#D97706',
    softBg: '#FFFBEB',
    borderColor: '#FDE68A',
    description:
      'Du verstehst und behältst Fachinhalte am besten, wenn du aktiv handelst, Abläufe selbst durchspielst und Theorie direkt mit betrieblicher Praxis verknüpfst. „Learning by Doing“ ist dein stärkster Turbo.',
    retentionMechanism:
      'Motorische Ausführung, eigenes Schreiben/Ordnen und konkrete Handlungserfahrungen verknüpfen Wissen mit dem prozeduralen Langzeitgedächtnis.',
    longTermStrategies: [
      'Setze theoretische Schritte sofort in einer Mini-Praxisübung, Simulation oder Checkliste um.',
      'Schreibe Kernkonzepte handschriftlich auf Karteikarten und sortiere Prozessschritte physisch auf dem Tisch.',
      'Verbinde abstrakte Regeln mit konkreten Arbeitsabläufen aus deinem eigenen Ausbildungsbetrieb.',
      'Nutze kurze, aktive Lerneinheiten (20–25 Min.) mit Bewegungspausen statt langem Stillsitzen.',
    ],
    recommendedFormats: [
      'Praxisfälle & Schritt-für-Schritt-Übungen',
      'Handschriftliche Karteikarten & Sortierspiele',
      'Nachbauen, Testen & Demonstrieren',
      'Checklisten für reale Arbeitssituationen',
    ],
    avoidPitfalls: [
      'Stundenlanges passives Lesen ohne eigenes Ausprobieren oder Schreiben.',
      'Auswendiglernen ohne Bezug zu einem konkreten Handlungsablauf.',
    ],
    spacedRepetitionPlan: [
      { dayLabel: 'Tag 1', activity: 'Ablauf auf Karteikarten schreiben, mischen und selbst in die richtige Reihenfolge legen.' },
      { dayLabel: 'Tag 3', activity: 'Das Gelernte an einer realen oder nachgestellten Arbeitsaufgabe anwenden.' },
      { dayLabel: 'Tag 7', activity: 'Ohne Hilfsmittel eine kompakte Praxisanleitung (3–5 Schritte) aus dem Kopf notieren.' },
      { dayLabel: 'Tag 21', activity: 'Praxis-Transfer-Check: Ablauf bei einer echten Betriebsaufgabe bewusst anwenden.' },
    ],
  },
  kommunikativ: {
    id: 'kommunikativ',
    name: 'Kommunikativ-Kognitiver Lerntyp',
    shortName: 'Kommunikativ / Kognitiv',
    subtitle: 'Lernen durch Dialog, Hinterfragen & Logik',
    color: '#9333EA',
    softBg: '#FAF5FF',
    borderColor: '#E9D5FF',
    description:
      'Du erschließt dir Fachwissen am nachhaltigsten durch geistige Durchdringung, kritische Warum-Fragen und den Austausch mit anderen. Erst wenn die Logik hinter einer Regel klar ist und du sie begründen kannst, sitzt sie dauerhaft.',
    retentionMechanism:
      'Aktives Argumentieren, Ursache-Wirkung-Analysen und das Erklären im Dialog bauen ein belastbares semantisches Wissensnetz auf.',
    longTermStrategies: [
      'Hinterfrage jedes Fachkonzept mit drei Leitfragen: Warum gibt es das? Was passiert bei Fehlern? Wie hängt es mit anderen Themen zusammen?',
      'Führe gezielte 5-Minuten-Fachgespräche mit Ausbilder:innen, Mit-Azubis oder Berufsschul-Lernpartnern.',
      'Formuliere eigene Entscheidungsbegründungen („Ich wähle Weg A statt B, weil…“).',
      'Übe die Rolle des Erklärenden: Wer ein Thema verständlich vermitteln kann, erkennt eigene Denklücken sofort.',
    ],
    recommendedFormats: [
      'Sokratische Leitfragen & Falldiskussionen',
      'Lerngruppen & Fachgespräche mit Ausbildern',
      'Pro/Contra-Analysen & Begründungstexte',
      'Peer-Teaching (Azubi erklärt Azubi)',
    ],
    avoidPitfalls: [
      'Stures Auswendiglernen von Definitionen ohne Verständnis für das „Warum“.',
      'Isoliertes Lernen ohne Rückkopplung und kritische Reflexionsfragen.',
    ],
    spacedRepetitionPlan: [
      { dayLabel: 'Tag 1', activity: 'Zu jeder Kernregel eine eigene Begründung („Warum ist das im Betrieb entscheidend?“) notieren.' },
      { dayLabel: 'Tag 3', activity: 'Das Thema in einem 5-Minuten-Gespräch mit Ausbilder:in oder Mit-Azubi kritisch durchsprechen.' },
      { dayLabel: 'Tag 7', activity: 'Einen kniffligen Grenzfall entwerfen und zwei Handlungsoptionen gegeneinander abwägen.' },
      { dayLabel: 'Tag 21', activity: 'Prüfungs-Fachgespräch simulieren und Rückfragen souverän begründen.' },
    ],
  },
};

export const VESTER_QUESTIONS: VesterQuestion[] = [
  // Visuell (3)
  {
    id: 'vq1',
    learningType: 'visuell',
    situation: 'Neuer Arbeitsablauf im Betrieb',
    statement:
      'Wenn ich einen neuen Prozess lerne, helfen mir Ablaufdiagramme, Screenshots oder eine übersichtliche Skizze deutlich mehr als lange mündliche Erklärungen.',
  },
  {
    id: 'vq2',
    learningType: 'visuell',
    situation: 'Vorbereitung auf eine Klassenarbeit oder Prüfung',
    statement:
      'Ich erinnere mich in Prüfungen oft genau daran, wo ein Begriff auf meiner Lernseite stand oder welche Farbe meine Markierung hatte.',
  },
  {
    id: 'vq3',
    learningType: 'visuell',
    situation: 'Komplexe Fachtexte erschließen',
    statement:
      'Um schwierige Themen dauerhaft zu behalten, zeichne ich mir Mindmaps, Tabellen oder kleine Schaubilder zur Strukturierung.',
  },
  // Auditiv (3)
  {
    id: 'vq4',
    learningType: 'auditiv',
    situation: 'Einführung durch Ausbilder:in',
    statement:
      'Wenn mir jemand einen Zusammenhang Schritt für Schritt verständlich erklärt, kann ich ihn mir schon beim Zuhören sehr gut merken.',
  },
  {
    id: 'vq5',
    learningType: 'auditiv',
    situation: 'Lernen schwieriger Fachbegriffe',
    statement:
      'Es hilft mir spürbar, wenn ich mir wichtige Zusammenhänge laut vorlese, in eigenen Worten vorspreche oder als Sprachnotiz anhöre.',
  },
  {
    id: 'vq6',
    learningType: 'auditiv',
    situation: 'Konzentration beim Nacharbeiten',
    statement:
      'Nebengeräusche oder Gespräche im Raum lenken mich stark ab – dafür bleiben Merksätze, Podcasts oder mündliche Wiederholungen besonders lange im Kopf.',
  },
  // Haptisch / Motorisch (3)
  {
    id: 'vq7',
    learningType: 'haptisch',
    situation: 'Einarbeitung in ein neues Werkzeug oder System',
    statement:
      'Ich verstehe neue Aufgaben erst wirklich nachhaltig, wenn ich sie selbst ausprobiert, durchgeklickt oder praktisch nachgebaut habe.',
  },
  {
    id: 'vq8',
    learningType: 'haptisch',
    situation: 'Wissen langfristig abspeichern',
    statement:
      'Durch eigenes Aufschreiben (z. B. Karteikarten, Checklisten) oder das aktive Sortieren von Abläufen präge ich mir Stoff viel besser ein als durch reines Lesen.',
  },
  {
    id: 'vq9',
    learningType: 'haptisch',
    situation: 'Theorie in der Berufsschule',
    statement:
      'Abstrakte Regeln merke ich mir erst dann dauerhaft, wenn ich sie direkt an einem konkreten Fall oder einer praktischen Übung anwenden kann.',
  },
  // Kommunikativ / Kognitiv (3)
  {
    id: 'vq10',
    learningType: 'kommunikativ',
    situation: 'Unklare Fachzusammenhänge',
    statement:
      'Ich muss genau verstehen, WARUM eine Regel oder ein Verfahren sinnvoll ist – erst wenn ich die Logik hinterfragt habe, kann ich es mir langfristig merken.',
  },
  {
    id: 'vq11',
    learningType: 'kommunikativ',
    situation: 'Austausch im Team oder in der Lerngruppe',
    statement:
      'Wenn ich mit anderen über ein Thema diskutiere, Rückfragen stelle oder es einem Mit-Azubi erkläre, festigt sich mein Wissen enorm.',
  },
  {
    id: 'vq12',
    learningType: 'kommunikativ',
    situation: 'Begründung von Entscheidungen',
    statement:
      'Mir fällt es leicht, Wissen zu behalten, wenn ich Pro- und Contra-Argumente abwäge und Lösungen kritisch miteinander vergleiche.',
  },
];

export const PHASE_META: Record<
  TrainingPhase,
  {
    label: string;
    shortLabel: string;
    badge: string;
    description: string;
    targetPercent: number;
    focusGoal: string;
  }
> = {
  vor: {
    label: 'Vor der Ausbildung',
    shortLabel: 'Vor Ausbildung',
    badge: 'Phase 1 · Onboarding',
    description:
      'Vorkenntnis-Check & sichere Startbasis: Rahmenbedingungen, Arbeits- & Datenschutz sowie Grundlagen der Kommunikation.',
    targetPercent: 75,
    focusGoal: 'Lernkompetenz aktivieren und tragfähiges Fundament vor dem Start sichern',
  },
  waehrend: {
    label: 'Während der Ausbildung',
    shortLabel: 'Während Ausbildung',
    badge: 'Phase 2 · Praxis & Vertiefung',
    description:
      'Laufende Standortbestimmung zwischen Betrieb und Berufsschule: Prozesse, Wirtschaftlichkeit und fachliche Qualität.',
    targetPercent: 80,
    focusGoal: 'Relevante Wissenslücken früh erkennen, gezielt fördern und Stärken fordern',
  },
  ende: {
    label: 'Ende der Ausbildung',
    shortLabel: 'Ende Ausbildung',
    badge: 'Phase 3 · Prüfung & Transfer',
    description:
      'Prüfungssicherheit & eigenständiger Praxistransfer: komplexe Entscheidungen, Arbeitsrecht und souveränes Fachgespräch.',
    targetPercent: 85,
    focusGoal: 'Langfristige Handlungssicherheit für Abschlussprüfung und Berufseinstieg',
  },
};

export const PHASE_ORDER: TrainingPhase[] = ['vor', 'waehrend', 'ende'];

export function computeLearningProfile(answers: Record<string, number>): LearningProfile {
  const rawSums: Record<LearningType, number> = {
    visuell: 0,
    auditiv: 0,
    haptisch: 0,
    kommunikativ: 0,
  };
  const counts: Record<LearningType, number> = {
    visuell: 0,
    auditiv: 0,
    haptisch: 0,
    kommunikativ: 0,
  };

  for (const q of VESTER_QUESTIONS) {
    const val = answers[q.id];
    if (typeof val === 'number' && val >= 1 && val <= 5) {
      rawSums[q.learningType] += val;
      counts[q.learningType] += 1;
    }
  }

  const strengths: Record<LearningType, number> = {
    visuell: 0,
    auditiv: 0,
    haptisch: 0,
    kommunikativ: 0,
  };

  let totalStrength = 0;
  for (const type of LEARNING_TYPE_ORDER) {
    const c = counts[type];
    // Map average 1..5 to 20..100 (or 0 if unanswered)
    const pct = c > 0 ? Math.round((rawSums[type] / (c * 5)) * 100) : 0;
    strengths[type] = pct;
    totalStrength += pct;
  }

  const shares: Record<LearningType, number> = {
    visuell: 25,
    auditiv: 25,
    haptisch: 25,
    kommunikativ: 25,
  };

  if (totalStrength > 0) {
    let running = 0;
    LEARNING_TYPE_ORDER.forEach((type, idx) => {
      if (idx === LEARNING_TYPE_ORDER.length - 1) {
        shares[type] = Math.max(0, 100 - running);
      } else {
        const share = Math.round((strengths[type] / totalStrength) * 100);
        shares[type] = share;
        running += share;
      }
    });
  }

  const sorted = [...LEARNING_TYPE_ORDER].sort((a, b) => strengths[b] - strengths[a]);
  const primaryType = sorted[0];
  const secondaryType = sorted[1];
  const isMixedType =
    strengths[primaryType] > 0 && strengths[primaryType] - strengths[secondaryType] <= 12;

  const answeredCount = Object.keys(answers).filter(
    (id) => typeof answers[id] === 'number' && answers[id] >= 1 && answers[id] <= 5
  ).length;

  return {
    completed: answeredCount >= VESTER_QUESTIONS.length,
    completedAt: answeredCount >= VESTER_QUESTIONS.length ? new Date().toISOString() : undefined,
    answers,
    strengths,
    shares,
    primaryType,
    secondaryType,
    isMixedType,
  };
}
