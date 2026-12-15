import { computeLearningProfile } from './vesterModel';
import { AzubiProfile, LearningMaterial, LearningTask } from '../types';
import { encodeCheckSignature, encodeOrderSignature } from '../lib/validation';

export const DEMO_MATERIALS: LearningMaterial[] = [
  // ==================== PHASE 1: VOR DER AUSBILDUNG ====================
  {
    id: 'mat_vor_bbig',
    title: 'Ausbildungsrahmen, BBiG & Lernorganisation',
    topic: 'Ausbildungsrahmen & BBiG',
    phase: 'vor',
    relevance: 'kritisch',
    sourceType: 'demo',
    uploadedAt: '2026-09-01T08:00:00.000Z',
    summary:
      'Grundlagen des dualen Ausbildungssystems, Rechte und Pflichten nach BBiG sowie die Rolle von Ausbildungsrahmenplan und Ausbildungsnachweis.',
    keyTerms: [
      'Berufsbildungsgesetz',
      'Ausbildungsrahmenplan',
      'Ausbildungsnachweis',
      'Lernpflicht',
      'Sorgfaltspflicht',
      'Probezeit',
    ],
    sections: [
      {
        heading: 'Duales System & Lernorte',
        content:
          'Die duale Ausbildung verbindet betriebliche Praxis mit dem theoretischen Unterricht in der Berufsschule. Der Ausbildungsrahmenplan legt bundesweit fest, welche Fertigkeiten, Kenntnisse und Fähigkeiten zeitlich und sachlich im Betrieb vermittelt werden.',
      },
      {
        heading: 'Pflichten im Ausbildungsverhältnis (BBiG)',
        content:
          'Auszubildende haben neben der Lernpflicht eine Sorgfalts- und Verschwiegenheitspflicht sowie die Pflicht, den Ausbildungsnachweis (Berichtsheft) regelmäßig und wahrheitsgemäß zu führen. Der Betrieb wiederum schuldet eine planmäßige Vermittlung der Ausbildungsinhalte, kostenlose Ausbildungsmittel und die Freistellung für die Berufsschule.',
      },
      {
        heading: 'Bedeutung des Ausbildungsnachweises',
        content:
          'Das Berichtsheft dient nicht als lästige Formalität, sondern dokumentiert den tatsächlichen Lernfortschritt, macht fehlende Inhalte rechtzeitig sichtbar und ist Zulassungsvoraussetzung zur Abschlussprüfung.',
      },
    ],
    rawText: `Ausbildungsrahmen, BBiG & Lernorganisation

1. Duales System & Lernorte
Die duale Ausbildung verbindet betriebliche Praxis mit dem theoretischen Unterricht in der Berufsschule. Der Ausbildungsrahmenplan legt bundesweit fest, welche Fertigkeiten, Kenntnisse und Fähigkeiten zeitlich und sachlich im Betrieb vermittelt werden.

2. Pflichten im Ausbildungsverhältnis (BBiG)
Auszubildende haben neben der Lernpflicht eine Sorgfalts- und Verschwiegenheitspflicht sowie die Pflicht, den Ausbildungsnachweis (Berichtsheft) regelmäßig und wahrheitsgemäß zu führen. Der Betrieb wiederum schuldet eine planmäßige Vermittlung der Ausbildungsinhalte, kostenlose Ausbildungsmittel und die Freistellung für die Berufsschule.

3. Bedeutung des Ausbildungsnachweises
Das Berichtsheft dient nicht als lästige Formalität, sondern dokumentiert den tatsächlichen Lernfortschritt, macht fehlende Inhalte rechtzeitig sichtbar und ist Zulassungsvoraussetzung zur Abschlussprüfung.`,
  },
  {
    id: 'mat_vor_sicherheit',
    title: 'Arbeitssicherheit, Datenschutz (DSGVO) & IT-Hygiene',
    topic: 'Datenschutz & Sicherheit',
    phase: 'vor',
    relevance: 'kritisch',
    sourceType: 'demo',
    uploadedAt: '2026-09-02T09:00:00.000Z',
    summary:
      'Sicheres Verhalten ab Tag 1: Schutz personenbezogener Daten, Phishing-Abwehr, Meldeketten bei Sicherheitsvorfällen und Arbeitsschutz.',
    keyTerms: [
      'DSGVO',
      'Datenminimierung',
      'Phishing',
      'Zwei-Faktor-Authentifizierung',
      'Meldepflicht',
      'Zweckbindung',
    ],
    sections: [
      {
        heading: 'Grundprinzipien der DSGVO',
        content:
          'Personenbezogene Daten (wie Namen, E-Mail-Adressen, Kundennummern oder Personaldaten) dürfen nur zweckgebunden, transparent und nach dem Prinzip der Datenminimierung verarbeitet werden. Unbefugte Weitergabe oder ungesicherter Zugriff stellt einen meldepflichtigen Datenschutzvorfall dar.',
      },
      {
        heading: 'IT-Basishygiene & Phishing-Schutz',
        content:
          'Stark getrennte Passwörter, Zwei-Faktor-Authentifizierung und das Sperren des Arbeitsplatzes beim Verlassen gehören zur täglichen Routine. Bei verdächtigen E-Mails mit künstlichem Zeitdruck werden niemals Links geklickt oder Anhänge geöffnet – stattdessen erfolgt die Verifikation über einen unabhängigen Kanal und die Meldung an die IT.',
      },
    ],
    rawText: `Arbeitssicherheit, Datenschutz (DSGVO) & IT-Hygiene

1. Grundprinzipien der DSGVO
Personenbezogene Daten (wie Namen, E-Mail-Adressen, Kundennummern oder Personaldaten) dürfen nur zweckgebunden, transparent und nach dem Prinzip der Datenminimierung verarbeitet werden. Unbefugte Weitergabe oder ungesicherter Zugriff stellt einen meldepflichtigen Datenschutzvorfall dar.

2. IT-Basishygiene & Phishing-Schutz
Stark getrennte Passwörter, Zwei-Faktor-Authentifizierung und das Sperren des Arbeitsplatzes beim Verlassen gehören zur täglichen Routine. Bei verdächtigen E-Mails mit künstlichem Zeitdruck werden niemals Links geklickt oder Anhänge geöffnet – stattdessen erfolgt die Verifikation über einen unabhängigen Kanal und die Meldung an die IT.`,
  },
  {
    id: 'mat_vor_komm',
    title: 'Professionelle Kommunikation & Feedback im Team',
    topic: 'Kommunikation & Feedback',
    phase: 'vor',
    relevance: 'wichtig',
    sourceType: 'demo',
    uploadedAt: '2026-09-03T10:00:00.000Z',
    summary:
      'Missverständnisse vermeiden mit dem Vier-Seiten-Modell, Ich-Botschaften anwenden und Rückfragen im Betrieb professionell stellen.',
    keyTerms: [
      'Vier-Seiten-Modell',
      'Sachebene',
      'Beziehungsebene',
      'Ich-Botschaft',
      'Aktives Zuhören',
      'Rückfragen',
    ],
    sections: [
      {
        heading: 'Vier-Seiten-Modell nach Schulz von Thun',
        content:
          'Jede Nachricht enthält vier Botschaften zugleich: Sachinhalt, Selbstkundgabe, Beziehungshinweis und Appell. Konflikte entstehen häufig, wenn der Sender auf der Sachebene spricht, der Empfänger aber vor allem die Beziehungs- oder Appellebene heraushört.',
      },
      {
        heading: 'Konstruktives Feedback & Rückfragen',
        content:
          'Wirksames Feedback beschreibt konkrete Beobachtungen statt pauschaler Bewertungen und nutzt Ich-Botschaften. Wer bei Arbeitsaufträgen aktiv nachfragt und das Verständnis kurz zusammenfasst, verhindert teure Folgefehler.',
      },
    ],
    rawText: `Professionelle Kommunikation & Feedback im Team

1. Vier-Seiten-Modell nach Schulz von Thun
Jede Nachricht enthält vier Botschaften zugleich: Sachinhalt, Selbstkundgabe, Beziehungshinweis und Appell. Konflikte entstehen häufig, wenn der Sender auf der Sachebene spricht, der Empfänger aber vor allem die Beziehungs- oder Appellebene heraushört.

2. Konstruktives Feedback & Rückfragen
Wirksames Feedback beschreibt konkrete Beobachtungen statt pauschaler Bewertungen und nutzt Ich-Botschaften. Wer bei Arbeitsaufträgen aktiv nachfragt und das Verständnis kurz zusammenfasst, verhindert teure Folgefehler.`,
  },

  // ==================== PHASE 2: WÄHREND DER AUSBILDUNG ====================
  {
    id: 'mat_waehrend_prozess',
    title: 'Projekt- & Prozessmanagement (PDCA & Kanban)',
    topic: 'Projekt- & Prozessmanagement',
    phase: 'waehrend',
    relevance: 'kritisch',
    sourceType: 'demo',
    uploadedAt: '2026-10-10T09:00:00.000Z',
    summary:
      'Strukturierte Arbeitsabläufe planen, Engpässe visualisieren und kontinuierliche Verbesserung mit dem PDCA-Zyklus steuern.',
    keyTerms: [
      'PDCA-Zyklus',
      'Plan-Do-Check-Act',
      'WIP-Limit',
      'Kanban',
      'Engpass',
      'Meilenstein',
    ],
    sections: [
      {
        heading: 'Der PDCA-Zyklus (Demingkreis)',
        content:
          'Kontinuierliche Verbesserung folgt vier aufeinander aufbauenden Phasen: Plan (Problem analysieren, Ziel & Maßnahmen planen), Do (Maßnahme zunächst im Kleinen umsetzen), Check (Ergebnisse anhand von Kennzahlen mit dem Ziel vergleichen) und Act (bewährte Lösung standardisieren oder gezielt nachsteuern).',
      },
      {
        heading: 'Arbeitsfluss mit Kanban & WIP-Limits',
        content:
          'Kanban macht Aufgabenstatus sichtbar (z. B. Offen, In Arbeit, Prüfung, Erledigt). Durch Work-in-Progress-Limits (WIP-Limits) wird verhindert, dass zu viele Aufgaben gleichzeitig begonnen werden, wodurch Engpässe sofort auffallen und Durchlaufzeiten sinken.',
      },
    ],
    rawText: `Projekt- & Prozessmanagement (PDCA & Kanban)

1. Der PDCA-Zyklus (Demingkreis)
Kontinuierliche Verbesserung folgt vier aufeinander aufbauenden Phasen:
1. Plan: Problem analysieren, Ziel und Maßnahmen klar planen.
2. Do: Geplante Maßnahme gezielt in einem überschaubaren Bereich umsetzen.
3. Check: Tatsächliche Ergebnisse messen und mit den Planzielen vergleichen.
4. Act: Erfolgreiche Lösung als neuen Standard verankern oder korrigierend nachsteuern.

2. Arbeitsfluss mit Kanban & WIP-Limits
Kanban macht Aufgabenstatus sichtbar (z. B. Offen, In Arbeit, Prüfung, Erledigt). Durch Work-in-Progress-Limits (WIP-Limits) wird verhindert, dass zu viele Aufgaben gleichzeitig begonnen werden, wodurch Engpässe sofort auffallen und Durchlaufzeiten sinken.`,
  },
  {
    id: 'mat_waehrend_wirt',
    title: 'Wirtschaftlichkeit, Nutzwertanalyse & Beschaffung',
    topic: 'Wirtschaftlichkeit & Einkauf',
    phase: 'waehrend',
    relevance: 'wichtig',
    sourceType: 'demo',
    uploadedAt: '2026-10-15T11:30:00.000Z',
    summary:
      'Angebote fundiert vergleichen (quantitativ & qualitativ), Deckungsbeitrag verstehen und bei Liefermängeln rechtssicher handeln.',
    keyTerms: [
      'Nutzwertanalyse',
      'Bezugspreis',
      'Deckungsbeitrag',
      'Gewichtung',
      'Mängelrüge',
      'Nacherfüllung',
    ],
    sections: [
      {
        heading: 'Angebotsvergleich & Nutzwertanalyse',
        content:
          'Ein professioneller Einkauf vergleicht nicht nur den reinen Listenpreis, sondern ermittelt zunächst den Bezugspreis (inkl. Rabatt, Skonto, Bezugskosten) und bewertet anschließend qualitative Kriterien wie Lieferzuverlässigkeit, Service und Qualität mithilfe einer gewichteten Nutzwertanalyse.',
      },
      {
        heading: 'Deckungsbeitrag & Wirtschaftlichkeit',
        content:
          'Der Stückdeckungsbeitrag ergibt sich aus Nettoverkaufspreis minus variabler Stückkosten. Er zeigt an, wie viel ein Produkt oder Auftrag zur Deckung der betrieblichen Fixkosten und anschließend zum Gewinn beiträgt.',
      },
    ],
    rawText: `Wirtschaftlichkeit, Nutzwertanalyse & Beschaffung

1. Angebotsvergleich & Nutzwertanalyse
Ein professioneller Einkauf vergleicht nicht nur den reinen Listenpreis, sondern ermittelt zunächst den Bezugspreis (inkl. Rabatt, Skonto, Bezugskosten) und bewertet anschließend qualitative Kriterien wie Lieferzuverlässigkeit, Service und Qualität mithilfe einer gewichteten Nutzwertanalyse.

2. Deckungsbeitrag & Wirtschaftlichkeit
Der Stückdeckungsbeitrag ergibt sich aus Nettoverkaufspreis minus variabler Stückkosten. Er zeigt an, wie viel ein Produkt oder Auftrag zur Deckung der betrieblichen Fixkosten und anschließend zum Gewinn beiträgt.`,
  },
  {
    id: 'mat_waehrend_daten',
    title: 'Datenqualität, Schnittstellen & Qualitätssicherung',
    topic: 'Daten & Qualitätssicherung',
    phase: 'waehrend',
    relevance: 'kritisch',
    sourceType: 'demo',
    uploadedAt: '2026-11-02T14:00:00.000Z',
    summary:
      'Warum saubere Datenstrukturen, klare Schnittstellenformate und systematisches Testen Fehlerkosten drastisch senken.',
    keyTerms: [
      'Datenintegrität',
      'Redundanz',
      'Schnittstelle',
      'Schema-Validierung',
      'Fehlerursachenanalyse',
      'Vier-Augen-Prinzip',
    ],
    sections: [
      {
        heading: 'Datenqualität & Vermeidung von Redundanzen',
        content:
          'Werden dieselben Stammdaten mehrfach an verschiedenen Stellen gepflegt, entstehen Redundanzen und Inkonsistenzen. Einheitliche Datenmodelle, Pflichtfeldprüfungen und klare Schnittstellenschemata (z. B. JSON oder CSV mit festgelegter Kodierung) sichern die Datenintegrität.',
      },
      {
        heading: 'Systematische Qualitätssicherung',
        content:
          'Fehler werden umso teurer, je später sie entdeckt werden. Reproduzierbare Tests, Prüfprotokolle, das Vier-Augen-Prinzip und eine Ursachenanalyse (statt bloßer Symptom-Korrektur) verhindern wiederkehrende Qualitätsmängel.',
      },
    ],
    rawText: `Datenqualität, Schnittstellen & Qualitätssicherung

1. Datenqualität & Vermeidung von Redundanzen
Werden dieselben Stammdaten mehrfach an verschiedenen Stellen gepflegt, entstehen Redundanzen und Inkonsistenzen. Einheitliche Datenmodelle, Pflichtfeldprüfungen und klare Schnittstellenschemata (z. B. JSON oder CSV mit festgelegter Kodierung) sichern die Datenintegrität.

2. Systematische Qualitätssicherung
Fehler werden umso teurer, je später sie entdeckt werden. Reproduzierbare Tests, Prüfprotokolle, das Vier-Augen-Prinzip und eine Ursachenanalyse (statt bloßer Symptom-Korrektur) verhindern wiederkehrende Qualitätsmängel.`,
  },

  // ==================== PHASE 3: ENDE DER AUSBILDUNG ====================
  {
    id: 'mat_ende_transfer',
    title: 'Komplexe Praxisfälle & Entscheidungsmatrix (IHK-Transfer)',
    topic: 'IHK-Praxistransfer & Risiko',
    phase: 'ende',
    relevance: 'kritisch',
    sourceType: 'demo',
    uploadedAt: '2026-11-18T10:00:00.000Z',
    summary:
      'Zielkonflikte zwischen Kosten, Zeit und Qualität methodisch auflösen und begründete Handlungsempfehlungen für Prüfungsfälle entwickeln.',
    keyTerms: [
      'Magisches Dreieck',
      'Risikomatrix',
      'Eintrittswahrscheinlichkeit',
      'Schadensausmaß',
      'Zielkonflikt',
      'Handlungsempfehlung',
    ],
    sections: [
      {
        heading: 'Zielkonflikte & Magisches Dreieck',
        content:
          'In realen Projekten stehen Leistungsumfang, Zeit und Kosten in ständiger Wechselwirkung. Wird ein Termin vorgezogen, müssen realistisch entweder Ressourcen erhöht oder der Leistungsumfang priorisiert werden – andernfalls leidet unkontrolliert die Qualität.',
      },
      {
        heading: 'Risikobewertung vor Entscheidungen',
        content:
          'Eine fundierte Risikomatrix kombiniert Eintrittswahrscheinlichkeit und potenzielles Schadensausmaß. Daraus werden priorisierte Gegenmaßnahmen (Vermeiden, Vermindern, Übertragen oder bewusstes Akzeptieren mit Notfallplan) abgeleitet.',
      },
    ],
    rawText: `Komplexe Praxisfälle & Entscheidungsmatrix (IHK-Transfer)

1. Zielkonflikte & Magisches Dreieck
In realen Projekten stehen Leistungsumfang, Zeit und Kosten in ständiger Wechselwirkung. Wird ein Termin vorgezogen, müssen realistisch entweder Ressourcen erhöht oder der Leistungsumfang priorisiert werden – andernfalls leidet unkontrolliert die Qualität.

2. Risikobewertung vor Entscheidungen
Eine fundierte Risikomatrix kombiniert Eintrittswahrscheinlichkeit und potenzielles Schadensausmaß. Daraus werden priorisierte Gegenmaßnahmen (Vermeiden, Vermindern, Übertragen oder bewusstes Akzeptieren mit Notfallplan) abgeleitet.`,
  },
  {
    id: 'mat_ende_recht',
    title: 'Arbeitsrecht, Übernahme & Nachhaltiges Wirtschaften',
    topic: 'Arbeitsrecht & Betrieb',
    phase: 'ende',
    relevance: 'wichtig',
    sourceType: 'demo',
    uploadedAt: '2026-11-22T15:00:00.000Z',
    summary:
      'Übergang nach der Abschlussprüfung rechtlich einordnen, Arbeitszeugnis-Ansprüche kennen und wirtschaftliche Nachhaltigkeit bewerten.',
    keyTerms: [
      'Bekanntgabe des Ergebnisses',
      'Weiterbeschäftigung',
      'Qualifiziertes Arbeitszeugnis',
      'Sozialversicherung',
      'Nachhaltigkeitsdreieck',
    ],
    sections: [
      {
        heading: 'Ende der Ausbildung & Übergang (BBiG § 21 & § 24)',
        content:
          'Das Ausbildungsverhältnis endet mit Bestehen der Abschlussprüfung am Tag der Bekanntgabe des Ergebnisses durch den Prüfungsausschuss. Arbeitet der ehemalige Auszubildende im Anschluss mit Wissen des Arbeitgebers weiter, ohne dass zuvor etwas vereinbart wurde, entsteht kraft Gesetzes ein unbefristetes Arbeitsverhältnis.',
      },
      {
        heading: 'Zeugnisanspruch & Nachhaltigkeit',
        content:
          'Jeder Auszubildende hat Anspruch auf ein schriftliches Ausbildungszeugnis – auf Wunsch als qualifiziertes Zeugnis mit Leistungs- und Verhaltensbeurteilung. Moderne Betriebe bewerten Entscheidungen zugleich im Nachhaltigkeitsdreieck aus Ökonomie, Ökologie und Sozialem.',
      },
    ],
    rawText: `Arbeitsrecht, Übernahme & Nachhaltiges Wirtschaften

1. Ende der Ausbildung & Übergang (BBiG § 21 & § 24)
Das Ausbildungsverhältnis endet mit Bestehen der Abschlussprüfung am Tag der Bekanntgabe des Ergebnisses durch den Prüfungsausschuss. Arbeitet der ehemalige Auszubildende im Anschluss mit Wissen des Arbeitgebers weiter, ohne dass zuvor etwas vereinbart wurde, entsteht kraft Gesetzes ein unbefristetes Arbeitsverhältnis.

2. Zeugnisanspruch & Nachhaltigkeit
Jeder Auszubildende hat Anspruch auf ein schriftliches Ausbildungszeugnis – auf Wunsch als qualifiziertes Zeugnis mit Leistungs- und Verhaltensbeurteilung. Moderne Betriebe bewerten Entscheidungen zugleich im Nachhaltigkeitsdreieck aus Ökonomie, Ökologie und Sozialem.`,
  },
  {
    id: 'mat_ende_fachgespraech',
    title: 'Fachgespräch, Präsentation & Wissensweitergabe',
    topic: 'Fachgespräch & Präsentation',
    phase: 'ende',
    relevance: 'vertiefend',
    sourceType: 'demo',
    uploadedAt: '2026-12-01T10:30:00.000Z',
    summary:
      'Souverän im IHK-Fachgespräch argumentieren, Zielgruppenorientierung beweisen und Fachwissen an neue Azubis weitergeben.',
    keyTerms: [
      'Zielgruppenorientierung',
      'Roter Faden',
      'Transferfrage',
      'Entscheidungsbegründung',
      'Wissenssicherung',
    ],
    sections: [
      {
        heading: 'Aufbau einer überzeugenden Projektpräsentation',
        content:
          'Eine starke Präsentation führt vom betrieblichen Ausgangsproblem über Zielsetzung, Variantenvergleich und Umsetzung hin zum messbaren Nutzen und einer ehrlichen Reflexion („Lessons Learned“). Folien unterstützen das gesprochene Wort, ersetzen es aber nicht.',
      },
      {
        heading: 'Umgang mit Rückfragen im Fachgespräch',
        content:
          'Prüfer testen im Fachgespräch kein Auswendiglernen, sondern Urteilsvermögen. Wer eine Frage strukturiert einordnet, Alternativen benennt und bei Unsicherheit transparent die eigene Herangehensweise schildert, überzeugt durch fachliche Reife.',
      },
    ],
    rawText: `Fachgespräch, Präsentation & Wissensweitergabe

1. Aufbau einer überzeugenden Projektpräsentation
Eine starke Präsentation führt vom betrieblichen Ausgangsproblem über Zielsetzung, Variantenvergleich und Umsetzung hin zum messbaren Nutzen und einer ehrlichen Reflexion („Lessons Learned“). Folien unterstützen das gesprochene Wort, ersetzen es aber nicht.

2. Umgang mit Rückfragen im Fachgespräch
Prüfer testen im Fachgespräch kein Auswendiglernen, sondern Urteilsvermögen. Wer eine Frage strukturiert einordnet, Alternativen benennt und bei Unsicherheit transparent die eigene Herangehensweise schildert, überzeugt durch fachliche Reife.`,
  },
];

