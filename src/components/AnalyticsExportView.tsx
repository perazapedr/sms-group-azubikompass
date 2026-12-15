import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  Code2,
  Copy,
  Download,
  FileImage,
  FileJson,
  FileSpreadsheet,
  FileType,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  generateExecutiveReportSvg,
  generateKnowledgeGapsSvg,
  generatePhaseProgressSvg,
  generateVesterRadarSvg,
} from '../lib/chartSvgGenerators';
import { computePhaseSummaries, computeTopicDiagnostics } from '../lib/diagnostics';
import {
  buildInterfaceJsonPayload,
  downloadCsvReport,
  downloadJsonReport,
  downloadPngFromSvg,
  downloadSvgString,
  slugifyFilename,
} from '../lib/exportUtils';
import { AzubiProfile, LearningMaterial, LearningTask } from '../types';

interface AnalyticsExportViewProps {
  profile: AzubiProfile;
  materials: LearningMaterial[];
  tasks: LearningTask[];
}

type ChartKey = 'executive' | 'vester' | 'phases' | 'gaps';

export const AnalyticsExportView: React.FC<AnalyticsExportViewProps> = ({
  profile,
  materials,
  tasks,
}) => {
  const [transparentBg, setTransparentBg] = useState(false);
  const [pngScale, setPngScale] = useState<2 | 3>(2);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [showJsonPreview, setShowJsonPreview] = useState(false);

  const phaseSummaries = useMemo(
    () => computePhaseSummaries(profile, tasks),
    [profile, tasks]
  );

  const diagnostics = useMemo(
    () => computeTopicDiagnostics(profile, materials, tasks),
    [profile, materials, tasks]
  );

  const svgs = useMemo(
    () => ({
      executive: generateExecutiveReportSvg(
        profile,
        phaseSummaries,
        diagnostics,
        transparentBg
      ),
      vester: generateVesterRadarSvg(profile, transparentBg),
      phases: generatePhaseProgressSvg(profile, phaseSummaries, transparentBg),
      gaps: generateKnowledgeGapsSvg(profile, diagnostics, transparentBg),
    }),
    [profile, phaseSummaries, diagnostics, transparentBg]
  );

  const jsonPayload = useMemo(
    () => buildInterfaceJsonPayload(profile, phaseSummaries, diagnostics),
    [profile, phaseSummaries, diagnostics]
  );

  const slug = slugifyFilename(profile.name);

  const charts: {
    key: ChartKey;
    title: string;
    subtitle: string;
    dimensions: string;
    useCases: string;
    fileBase: string;
  }[] = [
    {
      key: 'executive',
      title: 'Gesamt-Auswertungsbogen (Executive Infographic)',
      subtitle:
        'Alle Kennzahlen, Vester-Radar, 3-Phasen-Verlauf, Top-Wissenslücken und Förder-/Forder-Impulse in einer einzigen Grafik.',
      dimensions: '1200 × 820 px (Vektor / 2x PNG)',
      useCases: 'Ideal für Ausbildergespräche, Management-Berichte, LMS-Dashboard & Präsentationen',
      fileBase: `azubikompass-${slug}-gesamtauswertung`,
    },
    {
      key: 'vester',
      title: 'Lerntypen-Profil (4 Lerntypen nach Vester)',
      subtitle:
        '4-Kanal-Netzdiagramm mit exakten Ausprägungen, relativen Anteilen und individueller Langzeit-Merkstrategie.',
      dimensions: '820 × 470 px',
      useCases: 'Ideal für Onboarding-Dokumentation, Azubi-Profilkarten & Intranet-Profile',
      fileBase: `azubikompass-${slug}-lerntyp-vester`,
    },
    {
      key: 'phases',
      title: 'Wissensstand-Verlauf (Vor · Während · Ende)',
      subtitle:
        'Entwicklungskurve und Soll-Ist-Vergleich über alle drei Ausbildungsstadien hinweg.',
      dimensions: '820 × 480 px',
      useCases: 'Ideal für Halbjahresgespräche, Ausbildungsnachweis & IHK-Prüfungsvorbereitung',
      fileBase: `azubikompass-${slug}-phasenverlauf`,
    },
    {
      key: 'gaps',
      title: 'Wissens-Detektiv: Kompetenz- & Wissenslücken-Matrix',
      subtitle:
        'Themenbezogene Sicherheitswerte sortiert nach Relevanz im aktuellen Lernstadium mit Förder-/Forder-Status.',
      dimensions: '880 px Breite (dynamisch)',
      useCases: 'Ideal für individuelle Förderpläne, Abteilungswechsel & HR-Schnittstellen',
      fileBase: `azubikompass-${slug}-wissensluecken-matrix`,
    },
  ];

  const handleDownloadSvg = (key: ChartKey, fileBase: string) => {
    downloadSvgString(svgs[key], `${fileBase}.svg`);
    setExportStatus(`SVG „${fileBase}.svg“ heruntergeladen.`);
  };

  const handleDownloadPng = async (key: ChartKey, fileBase: string) => {
    try {
      await downloadPngFromSvg(svgs[key], `${fileBase}.png`, {
        scale: pngScale,
        transparentBg,
      });
      setExportStatus(`PNG (${pngScale}x Retina) „${fileBase}.png“ heruntergeladen.`);
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : 'PNG-Export fehlgeschlagen.'
      );
    }
  };

  const handleCopySvg = async (key: ChartKey) => {
    try {
      await navigator.clipboard.writeText(svgs[key]);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setExportStatus('Zwischenablage nicht erreichbar – bitte stattdessen als SVG herunterladen.');
    }
  };

  const handleDownloadAllSvgs = () => {
    charts.forEach((c, idx) => {
      setTimeout(() => {
        downloadSvgString(svgs[c.key], `${c.fileBase}.svg`);
      }, idx * 250);
    });
    setExportStatus('Alle 4 eigenständigen SVG-Grafiken wurden zum Download gestartet.');
  };

  return (
    <div className="space-y-6">
      {/* Header & Global Export Settings */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EBF5FC] text-[#0076BD] text-xs font-semibold">
              <BarChart3 className="w-3.5 h-3.5" />
              Modul 5 · Grafische Auswertungen & Schnittstellen-Export
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Integrierbare SVG- & PNG-Auswertungen für externe Schnittstellen
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Alle Grafiken werden als 100 % eigenständige, standardkonforme Vektorgrafiken (
              <strong>.svg</strong>) sowie hochauflösende Rastergrafiken (<strong>.png</strong>)
              erzeugt – ohne externe CSS-Abhängigkeiten, sofort integrierbar in PowerPoint, Word,
              LMS, HR-Systeme, Confluence oder Web-Portale.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadAllSvgs}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Alle 4 Grafiken (.svg)
            </button>
          </div>
        </div>

        {/* Export Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 text-slate-700 font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={transparentBg}
                onChange={(e) => setTransparentBg(e.target.checked)}
                className="rounded border-slate-300 text-[#0076BD] focus:ring-[#0076BD]"
              />
              Transparenter Hintergrund (für farbige Folien/Portale)
            </label>

            <div className="inline-flex items-center gap-2">
              <span className="text-slate-500 font-medium">PNG-Auflösung:</span>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 font-semibold">
                {([2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPngScale(s)}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                      pngScale === s
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s}x Retina
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bonus Structured Data Export for Interfaces */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                downloadJsonReport(jsonPayload, `azubikompass-${slug}-daten.json`);
                setExportStatus('Strukturierte Schnittstellendaten (.json) heruntergeladen.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-[#0076BD]" />
              JSON-Schnittstelle
            </button>
            <button
              type="button"
              onClick={() => {
                downloadCsvReport(profile, diagnostics, `azubikompass-${slug}-daten.csv`);
                setExportStatus('Excel-/BI-kompatible CSV-Datei (.csv) heruntergeladen.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              CSV (Excel/HR)
            </button>
            <button
              type="button"
              onClick={() => setShowJsonPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              {showJsonPreview ? 'Schema ausblenden' : 'API-Schema anzeigen'}
            </button>
          </div>
        </div>

        {exportStatus && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-emerald-800 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {exportStatus}
            </span>
            <button
              onClick={() => setExportStatus(null)}
              className="text-emerald-700 hover:underline cursor-pointer"
            >
              OK
            </button>
          </div>
        )}

        {showJsonPreview && (
          <div className="rounded-xl bg-slate-900 text-slate-100 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono">azubikompass.report.v1 (ohne Aufgabenlösungen)</span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(JSON.stringify(jsonPayload, null, 2));
                  setCopiedKey('json');
                  setTimeout(() => setCopiedKey(null), 2000);
                }}
                className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
              >
                {copiedKey === 'json' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'json' ? 'Kopiert' : 'JSON kopieren'}
              </button>
            </div>
            <pre className="text-[11px] font-mono overflow-x-auto max-h-64 leading-relaxed">
              {JSON.stringify(jsonPayload, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* 4 Live Exportable Graphics Cards */}
      <div className="space-y-6">
        {charts.map((chart) => (
          <div
            key={chart.key}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
          >
            {/* Card Header */}
            <div className="p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">{chart.title}</h2>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                    {chart.dimensions}
                  </span>
                </div>
                <p className="text-xs text-slate-600">{chart.subtitle}</p>
                <p className="text-[11px] text-[#0076BD] font-medium flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  {chart.useCases}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownloadSvg(chart.key, chart.fileBase)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0076BD] hover:bg-[#005F99] text-white text-xs font-semibold transition cursor-pointer"
                >
                  <FileType className="w-3.5 h-3.5" />
                  SVG herunterladen
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadPng(chart.key, chart.fileBase)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition cursor-pointer"
                >
                  <FileImage className="w-3.5 h-3.5 text-[#0076BD]" />
                  PNG ({pngScale}x)
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopySvg(chart.key)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
                  title="Standalone SVG-Code für HTML/CMS/Schnittstellen kopieren"
                >
                  {copiedKey === chart.key ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Kopiert
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      SVG-Code
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* WYSIWYG Live SVG Preview */}
            <div
              className={`p-5 flex justify-center overflow-x-auto ${
                transparentBg
                  ? 'bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:14px_14px] bg-slate-50'
                  : 'bg-slate-50/60'
              }`}
            >
              <div
                className="w-full max-w-[960px] [&>svg]:w-full [&>svg]:h-auto [&>svg]:block [&>svg]:drop-shadow-xs"
                dangerouslySetInnerHTML={{ __html: svgs[chart.key] }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
