import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Flame,
  GraduationCap,
  ShieldAlert,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PHASE_META, VESTER_TYPES } from '../data/vesterModel';
import { computeTopicDiagnostics } from '../lib/diagnostics';
import { isSpeechSupported, speakGerman, stopSpeaking } from '../lib/speech';
import {
  AzubiProfile,
  LearningMaterial,
  LearningTask,
  LearningType,
  TrainingPhase,
} from '../types';
import { LearningTypeIcon } from './LearningTypeView';

interface LearningCompanionViewProps {
  profile: AzubiProfile;
  materials: LearningMaterial[];
  tasks: LearningTask[];
  onToggleActivity: (activityKey: string) => void;
  onUpdateStudyNote: (topic: string, note: string) => void;
  onJumpToDetective: (phase: TrainingPhase, topic?: string) => void;
  onGoToLearningType: () => void;
}

function buildTailoredStudySteps(
  learningType: LearningType,
  topic: string,
  keyTerms: string[],
  materialTitle: string
): string[] {
  const focus = keyTerms.slice(0, 3).join(', ') || topic;
  switch (learningType) {
    case 'visuell':
      return [
        `Öffne im Material-Studio „${materialTitle}“ und skizziere die Kernbegriffe (${focus}) auf einer DIN-A4-Seite als Zusammenhangs-Grafik.`,
        `Markiere farbig: Blau = Grundregel, Grün = Betriebsbeispiel, Rot = typische Fehlerquelle im Lernstadium.`,
        `Verdecke deine Skizze nach 15 Minuten und prüfe im Wissens-Detektiv, ob du die Zusammenhänge nun eigenständig anwenden kannst.`,
      ];
    case 'auditiv':
      return [
        `Lies dir die zentralen Abschnitte aus „${materialTitle}“ einmal halblaut vor und achte auf die logische Abfolge.`,
        `Nimm eine 60-Sekunden-Sprachnotiz auf, in der du einem neuen Azubi „${focus}“ ohne Blick in die Unterlagen erklärst.`,
        `Höre deine Sprachnotiz am nächsten Tag an und wiederhole den Check im Wissens-Detektiv mit Vorlese-Unterstützung.`,
      ];
    case 'haptisch':
      return [
        `Schreibe die Schlüsselbegriffe (${focus}) handschriftlich auf Karteikarten – Vorderseite: Praxisfrage, Rückseite: eigener Denkanker (keine starre Definition!).`,
        `Suche dir eine reale Arbeitsaufgabe im Betrieb zu „${topic}“ und wende die Grundprinzipien direkt praktisch an.`,
        `Lege deine Karten nach 2 Tagen neu in einen logischen Ablauf und teste dein Wissen anschließend erneut im Wissens-Detektiv.`,
      ];
    case 'kommunikativ':
      return [
        `Notiere zu „${topic}“ zwei kritische Warum-Fragen rund um ${focus}, die dir noch nicht 100 % schlüssig sind.`,
        `Führe ein 5-Minuten-Fachgespräch mit deiner Ausbilderin, deinem Ausbilder oder einem Mit-Azubi und begründe deine eigene Herangehensweise.`,
        `Fasse deine wichtigste Erkenntnis unten in deinen Lernnotizen zusammen und starte den erneuten Check im Wissens-Detektiv.`,
      ];
  }
}

