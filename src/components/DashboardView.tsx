import React, { useMemo } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  FileUp,
  GraduationCap,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { PHASE_META, VESTER_TYPES } from '../data/vesterModel';
import {
  computeOverallReadiness,
  computePhaseSummaries,
  computeTopicDiagnostics,
} from '../lib/diagnostics';
import { generateVesterRadarSvg } from '../lib/chartSvgGenerators';
import {
  AzubiProfile,
  LearningMaterial,
  LearningTask,
  NavSection,
  TrainingPhase,
} from '../types';
import { LearningTypeIcon } from './LearningTypeView';

interface DashboardViewProps {
  profile: AzubiProfile;
  materials: LearningMaterial[];
  tasks: LearningTask[];
  onNavigate: (section: NavSection) => void;
  onJumpToDetective: (phase: TrainingPhase, topic?: string) => void;
  onChangePhase: (phase: TrainingPhase) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  materials,
  tasks,
  onNavigate,
  onJumpToDetective,
  onChangePhase,
}) => {
  const phaseSummaries = useMemo(
    () => computePhaseSummaries(profile, tasks),
    [profile, tasks]
  );
  const diagnostics = useMemo(
    () => computeTopicDiagnostics(profile, materials, tasks),
    [profile, materials, tasks]
  );
  const overall = useMemo(
    () => computeOverallReadiness(phaseSummaries),
    [phaseSummaries]
  );

  const primaryType = profile.learningProfile.primaryType;
  const primaryMeta = VESTER_TYPES[primaryType];
  const radarPreviewSvg = useMemo(() => generateVesterRadarSvg(profile), [profile]);

  const urgentGaps = diagnostics
    .filter((d) => (d.status === 'luecke' || d.status === 'ausbaufaehig') && d.relevantForCurrentStage)
    .slice(0, 4);

  const strengths = diagnostics.filter((d) => d.status === 'sicher').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Banner — Official SMS group Corporate Colors (#0076BD & #E2001A) */}
      <div className="bg-gradient-to-br from-[#0B1F33] via-[#0D3354] to-[#0076BD] rounded-xl p-6 sm:p-7 text-white shadow-sm border-b-4 border-[#E2001A]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/12 text-[#CBE6F9] text-xs font-semibold backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
              SMS group Stil · Lerntypenermittler · Wissens-Detektiv · Lernbegleiter
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Willkommen im AzubiKompass, {profile.name.split(' (')[0]}
            </h1>
            <p className="text-sm text-[#DCECF8] leading-relaxed">
              Ermittle deinen Lerntyp nach Vester, decke gezielt relevante Wissenslücken vor, während
              und zum Ende deiner Ausbildung auf und arbeite fehlendes Fachwissen nachhaltig nach –
              <strong className="text-white"> eigenständig und ohne direkte Lösungen</strong>.
            </p>
          </div>

          <div className="bg-[#0B1F33]/55 border border-white/15 rounded-xl p-4 sm:min-w-[260px] space-y-2.5 backdrop-blur-xs">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#90CCF1]">
              Aktuelles Ausbildungsstadium
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['vor', 'waehrend', 'ende'] as TrainingPhase[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangePhase(p)}
                  className={`px-2 py-1.5 rounded-md text-xs font-bold transition cursor-pointer ${
                    profile.currentPhase === p
                      ? 'bg-[#0076BD] text-white shadow-xs'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                  }`}
                >
                  {p === 'vor' ? 'Vor' : p === 'waehrend' ? 'Während' : 'Ende'}
                </button>
              ))}
            </div>
            <div className="text-xs text-[#DCECF8] pt-0.5">
              {PHASE_META[profile.currentPhase].focusGoal}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step Pedagogical Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pillar 1: Lerntypenermittler */}
        <button
          type="button"
          onClick={() => onNavigate('lerntyp')}
          className="text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-[#0076BD]/50 hover:shadow-sm transition group cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: profile.learningProfile.completed
                    ? primaryMeta.softBg
                    : '#EBF5FC',
                  color: profile.learningProfile.completed ? primaryMeta.color : '#0076BD',
                }}
              >
                {profile.learningProfile.completed ? (
                  <LearningTypeIcon type={primaryType} className="w-5 h-5" />
                ) : (
                  <Compass className="w-5 h-5" />
                )}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  profile.learningProfile.completed
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {profile.learningProfile.completed ? 'Ermittelt' : 'Schritt 1 starten'}
              </span>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                1. Lerntypenermittler
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                {profile.learningProfile.completed
                  ? primaryMeta.name
                  : '4 Lerntypen nach Vester testen'}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {profile.learningProfile.completed
                  ? `Stärkster Kanal: ${profile.learningProfile.strengths[primaryType]} % · Zweitkanal: ${VESTER_TYPES[profile.learningProfile.secondaryType].shortName}`
                  : 'Finde in 2 Minuten heraus, wie Fachwissen bei dir dauerhaft hängen bleibt.'}
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-[#0076BD] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            {profile.learningProfile.completed ? 'Profil & Merkplan ansehen' : 'Test starten'}
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* Pillar 2: Wissens-Detektiv */}
        <button
          type="button"
          onClick={() => onJumpToDetective(profile.currentPhase)}
          className="text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-[#0076BD]/50 hover:shadow-sm transition group cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Search className="w-5 h-5" />
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  overall.totalGaps > 0
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {overall.totalGaps} Lücke{overall.totalGaps === 1 ? '' : 'n'} aktiv
              </span>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                2. Wissens-Detektiv
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                {overall.totalAttempted > 0
                  ? `${overall.overallPercent} % Gesamtstand (${overall.totalAttempted}/${overall.totalTasks})`
                  : 'Wissensstand jetzt prüfen'}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Prüft Material-Wissen in allen 3 Phasen und erkennt Lücken im aktuellen Lernstadium.
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-[#0076BD] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            Wissens-Check fortsetzen
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* Pillar 3: Lernbegleiter */}
        <button
          type="button"
          onClick={() => onNavigate('begleiter')}
          className="text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:border-[#0076BD]/50 hover:shadow-sm transition group cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#EBF5FC] text-[#0076BD]">
                Fördern & Fordern
              </span>
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wide text-slate-400">
                3. Lernbegleiter
              </div>
              <div className="text-base font-bold text-slate-900 mt-0.5">
                {urgentGaps.length > 0
                  ? `${urgentGaps.length} relevante Nacharbeits-Themen`
                  : `${strengths.length} Stärken für Transfer bereit`}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Passende Anregungen zum eigenständigen Schließen von Lücken – ohne Musterlösungen.
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-[#0076BD] inline-flex items-center gap-1 group-hover:gap-2 transition-all">
            Persönlichen Lernplan öffnen
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>
      </div>

      {/* 3-Phase Progression Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Wissensstand über alle 3 Ausbildungsphasen
            </h2>
            <p className="text-xs text-slate-500">
              Kontinuierliche Begleitung vor, während und zum Ende der Ausbildung (Soll vs. Ist)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('material')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shrink-0"
          >
            <FileUp className="w-3.5 h-3.5 text-[#0076BD]" />
            Material hochladen ({materials.length} Module)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {phaseSummaries.map((ps) => {
            const isCurrent = profile.currentPhase === ps.phase;
            const reachedTarget = ps.attemptedTasks > 0 && ps.scorePercent >= ps.targetPercent;
            return (
              <div
                key={ps.phase}
                className={`rounded-xl border p-4 space-y-3 transition ${
                  isCurrent
                    ? 'bg-[#EBF5FC]/60 border-[#0076BD]/50'
                    : 'bg-slate-50/70 border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    {PHASE_META[ps.phase].badge}
                  </span>
                  {isCurrent && (
                    <span className="px-2 py-0.5 rounded-full bg-[#0076BD] text-white text-[10px] font-bold">
                      Aktiv
                    </span>
                  )}
                </div>

                <div>
                  <div className="text-sm font-bold text-slate-900">{ps.label}</div>
                  <div className="flex items-baseline justify-between mt-1.5">
                    <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                      {ps.attemptedTasks > 0 ? `${ps.scorePercent} %` : 'Offen'}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      Ziel: {ps.targetPercent} %
                    </span>
                  </div>
                </div>

                {/* Progress Bar with Target Marker */}
                <div className="relative h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      reachedTarget
                        ? 'bg-emerald-600'
                        : ps.scorePercent >= 55
                          ? 'bg-[#0076BD]'
                          : ps.attemptedTasks > 0
                            ? 'bg-amber-500'
                            : 'bg-slate-300'
                    }`}
                    style={{ width: `${ps.scorePercent}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-900/70"
                    style={{ left: `${ps.targetPercent}%` }}
                    title={`Soll-Ziel: ${ps.targetPercent}%`}
                  />
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-600 tabular-nums">
                    {ps.attemptedTasks}/{ps.totalTasks} geprüft
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToDetective(ps.phase)}
                    className="font-semibold text-[#0076BD] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    Prüfen
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Priority Gaps + Live Exportable Graphic Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Priority Gaps & Strengths */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4.5 h-4.5 text-rose-600" />
                Fokus im aktuellen Stadium
              </h2>
              <span className="text-[11px] font-semibold text-slate-500">
                {PHASE_META[profile.currentPhase].shortLabel}
              </span>
            </div>

            {urgentGaps.length > 0 ? (
              <div className="space-y-2.5">
                {urgentGaps.map((g) => (
                  <div
                    key={`${g.phase}_${g.topic}`}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{g.topic}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span>{PHASE_META[g.phase].shortLabel}</span>
                        <span>·</span>
                        <span
                          className={
                            g.status === 'luecke'
                              ? 'text-rose-600 font-semibold'
                              : 'text-amber-700 font-semibold'
                          }
                        >
                          {g.masteryPercent} % ({g.status === 'luecke' ? 'Lücke' : 'Vertiefen'})
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToDetective(g.phase, g.topic)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0076BD] text-[11px] font-semibold text-[#0076BD] shrink-0 transition cursor-pointer"
                    >
                      Üben
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Keine offenen kritischen Lücken erkannt. Starte weitere Wissens-Checks oder
                  fordere dich mit Transfer-Aufgaben!
                </span>
              </div>
            )}

            {strengths.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-600" />
                  Sichere Stärken (bereit für Forder-Challenges)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {strengths.map((s) => (
                    <span
                      key={s.topic}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold"
                    >
                      {s.topic} ({s.masteryPercent} %)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('begleiter')}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Alle Förder- & Forder-Anregungen ansehen
          </button>
        </div>

        {/* Live Graphic Preview + Export CTA */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4.5 h-4.5 text-[#0076BD]" />
                Schnittstellenfähige Grafik-Vorschau (SVG / PNG)
              </h2>
              <p className="text-xs text-slate-500">
                Sofort als Vektorgrafik (.svg) oder hochauflösendes Bild (.png) exportierbar
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('auswertung')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              Alle 4 Auswertungen & Export
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className="rounded-xl border border-slate-200/70 bg-slate-50 p-3 [&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
            dangerouslySetInnerHTML={{ __html: radarPreviewSvg }}
          />
        </div>
      </div>
    </div>
  );
};
