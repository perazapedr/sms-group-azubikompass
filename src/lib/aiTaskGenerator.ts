import { AiSettings, LearningMaterial, LearningTask } from '../types';
import { encodeCheckSignature } from './validation';

interface AiGeneratedTaskPayload {
  title: string;
  format: 'concept_check' | 'cloze_context' | 'transfer_reflection';
  difficulty: 'foerdern' | 'standard' | 'fordern';
  scenario: string;
  question: string;
  clozeSentence?: string;
  options?: { id: string; label: string }[];
  correctOptionId?: string;
  selfCheckCriteria?: string[];
  socraticGuide: {
    thinkQuestion: string;
    materialAnchor: string;
    commonPitfall: string;
    vesterImpulses: {
      visuell: string;
      auditiv: string;
      haptisch: string;
      kommunikativ: string;
    };
  };
  challengePrompt: string;
}

const SYSTEM_INSTRUCTION = `Du bist ein erfahrener deutscher Ausbilder (AEVO), Lerntypenermittler (4 Lerntypen nach Vester) und sokratischer Lernbegleiter.
Erstelle aus dem bereitgestellten Ausbildungsmaterial 3 abwechslungsreiche, praxisnahe Aufgaben auf Deutsch.

STRENGSTE REGEL:
- Biete in den Hilfetexten, Leitfragen, Material-Fährten, Vester-Impulsen und Prüfkriterien NIEMALS direkte Lösungen oder die Antwort auf die Aufgabe an!
- Formuliere stattdessen sokratische Denkimpulse, Themenanker im Material und lernmethodische Anregungen nach den 4 Lerntypen nach Vester (visuell, auditiv, haptisch, kommunikativ).
- Antworte ausschließlich mit validem JSON im exakt geforderten Schema ohne Markdown-Codeblöcke.`;

function buildUserPrompt(material: LearningMaterial): string {
  const excerpt = material.rawText.slice(0, 6000);
  return `Erstelle 3 Aufgaben (1x "concept_check", 1x "cloze_context", 1x "transfer_reflection") zum folgenden Material:
Titel: ${material.title}
Themenfeld: ${material.topic}
Ausbildungsphase: ${material.phase}

Materialauszug:
"""
${excerpt}
"""

Gib ein JSON-Objekt mit dem Feld "tasks" (Array mit 3 Einträgen) zurück. Schema pro Eintrag:
{
  "title": "Kurzer Titel",
  "format": "concept_check" | "cloze_context" | "transfer_reflection",
  "difficulty": "foerdern" | "standard" | "fordern",
  "scenario": "Praxisnahe Einbettung in 1-2 Sätzen",
  "question": "Klare Aufgabenstellung",
  "clozeSentence": "Nur bei cloze_context: Satz mit __________ als Lücke",
  "options": [{"id":"a","label":"..."},{"id":"b","label":"..."},{"id":"c","label":"..."},{"id":"d","label":"..."}],
  "correctOptionId": "a" | "b" | "c" | "d" (nur für interne Hash-Signatur, niemals in Texten nennen!),
  "selfCheckCriteria": ["Nur bei transfer_reflection: 3 Selbstprüf-Fragen OHNE Musterlösung"],
  "socraticGuide": {
    "thinkQuestion": "Leitfrage ohne Lösung",
    "materialAnchor": "Verweis auf Themenabschnitt im Material ohne Lösungssatz",
    "commonPitfall": "Typischer Denkfehler",
    "vesterImpulses": {
      "visuell": "Konkreter visueller Lernimpuls",
      "auditiv": "Konkreter auditiver Lernimpuls",
      "haptisch": "Konkreter haptisch-motorischer Lernimpuls",
      "kommunikativ": "Konkreter kommunikativ-kognitiver Lernimpuls"
    }
  },
  "challengePrompt": "Forder-Aufgabe für sichere Azubis ohne Musterlösung"
}`;
}

function parseJsonLoose(raw: string): { tasks?: AiGeneratedTaskPayload[] } {
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('KI-Antwort enthielt kein gültiges JSON.');
  }
  return JSON.parse(trimmed.slice(start, end + 1));
}

