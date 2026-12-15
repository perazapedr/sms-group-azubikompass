import {
  LearningMaterial,
  LearningTask,
  MaterialSection,
  RelevanceLevel,
  TrainingPhase,
} from '../types';
import { encodeCheckSignature, encodeOrderSignature } from './validation';

const GERMAN_STOPWORDS = new Set([
  'aber', 'alle', 'allem', 'allen', 'aller', 'alles', 'also', 'andere', 'anderem', 'anderen',
  'anderer', 'anderes', 'anders', 'auch', 'auf', 'aus', 'außer', 'beim', 'bereits', 'besonders',
  'besser', 'besteht', 'bevor', 'bieten', 'bildet', 'bleibt', 'bringen', 'dabei', 'dadurch',
  'dafür', 'dagegen', 'daher', 'damit', 'danach', 'dann', 'daran', 'darauf', 'daraus', 'darf',
  'darin', 'darüber', 'darum', 'dass', 'davon', 'dazu', 'dein', 'deine', 'deinem', 'deinen',
  'dem', 'den', 'denen', 'denn', 'der', 'deren', 'des', 'deshalb', 'dessen', 'diese', 'diesem',
  'diesen', 'dieser', 'dieses', 'doch', 'dort', 'durch', 'eben', 'ebenfalls', 'eigentlich',
  'ein', 'eine', 'einem', 'einen', 'einer', 'eines', 'einige', 'einigen', 'einzelne', 'einzelnen',
  'entstehen', 'erfolgt', 'erhalten', 'erklärt', 'erste', 'ersten', 'etwa', 'etwas', 'euch',
  'falls', 'fast', 'findet', 'folgende', 'folgenden', 'form', 'fragen', 'führt', 'führen',
  'für', 'ganz', 'geben', 'gegen', 'gehen', 'gehört', 'genau', 'gerade', 'gibt', 'gilt',
  'gleich', 'große', 'großen', 'grund', 'gute', 'guten', 'haben', 'halte', 'halten', 'handelt',
  'häufig', 'heißt', 'helfen', 'hier', 'hilft', 'hinaus', 'hinzu', 'hoch', 'hohe', 'ihm', 'ihn',
  'ihnen', 'ihr', 'ihre', 'ihrem', 'ihren', 'ihrer', 'immer', 'indem', 'innerhalb', 'ins',
  'insbesondere', 'ist', 'jede', 'jedem', 'jeden', 'jeder', 'jedes', 'jedoch', 'jetzt', 'kann',
  'kein', 'keine', 'keinem', 'keinen', 'keiner', 'klar', 'klare', 'kleine', 'kommen', 'kommt',
  'können', 'könnte', 'konkret', 'kurz', 'lange', 'lassen', 'lässt', 'laut', 'leben', 'leicht',
  'leider', 'lernen', 'letzte', 'liegen', 'liegt', 'machen', 'macht', 'man', 'manche', 'mehr',
  'mehrere', 'mein', 'meine', 'meist', 'meisten', 'mich', 'mindestens', 'mir', 'mit', 'mittels',
  'möchte', 'möglich', 'mögliche', 'müssen', 'muss', 'nach', 'nachdem', 'nächste', 'nahe',
  'nämlich', 'natürlich', 'neben', 'neue', 'neuen', 'neuer', 'nicht', 'nichts', 'noch', 'nun',
  'nur', 'oben', 'obwohl', 'oder', 'ohne', 'oft', 'passt', 'prüfen', 'recht', 'richtig',
  'richtige', 'rund', 'sagen', 'schaffen', 'schnell', 'schon', 'sehr', 'sein', 'seine', 'seinem',
  'seinen', 'seiner', 'seit', 'selbst', 'sich', 'sicher', 'sicherlich', 'sie', 'sind', 'sinnvoll',
  'sobald', 'sodass', 'sofern', 'sofort', 'sogar', 'solche', 'solchen', 'soll', 'sollen',
  'sollte', 'sollten', 'sondern', 'sonst', 'sowie', 'sowohl', 'später', 'stark', 'statt',
  'stehen', 'steht', 'stellen', 'stellt', 'stets', 'thema', 'trotz', 'über', 'überhaupt',
  'übrigens', 'umfasst', 'und', 'uns', 'unser', 'unsere', 'unter', 'unterschied', 'unterschiedliche',
  'viel', 'viele', 'vielen', 'vielleicht', 'vom', 'von', 'vor', 'vor allem', 'voraus', 'vorher',
  'während', 'wahr', 'wann', 'warum', 'was', 'weder', 'wegen', 'weil', 'weise', 'weit', 'weiter',
  'weitere', 'weiteren', 'welche', 'welchem', 'welchen', 'welcher', 'welches', 'wenig', 'wenige',
  'weniger', 'wenn', 'wer', 'werden', 'werde', 'wesentlich', 'wichtig', 'wichtige', 'wichtigen',
  'wichtiger', 'wie', 'wieder', 'will', 'wir', 'wird', 'wirklich', 'wissen', 'wobei', 'wodurch',
  'wofür', 'wohl', 'wollen', 'womit', 'worauf', 'wurde', 'wurden', 'würde', 'würden', 'zeigt',
  'zeigen', 'zeit', 'ziel', 'ziemlich', 'zudem', 'zuerst', 'zugleich', 'zum', 'zunächst', 'zur',
  'zurück', 'zusammen', 'zwar', 'zwei', 'zwischen', 'the', 'and', 'for', 'with', 'that', 'this',
  'from', 'are', 'have', 'will', 'into', 'your', 'about', 'they', 'their', 'what', 'when',
]);