export const LearningCompanionView: React.FC<LearningCompanionViewProps> = ({
  profile,
  materials,
  tasks,
  onToggleActivity,
  onUpdateStudyNote,
  onJumpToDetective,
  onGoToLearningType,
}) => {
  const [speakingTopic, setSpeakingTopic] = useState<string | null>(null);

  const diagnostics = useMemo(
    () => computeTopicDiagnostics(profile, materials, tasks),
    [profile, materials, tasks]
  );

  const materialById = useMemo(
    () => new Map(materials.map((m) => [m.id, m])),
    [materials]
  );

  const primaryType = profile.learningProfile.primaryType;
  const secondaryType = profile.learningProfile.secondaryType;
  const primaryMeta = VESTER_TYPES[primaryType];
  const secondaryMeta = VESTER_TYPES[secondaryType];

  // Fördern: Wissenslücken und ausbaufähige Themen (aktuelles Stadium zuerst!)
  const supportTopics = diagnostics.filter(
    (d) => d.status === 'luecke' || d.status === 'ausbaufaehig'
  );
  // Fordern: Sicher beherrschte Themen für Transfer-Challenges
  const stretchTopics = diagnostics.filter((d) => d.status === 'sicher');
  // Noch ungeprüft im aktuellen Stadium
  const uncheckedCurrent = diagnostics.filter(
    (d) => d.status === 'offen' && d.relevantForCurrentStage
  );

  const handleSpeakGuidance = (topic: string, steps: string[]) => {
    if (speakingTopic === topic) {
      stopSpeaking();
      setSpeakingTopic(null);
      return;
    }
    const text = `Nacharbeits-Anregung für das Thema ${topic}, abgestimmt auf deinen ${primaryMeta.name}. Schritt 1: ${steps[0]} Schritt 2: ${steps[1]} Schritt 3: ${steps[2]}`;
    setSpeakingTopic(topic);
    speakGerman(text, () => setSpeakingTopic(null));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold">
              <GraduationCap className="w-3.5 h-3.5" />
              Modul 4 · Persönlicher Lernbegleiter (Fördern & Fordern)
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Maßgeschneiderte Anregungen zum nachhaltigen Nacharbeiten
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Aus deinem <strong>Vester-Lerntyp</strong> und den Befunden des{' '}
              <strong>Wissens-Detektivs</strong> entsteht dein individueller Trainingsplan: gezielt{' '}
              <strong>fördern</strong> bei relevanten Wissenslücken und <strong>fordern</strong> bei
              bereits sicheren Stärken – immer eigenständig, ohne vorgefertigte Lösungen.
            </p>
          </div>

          <div
            className="p-3.5 rounded-xl border shrink-0 flex items-center gap-3"
            style={{
              backgroundColor: primaryMeta.softBg,
              borderColor: primaryMeta.borderColor,
            }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: primaryMeta.color }}
            >
              <LearningTypeIcon type={primaryType} className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Aktive Lernstrategie
              </div>
              <div className="text-sm font-bold text-slate-900">
                {profile.learningProfile.completed
                  ? primaryMeta.name
                  : 'Standard-Modus (Test offen)'}
              </div>
              {!profile.learningProfile.completed && (
                <button
                  onClick={onGoToLearningType}
                  className="text-[11px] font-semibold text-[#0076BD] hover:underline cursor-pointer"
                >
                  Jetzt Lerntyp ermitteln →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section A: FÖRDERN (Wissenslücken & Ausbaufähiges nacharbeiten) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              Gezielt fördern: Wissenslücken eigenständig schließen ({supportTopics.length})
            </h2>
            <p className="text-xs text-slate-500">
              Priorisiert nach Relevanz für dein aktuelles Lernstadium (
              <strong>{PHASE_META[profile.currentPhase].label}</strong>)
            </p>
          </div>
        </div>

        {supportTopics.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-sm font-bold text-slate-900">
                Aktuell keine offenen Wissenslücken erkannt
              </div>
              <p className="text-xs text-slate-600">
                {uncheckedCurrent.length > 0
                  ? `Es gibt noch ${uncheckedCurrent.length} ungeprüfte Themen in deinem aktuellen Lernstadium – starte den Wissens-Detektiv für eine vollständige Diagnose.`
                  : 'Stark! Alle geprüften Themen sitzen sicher. Nutze unten die Forder-Challenges für den nächsten Schritt.'}
              </p>
            </div>
            <button
              onClick={() => onJumpToDetective(profile.currentPhase)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold shrink-0 transition cursor-pointer"
            >
              Zum Wissens-Detektiv
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {supportTopics.map((diag) => {
              const mat = materialById.get(diag.materialId);
              const steps = buildTailoredStudySteps(
                primaryType,
                diag.topic,
                diag.keyTerms,
                mat?.title ?? diag.topic
              );
              const topicTasks = tasks.filter(
                (t) => t.topic === diag.topic && t.phase === diag.phase
              );
              const firstGapTask =
                topicTasks.find((t) => profile.attempts[t.id]?.status === 'gap_detected') ??
                topicTasks[0];

              return (
                <div
                  key={`${diag.phase}_${diag.topic}`}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            diag.status === 'luecke'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {diag.status === 'luecke'
                            ? 'Wissenslücke erkannt'
                            : 'Vertiefung empfohlen'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {PHASE_META[diag.phase].label}
                        </span>
                        {diag.relevantForCurrentStage && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EBF5FC] text-[#0076BD] text-[11px] font-bold">
                            Im aktuellen Stadium relevant
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{diag.topic}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isSpeechSupported() && (
                        <button
                          type="button"
                          onClick={() => handleSpeakGuidance(diag.topic, steps)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-teal-800 text-xs font-semibold transition cursor-pointer"
                        >
                          {speakingTopic === diag.topic ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5" />
                              Stopp
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              Anregung vorlesen
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onJumpToDetective(diag.phase, diag.topic)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
                      >
                        Erneut selbst prüfen
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Tailored 3-step Vester Checklist */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 space-y-2.5">
                      <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <span
                          className="w-5 h-5 rounded-md inline-flex items-center justify-center text-white"
                          style={{ backgroundColor: primaryMeta.color }}
                        >
                          <LearningTypeIcon type={primaryType} className="w-3 h-3" />
                        </span>
                        Nacharbeits-Impulse für deinen {primaryMeta.shortName}-Typ:
                      </div>

                      <div className="space-y-2">
                        {steps.map((step, idx) => {
                          const key = `plan_${diag.topic}_${idx}`;
                          const done = !!profile.completedActivities[key];
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => onToggleActivity(key)}
                              className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border transition cursor-pointer ${
                                done
                                  ? 'bg-emerald-50/60 border-emerald-200 text-slate-600'
                                  : 'bg-slate-50/70 border-slate-200/80 hover:border-slate-300 text-slate-800'
                              }`}
                            >
                              {done ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                              )}
                              <span
                                className={`text-xs leading-relaxed ${done ? 'line-through' : ''}`}
                              >
                                {step}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {firstGapTask && (
                        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950">
                          <strong>Leitfrage zum Einstieg (ohne Lösung):</strong>{' '}
                          {firstGapTask.socraticGuide.thinkQuestion}
                        </div>
                      )}
                    </div>

                    {/* Personal Notes + Secondary Channel Tip */}
                    <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#0076BD]" />
                          Deine eigene Merk-Notiz zu „{diag.topic}“
                        </label>
                        <textarea
                          rows={4}
                          value={profile.studyNotes[diag.topic] ?? ''}
                          onChange={(e) => onUpdateStudyNote(diag.topic, e.target.value)}
                          placeholder="Notiere hier deinen eigenen Merksatz, ein Betriebsbeispiel oder eine Frage an deinen Ausbilder…"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
                        />
                      </div>

                      {firstGapTask && (
                        <div
                          className="p-3 rounded-xl border text-xs leading-relaxed"
                          style={{
                            backgroundColor: secondaryMeta.softBg,
                            borderColor: secondaryMeta.borderColor,
                          }}
                        >
                          <div className="font-bold text-slate-800 mb-0.5 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" style={{ color: secondaryMeta.color }} />
                            Zweitkanal-Boost ({secondaryMeta.shortName}):
                          </div>
                          <span className="text-slate-700">
                            {firstGapTask.socraticGuide.vesterImpulses[secondaryType]}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section B: FORDERN (Stärken ausbauen) + Section C: Spaced Repetition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fordern */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-600" />
                Gezielt fordern: Transfer-Challenges für sichere Themen ({stretchTopics.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Wer Grundlagen beherrscht, wächst an realistischen Praxistransfers und
                Erklär-Aufträgen.
              </p>
            </div>
          </div>

          {stretchTopics.length === 0 ? (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
              Sobald du im Wissens-Detektiv erste Themen sicher beherrschst (≥ 82 %), schalten sich
              hier anspruchsvolle Forder-Challenges für deinen nächsten Entwicklungsschritt frei.
            </div>
          ) : (
            <div className="space-y-3">
              {stretchTopics.map((diag) => {
                const task = tasks.find((t) => t.topic === diag.topic && t.phase === diag.phase);
                const challengeKey = `stretch_${diag.phase}_${diag.topic}`;
                const done = !!profile.completedActivities[challengeKey];
                return (
                  <div
                    key={challengeKey}
                    className="p-4 rounded-xl border border-[#B8DDF4] bg-[#EBF5FC]/40 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Flame className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-bold text-slate-900">{diag.topic}</span>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full tabular-nums">
                          {diag.masteryPercent} % sicher
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleActivity(challengeKey)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                          done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {done ? 'Challenge abgeschlossen ✓' : 'Als erledigt markieren'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {task?.challengePrompt ??
                        `Erkläre das Kernthema „${diag.topic}“ einem neuen Azubi im 1. Lehrjahr anhand eines selbst gewählten Beispiels aus deinem Betrieb.`}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Spaced Repetition Schedule */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[#0076BD]" />
              Langzeit-Merkplan ({primaryMeta.shortName})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              So wanderst du mit aktuellen Lückenthemen dauerhaft ins Langzeitgedächtnis:
            </p>
          </div>

          <div className="space-y-3">
            {primaryMeta.spacedRepetitionPlan.map((step, i) => {
              const sampleTopic = supportTopics[i % Math.max(1, supportTopics.length)]?.topic;
              return (
                <div
                  key={step.dayLabel}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="px-2.5 py-0.5 rounded-md text-[11px] font-bold text-white"
                      style={{ backgroundColor: primaryMeta.color }}
                    >
                      {step.dayLabel}
                    </span>
                    {sampleTopic && (
                      <span className="text-[11px] font-medium text-slate-500 truncate">
                        Fokus: {sampleTopic}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{step.activity}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
