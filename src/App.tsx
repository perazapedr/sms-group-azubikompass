import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Compass,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { createDemoProfiles, DEMO_MATERIALS, DEMO_TASKS } from './data/demoCurriculum';
import { PHASE_META, VESTER_TYPES } from './data/vesterModel';
import { computePhaseSummaries } from './lib/diagnostics';
import {
  AiSettings,
  AzubiProfile,
  LearningMaterial,
  LearningProfile,
  LearningTask,
  NavSection,
  TaskAttempt,
  TrainingPhase,
} from './types';
import { AnalyticsExportView } from './components/AnalyticsExportView';
import { DashboardView } from './components/DashboardView';
import { KnowledgeDetectiveView } from './components/KnowledgeDetectiveView';
import { LearningCompanionView } from './components/LearningCompanionView';
import { LearningTypeIcon, LearningTypeView } from './components/LearningTypeView';
import { MaterialStudioView } from './components/MaterialStudioView';
import { SettingsView } from './components/SettingsView';

const STORAGE_KEY = 'azubikompass_sms_v2';

interface PersistedState {
  profiles: AzubiProfile[];
  activeProfileId: string;
  materials: LearningMaterial[];
  tasks: LearningTask[];
  aiSettings: AiSettings;
}

function loadInitialState(): PersistedState {
  const defaultProfiles = createDemoProfiles();
  const fallback: PersistedState = {
    profiles: defaultProfiles,
    activeProfileId: defaultProfiles[0].id,
    materials: DEMO_MATERIALS,
    tasks: DEMO_TASKS,
    aiSettings: {
      enabled: false,
      provider: 'gemini',
      apiKey: '',
      model: 'gemini-2.5-flash',
    },
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!Array.isArray(parsed.profiles) || parsed.profiles.length === 0) return fallback;
    return {
      profiles: parsed.profiles,
      activeProfileId:
        parsed.profiles.some((p) => p.id === parsed.activeProfileId)
          ? (parsed.activeProfileId as string)
          : parsed.profiles[0].id,
      materials:
        Array.isArray(parsed.materials) && parsed.materials.length > 0
          ? parsed.materials
          : DEMO_MATERIALS,
      tasks:
        Array.isArray(parsed.tasks) && parsed.tasks.length > 0 ? parsed.tasks : DEMO_TASKS,
      aiSettings: parsed.aiSettings ?? fallback.aiSettings,
    };
  } catch {
    return fallback;
  }
}