export function parseMaterialStructure(rawText: string, fallbackTitle: string): {
  sections: MaterialSection[];
  summary: string;
  keyTerms: string[];
} {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const lines = cleaned.split('\n');
  const sections: MaterialSection[] = [];
  let currentHeading = fallbackTitle;
  let buffer: string[] = [];

  const pushSection = () => {
    const content = buffer.join('\n').trim();
    if (content.length > 0) {
      sections.push({ heading: currentHeading, content });
    }
    buffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (buffer.length > 0 && buffer[buffer.length - 1] !== '') buffer.push('');
      continue;
    }

    const isMdHeading = /^#{1,4}\s+/.test(line);
    const isNumberedHeading =
      /^\d+(\.\d+)?\.?\s+[A-ZÄÖÜ][^\n]{3,65}$/.test(line) && !/[.!?]$/.test(line);
    const isShortTitleLine =
      line.length >= 4 &&
      line.length <= 60 &&
      /^[A-ZÄÖÜ]/.test(line) &&
      line.endsWith(':') &&
      !line.includes('http');

    if (isMdHeading || isNumberedHeading || isShortTitleLine) {
      pushSection();
      currentHeading = line.replace(/^#{1,4}\s+/, '').replace(/:$/, '').trim();
    } else {
      buffer.push(line);
    }
  }
  pushSection();

  if (sections.length === 0) {
    sections.push({ heading: fallbackTitle, content: cleaned });
  }

  const keyTerms = extractKeyTerms(cleaned, 10);
  const sentences = splitSentences(cleaned);
  const summary =
    sentences.slice(0, 2).join(' ').slice(0, 240).trim() +
    (cleaned.length > 240 ? '…' : '');

  return { sections, summary, keyTerms };
}

