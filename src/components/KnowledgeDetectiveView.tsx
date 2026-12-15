import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEARNING_TYPE_ORDER, PHASE_META, PHASE_ORDER, VESTER_TYPES } from '../data/vesterModel';
import { computeTopicDiagnostics } from '../lib/diagnostics';
import { isSpeechSupported, speakGerman, stopSpeaking } from '../lib/speech';
import { verifyOptionSelection, verifySequenceOrder } from '../lib/validation';
import {
  AzubiProfile,
  LearningMaterial,
  LearningTask,
  LearningType,
  TaskAttempt,
  TrainingPhase,
} from '../types';
import { LearningTypeIcon } from './LearningTypeView';

interface KnowledgeDetectiveViewProps {
  profile: AzubiProfile;
  materials: LearningMaterial[];
  tasks: LearningTask[];
  initialPhase?: TrainingPhase;
  initialTopic?: string;
  onRecordAttempt: (attempt: TaskAttempt) => void;
  onGoToCompanion: () => void;
  onGoToLearningType: () => void;
}

const FORMAT_BADGE: Record<LearningTask['format'], string> = {
  concept_check: 'Verständnis-Check',
  cloze_context: 'Kontext-Lücke',
  sequence_order: 'Ablauf-Sortierung',
  transfer_reflection: 'Praxistransfer',
};

