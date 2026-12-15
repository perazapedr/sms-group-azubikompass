import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileText,
  FileUp,
  Layers,
  Loader2,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PHASE_META, PHASE_ORDER } from '../data/vesterModel';
import { extractTextFromFile } from '../lib/pdfParser';
import {
  createMaterialFromRawInput,
  generateTasksFromMaterialOffline,
} from '../lib/taskGenerator';
import { generateTasksWithAi } from '../lib/aiTaskGenerator';
import {
  AiSettings,
  LearningMaterial,
  LearningTask,
  RelevanceLevel,
  TrainingPhase,
} from '../types';

interface MaterialStudioViewProps {
  materials: LearningMaterial[];
  tasks: LearningTask[];
  aiSettings: AiSettings;
  onAddMaterialAndTasks: (material: LearningMaterial, newTasks: LearningTask[]) => void;
  onAddTasksForMaterial: (newTasks: LearningTask[]) => void;
  onDeleteMaterial: (materialId: string) => void;
  onJumpToDetective: (phase: TrainingPhase, topic?: string) => void;
}

const FORMAT_LABELS: Record<LearningTask['format'], string> = {
  concept_check: 'Verständnis-Check',
  cloze_context: 'Kontext-Lücke',
  sequence_order: 'Ablauf sortieren',
  transfer_reflection: 'Praxistransfer',
};