export async function generateTasksWithAi(
  material: LearningMaterial,
  settings: AiSettings
): Promise<LearningTask[]> {
  if (!settings.enabled || !settings.apiKey.trim()) {
    throw new Error('Kein API-Schlüssel konfiguriert.');
  }

  let responseText = '';

  if (settings.provider === 'gemini') {
    const model = settings.model.trim() || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: 'user', parts: [{ text: buildUserPrompt(material) }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini API Fehler (${res.status}). Bitte API-Key und Modell prüfen.`);
    }
    const json = await res.json();
    responseText = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  } else {
    const baseUrl =
      settings.provider === 'custom' && settings.customBaseUrl?.trim()
        ? settings.customBaseUrl.trim().replace(/\/$/, '')
        : 'https://api.openai.com/v1';
    const model = settings.model.trim() || 'gpt-4o-mini';

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: 'system', content: SYSTEM_INSTRUCTION },
          { role: 'user', content: buildUserPrompt(material) },
        ],
      }),
    });

    if (!res.ok) {
      throw new Error(`API Fehler (${res.status}). Bitte Zugangsdaten prüfen.`);
    }
    const json = await res.json();
    responseText = json?.choices?.[0]?.message?.content ?? '';
  }

  const parsed = parseJsonLoose(responseText);
  if (!Array.isArray(parsed.tasks) || parsed.tasks.length === 0) {
    throw new Error('Die KI hat keine verwertbaren Aufgaben zurückgeliefert.');
  }

  const stamp = Date.now().toString(36);
  return parsed.tasks.map((item, idx): LearningTask => {
    const taskId = `ai_${material.id}_${stamp}_${idx}`;
    const format =
      item.format === 'cloze_context' || item.format === 'transfer_reflection'
        ? item.format
        : 'concept_check';

    // Hinweis: correctOptionId wird sofort in eine interne Hash-Signatur umgewandelt
    // und danach NICHT gespeichert — keine Klartextlösung im Zustand!
    const signature =
      format !== 'transfer_reflection' && item.correctOptionId
        ? encodeCheckSignature(taskId, item.correctOptionId)
        : undefined;

    return {
      id: taskId,
      materialId: material.id,
      topic: material.topic,
      phase: material.phase,
      relevance: material.relevance,
      difficulty:
        item.difficulty === 'foerdern' || item.difficulty === 'fordern'
          ? item.difficulty
          : 'standard',
      format,
      title: item.title || `KI-Aufgabe: ${material.topic}`,
      scenario: item.scenario || `Praxisszenario zu ${material.title}.`,
      question: item.question,
      clozeSentence: format === 'cloze_context' ? item.clozeSentence : undefined,
      options: format !== 'transfer_reflection' ? item.options : undefined,
      selfCheckCriteria:
        format === 'transfer_reflection'
          ? item.selfCheckCriteria ?? [
              'Habe ich die zentralen Fachbegriffe korrekt angewendet?',
              'Ist meine Begründung logisch nachvollziehbar?',
              'Habe ich einen konkreten Bezug zum Ausbildungsalltag hergestellt?',
            ]
          : undefined,
      checkSignature: signature,
      socraticGuide: {
        thinkQuestion:
          item.socraticGuide?.thinkQuestion ||
          'Welcher zentrale Zusammenhang aus dem Material ist für diese Frage ausschlaggebend?',
        materialAnchor:
          item.socraticGuide?.materialAnchor ||
          `Prüfe die Schlüsselbegriffe im bereitgestellten Material „${material.title}“.`,
        commonPitfall:
          item.socraticGuide?.commonPitfall ||
          'Achte darauf, Ursachen und Folgen im Text nicht zu verwechseln.',
        vesterImpulses: {
          visuell:
            item.socraticGuide?.vesterImpulses?.visuell ||
            'Skizziere den Zusammenhang als kurze Übersicht mit zwei Farben.',
          auditiv:
            item.socraticGuide?.vesterImpulses?.auditiv ||
            'Erkläre dir die Kernfrage in 60 Sekunden laut in eigenen Worten.',
          haptisch:
            item.socraticGuide?.vesterImpulses?.haptisch ||
            'Übertrage den Ablauf auf Karten oder eine reale Mini-Übung im Betrieb.',
          kommunikativ:
            item.socraticGuide?.vesterImpulses?.kommunikativ ||
            'Diskutiere deine Überlegung mit einem Lernpartner oder Ausbilder.',
        },
      },
      challengePrompt:
        item.challengePrompt ||
        'Überlege dir ein eigenes Praxisbeispiel aus deinem Betrieb, in dem dieses Prinzip besonders wichtig wird.',
      generatedBy: 'ai-engine',
    };
  });
}