export function extractKeyTerms(text: string, limit = 8): string[] {
  const counts = new Map<string, { display: string; score: number }>();
  const matches = text.match(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9-]{3,}/g) ?? [];

  for (const token of matches) {
    const lower = token.toLowerCase();
    if (GERMAN_STOPWORDS.has(lower)) continue;
    if (/^\d+$/.test(token)) continue;
    const isCapitalized = /^[A-ZÄÖÜ]/.test(token);
    const isAcronym = /^[A-ZÄÖÜ]{2,6}$/.test(token);
    const lengthBonus = token.length >= 8 ? 1.4 : 1;
    const weight = (isAcronym ? 2.4 : isCapitalized ? 1.8 : 0.7) * lengthBonus;

    const existing = counts.get(lower);
    if (existing) {
      existing.score += weight;
      if (isCapitalized && !/^[A-ZÄÖÜ]/.test(existing.display)) {
        existing.display = token;
      }
    } else {
      counts.set(lower, { display: token, score: weight });
    }
  }

  return [...counts.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.display);
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 280);
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function extractStepsFromMaterial(rawText: string): string[] {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const numbered = lines
    .filter((l) => /^(\d+[.)]|Schritt\s*\d+[:.)]?)\s+/i.test(l))
    .map((l) => l.replace(/^(\d+[.)]|Schritt\s*\d+[:.)]?)\s+/i, '').trim())
    .filter((l) => l.length >= 12 && l.length <= 130);

  if (numbered.length >= 3) {
    return numbered.slice(0, 4);
  }

  const bullets = lines
    .filter((l) => /^[-•*]\s+/.test(l))
    .map((l) => l.replace(/^[-•*]\s+/, '').trim())
    .filter((l) => l.length >= 15 && l.length <= 130);

  if (bullets.length >= 3) {
    return bullets.slice(0, 4);
  }

  return [];
}

function findSectionForSentence(sections: MaterialSection[], snippet: string): string {
  const prefix = snippet.slice(0, 28).toLowerCase();
  const match = sections.find((s) => s.content.toLowerCase().includes(prefix));
  return match?.heading ?? sections[0]?.heading ?? 'Bereitgestelltes Material';
}

function createVesterImpulses(topic: string, sectionHeading: string, focusTerms: string[]) {
  const termsLabel = focusTerms.slice(0, 3).join(', ') || topic;
  return {
    visuell: `Erstelle eine 1-Seiten-Skizze zum Abschnitt „${sectionHeading}“ und verbinde die Begriffe (${termsLabel}) mit Pfeilen und zwei Farben (Ursache vs. Wirkung).`,
    auditiv: `Lies dir die Leitfrage und den Abschnitt „${sectionHeading}“ einmal laut vor und erkläre danach in einer 45-Sekunden-Sprachnotiz ohne Vorlage, wie ${termsLabel} zusammenhängen.`,
    haptisch: `Schreibe die Schlüsselbegriffe (${termsLabel}) auf einzelne Karten oder Zettel, ordne sie auf dem Tisch nach Ablauf und teste das Prinzip an einer kleinen Praxisaufgabe.`,
    kommunikativ: `Formuliere zwei kritische Warum-Fragen zum Abschnitt „${sectionHeading}“ und kläre sie im kurzen Fachgespräch mit deiner Ausbilderin, deinem Ausbilder oder einem Mit-Azubi.`,
  };
}

/**
 * Deterministischer Offline-Aufgabengenerator:
 * Erzeugt aus hochgeladenem/eingegebenem Material (PDF, TXT, Markdown) sofort
 * abwechslungsreiche Prüf- und Vermittlungsaufgaben — strikt OHNE direkte Lösungen!
 */
