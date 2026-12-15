import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Ear,
  Eye,
  Hand,
  MessageSquare,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  computeLearningProfile,
  LEARNING_TYPE_ORDER,
  VESTER_QUESTIONS,
  VESTER_TYPES,
} from '../data/vesterModel';
import { AzubiProfile, LearningProfile, LearningType } from '../types';
import { isSpeechSupported, speakGerman, stopSpeaking } from '../lib/speech';

interface LearningTypeViewProps {
  profile: AzubiProfile;
  onSaveProfile: (learningProfile: LearningProfile) => void;
  onGoToNext: () => void;
  onGoToExports: () => void;
}

const SCALE_LABELS = [
  { value: 1, short: '1', label: 'Trifft gar nicht zu' },
  { value: 2, short: '2', label: 'Eher nicht' },
  { value: 3, short: '3', label: 'Teils / teils' },
  { value: 4, short: '4', label: 'Trifft eher zu' },
  { value: 5, short: '5', label: 'Trifft voll zu' },
];

export function LearningTypeIcon({
  type,
  className = 'w-5 h-5',
}: {
  type: LearningType;
  className?: string;
}) {
  switch (type) {
    case 'visuell':
      return <Eye className={className} />;
    case 'auditiv':
      return <Ear className={className} />;
    case 'haptisch':
      return <Hand className={className} />;
    case 'kommunikativ':
      return <MessageSquare className={className} />;
  }
}