function buildCuratedTasks(): LearningTask[] {
  const tasks: LearningTask[] = [
    // ==================== PHASE 1: VOR DER AUSBILDUNG ====================
    {
      id: 't_vor_bbig_1',
      materialId: 'mat_vor_bbig',
      topic: 'Ausbildungsrahmen & BBiG',
      phase: 'vor',
      relevance: 'kritisch',
      difficulty: 'foerdern',
      format: 'concept_check',
      title: 'Sinn und Funktion des Ausbildungsnachweises',
      scenario:
        'Kurz vor deinem Ausbildungsstart fragt dich ein Bekannter, ob das Berichtsheft nur eine veraltete Kontrollpflicht sei, die man vor der Prüfung schnell nachschreiben kann.',
      question:
        'Welche Einschätzung trifft den eigentlichen fachlichen und rechtlichen Zweck des Ausbildungsnachweises am genauesten?',
      options: [
        {
          id: 'a',
          label:
            'Er dokumentiert laufend den Lernfortschritt, macht fehlende Ausbildungsinhalte früh sichtbar und ist Voraussetzung zur Prüfungszulassung.',
        },
        {
          id: 'b',
          label:
            'Er dient ausschließlich der Lohnabrechnung und kann vollständig durch die Berufsschulzeugnisse ersetzt werden.',
        },
        {
          id: 'c',
          label:
            'Er ist nur dann erforderlich, wenn der Auszubildende in der Probezeit fachliche Rückstände aufweist.',
        },
        {
          id: 'd',
          label:
            'Er legt bundesweit einheitlich fest, welche Gesetze im gesamten Berufsfeld gelten.',
        },
      ],
      checkSignature: encodeCheckSignature('t_vor_bbig_1', 'a'),
      socraticGuide: {
        thinkQuestion:
          'Wem nützt eine laufende Übersicht darüber, welche Inhalte im Betrieb bereits vermittelt wurden – und welche Bedeutung hat sie kurz vor der IHK-/HWK-Anmeldung?',
        materialAnchor:
          'Lies im Modul „Ausbildungsrahmen, BBiG & Lernorganisation“ gezielt den Abschnitt „Bedeutung des Ausbildungsnachweises“ nach und trenne dabei Rahmenplan und Nachweis.',
        commonPitfall:
          'Oft werden „Ausbildungsrahmenplan“ (Soll-Vorgabe) und „Ausbildungsnachweis“ (Ist-Dokumentation) miteinander verwechselt.',
        vesterImpulses: {
          visuell:
            'Zeichne zwei Spalten nebeneinander: links „SOLL (Ausbildungsrahmenplan)“, rechts „IST (Ausbildungsnachweis)“ – verbinde beide mit einem Kontroll-Pfeil.',
          auditiv:
            'Erkläre in 30 Sekunden laut in eigenen Worten, warum ein früh geführter Nachweis dich selbst schützt.',
          haptisch:
            'Öffne eine leere Wochenvorlage und notiere probehalber drei typische Tätigkeiten, die du in deiner ersten Woche dokumentieren würdest.',
          kommunikativ:
            'Überlege dir zwei Argumente, mit denen du einem skeptischen Mit-Azubi den praktischen Nutzen des Berichtshefts erklärst.',
        },
      },
      challengePrompt:
        'Angenommen, du stellst im 2. Lehrjahr beim Blick in dein Berichtsheft fest, dass ein Pflichtbereich des Rahmenplans noch gar nicht dran war: Wie gehst du konstruktiv vor?',
      generatedBy: 'curated',
    },
    {
      id: 't_vor_bbig_2',
      materialId: 'mat_vor_bbig',
      topic: 'Ausbildungsrahmen & BBiG',
      phase: 'vor',
      relevance: 'kritisch',
      difficulty: 'standard',
      format: 'cloze_context',
      title: 'Soll-Struktur im dualen System zuordnen',
      scenario:
        'Bei der Einführungswoche geht es darum, welche verbindliche Grundlage regelt, welche Kenntnisse und Fertigkeiten der Betrieb vermitteln muss.',
      question:
        'Welcher Fachbegriff ergänzt die Aussage fachlich stimmig?',
      clozeSentence:
        'Der __________ legt bundesweit sachlich und zeitlich gegliedert fest, welche Fertigkeiten, Kenntnisse und Fähigkeiten im Ausbildungsbetrieb zu vermitteln sind.',
      options: [
        { id: 'w1', label: 'Ausbildungsrahmenplan' },
        { id: 'w2', label: 'Arbeitsvertrag' },
        { id: 'w3', label: 'Stundenplan' },
        { id: 'w4', label: 'Tarifvertrag' },
      ],
      checkSignature: encodeCheckSignature('t_vor_bbig_2', 'w1'),
      socraticGuide: {
        thinkQuestion:
          'Welches Dokument trägt schon im Namen, dass es den verbindlichen inhaltlichen „Rahmen“ für die betriebliche Ausbildung bildet?',
        materialAnchor:
          'Schau im Abschnitt „Duales System & Lernorte“ nach dem Dokument, das Lerninhalte sachlich und zeitlich gliedert.',
        commonPitfall:
          'Vertragliche Dokumente (Arbeits-/Tarifvertrag) regeln Rahmenbedingungen wie Vergütung oder Urlaub, aber nicht die bundesweite fachliche Gliederung.',
        vesterImpulses: {
          visuell:
            'Markiere in einer kurzen Übersicht mit Farben, was den Rahmen vorgibt, was den Betrieb steuert und was die Berufsschule abdeckt.',
          auditiv:
            'Sprich die Begriffe „Ausbildungsordnung – Ausbildungsrahmenplan – betrieblicher Ausbildungsplan“ dreimal laut in absteigender Reihenfolge (vom Gesetz zum Betrieb) vor.',
          haptisch:
            'Schreibe die vier Begriffe auf Zettel und ordne sie vom Allgemeinen (Bund) zum Konkreten (dein Arbeitsplatz).',
          kommunikativ:
            'Diskutiere kurz, warum es für Azubis gut ist, dass Lerninhalte nicht rein willkürlich pro Betrieb festgelegt werden.',
        },
      },
      challengePrompt:
        'Wie unterscheidet sich der bundesweite Rahmenplan vom individuellen betrieblichen Ausbildungsplan deines Unternehmens?',
      generatedBy: 'curated',
    },
    {
      id: 't_vor_sich_1',
      materialId: 'mat_vor_sicherheit',
      topic: 'Datenschutz & Sicherheit',
      phase: 'vor',
      relevance: 'kritisch',
      difficulty: 'foerdern',
      format: 'concept_check',
      title: 'Verdächtige E-Mail mit Zeitdruck',
      scenario:
        'In deiner ersten Woche erhältst du scheinbar von der Geschäftsleitung eine E-Mail: „Dringend! Bitte sofort die aktuelle Kundenliste über diesen Link bestätigen – Frist läuft in 15 Minuten ab!“',
      question:
        'Welches Vorgehen entspricht professioneller IT-Basishygiene und DSGVO-Sorgfalt?',
      options: [
        {
          id: 'a',
          label:
            'Den Link kurz öffnen, um zu prüfen, ob das Firmenlogo echt aussieht, bevor man etwas eingibt.',
        },
        {
          id: 'b',
          label:
            'Weder Link noch Anhang öffnen, die Anfrage über einen unabhängigen Kanal prüfen und den Vorfall direkt der IT/Ausbildungsleitung melden.',
        },
        {
          id: 'c',
          label:
            'Die E-Mail einfach an alle Kolleg:innen der Abteilung weiterleiten und fragen, ob jemand die Liste hat.',
        },
        {
          id: 'd',
          label:
            'Die Kundenliste vorab verschlüsselt als Antwort senden, damit keine Frist versäumt wird.',
        },
      ],
      checkSignature: encodeCheckSignature('t_vor_sich_1', 'b'),
      socraticGuide: {
        thinkQuestion:
          'Welches klassische psychologische Mittel nutzen Angreifer in dieser Mail – und was kann schon beim bloßen Anklicken eines Links oder Weiterleiten passieren?',
        materialAnchor:
          'Prüfe im Modul „Arbeitssicherheit, Datenschutz (DSGVO) & IT-Hygiene“ die Verhaltensregeln unter „IT-Basishygiene & Phishing-Schutz“.',
        commonPitfall:
          'Künstlicher Zeitdruck („sofort“, „Geschäftsleitung“) verleitet dazu, aus Hilfsbereitschaft Sicherheitsregeln zu überspringen.',
        vesterImpulses: {
          visuell:
            'Erstelle eine 3-Ampel-Karte (Rot = Stopp-Merkmale wie Zeitdruck, Gelb = Unabhängig prüfen, Grün = IT melden).',
          auditiv:
            'Lies das Szenario laut vor und formuliere wie in einem Telefongespräch den exakten Meldesatz an deine IT-Stelle.',
          haptisch:
            'Übe an einer echten (harmlosen) E-Mail in deinem Postfach, wie man Absenderadresse und Linkziel prüft, ohne zu klicken.',
          kommunikativ:
            'Frage dich: Warum ist es im Betrieb absolut professionell, bei verdächtigem Druck „Nein“ zu sagen und erst rückzufragen?',
        },
      },
      challengePrompt:
        'Welche beiden DSGVO-Prinzipien wären zusätzlich verletzt, wenn tatsächlich eine komplette Kundenliste unberechtigt nach außen gelangt?',
      generatedBy: 'curated',
    },
    {
      id: 't_vor_sich_2',
      materialId: 'mat_vor_sicherheit',
      topic: 'Datenschutz & Sicherheit',
      phase: 'vor',
      relevance: 'kritisch',
      difficulty: 'standard',
      format: 'cloze_context',
      title: 'DSGVO-Grundsatz beim Erfassen von Kundendaten',
      scenario:
        'Für eine einfache Rückrufbitte eines Interessenten sollen im Formular künftig nur noch wirklich benötigte Angaben abgefragt werden – kein Geburtsdatum und keine Privatadresse.',
      question:
        'Welches DSGVO-Grundprinzip wird mit dieser Beschränkung auf das Notwendige umgesetzt?',
      clozeSentence:
        'Werden nur jene personenbezogenen Angaben erhoben, die für den konkreten Zweck tatsächlich erforderlich sind, handelt man nach dem Prinzip der __________.',
      options: [
        { id: 'd1', label: 'Datenminimierung' },
        { id: 'd2', label: 'Datenduplizierung' },
        { id: 'd3', label: 'Offenlegungspflicht' },
        { id: 'd4', label: 'Langzeitspeicherung' },
      ],
      checkSignature: encodeCheckSignature('t_vor_sich_2', 'd1'),
      socraticGuide: {
        thinkQuestion:
          'Achte auf den Kern des Szenarios: Geht es um das Sammeln von möglichst vielen Daten auf Vorrat oder um das bewusste Begrenzen auf das Minimum?',
        materialAnchor:
          'Sieh dir die drei genannten Prinzipien im Abschnitt „Grundprinzipien der DSGVO“ nochmals genau an.',
        commonPitfall:
          'Im Alltag denken viele „Mehr Daten schaden nicht, falls man sie später braucht“ – genau das widerspricht der DSGVO.',
        vesterImpulses: {
          visuell:
            'Skizziere ein Formular und streiche mit einem roten Stift alle Felder durch, die für einen bloßen Rückruf unnötig sind.',
          auditiv:
            'Bilde einen kurzen Merksatz im Rhythmus: „So wenig wie möglich, nur so viel wie nötig – …“ und sprich ihn laut.',
          haptisch:
            'Prüfe ein reales Anmeldeformular aus deinem Alltag und zähle nach, welche Pflichtfelder wirklich zweckgebunden sind.',
          kommunikativ:
            'Begründe einem Kunden gegenüber in zwei Sätzen, warum sparsame Datenerhebung auch Vertrauen schafft.',
        },
      },
      challengePrompt:
        'Welcher Zusammenhang besteht zwischen Datenminimierung und Zweckbindung, wenn Daten später für einen Newsletter genutzt werden sollen?',
      generatedBy: 'curated',
    },
    {
      id: 't_vor_komm_1',
      materialId: 'mat_vor_komm',
      topic: 'Kommunikation & Feedback',
      phase: 'vor',
      relevance: 'wichtig',
      difficulty: 'standard',
      format: 'concept_check',
      title: 'Vier-Seiten-Modell im Arbeitsalltag anwenden',
      scenario:
        'Ein Kollege sagt beim Blick auf deinen Schreibtisch: „Die Kundenmappe liegt ja immer noch hier.“ Du fühlst dich sofort angegriffen, obwohl er nur wissen wollte, ob der Kurier schon da war.',
      question:
        'Wie lässt sich dieses typische Missverständnis mithilfe des Vier-Seiten-Modells fachlich am zutreffendsten einordnen?',
      options: [
        {
          id: 'a',
          label:
            'Der Sender wollte vorwiegend eine Sachinformation klären, während du die Aussage stark auf der Beziehungs- und Appellebene aufgenommen hast.',
        },
        {
          id: 'b',
          label:
            'Es lag gar keine Nachricht vor, weil keine direkte Handlungsanweisung im Imperativ formuliert wurde.',
        },
        {
          id: 'c',
          label:
            'Im Vier-Seiten-Modell ist allein der Sender verantwortlich; der Empfänger hat keinen Einfluss auf die Deutung.',
        },
        {
          id: 'd',
          label:
            'Sachebene und Beziehungsebene können in einer einzelnen Aussage niemals gleichzeitig auftreten.',
        },
      ],
      checkSignature: encodeCheckSignature('t_vor_komm_1', 'a'),
      socraticGuide: {
        thinkQuestion:
          'Trenne genau: Was meinte der Kollege sachlich – und auf welchem „Ohr“ ist der Satz bei dir angekommen?',
        materialAnchor:
          'Schlage im Modul „Professionelle Kommunikation & Feedback im Team“ die vier Ebenen nach Schulz von Thun nach.',
        commonPitfall:
          'Unter Stress hören Menschen oft unbewusst mit dem „Beziehungs-Ohr“ und nehmen neutrale Fragen als persönliche Kritik wahr.',
        vesterImpulses: {
          visuell:
            'Zeichne ein Quadrat mit dem Beispielsatz in der Mitte und beschrifte alle 4 Kanten (Sache, Selbstkundgabe, Beziehung, Appell).',
          auditiv:
            'Sprich den Satz „Die Kundenmappe liegt ja immer noch hier“ zweimal laut – einmal neutral fragend, einmal genervt – und achte auf den Unterschied.',
          haptisch:
            'Notiere auf 4 kleinen Kärtchen die 4 Ebenen und ordne eine reale Situation aus dieser Woche den Kärtchen zu.',
          kommunikativ:
            'Formuliere eine kurze, ruhige Rückfrage, mit der du das Missverständnis sofort klären kannst, ohne in die Defensive zu gehen.',
        },
      },
      challengePrompt:
        'Wie würdest du denselben Wunsch des Kollegen als klare, wertschätzende Ich-Botschaft umformulieren?',
      generatedBy: 'curated',
    },
    {
      id: 't_vor_komm_2',
      materialId: 'mat_vor_komm',
      topic: 'Kommunikation & Feedback',
      phase: 'vor',
      relevance: 'wichtig',
      difficulty: 'fordern',
      format: 'transfer_reflection',
      title: 'Auftrag erhalten: Professionell Rückfragen stellen',
      scenario:
        'Du bekommst erstmals einen komplexen Arbeitsauftrag per kurzer Chat-Nachricht: „Bereite bitte bis Donnerstag die Übersicht für das Team-Meeting vor.“ Zwei Details sind dir unklar.',
      question:
        'Formuliere in 3–4 Sätzen deine konkrete Rückfrage an deine Ausbilderin bzw. deinen Ausbilder – so, dass du Eigeninitiative zeigst, Missverständnisse vermeidest und konstruktiv kommunizierst.',
      selfCheckCriteria: [
        'Habe ich mein bisheriges Verständnis kurz zusammengefasst (Aktives Zuhören / Paraphrasieren)?',
        'Habe ich präzise, zielgerichtete Rückfragen gestellt statt nur pauschal „Ich verstehe das nicht“ zu schreiben?',
        'Ist mein Ton wertschätzend, verbindlich und auf die Sachebene fokussiert (Ich-Botschaft)?',
      ],
      socraticGuide: {
        thinkQuestion:
          'Welche Informationen fehlen dir konkret, damit deine Übersicht am Donnerstag wirklich den Erwartungen entspricht (z. B. Umfang, Zielgruppe, Format)?',
        materialAnchor:
          'Nutze die Leitlinien aus dem Abschnitt „Konstruktives Feedback & Rückfragen“ als Qualitätsmaßstab.',
        commonPitfall:
          'Viele Azubis trauen sich aus Angst vor „dummen Fragen“ nicht nachzufragen – dabei zeigen strukturierte Rückfragen echte Professionalität.',
        vesterImpulses: {
          visuell:
            'Nutze für deine Antwort eine 3-Block-Struktur: 1. Verstanden (Haken), 2. Offene Punkte (2 Bullets), 3. Vorschlag/Termin.',
          auditiv:
            'Lies deinen Entwurf laut vor: Klingt er wie ein souveränes Gespräch auf Augenhöhe?',
          haptisch:
            'Schreibe deine Nachricht tatsächlich aus und teste sie im Rollenspiel an einem echten Arbeitsauftrag dieser Woche.',
          kommunikativ:
            'Überlege, wie dein Gegenüber die Nachricht liest: Spart deine Struktur dem Ausbilder Zeit bei der Antwort?',
        },
      },
      challengePrompt:
        'Wie reagierst du professionell, wenn du nach der Abgabe kritisches Feedback erhältst, das im ersten Moment hart klingt?',
      generatedBy: 'curated',
    },

    // ==================== PHASE 2: WÄHREND DER AUSBILDUNG ====================
    {
      id: 't_waehrend_pdca_1',
      materialId: 'mat_waehrend_prozess',
      topic: 'Projekt- & Prozessmanagement',
      phase: 'waehrend',
      relevance: 'kritisch',
      difficulty: 'standard',
      format: 'sequence_order',
      title: 'PDCA-Verbesserungszyklus logisch anordnen',
      scenario:
        'In deiner Abteilung häufen sich Bearbeitungsfehler bei Kundenaufträgen. Ihr wollt den Ablauf systematisch nach dem PDCA-Zyklus (Demingkreis) verbessern.',
      question:
        'Bringe die vier konkreten betrieblichen Handlungsschritte in die fachlich korrekte Reihenfolge des PDCA-Zyklus:',
      steps: [
        {
          id: 's_check',
          label:
            'Nach zwei Wochen die Fehlerquote im Testteam auswerten und mit dem Zielwert abgleichen.',
        },
        {
          id: 's_plan',
          label:
            'Fehlerursachen analysieren, ein klares Verbesserungsziel definieren und eine neue Prüf-Checkliste entwerfen.',
        },
        {
          id: 's_act',
          label:
            'Die bewährte Checkliste nach kleinen Anpassungen als verbindlichen Abteilungsstandard einführen.',
        },
        {
          id: 's_do',
          label:
            'Die neue Checkliste zunächst begrenzt in einem Pilotteam bei realen Aufträgen einsetzen.',
        },
      ],
      orderSignature: encodeOrderSignature('t_waehrend_pdca_1', [
        's_plan',
        's_do',
        's_check',
        's_act',
      ]),
      socraticGuide: {
        thinkQuestion:
          'Welcher Schritt muss zwingend VOR einem Pilotversuch stehen – und warum folgt die Standardisierung erst NACH der Messung?',
        materialAnchor:
          'Vergleiche die vier englischen Phasenbegriffe im Modul „Projekt- & Prozessmanagement (PDCA & Kanban)“ mit den jeweiligen Aktivitäten.',
        commonPitfall:
          'Häufig werden „Do“ (Pilotumsetzung) und „Act“ (Standardisierung/Nachsteuerung) verwechselt, weil beide nach „Handeln“ klingen.',
        vesterImpulses: {
          visuell:
            'Zeichne einen Kreis aus 4 farbigen Vierteln im Uhrzeigersinn (P → D → C → A) und ergänze je ein einziges Symbol (Lupe, Werkzeug, Balken, Stempel).',
          auditiv:
            'Sprich laut die vier Fragen des Kreislaufs: „Was planen wir? Wo testen wir? Was messen wir? Was machen wir zum Standard?“',
          haptisch:
            'Ordne die vier Schritte hier mehrfach neu oder lege sie auf 4 Moderationskarten auf deinem Schreibtisch als echten Kreis aus.',
          kommunikativ:
            'Begründe kurz: Was geht schief, wenn ein Team sofort von Plan zu Standardisierung springt und Check auslässt?',
        },
      },
      challengePrompt:
        'Warum endet der PDCA-Zyklus nach „Act“ eigentlich nicht – wie entsteht daraus ein kontinuierlicher Verbesserungsprozess (KVP)?',
      generatedBy: 'curated',
    },
    {
      id: 't_waehrend_pdca_2',
      materialId: 'mat_waehrend_prozess',
      topic: 'Projekt- & Prozessmanagement',
      phase: 'waehrend',
      relevance: 'kritisch',
      difficulty: 'foerdern',
      format: 'concept_check',
      title: 'Nutzen von WIP-Limits auf dem Kanban-Board',
      scenario:
        'Auf dem Kanban-Board deines Teams liegen 14 Aufgaben gleichzeitig in der Spalte „In Arbeit“, aber seit Tagen wird kaum eine Aufgabe vollständig fertig.',
      question:
        'Welchen primären Zweck erfüllt die Einführung eines WIP-Limits (Work-in-Progress-Limit) in dieser Situation?',
      options: [
        {
          id: 'a',
          label:
            'Es begrenzt parallele Aufgaben, macht Engpässe sichtbar und verkürzt die Durchlaufzeit bis zur Fertigstellung.',
        },
        {
          id: 'b',
          label:
            'Es legt fest, wie viele Überstunden pro Monat maximal geleistet werden dürfen.',
        },
        {
          id: 'c',
          label:
            'Es sorgt dafür, dass möglichst viele neue Aufgaben sofort gestartet werden, noch bevor alte geprüft wurden.',
        },
        {
          id: 'd',
          label:
            'Es ersetzt jegliche Qualitätsprüfung, damit Aufgaben schneller nach rechts wandern.',
        },
      ],
      checkSignature: encodeCheckSignature('t_waehrend_pdca_2', 'a'),
      socraticGuide: {
        thinkQuestion:
          'Was passiert mit deiner eigenen Geschwindigkeit, wenn du 5 Aufgaben gleichzeitig beginnst statt eine sauber abzuschließen?',
        materialAnchor:
          'Sieh dir den Abschnitt „Arbeitsfluss mit Kanban & WIP-Limits“ im bereitgestellten Prozess-Modul an.',
        commonPitfall:
          'Hohe Auslastung (viele angefangene Aufgaben) wird oft fälschlich mit hoher Produktivität (viele fertige Ergebnisse) verwechselt.',
        vesterImpulses: {
          visuell:
            'Stell dir eine Autobahn mit zu vielen Autos gleichzeitig vor (Stau vs. flüssiger Verkehr) – skizziere ein 3-Spalten-Board mit einer „Max. 3“-Klammer.',
          auditiv:
            'Merke dir den gesprochenen Grundsatz: „Stop starting, start finishing!“ und erkläre ihn dir laut am Beispiel deines Teams.',
          haptisch:
            'Teste das Prinzip heute an deiner eigenen Aufgabenliste: Lege maximal 2 aktive Post-its auf deinen Arbeitsplatz, bevor du ein drittes ziehst.',
          kommunikativ:
            'Diskutiere mit einem Lernpartner: Wie hilft ein sichtbares WIP-Limit einem Team dabei, sich gegenseitig an Engpässen zu unterstützen?',
        },
      },
      challengePrompt:
        'Wie erkennst du an einem Kanban-Board innerhalb von 10 Sekunden, wo der größte Engpass in einem Teamprozess sitzt?',
      generatedBy: 'curated',
    },
    {
      id: 't_waehrend_wirt_1',
      materialId: 'mat_waehrend_wirt',
      topic: 'Wirtschaftlichkeit & Einkauf',
      phase: 'waehrend',
      relevance: 'wichtig',
      difficulty: 'standard',
      format: 'concept_check',
      title: 'Lieferantenauswahl: Preis vs. Gesamtnutzen',
      scenario:
        'Du vergleichst zwei Angebote für wichtige Arbeitsgeräte: Lieferant A hat den um 4 % niedrigeren Listenpreis, aber hohe Versandkosten und häufige Lieferverzögerungen. Lieferant B ist geringfügig teurer, liefert aber termintreu mit 24h-Austauschservice.',
      question:
        'Welches Vorgehen entspricht einem professionellen, wirtschaftlich fundierten Angebotsvergleich?',
      options: [
        {
          id: 'a',
          label:
            'Immer automatisch den niedrigsten Listenpreis wählen, da qualitative Kriterien nicht messbar sind.',
        },
        {
          id: 'b',
          label:
            'Zuerst den vollständigen Bezugspreis vergleichen und anschließend qualitative Faktoren über eine gewichtete Nutzwertanalyse systematisch einbeziehen.',
        },
        {
          id: 'c',
          label:
            'Auf eine Preisberechnung verzichten und rein nach dem sympathischsten Verkaufsgespräch entscheiden.',
        },
        {
          id: 'd',
          label:
            'Beide Lieferanten gleichzeitig für identische Teilmengen beauftragen, ohne Kriterien zu gewichten.',
        },
      ],
      checkSignature: encodeCheckSignature('t_waehrend_wirt_1', 'b'),
      socraticGuide: {
        thinkQuestion:
          'Welche versteckten Kosten entstehen in einem Betrieb, wenn ein günstiger Lieferant unzuverlässig liefert – und welches Verfahren macht Qualität objektiv vergleichbar?',
        materialAnchor:
          'Lies im Modul „Wirtschaftlichkeit, Nutzwertanalyse & Beschaffung“ den ersten Abschnitt zum quantitativen und qualitativen Vergleich.',
        commonPitfall:
          'Listenpreis und tatsächlicher Bezugspreis werden oft gleichgesetzt, oder weiche Faktoren bleiben ohne Gewichtung rein subjektiv.',
        vesterImpulses: {
          visuell:
            'Skizziere eine kleine 4-Zeilen-Tabelle (Kriterium | Gewicht % | Lieferant A | Lieferant B) – so siehst du das Prinzip sofort auf einen Blick.',
          auditiv:
            'Erkläre laut in zwei Sätzen den Unterschied zwischen „billig im Katalog“ und „wirtschaftlich im Gesamtpaket“.',
          haptisch:
            'Vergleiche mit genau diesem Verfahren eine eigene Anschaffung (z. B. Laptop oder Smartphone) mit 3 gewichteten Kriterien auf Papier.',
          kommunikativ:
            'Welche Kriterien würdest du bei einem zeitkritischen Kundenprojekt höher gewichten – Preis oder Lieferzuverlässigkeit? Begründe!',
        },
      },
      challengePrompt:
        'Welche typische Schwäche hat eine Nutzwertanalyse, und wie kannst du diese im Team transparent abmildern?',
      generatedBy: 'curated',
    },
    {
      id: 't_waehrend_wirt_2',
      materialId: 'mat_waehrend_wirt',
      topic: 'Wirtschaftlichkeit & Einkauf',
      phase: 'waehrend',
      relevance: 'wichtig',
      difficulty: 'foerdern',
      format: 'cloze_context',
      title: 'Wirtschaftliche Kennzahl richtig einordnen',
      scenario:
        'Im Controlling-Meeting wird geprüft, ob ein zusätzlicher Kundenauftrag zumindest genug einbringt, um einen Teil der laufenden Fixkosten (z. B. Miete, Gehälter) abzudecken.',
      question:
        'Welcher wirtschaftliche Fachbegriff schließt die Lücke korrekt?',
      clozeSentence:
        'Die Differenz zwischen Nettoverkaufspreis und variablen Stückkosten bezeichnet man als __________, weil sie zur Deckung der Fixkosten beiträgt.',
      options: [
        { id: 'k1', label: 'Stückdeckungsbeitrag' },
        { id: 'k2', label: 'Bezugspreis' },
        { id: 'k3', label: 'Lagerumschlag' },
        { id: 'k4', label: 'Skontoabzug' },
      ],
      checkSignature: encodeCheckSignature('t_waehrend_wirt_2', 'k1'),
      socraticGuide: {
        thinkQuestion:
          'Lies den letzten Halbsatz der Lückenaufgabe genau: Welcher Begriff trägt seine Funktion („Beitrag zur Deckung“) bereits wortwörtlich im Namen?',
        materialAnchor:
          'Prüfe die Formel im Abschnitt „Deckungsbeitrag & Wirtschaftlichkeit“ deines Materials.',
        commonPitfall:
          'Variable Kosten (fallen pro Stück an) und Fixkosten (fallen unabhängig von der Menge an) werden oft durcheinandergeworfen.',
        vesterImpulses: {
          visuell:
            'Zeichne einen Balken „Verkaufspreis“ und teile ihn farbig in zwei Zonen: unten „variable Kosten“, oben der verbleibende „Beitrag für Fixkosten & Gewinn“.',
          auditiv:
            'Sprich die Gleichung rhythmisch laut: „Preis minus variabel – ergibt den Beitrag für die Fixkosten!“',
          haptisch:
            'Rechne ein eigenes Mini-Beispiel mit runden Zahlen durch (z. B. Verkaufspreis 100 €, variable Kosten 60 € → wie viel bleibt übrig?).',
          kommunikativ:
            'Diskutiere: Wann kann ein Betrieb kurzfristig sogar einen Auftrag annehmen, der keinen vollen Gewinn, aber einen positiven Beitrag liefert?',
        },
      },
      challengePrompt:
        'Was passiert wirtschaftlich für das Unternehmen, wenn der Stückdeckungsbeitrag eines Produkts negativ wird?',
      generatedBy: 'curated',
    },
    {
      id: 't_waehrend_daten_1',
      materialId: 'mat_waehrend_daten',
      topic: 'Daten & Qualitätssicherung',
      phase: 'waehrend',
      relevance: 'kritisch',
      difficulty: 'foerdern',
      format: 'concept_check',
      title: 'Folgen von Mehrfachpflege (Redundanz) in Stammdaten',
      scenario:
        'Ein Kunde ändert seine Rechnungsadresse. Im Vertriebs-Excel wird sie angepasst, in der Buchhaltungs-Datenbank jedoch nicht – die nächste Mahnung geht an die alte Adresse.',
      question:
        'Welches strukturelle Grundproblem der Datenqualität zeigt sich in diesem Praxisfall am deutlichsten?',
      options: [
        {
          id: 'a',
          label:
            'Zu hohe Sicherheitseinstellungen bei der Anmeldung am Buchhaltungssystem.',
        },
        {
          id: 'b',
          label:
            'Unkontrollierte Datenredundanz, die zu Dateninkonsistenzen zwischen Systemen führt.',
        },
        {
          id: 'c',
          label:
            'Ein Mangel an farblicher Gestaltung in den Tabellenkalkulationen.',
        },
        {
          id: 'd',
          label:
            'Die Verwendung strukturierter Austauschformate wie JSON oder CSV.',
        },
      ],
      checkSignature: encodeCheckSignature('t_waehrend_daten_1', 'b'),
      socraticGuide: {
        thinkQuestion:
          'Warum widersprechen sich die Daten in beiden Abteilungen? Überlege, wie man das mehrfache Speichern derselben Information fachlich nennt.',
        materialAnchor:
          'Lies im Modul „Datenqualität, Schnittstellen & Qualitätssicherung“ den Abschnitt „Datenqualität & Vermeidung von Redundanzen“.',
        commonPitfall:
          'Oft wird das Problem als individueller Tippfehler abgetan, obwohl die eigentliche Ursache in fehlender zentraler Datenführung liegt.',
        vesterImpulses: {
          visuell:
            'Zeichne zwei Bilder: links „3 getrennte Excel-Inseln mit widersprüchlichen Adressen“, rechts „1 zentrale Quelle mit Pfeilen zu Vertrieb & Buchhaltung“.',
          auditiv:
            'Erkläre dir laut den Zusammenhang zwischen „Redundanz“ (Mehrfachspeicherung) und „Inkonsistenz“ (Widerspruch).',
          haptisch:
            'Suche im eigenen Arbeitsalltag nach einem Beispiel, wo dieselben Daten an zwei Orten gepflegt werden, und notiere das Risiko.',
          kommunikativ:
            'Formuliere zwei konkrete Fragen an ein IT- oder Organisationsteam, wie Schnittstellen solche Doppelpflege verhindern können.',
        },
      },
      challengePrompt:
        'Wann kann eine gezielte, kontrollierte Redundanz (z. B. Backups) im Gegensatz zur ungepflegten Doppelpflege sogar lebenswichtig sein?',
      generatedBy: 'curated',
    },
    {
      id: 't_waehrend_daten_2',
      materialId: 'mat_waehrend_daten',
      topic: 'Daten & Qualitätssicherung',
      phase: 'waehrend',
      relevance: 'kritisch',
      difficulty: 'fordern',
      format: 'transfer_reflection',
      title: 'Fehlerursache statt Symptom beheben',
      scenario:
        'Zum dritten Mal in diesem Monat enthält ein automatischer CSV-Datenexport fehlerhafte Umlaute und fehlende Pflichtfelder. Bisher hat immer jemand die Datei manuell vor dem Versand korrigiert.',
      question:
        'Skizziere in 3–5 Sätzen, wie du systematische Qualitätssicherung einführst, damit das Problem dauerhaft gelöst wird statt jeden Monat manuell nachgebessert zu werden.',
      selfCheckCriteria: [
        'Unterscheide ich klar zwischen kurzfristiger Symptomkorrektur und dauerhafter Ursachenanalyse?',
        'Nenne ich konkrete präventive Maßnahmen (z. B. Schema-/Pflichtfeldprüfung, definierte Kodierung, Testfall oder Vier-Augen-Prinzip)?',
        'Ist erkennbar, wie der Erfolg der Verbesserung künftig überprüft wird?',
      ],
      socraticGuide: {
        thinkQuestion:
          'Wenn jemand die Datei jeden Monat von Hand repariert – an welcher Stelle der Verarbeitungskette entsteht der Fehler eigentlich wirklich?',
        materialAnchor:
          'Verbinde beide Abschnitte im Modul „Datenqualität, Schnittstellen & Qualitätssicherung“ (Schnittstellenschema + systematische Qualitätssicherung).',
        commonPitfall:
          'Im Zeitdruck bleibt es oft beim „Quick Fix“, wodurch versteckte Fehlerkosten Monat für Monat weiterlaufen.',
        vesterImpulses: {
          visuell:
            'Zeichne die Datenkette „Eingabe → Export-Schnittstelle → Prüfung → Empfänger“ und markiere mit einem Blitz, wo deine Schutzmechanismen greifen.',
          auditiv:
            'Stell dir vor, du pitchst deine Idee in 60 Sekunden im Team-Standup – sprich deine 3 Schritte laut durch.',
          haptisch:
            'Entwirf eine kurze 4-Punkte-Prüfcheckliste, die vor jeder Schnittstellen-Übergabe abgehakt werden kann.',
          kommunikativ:
            'Überlege, wie du das Argument „Das kostet jetzt einmal Aufwand, spart aber jeden Monat Zeit und Fehler“ sachlich begründest.',
        },
      },
      challengePrompt:
        'Warum steigen die Kosten eines unentdeckten Fehlers überproportional an, je später er im Prozess (Entwurf → Test → Kunde) auffällt?',
      generatedBy: 'curated',
    },

    // ==================== PHASE 3: ENDE DER AUSBILDUNG ====================
    {
      id: 't_ende_transfer_1',
      materialId: 'mat_ende_transfer',
      topic: 'IHK-Praxistransfer & Risiko',
      phase: 'ende',
      relevance: 'kritisch',
      difficulty: 'standard',
      format: 'concept_check',
      title: 'Zielkonflikt im Magischen Dreieck auflösen',
      scenario:
        'Zwei Wochen vor Projektabschluss fordert ein Auftraggeber, den Termin um 5 Tage vorzuziehen – bei gleichem Budget und ohne auf irgendeine Funktion verzichten zu wollen.',
      question:
        'Welche fachliche Bewertung entspricht dem Prinzip des Magischen Dreiecks im Projektmanagement?',
      options: [
        {
          id: 'a',
          label:
            'Zeit, Kosten und Leistungsumfang hängen voneinander ab: Ohne Anpassung von Umfang oder Ressourcen sinkt unkontrolliert die Qualität – der Zielkonflikt muss transparent verhandelt werden.',
        },
        {
          id: 'b',
          label:
            'Zeit kann jederzeit beliebig verkürzt werden, solange das Team auf Tests und Dokumentation verzichtet, ohne dass Qualität verloren geht.',
        },
        {
          id: 'c',
          label:
            'In der Abschlussphase eines Projekts sind Kosten und Leistungsumfang vollständig unabhängig vom Termin.',
        },
        {
          id: 'd',
          label:
            'Man sagt den Wunschtermin zunächst ungeprüft zu und meldet erst am Abgabetag, was nicht fertig wurde.',
        },
      ],
      checkSignature: encodeCheckSignature('t_ende_transfer_1', 'a'),
      socraticGuide: {
        thinkQuestion:
          'Was passiert mit den drei Eckpunkten Zeit, Kosten und Umfang, wenn du an einer Ecke stark ziehst, ohne die anderen anzupassen?',
        materialAnchor:
          'Prüfe die Wechselwirkungen im Abschnitt „Zielkonflikte & Magisches Dreieck“ deines Transfer-Moduls.',
        commonPitfall:
          'In Prüfungsfällen führt vorschnelles „Alles zusagen“ zu Qualitätsverlust und Risiko – Prüfer erwarten professionelles Aufzeigen von Handlungsoptionen.',
        vesterImpulses: {
          visuell:
            'Zeichne ein Dreieck (Zeit / Kosten / Umfang) mit „Qualität“ im Zentrum und probiere bildlich aus, was passiert, wenn eine Seite gekürzt wird.',
          auditiv:
            'Übe laut einen souveränen Satz an den Auftraggeber, der zwei realistische Optionen (z. B. MVP-Umfang vs. zusätzliche Ressourcen) anbietet.',
          haptisch:
            'Nimm 3 Stifte als Dreieck auf dem Tisch: Verkürze gedanklich eine Seite und spüre, wie sich die anderen Winkel sofort verändern müssen.',
          kommunikativ:
            'Entwirf zwei Varianten (Option A: Umfang priorisieren, Option B: Budget erhöhen) und wäge Pro und Contra im Prüfungsstil ab.',
        },
      },
      challengePrompt:
        'Welche beiden Dimensionen kombinierst du in einer Risikomatrix, um dem Auftraggeber die Folgen eines ungetesteten Schnellstarts objektiv darzustellen?',
      generatedBy: 'curated',
    },
    {
      id: 't_ende_transfer_2',
      materialId: 'mat_ende_transfer',
      topic: 'IHK-Praxistransfer & Risiko',
      phase: 'ende',
      relevance: 'kritisch',
      difficulty: 'fordern',
      format: 'cloze_context',
      title: 'Systematische Risikobewertung vor dem Go-Live',
      scenario:
        'Vor der Umstellung eines betrieblichen Systems erstellst du für die Projektleitung eine kompakte Risikomatrix zur Priorisierung von Gegenmaßnahmen.',
      question:
        'Welche zweite Kerngröße ergänzt die Risikobewertung neben der Eintrittswahrscheinlichkeit?',
      clozeSentence:
        'Eine belastbare Risikomatrix bewertet potenzielle Gefahren systematisch aus der Kombination von Eintrittswahrscheinlichkeit und __________.',
      options: [
        { id: 'r1', label: 'Schadensausmaß' },
        { id: 'r2', label: 'Projektname' },
        { id: 'r3', label: 'Urlaubsplanung' },
        { id: 'r4', label: 'Seitenanzahl' },
      ],
      checkSignature: encodeCheckSignature('t_ende_transfer_2', 'r1'),
      socraticGuide: {
        thinkQuestion:
          'Stell dir zwei Ereignisse vor: Beide passieren gleich selten (5 % Wahrscheinlichkeit), aber eines kostet 50 € und das andere legt den ganzen Betrieb lahm. Was unterscheidet sie?',
        materialAnchor:
          'Schau im Abschnitt „Risikobewertung vor Entscheidungen“ nach den beiden Achsen der Risikomatrix.',
        commonPitfall:
          'Oft wird nur geschätzt, wie „wahrscheinlich“ etwas ist, ohne die wirtschaftliche oder fachliche Tragweite mitzubewerten.',
        vesterImpulses: {
          visuell:
            'Zeichne ein 3×3-Koordinatensystem (X-Achse: Wahrscheinlichkeit, Y-Achse: Tragweite) und färbe die Ecke oben rechts rot.',
          auditiv:
            'Sprich die beiden Prüfungsfragen laut: „Wie oft kann es passieren? Und wie schlimm wäre es, wenn es passiert?“',
          haptisch:
            'Trage 3 reale Risiken aus deinem Ausbildungsprojekt als Punkte in eine handgezeichnete Matrix ein und ordne Maßnahmen zu.',
          kommunikativ:
            'Diskutiere, wann man ein kleines Risiko bewusst akzeptieren darf statt unverhältnismäßig hohe Vermeidungskosten auszugeben.',
        },
      },
      challengePrompt:
        'Nenne zu einem Hochrisiko-Fall je eine Maßnahme aus den Kategorien „Vermeiden“ und „Vermindern“.',
      generatedBy: 'curated',
    },
    {
      id: 't_ende_recht_1',
      materialId: 'mat_ende_recht',
      topic: 'Arbeitsrecht & Betrieb',
      phase: 'ende',
      relevance: 'wichtig',
      difficulty: 'standard',
      format: 'concept_check',
      title: 'Weiterarbeit nach bestandener Abschlussprüfung (§ 24 BBiG)',
      scenario:
        'Eine Auszubildende erfährt am Dienstag vom Prüfungsausschuss, dass sie ihre Abschlussprüfung bestanden hat. Obwohl kein Übernahmevertrag unterschrieben wurde, erscheint sie am Mittwoch im Betrieb und arbeitet mit Wissen ihres Vorgesetzten regulär weiter.',
      question:
        'Welche rechtliche Folge tritt nach dem Berufsbildungsgesetz (BBiG) in diesem Fall ein?',
      options: [
        {
          id: 'a',
          label:
            'Das Ausbildungsverhältnis verlängert sich automatisch um ein weiteres volles Ausbildungsjahr.',
        },
        {
          id: 'b',
          label:
            'Es kommt kraft Gesetzes ein Arbeitsverhältnis auf unbestimmte Zeit (unbefristet) zustande.',
        },
        {
          id: 'c',
          label:
            'Die Arbeit am Mittwoch gilt als unbezahltes freiwilliges Praktikum ohne Rechtsfolgen.',
        },
        {
          id: 'd',
          label:
            'Die Abschlussprüfung wird rückwirkend erst am Ende des Kalendermonats wirksam.',
        },
      ],
      checkSignature: encodeCheckSignature('t_ende_recht_1', 'b'),
      socraticGuide: {
        thinkQuestion:
          'Wann genau endet das Ausbildungsverhältnis bei bestandener Prüfung – und was entsteht rechtlich, wenn danach stillschweigend mit Wissen des Arbeitgebers weitergearbeitet wird?',
        materialAnchor:
          'Lies den Abschnitt „Ende der Ausbildung & Übergang (BBiG § 21 & § 24)“ aufmerksam durch.',
        commonPitfall:
          'Viele meinen fälschlich, das Ausbildungsverhältnis laufe immer bis zum Vertragsdatum am Monatsende weiter – bei Bestehen endet es bereits mit der Bekanntgabe des Ergebnisses.',
        vesterImpulses: {
          visuell:
            'Zeichne eine kleine Zeitachse: „Tag der Bekanntgabe (Ausbildung endet) → nächster Arbeitstag mit Wissen des Arbeitgebers → neue Vertragsart“.',
          auditiv:
            'Erkläre den Fall aus § 21 und § 24 BBiG laut als kurzes Rechts-Beispiel für deine Prüfungs-Lerngruppe.',
          haptisch:
            'Markiere dir das voraussichtliche Prüfungsdatum im Kalender und notiere die rechtlichen Fristen/Checkpunkte für das Übernahmegespräch.',
          kommunikativ:
            'Warum hat der Gesetzgeber diese klare Regelung geschaffen – wen schützt sie in der Praxis?',
        },
      },
      challengePrompt:
        'Welcher Unterschied besteht zwischen einem einfachen und einem qualifizierten Ausbildungszeugnis – und worauf solltest du achten?',
      generatedBy: 'curated',
    },
    {
      id: 't_ende_recht_2',
      materialId: 'mat_ende_recht',
      topic: 'Arbeitsrecht & Betrieb',
      phase: 'ende',
      relevance: 'wichtig',
      difficulty: 'foerdern',
      format: 'cloze_context',
      title: 'Drei Dimensionen nachhaltiger Betriebsentscheidungen',
      scenario:
        'In der Abschlussprüfung sollst du eine betriebliche Investition (z. B. Umstieg auf energieeffiziente Hardware mit fairen Lieferketten) ganzheitlich bewerten.',
      question:
        'Welcher Leitbegriff fasst das Zusammenspiel aus Ökonomie, Ökologie und Sozialem zusammen?',
      clozeSentence:
        'Wer betriebliche Entscheidungen gleichzeitig wirtschaftlich, umweltverträglich und sozial fair abwägt, orientiert sich am __________.',
      options: [
        { id: 'n1', label: 'Nachhaltigkeitsdreieck' },
        { id: 'n2', label: 'Skontoabzug' },
        { id: 'n3', label: 'Kündigungsschutz' },
        { id: 'n4', label: 'Ausbildungsnachweis' },
      ],
      checkSignature: encodeCheckSignature('t_ende_recht_2', 'n1'),
      socraticGuide: {
        thinkQuestion:
          'Wie viele Perspektiven werden genannt (Ökonomie, Ökologie, Soziales) – und welche geometrische Figur steckt im passenden Fachbegriff?',
        materialAnchor:
          'Schau in den zweiten Abschnitt „Zeugnisanspruch & Nachhaltigkeit“ deines Arbeitsrecht-Moduls.',
        commonPitfall:
          'Nachhaltigkeit wird oft auf reine Umweltfragen verkürzt – im betriebswirtschaftlichen Kontext gehören Wirtschaftlichkeit und soziale Verantwortung untrennbar dazu.',
        vesterImpulses: {
          visuell:
            'Zeichne ein farbiges Dreieck mit den drei Ecken Ökonomie, Ökologie und Soziales und trage ein Beispiel aus deinem Betrieb in die Mitte ein.',
          auditiv:
            'Nenne laut für jede der drei Säulen je eine konkrete Maßnahme aus deinem Ausbildungsbetrieb.',
          haptisch:
            'Bewerte eine reale Entscheidung aus deinem Arbeitsumfeld auf einem Zettel mit Punkten (+ / 0 / -) für alle drei Säulen.',
          kommunikativ:
            'Diskutiere einen Zielkonflikt zwischen kurzfristigen Kosten (Ökonomie) und langlebigen, ressourcenschonenden Lösungen (Ökologie).',
        },
      },
      challengePrompt:
        'Wie kannst du in einer Projektpräsentation zeigen, dass eine nachhaltige Maßnahme sich auch mittel- bis langfristig wirtschaftlich rechnet?',
      generatedBy: 'curated',
    },
    {
      id: 't_ende_fach_1',
      materialId: 'mat_ende_fachgespraech',
      topic: 'Fachgespräch & Präsentation',
      phase: 'ende',
      relevance: 'vertiefend',
      difficulty: 'standard',
      format: 'sequence_order',
      title: 'Roter Faden für die IHK-Projektpräsentation',
      scenario:
        'Du strukturierst deine 15-minütige Abschlusspräsentation vor dem Prüfungsausschuss und willst einen glasklaren, überzeugenden roten Faden aufbauen.',
      question:
        'Ordne die vier Bausteine der Projektpräsentation in den dramaturgisch und fachlich überzeugendsten Ablauf:',
      steps: [
        {
          id: 'p_reflex',
          label:
            'Messbaren betrieblichen Nutzen bilanzieren sowie ehrliche Reflexion („Lessons Learned“) und Ausblick geben.',
        },
        {
          id: 'p_start',
          label:
            'Ausgangssituation im Betrieb, konkretes Problem und klare Zielsetzung verständlich einführen.',
        },
        {
          id: 'p_umsetz',
          label:
            'Kernpunkte der Umsetzung, Qualitätssicherung und Umgang mit Herausforderungen prägnant darstellen.',
        },
        {
          id: 'p_var',
          label:
            'Lösungsvarianten kriterienbasiert vergleichen und die getroffene Entscheidung fundiert begründen.',
        },
      ],
      orderSignature: encodeOrderSignature('t_ende_fach_1', [
        'p_start',
        'p_var',
        'p_umsetz',
        'p_reflex',
      ]),
      socraticGuide: {
        thinkQuestion:
          'Bevor der Prüfungsausschuss verstehen kann, WIE du etwas umgesetzt hast: Was muss er zuerst über das Problem und deine Entscheidungsfindung wissen?',
        materialAnchor:
          'Prüfe die Reihenfolge im Abschnitt „Aufbau einer überzeugenden Projektpräsentation“.',
        commonPitfall:
          'Viele springen sofort in technische oder operative Details der Umsetzung, ohne vorher das Problem und die begründete Entscheidung klar gemacht zu haben.',
        vesterImpulses: {
          visuell:
            'Skizziere 4 Mini-Folien nebeneinander wie ein Storyboard (1. Problem, 2. Entscheidung, 3. Umsetzung, 4. Nutzen/Fazit).',
          auditiv:
            'Sprich die Übergangssätze zwischen den vier Blöcken laut aus („Aus dieser Analyse ergaben sich zwei Optionen…“).',
          haptisch:
            'Schreibe deine eigenen Projektabschnitte auf 4 Karteikarten und prüfe mit der Stoppuhr, wie viel Zeit jeder Block bekommt.',
          kommunikativ:
            'Überlege, welche Prüfer-Rückfrage gerade im Übergang zwischen „Variantenvergleich“ und „Umsetzung“ besonders wahrscheinlich ist.',
        },
      },
      challengePrompt:
        'Warum wirkt eine ehrliche „Lessons Learned“-Folie am Ende auf Prüfer professioneller als die Behauptung, im Projekt sei alles 100 % perfekt gelaufen?',
      generatedBy: 'curated',
    },
    {
      id: 't_ende_fach_2',
      materialId: 'mat_ende_fachgespraech',
      topic: 'Fachgespräch & Präsentation',
      phase: 'ende',
      relevance: 'vertiefend',
      difficulty: 'fordern',
      format: 'transfer_reflection',
      title: 'Souveräner Umgang mit einer unerwarteten Prüfer-Rückfrage',
      scenario:
        'Im mündlichen Fachgespräch stellt dir eine Prüferin eine kritische Transferfrage zu einer Alternative, die du in deinem Projekt nicht vertieft hast – du kennst nicht jedes Detail auswendig.',
      question:
        'Beschreibe in 3–4 Sätzen deine souveräne Gesprächsstrategie: Wie reagierst du professionell, ohne zu raten oder blockiert zu schweigen?',
      selfCheckCriteria: [
        'Bleibe ich transparent und ehrlich, statt Fachbegriffe zu erfinden oder zu bluffen?',
        'Ordne ich die Frage strukturiert ein und verknüpfe sie mit bekanntem Grundlagenwissen oder meiner Bewertungsmethodik?',
        'Zeige ich eigenständiges Urteilsvermögen (wie ich die offene Frage im Betrieb fundiert klären würde)?',
      ],
      socraticGuide: {
        thinkQuestion:
          'Worauf achten Prüfer im Fachgespräch wirklich – auf perfektes Auswendigwissen oder auf methodische Problemlösekompetenz unter Druck?',
        materialAnchor:
          'Orientiere dich am Abschnitt „Umgang mit Rückfragen im Fachgespräch“ in deinem Abschluss-Modul.',
        commonPitfall:
          'Hektisches Raten verunsichert stärker als eine ruhige, strukturierte Herleitung über bekannte Kriterien.',
        vesterImpulses: {
          visuell:
            'Notiere dir eine 3-Schritt-Ankerkarte für schwierige Fragen: 1. Einordnen · 2. Methodisch herleiten · 3. Nächster Prüfschritt.',
          auditiv:
            'Übe deine Antwortstrategie einmal laut vor dem Spiegel oder als 45-Sekunden-Audioaufnahme mit ruhiger Sprechpause.',
          haptisch:
            'Simuliere die Situation mit einem Lernpartner, der dir drei spontane „Was wäre wenn…“-Fragen zu deinem Projekt stellt.',
          kommunikativ:
            'Analysiere, warum eine bewusste 3-Sekunden-Denkpause vor der Antwort kompetenter wirkt als vorschnelles Losreden.',
        },
      },
      challengePrompt:
        'Wie würdest du dein erfolgreich abgeschlossenes Wissen im Betrieb so dokumentieren, dass der nächste Azubi-Jahrgang direkt davon profitiert?',
      generatedBy: 'curated',
    },
  ];

  return tasks;
}