export const KnowledgeDetectiveView: React.FC<KnowledgeDetectiveViewProps> = ({
  profile,
  materials,
  tasks,
  initialPhase,
  initialTopic,
  onRecordAttempt,
  onGoToCompanion,
  onGoToLearningType,
}) => {
  const [selectedPhase, setSelectedPhase] = useState<TrainingPhase>(
    initialPhase ?? profile.currentPhase
  );
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic ?? 'alle');
  const [filterMode, setFilterMode] = useState<'alle' | 'luecken' | 'fordern'>('alle');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Per-task interactive state
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [orderedStepIds, setOrderedStepIds] = useState<string[]>([]);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [checkedCriteria, setCheckedCriteria] = useState<Record<number, boolean>>({});
  const [hintLevel, setHintLevel] = useState<number>(0); // 0..3
  const [activeVesterTab, setActiveVesterTab] = useState<LearningType>(
    profile.learningProfile.primaryType
  );
  const [showMaterialDrawer, setShowMaterialDrawer] = useState<boolean>(false);
  const [showVisualTerms, setShowVisualTerms] = useState<boolean>(
    profile.learningProfile.primaryType === 'visuell'
  );
  const [lastFeedback, setLastFeedback] = useState<
    null | { kind: 'mastered' | 'gap' | 'reflected'; message: string }
  >(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (initialPhase) setSelectedPhase(initialPhase);
  }, [initialPhase]);

  useEffect(() => {
    if (initialTopic) setSelectedTopic(initialTopic);
  }, [initialTopic]);

  useEffect(() => {
    setActiveVesterTab(profile.learningProfile.primaryType);
    setShowVisualTerms(profile.learningProfile.primaryType === 'visuell');
  }, [profile.learningProfile.primaryType, profile.id]);

  const allDiagnostics = useMemo(
    () => computeTopicDiagnostics(profile, materials, tasks),
    [profile, materials, tasks]
  );

  const phaseDiagnostics = useMemo(
    () => allDiagnostics.filter((d) => d.phase === selectedPhase),
    [allDiagnostics, selectedPhase]
  );

  const availableTopics = useMemo(
    () => [...new Set(tasks.filter((t) => t.phase === selectedPhase).map((t) => t.topic))],
    [tasks, selectedPhase]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.phase !== selectedPhase) return false;
      if (selectedTopic !== 'alle' && t.topic !== selectedTopic) return false;
      const attempt = profile.attempts[t.id];
      if (filterMode === 'luecken') {
        return (
          !attempt ||
          attempt.status === 'gap_detected' ||
          (attempt.status === 'reflected' && (attempt.selfConfidence ?? 1) <= 2)
        );
      }
      if (filterMode === 'fordern') {
        return t.difficulty === 'fordern' || attempt?.status === 'mastered';
      }
      return true;
    });
  }, [tasks, selectedPhase, selectedTopic, filterMode, profile.attempts]);

  const activeTask = useMemo(() => {
    if (activeTaskId) {
      const found = filteredTasks.find((t) => t.id === activeTaskId);
      if (found) return found;
    }
    return filteredTasks[0] ?? null;
  }, [filteredTasks, activeTaskId]);

  const activeMaterial = useMemo(
    () => (activeTask ? materials.find((m) => m.id === activeTask.materialId) : undefined),
    [activeTask, materials]
  );

  // Reset local interactive state whenever activeTask changes
  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
    setSelectedOption('');
    setLastFeedback(null);
    setShowMaterialDrawer(false);
    setCheckedCriteria({});

    if (activeTask) {
      const prev = profile.attempts[activeTask.id];
      setHintLevel(prev?.status === 'gap_detected' ? Math.max(1, prev.hintsUsed) : 0);
      setReflectionText(prev?.reflectionNote ?? '');
      setOrderedStepIds(activeTask.steps ? activeTask.steps.map((s) => s.id) : []);
    }
  }, [activeTask?.id, profile.id]);

  const moveStep = (index: number, delta: -1 | 1) => {
    setOrderedStepIds((prev) => {
      const nextIndex = index + delta;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
    setLastFeedback(null);
  };

  const handleCheckObjectiveTask = () => {
    if (!activeTask) return;
    const prev = profile.attempts[activeTask.id];
    const attempts = (prev?.attempts ?? 0) + 1;

    let isCorrect = false;
    if (activeTask.format === 'concept_check' || activeTask.format === 'cloze_context') {
      if (!selectedOption) return;
      isCorrect = verifyOptionSelection(activeTask, selectedOption);
    } else if (activeTask.format === 'sequence_order') {
      isCorrect = verifySequenceOrder(activeTask, orderedStepIds);
    }

    if (isCorrect) {
      onRecordAttempt({
        taskId: activeTask.id,
        attempts,
        status: 'mastered',
        hintsUsed: Math.max(prev?.hintsUsed ?? 0, hintLevel),
        lastAttemptAt: new Date().toISOString(),
        challengeCompleted: prev?.challengeCompleted,
      });
      setLastFeedback({
        kind: 'mastered',
        message:
          'Stark gelöst! Deine eigene fachliche Einschätzung ist stimmig. Nutze jetzt optional den Forder-Impuls, um das Wissen langfristig zu festigen.',
      });
    } else {
      const nextHint = Math.max(1, hintLevel);
      setHintLevel(nextHint);
      onRecordAttempt({
        taskId: activeTask.id,
        attempts,
        status: 'gap_detected',
        hintsUsed: Math.max(prev?.hintsUsed ?? 0, nextHint),
        lastAttemptAt: new Date().toISOString(),
      });
      setLastFeedback({
        kind: 'gap',
        message:
          'Noch nicht ganz stimmig – der Wissens-Detektiv hat hier eine relevante Wissenslücke erkannt. Es wird bewusst keine direkte Lösung angezeigt: Nutze den sokratischen Denkimpuls unten und prüfe deine Entscheidung erneut!',
      });
    }
  };

  const handleSaveReflection = (confidence: 1 | 2 | 3) => {
    if (!activeTask) return;
    const prev = profile.attempts[activeTask.id];
    onRecordAttempt({
      taskId: activeTask.id,
      attempts: (prev?.attempts ?? 0) + 1,
      status: 'reflected',
      hintsUsed: Math.max(prev?.hintsUsed ?? 0, hintLevel),
      lastAttemptAt: new Date().toISOString(),
      reflectionNote: reflectionText.trim(),
      selfConfidence: confidence,
      challengeCompleted: confidence === 3 ? true : prev?.challengeCompleted,
    });
    setLastFeedback({
      kind: confidence === 1 ? 'gap' : 'reflected',
      message:
        confidence === 1
          ? 'Deine Reflexion ist gespeichert und das Thema als Nacharbeits-Impuls im Lernbegleiter vorgemerkt – ganz ohne vorgefertigte Musterlösung.'
          : confidence === 2
            ? 'Gute Grundlage! Vertiefe die offenen Prüfkriterien über deinen Vester-Lernimpuls im Lernbegleiter.'
            : 'Starke eigenständige Praxislösung! Dein Sicherheitsstatus wurde im Wissens-Detektiv aktualisiert.',
    });
  };

  const handleToggleChallenge = () => {
    if (!activeTask) return;
    const prev = profile.attempts[activeTask.id];
    if (!prev) return;
    onRecordAttempt({
      ...prev,
      challengeCompleted: !prev.challengeCompleted,
      lastAttemptAt: new Date().toISOString(),
    });
  };

  const handleSpeakTask = () => {
    if (!activeTask) return;
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const hintAddition =
      hintLevel >= 1 ? ` Denkimpuls: ${activeTask.socraticGuide.thinkQuestion}` : '';
    const text = `${activeTask.title}. Situation: ${activeTask.scenario} Aufgabe: ${activeTask.question}${hintAddition}`;
    setSpeaking(true);
    speakGerman(text, () => setSpeaking(false));
  };

  const handleNextTask = () => {
    if (!activeTask || filteredTasks.length <= 1) return;
    const idx = filteredTasks.findIndex((t) => t.id === activeTask.id);
    const next = filteredTasks[(idx + 1) % filteredTasks.length];
    setActiveTaskId(next.id);
  };

  const primaryType = profile.learningProfile.primaryType;
  const primaryMeta = VESTER_TYPES[primaryType];
  const currentAttempt = activeTask ? profile.attempts[activeTask.id] : undefined;

  const phaseGapCount = phaseDiagnostics.filter((d) => d.status === 'luecke').length;
  const phaseSecureCount = phaseDiagnostics.filter((d) => d.status === 'sicher').length;

  return (
    <div className="space-y-6">
      {/* Header + Phase Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold">
              <Search className="w-3.5 h-3.5" />
              Modul 3 · Wissens-Detektiv & Adaptives Quiz-Training
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Wissensstand prüfen & Lücken aufdecken – ohne fertige Lösungen
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Prüfe dein Wissen vor, während und zum Ende der Ausbildung anhand des bereitgestellten
              Materials. Entdeckte Wissenslücken werden direkt mit sokratischen Denkimpulsen passend
              zu deinem Vester-Lerntyp verknüpft.
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Sokratisches Prinzip: Keine direkten Lösungen
            </span>
            {profile.learningProfile.completed ? (
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border"
                style={{
                  backgroundColor: primaryMeta.softBg,
                  borderColor: primaryMeta.borderColor,
                  color: primaryMeta.color,
                }}
              >
                <LearningTypeIcon type={primaryType} className="w-3.5 h-3.5" />
                Angepasst an: {primaryMeta.shortName}
              </div>
            ) : (
              <button
                onClick={onGoToLearningType}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                Tipp: Erst Lerntyp ermitteln
              </button>
            )}
          </div>
        </div>

        {/* 3 Ausbildungsphasen Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PHASE_ORDER.map((phase) => {
            const active = selectedPhase === phase;
            const isCurrentStage = profile.currentPhase === phase;
            const pTasks = tasks.filter((t) => t.phase === phase);
            const pGaps = pTasks.filter((t) => {
              const a = profile.attempts[t.id];
              return a?.status === 'gap_detected' || (a?.status === 'reflected' && a.selfConfidence === 1);
            }).length;

            return (
              <button
                key={phase}
                onClick={() => {
                  setSelectedPhase(phase);
                  setSelectedTopic('alle');
                  setActiveTaskId(null);
                }}
                className={`text-left p-4 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-[#0076BD] text-white border-[#0076BD] shadow-xs'
                    : 'bg-slate-50/80 hover:bg-slate-100/80 text-slate-800 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[11px] font-bold uppercase tracking-wide ${
                      active ? 'text-white/80' : 'text-slate-500'
                    }`}
                  >
                    {PHASE_META[phase].badge}
                  </span>
                  {isCurrentStage && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-[#EBF5FC] text-[#0076BD] border border-[#B8DDF4]'
                      }`}
                    >
                      Aktuelles Stadium
                    </span>
                  )}
                </div>
                <div className="text-sm font-bold">{PHASE_META[phase].label}</div>
                <div
                  className={`text-xs mt-1 flex items-center justify-between ${
                    active ? 'text-white/85' : 'text-slate-500'
                  }`}
                >
                  <span>{pTasks.length} Aufgaben</span>
                  <span>
                    {pGaps > 0 ? `${pGaps} Lücke${pGaps > 1 ? 'n' : ''} erkannt` : 'Keine offenen Lücken'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Topic & Mode Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Thema:</span>
            <button
              onClick={() => {
                setSelectedTopic('alle');
                setActiveTaskId(null);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedTopic === 'alle'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Alle ({tasks.filter((t) => t.phase === selectedPhase).length})
            </button>
            {availableTopics.map((topic) => (
              <button
                key={topic}
                onClick={() => {
                  setSelectedTopic(topic);
                  setActiveTaskId(null);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  selectedTopic === topic
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold shrink-0">
            {[
              { id: 'alle', label: 'Alle' },
              { id: 'luecken', label: 'Fördern (Lücken/Offen)' },
              { id: 'fordern', label: 'Fordern (Transfer)' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setFilterMode(m.id as 'alle' | 'luecken' | 'fordern');
                  setActiveTaskId(null);
                }}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  filterMode === m.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Left Task Navigator & Live Gap Radar | Right Active Interactive Task */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Task Queue + Detective Diagnosis */}
        <div className="lg:col-span-4 space-y-4">
          {/* Task List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Aufgaben in dieser Auswahl ({filteredTasks.length})
              </h2>
            </div>

            {filteredTasks.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">
                Keine Aufgaben für diesen Filter. Wähle „Alle“ oder lade neues Material hoch.
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {filteredTasks.map((task, index) => {
                  const attempt = profile.attempts[task.id];
                  const isActive = activeTask?.id === task.id;

                  let statusDot = 'bg-slate-300';
                  let statusLabel = 'Offen';
                  if (attempt?.status === 'mastered') {
                    statusDot = 'bg-emerald-500';
                    statusLabel = 'Sicher';
                  } else if (attempt?.status === 'gap_detected') {
                    statusDot = 'bg-rose-500';
                    statusLabel = 'Lücke';
                  } else if (attempt?.status === 'reflected') {
                    statusDot =
                      attempt.selfConfidence === 3
                        ? 'bg-emerald-500'
                        : attempt.selfConfidence === 2
                          ? 'bg-amber-500'
                          : 'bg-rose-500';
                    statusLabel =
                      attempt.selfConfidence === 3
                        ? 'Sicher'
                        : attempt.selfConfidence === 2
                          ? 'Vertiefen'
                          : 'Lücke';
                  }

                  return (
                    <button
                      key={task.id}
                      onClick={() => setActiveTaskId(task.id)}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        isActive
                          ? 'bg-[#EBF5FC] border-[#0076BD] shadow-xs'
                          : 'bg-white border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-semibold text-slate-500">
                          #{index + 1} · {FORMAT_BADGE[task.format]}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                          <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                          {statusLabel}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {task.title}
                      </div>
                      <div className="flex items-center justify-between mt-1.5 text-[10px] text-slate-500">
                        <span className="truncate">{task.topic}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${
                            task.difficulty === 'fordern'
                              ? 'bg-purple-50 text-purple-700'
                              : task.difficulty === 'foerdern'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {task.difficulty === 'fordern'
                            ? 'Fordern'
                            : task.difficulty === 'foerdern'
                              ? 'Fördern'
                              : 'Standard'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Wissens-Detektiv Summary for this Phase */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-[#0076BD]" />
                Detektiv-Befund ({PHASE_META[selectedPhase].shortLabel})
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {phaseSecureCount} sicher · {phaseGapCount} Lücken
              </span>
            </div>

            <div className="space-y-2">
              {phaseDiagnostics.map((diag) => (
                <div
                  key={diag.topic}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 truncate">
                      {diag.topic}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        diag.status === 'luecke'
                          ? 'bg-rose-100 text-rose-700'
                          : diag.status === 'ausbaufaehig'
                            ? 'bg-amber-100 text-amber-800'
                            : diag.status === 'sicher'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {diag.status === 'luecke'
                        ? 'Wissenslücke'
                        : diag.status === 'ausbaufaehig'
                          ? 'Ausbaufähig'
                          : diag.status === 'sicher'
                            ? 'Sicher'
                            : 'Noch offen'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        diag.status === 'luecke'
                          ? 'bg-rose-500'
                          : diag.status === 'ausbaufaehig'
                            ? 'bg-amber-500'
                            : diag.status === 'sicher'
                              ? 'bg-emerald-500'
                              : 'bg-slate-300'
                      }`}
                      style={{ width: `${diag.masteryPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={onGoToCompanion}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              Nacharbeits-Plan im Lernbegleiter öffnen
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Workspace: Active Task + Socratic Scaffolding */}
        <div className="lg:col-span-8 space-y-5">
          {!activeTask ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-3">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Keine Aufgabe ausgewählt</h3>
              <p className="text-sm text-slate-500">
                Wähle links eine Aufgabe oder wechsle den Filter, um den Wissens-Detektiv zu starten.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
                {/* Task Top Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-bold">
                      {activeTask.topic}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {FORMAT_BADGE[activeTask.format]}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        activeTask.difficulty === 'fordern'
                          ? 'bg-purple-50 text-purple-700'
                          : activeTask.difficulty === 'foerdern'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {activeTask.difficulty === 'fordern'
                        ? 'Forder-Niveau'
                        : activeTask.difficulty === 'foerdern'
                          ? 'Förder-Basis'
                          : 'Regelwissen'}
                    </span>
                  </div>

                  {/* Adaptive Learning-Type Helper Buttons */}
                  <div className="flex items-center gap-2">
                    {isSpeechSupported() && (
                      <button
                        type="button"
                        onClick={handleSpeakTask}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-teal-800 text-xs font-semibold transition cursor-pointer"
                        title="Aufgabe vorlesen (besonders hilfreich für auditive Lerner)"
                      >
                        {speaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" />
                            Stopp
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            Vorlesen
                          </>
                        )}
                      </button>
                    )}
                    {activeMaterial && (
                      <button
                        type="button"
                        onClick={() => setShowVisualTerms((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/70 text-blue-800 text-xs font-semibold transition cursor-pointer"
                      >
                        <LearningTypeIcon type="visuell" className="w-3.5 h-3.5" />
                        Begriffsanker
                      </button>
                    )}
                  </div>
                </div>

                {/* Title, Scenario, Question */}
                <div className="space-y-3">
                  <h2 className="text-xl font-bold text-slate-900">{activeTask.title}</h2>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-sm text-slate-700 leading-relaxed">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400 block mb-1">
                      Praxissituation
                    </span>
                    {activeTask.scenario}
                  </div>

                  {showVisualTerms && activeMaterial && (
                    <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-blue-800">
                        Visuelle Begriffs-Landkarte (Themenkontext ohne Lösung)
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeMaterial.keyTerms.map((term) => (
                          <span
                            key={term}
                            className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-xs font-medium text-blue-900"
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-base font-semibold text-slate-900 pt-1">
                    {activeTask.question}
                  </p>
                </div>

                {/* Interactive Task Body by Format */}
                {(activeTask.format === 'concept_check' ||
                  activeTask.format === 'cloze_context') && (
                  <div className="space-y-3">
                    {activeTask.format === 'cloze_context' && activeTask.clozeSentence && (
                      <div className="p-4 rounded-xl bg-[#EBF5FC] border border-[#B8DDF4] text-sm font-medium text-slate-900 leading-relaxed">
                        {activeTask.clozeSentence}
                      </div>
                    )}

                    <div className="space-y-2.5">
                      {(activeTask.options ?? []).map((opt, idx) => {
                        const letter = String.fromCharCode(65 + idx);
                        const active = selectedOption === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedOption(opt.id);
                              setLastFeedback(null);
                            }}
                            className={`w-full text-left p-4 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                              active
                                ? 'bg-[#EBF5FC] border-[#0076BD] ring-2 ring-[#0076BD]/20'
                                : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                            }`}
                          >
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                                active
                                  ? 'bg-[#0076BD] text-white'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {letter}
                            </span>
                            <span className="text-sm text-slate-800 leading-relaxed">
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleCheckObjectiveTask}
                        disabled={!selectedOption}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                          selectedOption
                            ? 'bg-[#0076BD] hover:bg-[#005F99] text-white shadow-xs cursor-pointer'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Eigene Einschätzung prüfen
                      </button>

                      <button
                        type="button"
                        onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
                        disabled={hintLevel >= 3}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50/80 hover:bg-amber-100/70 text-amber-900 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-600" />
                        {hintLevel === 0
                          ? 'Denkimpuls anfordern (Stufe 1/3)'
                          : hintLevel < 3
                            ? `Nächste Hilfestufe (${hintLevel + 1}/3)`
                            : 'Alle 3 Hilfestufen aktiv'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTask.format === 'sequence_order' && activeTask.steps && (
                  <div className="space-y-3">
                    <div className="text-xs text-slate-500">
                      Bringe die Handlungsschritte mit den Pfeilen in die fachlich stimmige
                      Reihenfolge (von Schritt 1 bis {orderedStepIds.length}):
                    </div>
                    <div className="space-y-2">
                      {orderedStepIds.map((stepId, idx) => {
                        const step = activeTask.steps?.find((s) => s.id === stepId);
                        if (!step) return null;
                        return (
                          <div
                            key={step.id}
                            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-white"
                          >
                            <span className="w-7 h-7 rounded-lg bg-[#EBF5FC] text-[#0076BD] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                              {idx + 1}
                            </span>
                            <span className="text-sm text-slate-800 flex-1 leading-snug">
                              {step.label}
                            </span>
                            <div className="flex flex-col gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => moveStep(idx, -1)}
                                disabled={idx === 0}
                                className="p-1 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                                title="Nach oben"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveStep(idx, 1)}
                                disabled={idx === orderedStepIds.length - 1}
                                className="p-1 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 disabled:opacity-30 cursor-pointer"
                                title="Nach unten"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleCheckObjectiveTask}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-sm font-semibold shadow-xs transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Reihenfolge prüfen
                      </button>

                      <button
                        type="button"
                        onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
                        disabled={hintLevel >= 3}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50/80 hover:bg-amber-100/70 text-amber-900 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-600" />
                        {hintLevel === 0
                          ? 'Denkimpuls anfordern (Stufe 1/3)'
                          : hintLevel < 3
                            ? `Nächste Hilfestufe (${hintLevel + 1}/3)`
                            : 'Alle 3 Hilfestufen aktiv'}
                      </button>
                    </div>
                  </div>
                )}

                {activeTask.format === 'transfer_reflection' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Deine eigene Praxislösung / Begründung (wird lokal gespeichert)
                      </label>
                      <textarea
                        rows={4}
                        value={reflectionText}
                        onChange={(e) => setReflectionText(e.target.value)}
                        placeholder="Formuliere hier dein konkretes Vorgehen in eigenen Worten…"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
                      />
                    </div>

                    {activeTask.selfCheckCriteria && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                        <div className="text-xs font-bold text-slate-800">
                          Selbstprüf-Leitfragen (statt Musterlösung):
                        </div>
                        {activeTask.selfCheckCriteria.map((crit, idx) => (
                          <label
                            key={idx}
                            className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={!!checkedCriteria[idx]}
                              onChange={(e) =>
                                setCheckedCriteria((prev) => ({
                                  ...prev,
                                  [idx]: e.target.checked,
                                }))
                              }
                              className="mt-0.5 rounded border-slate-300 text-[#0076BD] focus:ring-[#0076BD]"
                            />
                            <span className="leading-relaxed">{crit}</span>
                          </label>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-slate-700">
                        Wie sicher fühlst du dich nach deiner Reflexion bei diesem Praxisfall?
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSaveReflection(1)}
                          className="px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold transition cursor-pointer"
                        >
                          Noch unsicher (Lücke merken)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveReflection(2)}
                          className="px-3.5 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold transition cursor-pointer"
                        >
                          Teilweise sicher (vertiefen)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveReflection(3)}
                          className="px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition cursor-pointer"
                        >
                          Sicher anwendbar
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
                        disabled={hintLevel >= 3}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50/80 hover:bg-amber-100/70 text-amber-900 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        <Lightbulb className="w-4 h-4 text-amber-600" />
                        {hintLevel === 0
                          ? 'Sokratischen Impuls öffnen (1/3)'
                          : hintLevel < 3
                            ? `Nächste Hilfestufe (${hintLevel + 1}/3)`
                            : 'Alle 3 Hilfestufen aktiv'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Evaluation Feedback Banner (NEVER shows answer!) */}
                {lastFeedback && (
                  <div
                    className={`rounded-xl p-4 border flex items-start justify-between gap-3 ${
                      lastFeedback.kind === 'mastered'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : lastFeedback.kind === 'reflected'
                          ? 'bg-sky-50 border-sky-200 text-sky-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 text-sm leading-relaxed">
                      {lastFeedback.kind === 'mastered' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : lastFeedback.kind === 'reflected' ? (
                        <Sparkles className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>{lastFeedback.message}</span>
                    </div>
                    {filteredTasks.length > 1 && lastFeedback.kind !== 'gap' && (
                      <button
                        type="button"
                        onClick={handleNextTask}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:bg-slate-50 shrink-0 cursor-pointer"
                      >
                        Nächste
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 3-Step Socratic Learning Companion Panel (NO DIRECT SOLUTIONS!) */}
              {hintLevel > 0 && (
                <div className="bg-white rounded-2xl border-2 border-amber-200/90 p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                        <Lightbulb className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Lernbegleiter-Impulse (Hilfestufe {hintLevel} von 3)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Hilfe zur Selbsthilfe – ohne direkte Lösung, für echtes Langzeit-Verstehen
                        </p>
                      </div>
                    </div>
                    {hintLevel < 3 && (
                      <button
                        type="button"
                        onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
                        className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold transition cursor-pointer"
                      >
                        Stufe {hintLevel + 1} freischalten
                      </button>
                    )}
                  </div>

                  {/* Stufe 1: Denkimpuls */}
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/70 space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      Stufe 1 · Sokratischer Denkimpuls
                    </div>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {activeTask.socraticGuide.thinkQuestion}
                    </p>
                  </div>

                  {/* Stufe 2: Material-Fährte & Denkfehler */}
                  {hintLevel >= 2 && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#0076BD]" />
                          Stufe 2 · Material-Fährte & häufige Denkfalle
                        </div>
                        {activeMaterial && (
                          <button
                            type="button"
                            onClick={() => setShowMaterialDrawer((v) => !v)}
                            className="text-xs font-semibold text-[#0076BD] hover:underline cursor-pointer"
                          >
                            {showMaterialDrawer
                              ? 'Material-Auszug verbergen'
                              : 'Material selbst nachschlagen'}
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-slate-800">
                        <strong>Fundstelle:</strong> {activeTask.socraticGuide.materialAnchor}
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong>Typischer Denkfehler:</strong>{' '}
                        {activeTask.socraticGuide.commonPitfall}
                      </p>

                      {showMaterialDrawer && activeMaterial && (
                        <div className="mt-2 pt-3 border-t border-slate-200 space-y-2 max-h-56 overflow-y-auto">
                          {activeMaterial.sections.map((sec, i) => (
                            <div key={i} className="p-3 rounded-lg bg-white border border-slate-200">
                              <div className="text-xs font-bold text-slate-900 mb-0.5">
                                {sec.heading}
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                                {sec.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Stufe 3: Vester-Lernanregung */}
                  {hintLevel >= 3 && (
                    <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                          Stufe 3 · Nacharbeits-Anregung nach deinem Lerntyp (Vester)
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {LEARNING_TYPE_ORDER.map((lt) => {
                            const m = VESTER_TYPES[lt];
                            const selected = activeVesterTab === lt;
                            return (
                              <button
                                key={lt}
                                type="button"
                                onClick={() => setActiveVesterTab(lt)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                                  selected
                                    ? 'text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                                style={selected ? { backgroundColor: m.color } : undefined}
                              >
                                <LearningTypeIcon type={lt} className="w-3 h-3" />
                                {m.shortName.split(' / ')[0]}
                                {lt === primaryType && ' ★'}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div
                        className="p-3.5 rounded-xl border text-sm text-slate-800 leading-relaxed"
                        style={{
                          backgroundColor: VESTER_TYPES[activeVesterTab].softBg,
                          borderColor: VESTER_TYPES[activeVesterTab].borderColor,
                        }}
                      >
                        {activeTask.socraticGuide.vesterImpulses[activeVesterTab]}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Forder-Challenge Card when mastered */}
              {(currentAttempt?.status === 'mastered' ||
                (currentAttempt?.status === 'reflected' && currentAttempt.selfConfidence === 3)) && (
                <div className="bg-gradient-to-br from-[#EBF5FC] to-white rounded-2xl border border-[#B8DDF4] p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#005F99]">
                      <Trophy className="w-4.5 h-4.5 text-amber-600" />
                      Forder-Impuls freigeschaltet (Stärken gezielt ausbauen)
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleChallenge}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        currentAttempt.challengeCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-[#0076BD]/30 text-[#0076BD] hover:bg-[#0076BD] hover:text-white'
                      }`}
                    >
                      {currentAttempt.challengeCompleted
                        ? 'Forder-Impuls erledigt ✓'
                        : 'Als durchdacht markieren'}
                    </button>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {activeTask.challengePrompt}
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