export const LearningTypeView: React.FC<LearningTypeViewProps> = ({
  profile,
  onSaveProfile,
  onGoToNext,
  onGoToExports,
}) => {
  const [draftAnswers, setDraftAnswers] = useState<Record<string, number>>(
    profile.learningProfile.answers
  );
  const [editMode, setEditMode] = useState<boolean>(!profile.learningProfile.completed);
  const [speaking, setSpeaking] = useState(false);

  // Sync draft when switching Azubi profile
  React.useEffect(() => {
    setDraftAnswers(profile.learningProfile.answers);
    setEditMode(!profile.learningProfile.completed);
    stopSpeaking();
    setSpeaking(false);
  }, [profile.id]);

  const answeredCount = VESTER_QUESTIONS.filter(
    (q) => typeof draftAnswers[q.id] === 'number'
  ).length;
  const allAnswered = answeredCount === VESTER_QUESTIONS.length;
  const progressPct = Math.round((answeredCount / VESTER_QUESTIONS.length) * 100);

  const handleSelectAnswer = (qId: string, val: number) => {
    setDraftAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleCompleteTest = () => {
    if (!allAnswered) return;
    const computed = computeLearningProfile(draftAnswers);
    onSaveProfile(computed);
    setEditMode(false);
  };

  const handleResetTest = () => {
    setDraftAnswers({});
    setEditMode(true);
  };

  const handleReadSummary = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const primary = VESTER_TYPES[profile.learningProfile.primaryType];
    const secondary = VESTER_TYPES[profile.learningProfile.secondaryType];
    const text = `Dein ermittelter Hauptlerntyp nach Vester ist der ${primary.name} mit ${profile.learningProfile.strengths[primary.id]} Prozent Ausprägung. ${primary.description} Dein ergänzender Lerntyp ist der ${secondary.name}. Langzeit-Tipp: ${primary.longTermStrategies[0]}`;
    setSpeaking(true);
    speakGerman(text, () => setSpeaking(false));
  };

  const lp = profile.learningProfile;
  const primaryMeta = VESTER_TYPES[lp.primaryType];
  const secondaryMeta = VESTER_TYPES[lp.secondaryType];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold">
              <Compass className="w-3.5 h-3.5" />
              Modul 1 · Lerntypenermittler nach Frederic Vester
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Wie nimmst du Fachwissen nachhaltig auf?
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Anhand der 4 klassischen Lerntypen nach Vester (Visuell, Auditiv, Haptisch/Motorisch,
              Kommunikativ/Kognitiv) ermitteln wir dein individuelles Lernprofil. Der Wissens-Detektiv
              und dein Lernbegleiter passen alle Lernanregungen automatisch daran an.
            </p>
          </div>
          {lp.completed && !editMode && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isSpeechSupported() && (
                <button
                  onClick={handleReadSummary}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition cursor-pointer"
                >
                  {speaking ? (
                    <>
                      <VolumeX className="w-4 h-4 text-[#0D9488]" />
                      Vorlesen stoppen
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#0D9488]" />
                      Profil vorlesen
                    </>
                  )}
                </button>
              )}
              <button
                onClick={() => setEditMode(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Test anpassen
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mode A: Questionnaire */}
      {editMode ? (
        <div className="space-y-5">
          {/* Progress Sticky Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Diagnose-Fortschritt (12 Alltagssituationen aus der Ausbildung)</span>
                <span className="tabular-nums font-semibold text-[#0076BD]">
                  {answeredCount} / {VESTER_QUESTIONS.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0076BD] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {answeredCount > 0 && (
                <button
                  onClick={handleResetTest}
                  className="px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition cursor-pointer"
                >
                  Zurücksetzen
                </button>
              )}
              <button
                onClick={handleCompleteTest}
                disabled={!allAnswered}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  allAnswered
                    ? 'bg-[#0076BD] hover:bg-[#005F99] text-white shadow-xs cursor-pointer'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                Lerntyp auswerten
              </button>
            </div>
          </div>

          {/* 4-Type Info Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {LEARNING_TYPE_ORDER.map((type) => {
              const meta = VESTER_TYPES[type];
              return (
                <div
                  key={type}
                  className="rounded-xl border p-3.5 bg-white flex items-start gap-3"
                  style={{ borderColor: meta.borderColor }}
                >
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: meta.softBg, color: meta.color }}
                  >
                    <LearningTypeIcon type={type} className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900">{meta.shortName}</div>
                    <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {meta.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Questions List */}
          <div className="space-y-3.5">
            {VESTER_QUESTIONS.map((q, idx) => {
              const currentVal = draftAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className={`bg-white rounded-2xl border p-5 transition ${
                    currentVal
                      ? 'border-[#0076BD]/30 shadow-xs'
                      : 'border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-700 tabular-nums text-[11px]">
                          {idx + 1}
                        </span>
                        <span>Situation: {q.situation}</span>
                      </div>
                      <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                        „{q.statement}“
                      </p>
                    </div>
                    {currentVal && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-2 mt-4">
                    {SCALE_LABELS.map((item) => {
                      const active = currentVal === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => handleSelectAnswer(q.id, item.value)}
                          className={`group flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl border text-center transition cursor-pointer ${
                            active
                              ? 'bg-[#0076BD] border-[#0076BD] text-white shadow-xs'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-[#0076BD]/40 hover:bg-[#EBF5FC]/60'
                          }`}
                        >
                          <span className="text-sm font-bold tabular-nums">{item.short}</span>
                          <span
                            className={`text-[10px] leading-tight mt-0.5 hidden sm:block ${
                              active ? 'text-white/90' : 'text-slate-500'
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 sm:hidden px-1">
                    <span>Trifft gar nicht zu</span>
                    <span>Trifft voll zu</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Submit Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-slate-600">
              {allAnswered ? (
                <span className="text-emerald-700 font-medium">
                  Alle 12 Situationen bewertet – du kannst jetzt dein individuelles Vester-Lernprofil
                  erstellen!
                </span>
              ) : (
                <span>
                  Noch{' '}
                  <strong className="text-slate-900">
                    {VESTER_QUESTIONS.length - answeredCount} Situationen
                  </strong>{' '}
                  offen, um ein belastbares 4-Dimensionen-Profil zu berechnen.
                </span>
              )}
            </div>
            <button
              onClick={handleCompleteTest}
              disabled={!allAnswered}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                allAnswered
                  ? 'bg-[#0076BD] hover:bg-[#005F99] text-white shadow-sm cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Lerntyp-Profil berechnen
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Mode B: Detailed Profile Result */
        <div className="space-y-6">
          {/* Primary Result Hero Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              className="lg:col-span-7 rounded-2xl border p-6 bg-white shadow-xs flex flex-col justify-between"
              style={{ borderColor: primaryMeta.borderColor }}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: primaryMeta.softBg, color: primaryMeta.color }}
                  >
                    <LearningTypeIcon type={primaryMeta.id} className="w-3.5 h-3.5" />
                    Hauptlerntyp ({lp.strengths[primaryMeta.id]} %)
                  </span>
                  {lp.isMixedType && (
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: secondaryMeta.softBg, color: secondaryMeta.color }}
                    >
                      <LearningTypeIcon type={secondaryMeta.id} className="w-3.5 h-3.5" />
                      Mischtyp mit {secondaryMeta.shortName} ({lp.strengths[secondaryMeta.id]} %)
                    </span>
                  )}
                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                  {lp.isMixedType
                    ? `${primaryMeta.shortName}-${secondaryMeta.shortName.split(' / ')[0]}er Mischtyp`
                    : primaryMeta.name}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {primaryMeta.description}
                </p>

                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide mb-1">
                    <Brain className="w-4 h-4 text-[#0076BD]" />
                    Warum bleibt Wissen bei dir langfristig hängen?
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {primaryMeta.retentionMechanism}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  Sekundäre Stärke:{' '}
                  <strong className="text-slate-800">
                    {secondaryMeta.name} ({lp.strengths[secondaryMeta.id]} %)
                  </strong>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={onGoToExports}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
                  >
                    Grafik als SVG/PNG exportieren
                  </button>
                  <button
                    onClick={onGoToNext}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Weiter zum Wissens-Detektiv
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4-Dimension Breakdown Card */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 mb-1">
                Dein 4-Kanal-Profil (Ausprägung nach Vester)
              </h3>
              <p className="text-xs text-slate-500 mb-5">
                Prozentuale Ausprägung je Lernkanal (Skala 0–100 %)
              </p>

              <div className="space-y-4">
                {LEARNING_TYPE_ORDER.map((type) => {
                  const meta = VESTER_TYPES[type];
                  const strength = lp.strengths[type];
                  const share = lp.shares[type];
                  const isPrimary = type === lp.primaryType;
                  return (
                    <div key={type} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 font-semibold text-slate-800">
                          <span
                            className="w-6 h-6 rounded-md flex items-center justify-center"
                            style={{ backgroundColor: meta.softBg, color: meta.color }}
                          >
                            <LearningTypeIcon type={type} className="w-3.5 h-3.5" />
                          </span>
                          <span>{meta.shortName}</span>
                          {isPrimary && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px]">
                              Top
                            </span>
                          )}
                        </div>
                        <div className="tabular-nums font-bold text-slate-900">
                          {strength} %{' '}
                          <span className="font-normal text-slate-400">({share} % Anteil)</span>
                        </div>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${strength}%`, backgroundColor: meta.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 p-3.5 rounded-xl bg-[#EBF5FC] border border-[#B8DDF4] text-xs text-[#005F99] leading-relaxed">
                <strong>Praxishinweis nach Vester:</strong> Je mehr Kanäle beim Wiederholen kombiniert
                werden (z. B. erst <strong>{primaryMeta.shortName}</strong>, dann{' '}
                <strong>{secondaryMeta.shortName}</strong>), desto stabiler bleibt das Fachwissen bis
                zur Abschlussprüfung erhalten.
              </div>
            </div>
          </div>

          {/* Strategies + Pitfalls + Spaced Repetition */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Langzeit-Merkstrategien */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <BookOpen className="w-4 h-4 text-[#0076BD]" />
                Deine Langzeit-Merkstrategien
              </div>
              <ul className="space-y-2.5">
                {primaryMeta.longTermStrategies.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: primaryMeta.color }}
                    />
                    <span className="leading-snug">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Formate & Lernfallen */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div>
                <div className="text-sm font-bold text-slate-900 mb-2.5">
                  Empfohlene Lernformate
                </div>
                <div className="flex flex-wrap gap-2">
                  {primaryMeta.recommendedFormats.map((fmt) => (
                    <span
                      key={fmt}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium border"
                      style={{
                        backgroundColor: primaryMeta.softBg,
                        borderColor: primaryMeta.borderColor,
                        color: primaryMeta.color,
                      }}
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 mb-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Typische Lernfallen vermeiden
                </div>
                <ul className="space-y-2">
                  {primaryMeta.avoidPitfalls.map((pit, i) => (
                    <li key={i} className="text-xs text-slate-600 leading-relaxed flex gap-2">
                      <span className="text-amber-600 font-bold">•</span>
                      <span>{pit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Spaced Repetition Plan */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <div className="text-sm font-bold text-slate-900">
                Langzeit-Wiederholungsplan (1 · 3 · 7 · 21 Tage)
              </div>
              <p className="text-xs text-slate-500">
                Optimaler Merk-Rhythmus abgestimmt auf deinen Hauptlerntyp:
              </p>
              <div className="space-y-2.5">
                {primaryMeta.spacedRepetitionPlan.map((step) => (
                  <div
                    key={step.dayLabel}
                    className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                  >
                    <span
                      className="px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 text-white"
                      style={{ backgroundColor: primaryMeta.color }}
                    >
                      {step.dayLabel}
                    </span>
                    <span className="text-xs text-slate-700 leading-relaxed">{step.activity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