export const DEMO_TASKS: LearningTask[] = buildCuratedTasks();

export function createDemoProfiles(): AzubiProfile[] {
  const maxVesterAnswers: Record<string, number> = {
    vq1: 5,
    vq2: 4,
    vq3: 5, // Visuell sehr stark (93%)
    vq4: 3,
    vq5: 2,
    vq6: 3, // Auditiv moderat (53%)
    vq7: 5,
    vq8: 4,
    vq9: 4, // Haptisch stark (87%) -> Visuell-Haptischer Mischtyp!
    vq10: 4,
    vq11: 3,
    vq12: 3, // Kommunikativ (67%)
  };

  const maxProfile: AzubiProfile = {
    id: 'azubi_demo_max',
    name: 'Max Weber (Muster-Azubi)',
    profession: 'Kaufmann für Digitalisierungsmanagement (IHK)',
    organization: 'SMS group GmbH',
    currentPhase: 'waehrend',
    startYear: '2025',
    isDemoPreset: true,
    learningProfile: computeLearningProfile(maxVesterAnswers),
    attempts: {
      // Phase 1: Vor der Ausbildung (stark beherrscht!)
      t_vor_bbig_1: {
        taskId: 't_vor_bbig_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-09-05T10:15:00.000Z',
        challengeCompleted: true,
      },
      t_vor_bbig_2: {
        taskId: 't_vor_bbig_2',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-09-05T10:22:00.000Z',
      },
      t_vor_sich_1: {
        taskId: 't_vor_sich_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-09-06T09:10:00.000Z',
        challengeCompleted: true,
      },
      t_vor_sich_2: {
        taskId: 't_vor_sich_2',
        attempts: 2,
        status: 'mastered',
        hintsUsed: 1,
        lastAttemptAt: '2026-09-06T09:30:00.000Z',
      },
      t_vor_komm_1: {
        taskId: 't_vor_komm_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-09-08T14:00:00.000Z',
      },
      t_vor_komm_2: {
        taskId: 't_vor_komm_2',
        attempts: 1,
        status: 'reflected',
        hintsUsed: 0,
        selfConfidence: 2,
        reflectionNote:
          'Ich fasse zuerst mein Verständnis zur Team-Übersicht zusammen und frage gezielt nach Zielgruppe und gewünschtem Detailgrad bis Mittwochvormittag.',
        lastAttemptAt: '2026-09-08T14:20:00.000Z',
      },

      // Phase 2: Während der Ausbildung (aktuelles Lernstadium — gemischt + echte Wissenslücken!)
      t_waehrend_pdca_1: {
        taskId: 't_waehrend_pdca_1',
        attempts: 2,
        status: 'gap_detected',
        hintsUsed: 2,
        lastAttemptAt: '2026-11-12T11:05:00.000Z',
      },
      t_waehrend_pdca_2: {
        taskId: 't_waehrend_pdca_2',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-11-12T11:20:00.000Z',
      },
      t_waehrend_wirt_1: {
        taskId: 't_waehrend_wirt_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 1,
        lastAttemptAt: '2026-11-18T15:10:00.000Z',
      },
      t_waehrend_wirt_2: {
        taskId: 't_waehrend_wirt_2',
        attempts: 2,
        status: 'gap_detected',
        hintsUsed: 2,
        lastAttemptAt: '2026-11-18T15:35:00.000Z',
      },
      t_waehrend_daten_1: {
        taskId: 't_waehrend_daten_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 0,
        lastAttemptAt: '2026-12-02T09:40:00.000Z',
        challengeCompleted: true,
      },
      t_waehrend_daten_2: {
        taskId: 't_waehrend_daten_2',
        attempts: 1,
        status: 'reflected',
        hintsUsed: 1,
        selfConfidence: 1,
        reflectionNote:
          'Ich würde vor dem Export eine automatische Prüfung der Kodierung einführen, bin aber bei der genauen Ursachenanalyse im Schnittstellenskript noch unsicher.',
        lastAttemptAt: '2026-12-02T10:00:00.000Z',
      },

      // Phase 3: Ende der Ausbildung (Frühcheck / Vorschau)
      t_ende_transfer_1: {
        taskId: 't_ende_transfer_1',
        attempts: 1,
        status: 'mastered',
        hintsUsed: 1,
        lastAttemptAt: '2026-12-10T13:15:00.000Z',
      },
      t_ende_recht_1: {
        taskId: 't_ende_recht_1',
        attempts: 2,
        status: 'gap_detected',
        hintsUsed: 1,
        lastAttemptAt: '2026-12-10T13:35:00.000Z',
      },
    },
    studyNotes: {
      'Projekt- & Prozessmanagement':
        'Skizze vom PDCA-Kreis zeichnen: Do = Pilot im Kleinen, Act = Standardisieren nach Check!',
      'Wirtschaftlichkeit & Einkauf':
        'Balken-Skizze für Deckungsbeitrag: Nettoverkaufspreis minus variable Kosten → Beitrag für Fixkosten.',
    },
    completedActivities: {
      'plan_Projekt- & Prozessmanagement_0': true,
    },
  };

  const freshProfile: AzubiProfile = {
    id: 'azubi_own_start',
    name: 'Eigener Durchlauf',
    profession: 'Ausbildungsberuf (frei anpassbar)',
    organization: 'SMS group GmbH',
    currentPhase: 'vor',
    startYear: '2026',
    isDemoPreset: false,
    learningProfile: computeLearningProfile({}),
    attempts: {},
    studyNotes: {},
    completedActivities: {},
  };

  return [maxProfile, freshProfile];
}
