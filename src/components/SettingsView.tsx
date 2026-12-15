import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { computeLearningProfile, PHASE_META, PHASE_ORDER } from '../data/vesterModel';
import { AiSettings, AzubiProfile, TrainingPhase } from '../types';

interface SettingsViewProps {
  profiles: AzubiProfile[];
  activeProfile: AzubiProfile;
  aiSettings: AiSettings;
  onUpdateProfile: (updated: AzubiProfile) => void;
  onCreateProfile: (newProfile: AzubiProfile) => void;
  onSelectProfile: (profileId: string) => void;
  onUpdateAiSettings: (settings: AiSettings) => void;
  onResetAllData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profiles,
  activeProfile,
  aiSettings,
  onUpdateProfile,
  onCreateProfile,
  onSelectProfile,
  onUpdateAiSettings,
  onResetAllData,
}) => {
  const [name, setName] = useState(activeProfile.name);
  const [profession, setProfession] = useState(activeProfile.profession);
  const [organization, setOrganization] = useState(activeProfile.organization);
  const [currentPhase, setCurrentPhase] = useState<TrainingPhase>(activeProfile.currentPhase);
  const [startYear, setStartYear] = useState(activeProfile.startYear);

  const [newName, setNewName] = useState('');
  const [newProfession, setNewProfession] = useState('');
  const [newPhase, setNewPhase] = useState<TrainingPhase>('vor');

  const [draftAi, setDraftAi] = useState<AiSettings>(aiSettings);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setName(activeProfile.name);
    setProfession(activeProfile.profession);
    setOrganization(activeProfile.organization);
    setCurrentPhase(activeProfile.currentPhase);
    setStartYear(activeProfile.startYear);
  }, [activeProfile.id]);

  const showNotice = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 3500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...activeProfile,
      name: name.trim() || activeProfile.name,
      profession: profession.trim() || activeProfile.profession,
      organization: organization.trim() || activeProfile.organization,
      currentPhase,
      startYear: startYear.trim() || activeProfile.startYear,
    });
    showNotice('Azubi-Stammdaten gespeichert.');
  };

  const handleCreateAzubi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created: AzubiProfile = {
      id: `azubi_${Date.now().toString(36)}`,
      name: newName.trim(),
      profession: newProfession.trim() || 'Auszubildende:r',
      organization: activeProfile.organization || 'Ausbildungsbetrieb',
      currentPhase: newPhase,
      startYear: String(new Date().getFullYear()),
      learningProfile: computeLearningProfile({}),
      attempts: {},
      studyNotes: {},
      completedActivities: {},
    };
    onCreateProfile(created);
    setNewName('');
    setNewProfession('');
    showNotice(`Neues Profil „${created.name}“ angelegt und aktiviert.`);
  };

  const handleSaveAi = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAiSettings(draftAi);
    showNotice('Einstellungen für den Aufgabengenerator lokal gespeichert.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold mb-2">
          <Settings className="w-3.5 h-3.5" />
          Profile, Kunden-Anpassung & optionale KI-Anbindung
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Einstellungen & Azubi-Verwaltung
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">
          Verwalte Azubi-Profile für Vor-, Zwischen- und Abschlussprüfungen oder hinterlege optional
          einen eigenen API-Key für KI-gestützte Aufgabengenerierung aus hochgeladenen PDFs.
        </p>
      </div>

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {savedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Profile Editor */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4.5 h-4.5 text-[#0076BD]" />
              Aktives Azubi-Profil bearbeiten
            </h2>
            <select
              value={activeProfile.id}
              onChange={(e) => onSelectProfile(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold bg-slate-50"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Name des Auszubildenden
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ausbildungsberuf
              </label>
              <input
                type="text"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ausbildungsbetrieb / Kunde
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Aktuelles Lernstadium
              </label>
              <select
                value={currentPhase}
                onChange={(e) => setCurrentPhase(e.target.value as TrainingPhase)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
              >
                {PHASE_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {PHASE_META[p].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Profil speichern
            </button>
          </div>
        </form>

        {/* Create New Apprentice */}
        <form
          onSubmit={handleCreateAzubi}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4.5 h-4.5 text-[#0076BD]" />
            Neuen Azubi anlegen
          </h2>
          <p className="text-xs text-slate-500">
            Erstelle ein separates Profil für einen neuen Auszubildenden (startet sauber bei 0 % mit
            eigenem Lerntypentest & eigenen SVG/PNG-Auswertungen).
          </p>

          <div className="space-y-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name, z. B. Lena Schneider"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
            />
            <input
              type="text"
              value={newProfession}
              onChange={(e) => setNewProfession(e.target.value)}
              placeholder="Ausbildungsberuf, z. B. Industriekauffrau"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
            />
            <select
              value={newPhase}
              onChange={(e) => setNewPhase(e.target.value as TrainingPhase)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30"
            >
              {PHASE_ORDER.map((p) => (
                <option key={p} value={p}>
                  Startphase: {PHASE_META[p].label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={!newName.trim()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Azubi-Profil anlegen
          </button>
        </form>
      </div>

      {/* Optional AI Generator Settings (BYOK) */}
      <form
        onSubmit={handleSaveAi}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4.5 h-4.5 text-[#0076BD]" />
              Optionaler KI-Aufgabengenerator (BYOK – eigener API-Key)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Die Plattform funktioniert standardmäßig 100 % offline über den integrierten
              Aufgabengenerator. Optional kannst du für hochgeladene PDFs eine KI-API aktivieren –
              der Schlüssel verbleibt ausschließlich lokal in deinem Browser.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={draftAi.enabled}
              onChange={(e) => setDraftAi((prev) => ({ ...prev, enabled: e.target.checked }))}
              className="rounded border-slate-300 text-[#0076BD] focus:ring-[#0076BD]"
            />
            KI-Modus aktivieren
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Anbieter</label>
            <select
              value={draftAi.provider}
              onChange={(e) => {
                const provider = e.target.value as AiSettings['provider'];
                setDraftAi((prev) => ({
                  ...prev,
                  provider,
                  model: provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini',
                }));
              }}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              <option value="gemini">Google Gemini API</option>
              <option value="openai">OpenAI API</option>
              <option value="custom">Eigener OpenAI-kompatibler Endpunkt</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Modell</label>
            <input
              type="text"
              value={draftAi.model}
              onChange={(e) => setDraftAi((prev) => ({ ...prev, model: e.target.value }))}
              placeholder="z. B. gemini-2.5-flash oder gpt-4o-mini"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <KeyRound className="w-3.5 h-3.5 text-slate-400" />
              API-Key (nur lokal im Browser)
            </label>
            <input
              type="password"
              value={draftAi.apiKey}
              onChange={(e) => setDraftAi((prev) => ({ ...prev, apiKey: e.target.value }))}
              placeholder="API-Key optional eingeben…"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {draftAi.provider === 'custom' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Custom Base URL (z. B. lokales LLM / Unternehmens-Proxy)
            </label>
            <input
              type="url"
              value={draftAi.customBaseUrl ?? ''}
              onChange={(e) => setDraftAi((prev) => ({ ...prev, customBaseUrl: e.target.value }))}
              placeholder="https://api.mein-unternehmen.de/v1"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4" />
            Auch im KI-Modus gilt systemweit: strikt keine direkten Lösungen für Azubis.
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            KI-Einstellungen speichern
          </button>
        </div>
      </form>

      {/* Reset Demo Data */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-slate-900">Demo-Stand wiederherstellen</div>
          <p className="text-xs text-slate-500">
            Setzt alle Profile, eigenen Uploads und Fortschritte auf den sauberen Auslieferungszustand
            (inkl. Muster-Azubi Max Weber & 9 Demo-Modulen) zurück.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetAllData();
            showNotice('Alle Daten wurden auf den Demo-Auslieferungszustand zurückgesetzt.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Auf Demo-Stand zurücksetzen
        </button>
      </div>
    </div>
  );
};