export function generateTasksFromMaterialOffline(
  material: LearningMaterial,
  count = 4
): LearningTask[] {
  const tasks: LearningTask[] = [];
  const sentences = splitSentences(material.rawText);
  const terms =
    material.keyTerms.length >= 4
      ? material.keyTerms
      : extractKeyTerms(material.rawText, 10);
  const baseId = `gen_${material.id}_${Date.now().toString(36)}`;

  // 1. Kontext-Lückentext aus einer aussagekräftigen Satz-Definition
  const clozeCandidate = sentences.find((s) =>
    terms.some((term) => new RegExp(`\\b${escapeRegex(term)}\\b`).test(s))
  );

  if (clozeCandidate && terms.length >= 4) {
    const targetTerm =
      terms.find((t) => new RegExp(`\\b${escapeRegex(t)}\\b`).test(clozeCandidate)) ?? terms[0];
    const distractors = terms.filter((t) => t.toLowerCase() !== targetTerm.toLowerCase()).slice(0, 3);
    const sectionHeading = findSectionForSentence(material.sections, clozeCandidate);
    const taskId = `${baseId}_cloze`;
    const maskedSentence = clozeCandidate.replace(
      new RegExp(`\\b${escapeRegex(targetTerm)}\\b`),
      '__________'
    );
    const rawOptions = [
      { id: 'opt_target', label: targetTerm },
      ...distractors.map((d, idx) => ({ id: `opt_d_${idx}`, label: d })),
    ];
    const shuffledOptions = deterministicShuffle(rawOptions, taskId);

    tasks.push({
      id: taskId,
      materialId: material.id,
      topic: material.topic,
      phase: material.phase,
      relevance: material.relevance,
      difficulty: 'foerdern',
      format: 'cloze_context',
      title: `Fachbegriff im Kontext: ${material.topic}`,
      scenario: `Aus dem bereitgestellten Material „${material.title}“ (Abschnitt „${sectionHeading}“) sollst du den passenden Fachbegriff sicher zuordnen.`,
      question:
        'Welcher Fachbegriff aus der Wortbank ergänzt die fachliche Aussage sinnvoll und präzise?',
      clozeSentence: maskedSentence,
      options: shuffledOptions,
      checkSignature: encodeCheckSignature(taskId, 'opt_target'),
      socraticGuide: {
        thinkQuestion:
          'Welche Rolle spielt der fehlende Begriff im Satz – beschreibt er eine Ursache, ein Werkzeug, ein Ziel oder eine Regel?',
        materialAnchor: `Schlage im Material „${material.title}“ im Abschnitt „${sectionHeading}“ nach und achte auf die dort hervorgehobenen Kernkonzepte.`,
        commonPitfall:
          'Ähnlich klingende Fachbegriffe aus demselben Thema werden leicht verwechselt, wenn man nur auf Einzelwörter statt auf die Funktion im Satz achtet.',
        vesterImpulses: createVesterImpulses(material.topic, sectionHeading, terms),
      },
      challengePrompt: `Erkläre einem neuen Azubi im 1. Lehrjahr in zwei eigenen Sätzen, warum dieses Konzept im betrieblichen Alltag zu „${material.topic}“ unverzichtbar ist.`,
      generatedBy: 'offline-engine',
    });
  }

  // 2. Konzept- & Verständnis-Check (Kernaussage vs. abgewandelte Aussagen)
  const informativeSentences = sentences.filter((s) => s !== clozeCandidate && s.length >= 45);
  if (informativeSentences.length >= 1) {
    const coreSentence =
      informativeSentences.find((s) =>
        /(dient|bedeutet|ermöglicht|verhindert|sichert|umfasst|führt|regelt|wichtig|ziel)/i.test(s)
      ) ?? informativeSentences[0];
    const sectionHeading = findSectionForSentence(material.sections, coreSentence);
    const taskId = `${baseId}_concept`;

    const cleanCore = coreSentence.length > 155 ? coreSentence.slice(0, 152).trim() + '…' : coreSentence;
    const termA = terms[0] ?? material.topic;
    const termB = terms[1] ?? 'Qualitätssicherung';

    const rawOptions = [
      { id: 'c_exact', label: cleanCore },
      {
        id: 'c_dist1',
        label: `${termA} wird im betrieblichen Alltag erst nach Projektabschluss einmalig betrachtet und hat keinen Einfluss auf laufende Entscheidungen.`,
      },
      {
        id: 'c_dist2',
        label: `Bei „${sectionHeading}“ ersetzt das Bauchgefühl systematische Kriterien, sodass eine Dokumentation oder Prüfung entfallen kann.`,
      },
      {
        id: 'c_dist3',
        label: `${termB} gilt ausschließlich für Führungskräfte und spielt in der Ausbildung noch keine praktische Rolle.`,
      },
    ];
    const shuffledOptions = deterministicShuffle(rawOptions, taskId);

    tasks.push({
      id: taskId,
      materialId: material.id,
      topic: material.topic,
      phase: material.phase,
      relevance: material.relevance,
      difficulty: 'standard',
      format: 'concept_check',
      title: `Verständnis-Check: ${sectionHeading}`,
      scenario: `Im Rahmen von „${material.title}“ prüft der Wissens-Detektiv dein fachliches Grundverständnis zum Abschnitt „${sectionHeading}“.`,
      question:
        'Welche der folgenden fachlichen Einschätzungen deckt sich inhaltlich mit dem bereitgestellten Lernmaterial?',
      options: shuffledOptions,
      checkSignature: encodeCheckSignature(taskId, 'c_exact'),
      socraticGuide: {
        thinkQuestion:
          'Prüfe jede Aussage kritisch: Welche Aussage vereinfacht unzulässig („immer“, „ausschließlich“, „entfällt“) und welche beschreibt einen nachhaltigen fachlichen Zusammenhang?',
        materialAnchor: `Vergleiche die Aussagen mit den Kernaussagen im Abschnitt „${sectionHeading}“ deines Materials „${material.title}“.`,
        commonPitfall:
          'Zu schnelles Überfliegen führt oft dazu, dass pauschal klingende Aussagen gewählt werden, obwohl die Fachpraxis differenziertes Handeln verlangt.',
        vesterImpulses: createVesterImpulses(material.topic, sectionHeading, terms),
      },
      challengePrompt: `Nenne ein konkretes Risiko im Betrieb, das entsteht, wenn das Prinzip aus „${sectionHeading}“ im Arbeitsalltag ignoriert wird.`,
      generatedBy: 'offline-engine',
    });
  }

  // 3. Ablauf-/Reihenfolge-Aufgabe (wenn Schritte/Aufzählung im Material vorhanden)
  const extractedSteps = extractStepsFromMaterial(material.rawText);
  if (extractedSteps.length >= 3 && tasks.length < count) {
    const taskId = `${baseId}_seq`;
    const orderedSteps = extractedSteps.map((label, idx) => ({
      id: `step_${idx + 1}`,
      label,
    }));
    const shuffledSteps = deterministicShuffle(orderedSteps, taskId + '_mix');
    // Sicherstellen, dass die gemischte Reihenfolge nicht zufällig schon exakt stimmt
    if (shuffledSteps.every((s, idx) => s.id === orderedSteps[idx].id) && shuffledSteps.length > 1) {
      [shuffledSteps[0], shuffledSteps[1]] = [shuffledSteps[1], shuffledSteps[0]];
    }

    tasks.push({
      id: taskId,
      materialId: material.id,
      topic: material.topic,
      phase: material.phase,
      relevance: material.relevance,
      difficulty: 'standard',
      format: 'sequence_order',
      title: `Ablauf sicher ordnen: ${material.topic}`,
      scenario: `In „${material.title}“ wird eine logische Vorgehensweise beschrieben. Bring die Handlungsschritte aktiv in die fachlich sinnvolle Reihenfolge.`,
      question:
        'Sortiere die Schritte vom sinnvollen Einstieg bis zum Abschluss, wie sie fachlich aufeinander aufbauen:',
      steps: shuffledSteps,
      orderSignature: encodeOrderSignature(
        taskId,
        orderedSteps.map((s) => s.id)
      ),
      socraticGuide: {
        thinkQuestion:
          'Welcher Schritt schafft erst die Informations- oder Arbeitsgrundlage, ohne die die nächsten Schritte noch gar nicht sauber ausgeführt werden können?',
        materialAnchor: `Prüfe die Schrittfolge direkt im Material „${material.title}“ – achte auf zeitliche oder logische Abhängigkeiten zwischen den Punkten.`,
        commonPitfall:
          'Oft werden Kontrolle/Auswertung oder Umsetzung vorgezogen, bevor Analyse und Vorbereitung sauber abgeschlossen sind.',
        vesterImpulses: createVesterImpulses(
          material.topic,
          material.sections[0]?.heading ?? material.title,
          terms
        ),
      },
      challengePrompt:
        'Überlege dir zu jedem Schritt eine konkrete Fehlerquelle aus der Praxis, die den gesamten Ablauf ausbremsen würde.',
      generatedBy: 'offline-engine',
    });
  }

  // 4. Transfer- & Praxisanwendung (Fordern — offen & sokratisch, ohne Musterlösung)
  if (tasks.length < count) {
    const taskId = `${baseId}_transfer`;
    const focusTerm = terms[0] ?? material.topic;
    const secondTerm = terms[1] ?? material.title;
    const sectionHeading = material.sections[material.sections.length - 1]?.heading ?? material.title;

    tasks.push({
      id: taskId,
      materialId: material.id,
      topic: material.topic,
      phase: material.phase,
      relevance: material.relevance,
      difficulty: 'fordern',
      format: 'transfer_reflection',
      title: `Praxistransfer (Forder-Impuls): ${material.topic}`,
      scenario: `Du bist im Ausbildungsbetrieb für eine reale Teilaufgabe rund um „${material.topic}“ zuständig und sollst dein Wissen aus „${material.title}“ anwenden.`,
      question: `Skizziere in 3–5 Sätzen dein konkretes Vorgehen: Wie verbindest du „${focusTerm}“ und „${secondTerm}“ in einer realistischen Betriebssituation, und woran erkennst du, dass dein Vorgehen fachlich tragfähig ist?`,
      selfCheckCriteria: [
        `Habe ich mindestens zwei Kernbegriffe aus „${material.title}“ sinnvoll in einen Praxisbezug gesetzt (statt sie nur aufzuzählen)?`,
        'Habe ich klar begründet, WARUM mein gewähltes Vorgehen fachliche Fehler oder Risiken reduziert?',
        'Könnte eine Kollegin oder ein Ausbilder mein Vorgehen direkt nachvollziehen und kritisch prüfen?',
      ],
      socraticGuide: {
        thinkQuestion:
          'Wenn morgen ein unerwarteter Engpass oder Fehler im Betrieb auftritt: Welches Prinzip aus dem Material hilft dir zuerst bei einer fundierten Entscheidung?',
        materialAnchor: `Nutze die Leitgedanken aus „${sectionHeading}“ im Material „${material.title}“ als gedanklichen Kompass – übertrage sie aber auf deinen eigenen Arbeitskontext.`,
        commonPitfall:
          'Reines Nacherzählen von Definitionen zeigt noch keinen Praxistransfer – entscheidend ist die konkrete Anwendung mit Begründung.',
        vesterImpulses: createVesterImpulses(material.topic, sectionHeading, terms),
      },
      challengePrompt:
        'Stell dir vor, du müsstest deine Vorgehensweise in einem 2-minütigen Fachgespräch gegen kritische Rückfragen der IHK-Prüfungskommission verteidigen. Welche Rückfrage erwartest du?',
      generatedBy: 'offline-engine',
    });
  }

  return tasks.slice(0, count);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createMaterialFromRawInput(params: {
  title: string;
  topic: string;
  phase: TrainingPhase;
  relevance: RelevanceLevel;
  rawText: string;
  sourceType: LearningMaterial['sourceType'];
  fileName?: string;
}): LearningMaterial {
  const parsed = parseMaterialStructure(params.rawText, params.title);
  return {
    id: `mat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: params.title.trim(),
    topic: params.topic.trim() || params.title.trim(),
    phase: params.phase,
    relevance: params.relevance,
    sourceType: params.sourceType,
    fileName: params.fileName,
    uploadedAt: new Date().toISOString(),
    summary: parsed.summary,
    keyTerms: parsed.keyTerms,
    sections: parsed.sections,
    rawText: params.rawText.trim(),
  };
}