const RELEVANCE_BADGE: Record<RelevanceLevel, { label: string; classes: string }> = {
  kritisch: { label: 'Kritisch relevant', classes: 'bg-rose-50 text-rose-700 border-rose-200' },
  wichtig: { label: 'Wichtig', classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  vertiefend: { label: 'Vertiefend', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const MaterialStudioView: React.FC<MaterialStudioViewProps> = ({
  materials,
  tasks,
  aiSettings,
  onAddMaterialAndTasks,
  onAddTasksForMaterial,
  onDeleteMaterial,
  onJumpToDetective,
}) => {
  const [inputTab, setInputTab] = useState<'upload' | 'paste'>('upload');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [phase, setPhase] = useState<TrainingPhase>('waehrend');
  const [relevance, setRelevance] = useState<RelevanceLevel>('kritisch');
  const [rawText, setRawText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>();
  const [sourceType, setSourceType] = useState<LearningMaterial['sourceType']>('manual');
  const [autoGenerateTasks, setAutoGenerateTasks] = useState(true);
  const [busy, setBusy] = useState(false);
  const [generatingMatId, setGeneratingMatId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [filterPhase, setFilterPhase] = useState<TrainingPhase | 'alle'>('alle');
  const [expandedMatId, setExpandedMatId] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (file: File) => {
    setFeedback(null);
    setBusy(true);
    try {
      const extracted = await extractTextFromFile(file);
      setRawText(extracted.text);
      setSourceType(extracted.sourceType);
      setUploadedFileName(file.name);
      const baseName = file.name.replace(/\.(pdf|txt|md|markdown)$/i, '').replace(/[_-]+/g, ' ');
      if (!title.trim()) setTitle(baseName);
      if (!topic.trim()) setTopic(baseName.slice(0, 42));
      setFeedback({
        type: 'ok',
        text: `Datei „${file.name}“ erfolgreich eingelesen (${extracted.text.length.toLocaleString('de-DE')} Zeichen${
          extracted.pageCount ? `, ${extracted.pageCount} Seiten` : ''
        }). Jetzt unten speichern & Aufgaben generieren.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Datei konnte nicht gelesen werden.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFileSelected(file);
  };

  const handleSaveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || rawText.trim().length < 60) {
      setFeedback({
        type: 'err',
        text: 'Bitte gib einen Titel an und lade eine Datei hoch oder füge mindestens 60 Zeichen Fachtext ein.',
      });
      return;
    }

    setBusy(true);
    try {
      const material = createMaterialFromRawInput({
        title,
        topic: topic.trim() || title.trim(),
        phase,
        relevance,
        rawText,
        sourceType: inputTab === 'paste' ? 'manual' : sourceType,
        fileName: inputTab === 'upload' ? uploadedFileName : undefined,
      });

      let generatedTasks: LearningTask[] = [];
      let engineLabel = 'Offline-Aufgabengenerator';

      if (autoGenerateTasks) {
        if (aiSettings.enabled && aiSettings.apiKey.trim()) {
          try {
            generatedTasks = await generateTasksWithAi(material, aiSettings);
            engineLabel = 'KI-Aufgabengenerator (API)';
          } catch {
            generatedTasks = generateTasksFromMaterialOffline(material, 4);
            engineLabel = 'Offline-Aufgabengenerator (Fallback)';
          }
        } else {
          generatedTasks = generateTasksFromMaterialOffline(material, 4);
        }
      }

      onAddMaterialAndTasks(material, generatedTasks);
      setExpandedMatId(material.id);
      setTitle('');
      setTopic('');
      setRawText('');
      setUploadedFileName(undefined);
      setFeedback({
        type: 'ok',
        text: `Material „${material.title}“ gespeichert${
          generatedTasks.length > 0
            ? ` und ${generatedTasks.length} Aufgaben ohne direkte Lösungen über den ${engineLabel} erstellt!`
            : '.'
        }`,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleGenerateMoreTasks = async (mat: LearningMaterial) => {
    setGeneratingMatId(mat.id);
    setFeedback(null);
    try {
      let created: LearningTask[] = [];
      if (aiSettings.enabled && aiSettings.apiKey.trim()) {
        try {
          created = await generateTasksWithAi(mat, aiSettings);
        } catch {
          created = generateTasksFromMaterialOffline(mat, 3);
        }
      } else {
        created = generateTasksFromMaterialOffline(mat, 3);
      }
      onAddTasksForMaterial(created);
      setFeedback({
        type: 'ok',
        text: `${created.length} neue Prüf- und Vermittlungsaufgaben für „${mat.title}“ erstellt (strikt ohne direkte Lösungen).`,
      });
    } finally {
      setGeneratingMatId(null);
    }
  };

  const filteredMaterials =
    filterPhase === 'alle' ? materials : materials.filter((m) => m.phase === filterPhase);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold">
              <Layers className="w-3.5 h-3.5" />
              Modul 2 · Material-Studio & Aufgabengenerator
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Ausbildungsmaterial bereitstellen & Aufgaben erstellen
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Lade eigene Skripte, Betriebsanweisungen oder IHK-Unterlagen (PDF, TXT, Markdown) hoch
              oder nutze die vorkonfigurierten Module für alle 3 Ausbildungsphasen. Aus jedem Material
              werden sofort Prüf- und Lernaufgaben generiert – <strong>ohne direkte Lösungen</strong>.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 shrink-0">
            <Cpu className="w-4 h-4 text-[#0076BD]" />
            <span>
              Generator:{' '}
              <strong>
                {aiSettings.enabled && aiSettings.apiKey
                  ? `KI aktiv (${aiSettings.provider.toUpperCase()})`
                  : 'Integrierter Offline-Generator'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Upload / Paste Builder Card */}
      <form
        onSubmit={handleSaveMaterial}
        className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <PlusCircle className="w-4.5 h-4.5 text-[#0076BD]" />
            Eigenes Kunden- oder Ausbildungsmaterial hinzufügen
          </h2>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setInputTab('upload')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                inputTab === 'upload'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Datei hochladen (PDF / TXT / MD)
            </button>
            <button
              type="button"
              onClick={() => setInputTab('paste')}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                inputTab === 'paste'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Fachtext direkt einfügen
            </button>
          </div>
        </div>

        {/* File Dropzone or Textarea */}
        {inputTab === 'upload' ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-6 text-center transition cursor-pointer ${
              dragActive
                ? 'border-[#0076BD] bg-[#EBF5FC]'
                : 'border-slate-300 hover:border-[#0076BD]/60 bg-slate-50/70'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,.markdown,application/pdf,text/plain,text/markdown"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileSelected(file);
              }}
            />
            {busy ? (
              <div className="flex flex-col items-center gap-2 py-2">
                <Loader2 className="w-7 h-7 text-[#0076BD] animate-spin" />
                <p className="text-sm font-medium text-slate-700">
                  Dokument wird lokal im Browser ausgelesen…
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0076BD] shadow-xs">
                  <FileUp className="w-5 h-5" />
                </div>
                <div className="text-sm font-semibold text-slate-800">
                  {uploadedFileName
                    ? `Geladen: ${uploadedFileName} (klicken zum Wechseln)`
                    : 'PDF-, TXT- oder Markdown-Datei hierher ziehen oder auswählen'}
                </div>
                <p className="text-xs text-slate-500">
                  Verarbeitung erfolgt 100 % datenschutzfreundlich lokal im Browser – ideal für
                  interne Schulungsunterlagen.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Fachtext, Leitfaden oder Unterrichtsskript (mit Überschriften oder Schritten)
            </label>
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setSourceType('manual');
              }}
              placeholder={`Beispiel:\n1. Grundlagen der Qualitätssicherung\nSystematische Prüfungen decken Fehler frühzeitig auf...\n\n2. Ablauf einer Prüfung\n1. Prüfkriterien festlegen\n2. Stichprobe ziehen...`}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
            />
          </div>
        )}

        {/* Extracted Preview if uploaded */}
        {inputTab === 'upload' && rawText && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
              <span>Extrahierte Textvorschau (bearbeitbar)</span>
              <span className="tabular-nums text-slate-400">
                {rawText.length.toLocaleString('de-DE')} Zeichen
              </span>
            </div>
            <textarea
              rows={4}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0076BD]/25"
            />
          </div>
        )}

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Titel des Materials *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Kundenberatung & Reklamation"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Kompetenzbereich / Thema
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="z. B. Kundenservice"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ausbildungsphase
            </label>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value as TrainingPhase)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
            >
              {PHASE_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PHASE_META[p].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Relevanz im Lernstadium
            </label>
            <select
              value={relevance}
              onChange={(e) => setRelevance(e.target.value as RelevanceLevel)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0076BD]/30 focus:border-[#0076BD]"
            >
              <option value="kritisch">Kritisch (Pflichtbasis)</option>
              <option value="wichtig">Wichtig (Regelwissen)</option>
              <option value="vertiefend">Vertiefend (Forder-Niveau)</option>
            </select>
          </div>
        </div>

        {/* Footer controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoGenerateTasks}
              onChange={(e) => setAutoGenerateTasks(e.target.checked)}
              className="rounded border-slate-300 text-[#0076BD] focus:ring-[#0076BD]"
            />
            <span>
              Automatisch abwechslungsreiche Wissensaufgaben erstellen{' '}
              <span className="text-slate-400">(inkl. Vester-Lernimpulsen, ohne Lösungen)</span>
            </span>
          </label>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-sm font-semibold shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Material speichern & Aufgaben erstellen
          </button>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}
      </form>

      {/* Material Library */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Bereitgestellte Lernmaterialien ({filteredMaterials.length})
            </h2>
            <p className="text-xs text-slate-500">
              Nach Ausbildungsphasen gegliedert · Jedes Material speist Wissens-Detektiv und
              Lernbegleiter
            </p>
          </div>
          <div className="inline-flex flex-wrap gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            {(['alle', ...PHASE_ORDER] as const).map((p) => (
              <button
                key={p}
                onClick={() => setFilterPhase(p)}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                  filterPhase === p
                    ? 'bg-[#0076BD] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p === 'alle' ? 'Alle Phasen' : PHASE_META[p].shortLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredMaterials.map((mat) => {
            const matTasks = tasks.filter((t) => t.materialId === mat.id);
            const isExpanded = expandedMatId === mat.id;
            const rel = RELEVANCE_BADGE[mat.relevance];

            return (
              <div
                key={mat.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs transition hover:border-slate-300"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EBF5FC] text-[#0076BD] text-[11px] font-bold">
                        {PHASE_META[mat.phase].label}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${rel.classes}`}
                      >
                        {rel.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
                        {mat.sourceType === 'demo'
                          ? 'Demo-Curriculum'
                          : mat.fileName
                            ? `Datei: ${mat.fileName}`
                            : 'Eigenes Material'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{mat.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{mat.summary}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {mat.keyTerms.slice(0, 6).map((term) => (
                        <span
                          key={term}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          #{term}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0 lg:w-56">
                    <button
                      onClick={() => onJumpToDetective(mat.phase, mat.topic)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Wissen prüfen ({matTasks.length} Aufgaben)
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => void handleGenerateMoreTasks(mat)}
                      disabled={generatingMatId === mat.id}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer disabled:opacity-60"
                    >
                      {generatingMatId === mat.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#0076BD]" />
                      )}
                      Weitere Aufgaben generieren
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setExpandedMatId(isExpanded ? null : mat.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {isExpanded ? 'Schließen' : 'Material & Aufgaben'}
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {mat.sourceType !== 'demo' && (
                        <button
                          onClick={() => onDeleteMaterial(mat.id)}
                          title="Eigenes Material entfernen"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Material Text + Associated Tasks (STRICTLY NO SOLUTIONS) */}
                {isExpanded && (
                  <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
                        <FileText className="w-4 h-4 text-[#0076BD]" />
                        Bereitgestellter Lerninhalt (Nachschlagebasis)
                      </div>
                      <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                        {mat.sections.map((sec, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5"
                          >
                            <div className="text-xs font-bold text-slate-900 mb-1">
                              {sec.heading}
                            </div>
                            <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                              {sec.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                          Erstellte Aufgaben ({matTasks.length})
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3" />
                          Keine direkten Lösungen
                        </span>
                      </div>
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {matTasks.map((t) => (
                          <div
                            key={t.id}
                            className="p-3 rounded-xl border border-slate-200/80 bg-white space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-slate-900">{t.title}</span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold shrink-0">
                                {FORMAT_LABELS[t.format]}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 line-clamp-2">{t.question}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