export function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [nav, setNav] = useState<NavSection>('dashboard');
  const [detectiveTarget, setDetectiveTarget] = useState<{
    phase?: TrainingPhase;
    topic?: string;
  }>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  const activeProfile = useMemo(
    () => state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0],
    [state.profiles, state.activeProfileId]
  );

  const phaseSummaries = useMemo(
    () => computePhaseSummaries(activeProfile, state.tasks),
    [activeProfile, state.tasks]
  );

  const totalGaps = phaseSummaries.reduce((acc, p) => acc + p.gapCount, 0);

  const updateActiveProfile = (updater: (p: AzubiProfile) => AzubiProfile) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === prev.activeProfileId ? updater(p) : p)),
    }));
  };

  const handleSaveLearningProfile = (learningProfile: LearningProfile) => {
    updateActiveProfile((p) => ({ ...p, learningProfile }));
  };

  const handleRecordAttempt = (attempt: TaskAttempt) => {
    updateActiveProfile((p) => ({
      ...p,
      attempts: {
        ...p.attempts,
        [attempt.taskId]: attempt,
      },
    }));
  };

  const handleToggleActivity = (activityKey: string) => {
    updateActiveProfile((p) => ({
      ...p,
      completedActivities: {
        ...p.completedActivities,
        [activityKey]: !p.completedActivities[activityKey],
      },
    }));
  };

  const handleUpdateStudyNote = (topic: string, note: string) => {
    updateActiveProfile((p) => ({
      ...p,
      studyNotes: {
        ...p.studyNotes,
        [topic]: note,
      },
    }));
  };

  const handleAddMaterialAndTasks = (
    material: LearningMaterial,
    newTasks: LearningTask[]
  ) => {
    setState((prev) => ({
      ...prev,
      materials: [material, ...prev.materials],
      tasks: [...newTasks, ...prev.tasks],
    }));
  };

  const handleAddTasksForMaterial = (newTasks: LearningTask[]) => {
    setState((prev) => ({
      ...prev,
      tasks: [...newTasks, ...prev.tasks],
    }));
  };

  const handleDeleteMaterial = (materialId: string) => {
    setState((prev) => ({
      ...prev,
      materials: prev.materials.filter((m) => m.id !== materialId),
      tasks: prev.tasks.filter((t) => t.materialId !== materialId),
    }));
  };

  const handleJumpToDetective = (phase: TrainingPhase, topic?: string) => {
    setDetectiveTarget({ phase, topic: topic ?? 'alle' });
    setNav('detektiv');
    setMobileMenuOpen(false);
  };

  const handleResetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    const freshProfiles = createDemoProfiles();
    setState({
      profiles: freshProfiles,
      activeProfileId: freshProfiles[0].id,
      materials: DEMO_MATERIALS,
      tasks: DEMO_TASKS,
      aiSettings: {
        enabled: false,
        provider: 'gemini',
        apiKey: '',
        model: 'gemini-2.5-flash',
      },
    });
  };

  const navItems: {
    id: NavSection;
    label: string;
    sublabel: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Übersicht',
      sublabel: 'Cockpit & 3 Phasen',
      icon: <LayoutDashboard className="w-4.5 h-4.5" />,
    },
    {
      id: 'lerntyp',
      label: 'Lerntypenermittler',
      sublabel: '4 Lerntypen (Vester)',
      icon: <Compass className="w-4.5 h-4.5" />,
      badge: activeProfile.learningProfile.completed
        ? VESTER_TYPES[activeProfile.learningProfile.primaryType].shortName.split(' / ')[0]
        : 'Offen',
    },
    {
      id: 'material',
      label: 'Material & Aufgaben',
      sublabel: 'PDF / TXT / Generator',
      icon: <Layers className="w-4.5 h-4.5" />,
      badge: String(state.materials.length),
    },
    {
      id: 'detektiv',
      label: 'Wissens-Detektiv',
      sublabel: 'Quiz & Lücken-Check',
      icon: <Search className="w-4.5 h-4.5" />,
      badge: totalGaps > 0 ? `${totalGaps} Lücken` : undefined,
    },
    {
      id: 'begleiter',
      label: 'Lernbegleiter',
      sublabel: 'Fördern & Fordern',
      icon: <GraduationCap className="w-4.5 h-4.5" />,
    },
    {
      id: 'auswertung',
      label: 'Auswertungen',
      sublabel: 'SVG & PNG Export',
      icon: <BarChart3 className="w-4.5 h-4.5" />,
      badge: 'SVG/PNG',
    },
    {
      id: 'einstellungen',
      label: 'Profile & KI',
      sublabel: 'Azubis & API-Key',
      icon: <Settings className="w-4.5 h-4.5" />,
    },
  ];

  const primaryMeta = VESTER_TYPES[activeProfile.learningProfile.primaryType];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1F33] text-slate-100">
      {/* Top Official SMS group Signature Bar (Blue + Red) */}
      <div className="h-1.5 w-full flex">
        <div className="flex-1 bg-[#0076BD]" />
        <div className="w-16 bg-[#E2001A]" />
      </div>

      {/* Official SMS group Logo Header on crisp white ground */}
      <div className="px-5 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="space-y-1.5 min-w-0">
          <img
            src={`${import.meta.env.BASE_URL}sms-group-logo.svg`}
            alt="SMS group"
            className="h-6 w-auto max-w-[190px] object-contain"
          />
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-slate-600 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0076BD]" />
            AzubiKompass · Diagnostik
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Profile Quick Switcher */}
      <div className="px-4 py-3.5 border-b border-white/10 bg-white/[0.03] space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <UserCheck className="w-3.5 h-3.5 text-[#38A8E8]" />
          Aktives Azubi-Profil
        </div>
        <select
          aria-label="Aktives Azubi-Profil auswählen"
          value={state.activeProfileId}
          onChange={(e) =>
            setState((prev) => ({ ...prev, activeProfileId: e.target.value }))
          }
          className="w-full rounded-lg border border-white/15 bg-[#122B45] px-2.5 py-2 text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#0076BD] cursor-pointer"
        >
          {state.profiles.map((p) => (
            <option key={p.id} value={p.id} className="bg-[#0B1F33] text-white">
              {p.name}
            </option>
          ))}
        </select>
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-0.5">
          <span>{PHASE_META[activeProfile.currentPhase].shortLabel}</span>
          {activeProfile.learningProfile.completed && (
            <span className="inline-flex items-center gap-1 font-bold text-[#60B8EE]">
              <LearningTypeIcon
                type={activeProfile.learningProfile.primaryType}
                className="w-3 h-3"
              />
              {primaryMeta.shortName.split(' / ')[0]}
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const active = nav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setNav(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-left transition cursor-pointer ${
                active
                  ? 'bg-[#0076BD] text-white shadow-xs'
                  : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={active ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <div className="min-w-0">
                  <div className="text-xs font-bold leading-tight truncate">{item.label}</div>
                  <div
                    className={`text-[10.5px] leading-tight truncate mt-0.5 ${
                      active ? 'text-white/80' : 'text-slate-400'
                    }`}
                  >
                    {item.sublabel}
                  </div>
                </div>
              </div>
              {item.badge && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                    active
                      ? 'bg-white/20 text-white'
                      : item.id === 'detektiv'
                        ? 'bg-rose-500/20 text-rose-200'
                        : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pedagogical Guarantee Footer */}
      <div className="p-4 border-t border-white/10">
        <div className="rounded-lg bg-[#009B6B]/15 border border-[#009B6B]/35 p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6EE7B7]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
            Sokratisches Lernprinzip
          </div>
          <p className="text-[10.5px] text-slate-300 leading-snug">
            Keine direkten Aufgabenlösungen – nachhaltiges Verstehen durch Denkimpulse &amp;
            Vester-Nacharbeit.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F3F6F9] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-[#0B1F33] border-r border-slate-200/80 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#0B1F33] h-full shadow-xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white text-slate-900 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img
              src={`${import.meta.env.BASE_URL}sms-group-logo.svg`}
              alt="SMS group"
              className="h-5 w-auto object-contain"
            />
          </div>
          <span className="text-xs font-semibold text-[#0076BD] truncate max-w-[150px]">
            {activeProfile.name}
          </span>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {nav === 'dashboard' && (
            <DashboardView
              profile={activeProfile}
              materials={state.materials}
              tasks={state.tasks}
              onNavigate={setNav}
              onJumpToDetective={handleJumpToDetective}
              onChangePhase={(phase) => updateActiveProfile((p) => ({ ...p, currentPhase: phase }))}
            />
          )}

          {nav === 'lerntyp' && (
            <LearningTypeView
              profile={activeProfile}
              onSaveProfile={handleSaveLearningProfile}
              onGoToNext={() => handleJumpToDetective(activeProfile.currentPhase)}
              onGoToExports={() => setNav('auswertung')}
            />
          )}

          {nav === 'material' && (
            <MaterialStudioView
              materials={state.materials}
              tasks={state.tasks}
              aiSettings={state.aiSettings}
              onAddMaterialAndTasks={handleAddMaterialAndTasks}
              onAddTasksForMaterial={handleAddTasksForMaterial}
              onDeleteMaterial={handleDeleteMaterial}
              onJumpToDetective={handleJumpToDetective}
            />
          )}

          {nav === 'detektiv' && (
            <KnowledgeDetectiveView
              profile={activeProfile}
              materials={state.materials}
              tasks={state.tasks}
              initialPhase={detectiveTarget.phase}
              initialTopic={detectiveTarget.topic}
              onRecordAttempt={handleRecordAttempt}
              onGoToCompanion={() => setNav('begleiter')}
              onGoToLearningType={() => setNav('lerntyp')}
            />
          )}

          {nav === 'begleiter' && (
            <LearningCompanionView
              profile={activeProfile}
              materials={state.materials}
              tasks={state.tasks}
              onToggleActivity={handleToggleActivity}
              onUpdateStudyNote={handleUpdateStudyNote}
              onJumpToDetective={handleJumpToDetective}
              onGoToLearningType={() => setNav('lerntyp')}
            />
          )}

          {nav === 'auswertung' && (
            <AnalyticsExportView
              profile={activeProfile}
              materials={state.materials}
              tasks={state.tasks}
            />
          )}

          {nav === 'einstellungen' && (
            <SettingsView
              profiles={state.profiles}
              activeProfile={activeProfile}
              aiSettings={state.aiSettings}
              onUpdateProfile={(updated) => updateActiveProfile(() => updated)}
              onCreateProfile={(newProf) =>
                setState((prev) => ({
                  ...prev,
                  profiles: [...prev.profiles, newProf],
                  activeProfileId: newProf.id,
                }))
              }
              onSelectProfile={(id) =>
                setState((prev) => ({ ...prev, activeProfileId: id }))
              }
              onUpdateAiSettings={(aiSettings) =>
                setState((prev) => ({ ...prev, aiSettings }))
              }
              onResetAllData={handleResetAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
