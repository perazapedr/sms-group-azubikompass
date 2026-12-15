import { PHASE_META, VESTER_TYPES } from '../data/vesterModel';
import { computeOverallReadiness } from './diagnostics';
import { AzubiProfile, PhaseSummary, TopicDiagnostic } from '../types';

export function downloadSvgString(svgMarkup: string, fileName: string): void {
  const safeName = fileName.endsWith('.svg') ? fileName : `${fileName}.svg`;
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, safeName);
}

export async function downloadPngFromSvg(
  svgMarkup: string,
  fileName: string,
  options: { scale?: number; transparentBg?: boolean } = {}
): Promise<void> {
  const scale = options.scale ?? 2;
  const safeName = fileName.endsWith('.png') ? fileName : `${fileName}.png`;

  const parser = new DOMParser();
  const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
  const svgEl = doc.documentElement;
  const widthAttr = Number(svgEl.getAttribute('width')) || 820;
  const heightAttr = Number(svgEl.getAttribute('height')) || 460;

  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('SVG konnte nicht in PNG konvertiert werden.'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(widthAttr * scale);
    canvas.height = Math.round(heightAttr * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas-Kontext nicht verfügbar.');

    if (!options.transparentBg) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, widthAttr, heightAttr);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('PNG-Blob konnte nicht erzeugt werden.'));
      }, 'image/png');
    });

    triggerBlobDownload(pngBlob, safeName);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function buildInterfaceJsonPayload(
  profile: AzubiProfile,
  phaseSummaries: PhaseSummary[],
  diagnostics: TopicDiagnostic[]
) {
  const overall = computeOverallReadiness(phaseSummaries);
  const lp = profile.learningProfile;

  // Strikte Regel: Export enthält ausschließlich Kompetenz-, Lerntyp- und Lückendaten — KEINE Aufgabenlösungen!
  return {
    schemaVersion: 'azubikompass.report.v1',
    generatedAt: new Date().toISOString(),
    pedagogicalPolicy: 'socratic_no_direct_solutions',
    apprentice: {
      id: profile.id,
      name: profile.name,
      profession: profile.profession,
      organization: profile.organization,
      currentTrainingPhase: profile.currentPhase,
      currentTrainingPhaseLabel: PHASE_META[profile.currentPhase].label,
      startYear: profile.startYear,
    },
    vesterLearningProfile: {
      completed: lp.completed,
      primaryType: lp.primaryType,
      primaryTypeLabel: VESTER_TYPES[lp.primaryType].name,
      secondaryType: lp.secondaryType,
      secondaryTypeLabel: VESTER_TYPES[lp.secondaryType].name,
      isMixedType: lp.isMixedType,
      strengthsPercent: lp.strengths,
      relativeSharesPercent: lp.shares,
    },
    overallReadiness: overall,
    trainingPhases: phaseSummaries.map((p) => ({
      phase: p.phase,
      label: p.label,
      scorePercent: p.scorePercent,
      targetPercent: p.targetPercent,
      attemptedTasks: p.attemptedTasks,
      totalTasks: p.totalTasks,
      masteredTasks: p.masteredTasks,
      detectedGaps: p.gapCount,
    })),
    knowledgeDetectiveTopics: diagnostics.map((d) => ({
      topic: d.topic,
      phase: d.phase,
      relevance: d.relevance,
      relevantForCurrentStage: d.relevantForCurrentStage,
      masteryPercent: d.masteryPercent,
      status: d.status,
      recommendedAction: d.mode,
    })),
  };
}

export function downloadJsonReport(payload: unknown, fileName: string): void {
  const safeName = fileName.endsWith('.json') ? fileName : `${fileName}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerBlobDownload(blob, safeName);
}

export function downloadCsvReport(
  profile: AzubiProfile,
  diagnostics: TopicDiagnostic[],
  fileName: string
): void {
  const safeName = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  const header = [
    'Azubi',
    'Beruf',
    'AktuellePhase',
    'Hauptlerntyp',
    'Thema',
    'ThemenPhase',
    'Relevanz',
    'ImAktuellenStadiumRelevant',
    'WissenssicherheitProzent',
    'Status',
    'EmpfohlenerImpuls',
  ];

  const rows = diagnostics.map((d) => [
    profile.name,
    profile.profession,
    PHASE_META[profile.currentPhase].label,
    VESTER_TYPES[profile.learningProfile.primaryType].name,
    d.topic,
    PHASE_META[d.phase].label,
    d.relevance,
    d.relevantForCurrentStage ? 'Ja' : 'Nein',
    String(d.masteryPercent),
    d.status,
    d.mode,
  ]);

  const csvLines = [header, ...rows]
    .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');

  // UTF-8 BOM für saubere Umlaute in Excel
  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8' });
  triggerBlobDownload(blob, safeName);
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugifyFilename(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'azubi'
  );
}
