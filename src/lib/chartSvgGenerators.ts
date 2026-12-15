import { LEARNING_TYPE_ORDER, PHASE_META, VESTER_TYPES } from '../data/vesterModel';
import { computeOverallReadiness } from './diagnostics';
import { AzubiProfile, PhaseSummary, TopicDiagnostic } from '../types';

const FONT_STACK = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function escXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 1).trim() + '…';
}

function formatGermanDate(): string {
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());
}

/**
 * 1. Standalone SVG: 4-Lerntypen-Profil nach Vester (Radar + Balkenverteilung)
 */
export function generateVesterRadarSvg(
  profile: AzubiProfile,
  transparentBg = false
): string {
  const W = 820;
  const H = 470;
  const lp = profile.learningProfile;
  const primary = VESTER_TYPES[lp.primaryType];
  const secondary = VESTER_TYPES[lp.secondaryType];

  const cx = 215;
  const cy = 286;
  const maxR = 104;

  // Axes: Top = Visuell, Right = Auditiv, Bottom = Haptisch, Left = Kommunikativ
  const axes = [
    { type: 'visuell' as const, angle: -Math.PI / 2, labelX: cx, labelY: cy - maxR - 26, anchor: 'middle' },
    { type: 'auditiv' as const, angle: 0, labelX: cx + maxR + 14, labelY: cy - 2, anchor: 'start' },
    { type: 'haptisch' as const, angle: Math.PI / 2, labelX: cx, labelY: cy + maxR + 22, anchor: 'middle' },
    { type: 'kommunikativ' as const, angle: Math.PI, labelX: cx - maxR - 14, labelY: cy - 2, anchor: 'end' },
  ];

  const gridRings = [25, 50, 75, 100]
    .map((pct) => {
      const r = (pct / 100) * maxR;
      const pts = axes
        .map((a) => `${(cx + Math.cos(a.angle) * r).toFixed(1)},${(cy + Math.sin(a.angle) * r).toFixed(1)}`)
        .join(' ');
      return `
        <polygon points="${pts}" fill="none" stroke="#CBD5E1" stroke-width="${pct === 100 ? 1.5 : 1}" stroke-dasharray="${pct === 100 ? '' : '3 3'}" />
        <text x="${cx + 4}" y="${(cy - r + 12).toFixed(1)}" font-size="10" fill="#94A3B8" font-family="${FONT_STACK}">${pct}%</text>
      `;
    })
    .join('');

  const axisLines = axes
    .map((a) => {
      const x2 = cx + Math.cos(a.angle) * maxR;
      const y2 = cy + Math.sin(a.angle) * maxR;
      const meta = VESTER_TYPES[a.type];
      const val = lp.strengths[a.type];
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#CBD5E1" stroke-width="1.2" />
        <text x="${a.labelX.toFixed(1)}" y="${a.labelY.toFixed(1)}" text-anchor="${a.anchor}" font-size="12" font-weight="700" fill="${meta.color}" font-family="${FONT_STACK}">${escXml(meta.shortName.split(' / ')[0])}</text>
        <text x="${a.labelX.toFixed(1)}" y="${(a.labelY + 14).toFixed(1)}" text-anchor="${a.anchor}" font-size="11" font-weight="600" fill="#475569" font-family="${FONT_STACK}">${val}%</text>
      `;
    })
    .join('');

  const dataCoords = axes.map((a) => {
    const val = Math.max(8, lp.strengths[a.type]);
    const r = (val / 100) * maxR;
    return {
      x: cx + Math.cos(a.angle) * r,
      y: cy + Math.sin(a.angle) * r,
      color: VESTER_TYPES[a.type].color,
    };
  });

  const polygonPoints = dataCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dataDots = dataCoords
    .map(
      (p) =>
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="${p.color}" stroke="#FFFFFF" stroke-width="2" />`
    )
    .join('');

  // Right Panel Bars
  const rightX = 430;
  const barW = 330;
  const bars = LEARNING_TYPE_ORDER.map((type, idx) => {
    const meta = VESTER_TYPES[type];
    const y = 152 + idx * 58;
    const strength = lp.strengths[type];
    const share = lp.shares[type];
    const fillW = Math.round((strength / 100) * barW);
    return `
      <text x="${rightX}" y="${y}" font-size="13" font-weight="700" fill="#0F172A" font-family="${FONT_STACK}">${escXml(meta.name)}</text>
      <text x="${rightX + barW}" y="${y}" text-anchor="end" font-size="12" font-weight="700" fill="${meta.color}" font-family="${FONT_STACK}">${strength}% <tspan fill="#64748B" font-weight="500">(${share}% Anteil)</tspan></text>
      <rect x="${rightX}" y="${y + 10}" width="${barW}" height="12" rx="6" fill="#E2E8F0" />
      <rect x="${rightX}" y="${y + 10}" width="${Math.max(6, fillW)}" height="12" rx="6" fill="${meta.color}" />
    `;
  }).join('');

  const typeHeadline = lp.completed
    ? lp.isMixedType
      ? `${primary.shortName}-${secondary.shortName.split(' / ')[0]}er Mischtyp`
      : primary.name
    : 'Diagnose noch nicht abgeschlossen';

  const bgRect = transparentBg
    ? ''
    : `<rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Lerntypen-Profil nach Vester für ${escXml(profile.name)}">
  ${bgRect}
  <!-- Header Band -->
  <rect x="24" y="22" width="${W - 48}" height="74" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />
  <rect x="24" y="22" width="6" height="74" rx="3" fill="#0076BD" />
  <text x="44" y="50" font-size="18" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">Lerntypen-Profil nach Frederic Vester</text>
  <text x="44" y="74" font-size="11.5" fill="#475569" font-family="${FONT_STACK}">Azubi: ${escXml(truncate(profile.name, 26))} · ${escXml(truncate(profile.profession, 26))} · ${formatGermanDate()}</text>
  <rect x="${W - 246}" y="38" width="206" height="40" rx="10" fill="${primary.softBg}" stroke="${primary.borderColor}" stroke-width="1.2" />
  <text x="${W - 143}" y="54" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">ERMITTELTER LERNTYP</text>
  <text x="${W - 143}" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="${primary.color}" font-family="${FONT_STACK}">${escXml(truncate(typeHeadline, 26))}</text>

  <!-- Radar Chart -->
  <text x="${cx}" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#334155" font-family="${FONT_STACK}">4-Kanal-Ausprägung (0–100%)</text>
  ${gridRings}
  ${axisLines}
  <polygon points="${polygonPoints}" fill="#0076BD" fill-opacity="0.22" stroke="#0076BD" stroke-width="2.5" stroke-linejoin="round" />
  ${dataDots}

  <!-- Right Panel Breakdown -->
  <text x="${rightX}" y="126" font-size="12" font-weight="700" fill="#334155" font-family="${FONT_STACK}">Detailauswertung je Lernkanal</text>
  ${bars}

  <!-- Recommendation Box -->
  <rect x="${rightX}" y="380" width="${barW}" height="58" rx="12" fill="#EBF5FC" stroke="#B8DDF4" stroke-width="1" />
  <text x="${rightX + 14}" y="400" font-size="11" font-weight="700" fill="#005F99" font-family="${FONT_STACK}">Langzeit-Empfehlung (Lernbegleiter):</text>
  <text x="${rightX + 14}" y="418" font-size="11" fill="#1E293B" font-family="${FONT_STACK}">${escXml(truncate(primary.longTermStrategies[0], 56))}</text>
  <text x="${rightX + 14}" y="431" font-size="10" fill="#475569" font-family="${FONT_STACK}">Kombiniere Hauptkanal (${escXml(primary.shortName.split(' / ')[0])}) + Zweitkanal (${escXml(secondary.shortName.split(' / ')[0])}).</text>

  <text x="26" y="${H - 12}" font-size="10" fill="#94A3B8" font-family="${FONT_STACK}">AzubiKompass · Exportierbare Vektorgrafik (SVG/PNG)</text>
</svg>`;
}

/**
 * 2. Standalone SVG: Wissensstand-Verlauf über alle 3 Ausbildungsphasen (Vor · Während · Ende)
 */
export function generatePhaseProgressSvg(
  profile: AzubiProfile,
  phaseSummaries: PhaseSummary[],
  transparentBg = false
): string {
  const W = 820;
  const H = 480;
  const chartLeft = 86;
  const chartRight = W - 52;
  const chartTop = 152;
  const chartBottom = 348;
  const chartH = chartBottom - chartTop;
  const chartW = chartRight - chartLeft;

  const yTicks = [0, 25, 50, 75, 100]
    .map((pct) => {
      const y = chartBottom - (pct / 100) * chartH;
      return `
        <line x1="${chartLeft}" y1="${y.toFixed(1)}" x2="${chartRight}" y2="${y.toFixed(1)}" stroke="${pct === 0 ? '#94A3B8' : '#E2E8F0'}" stroke-width="${pct === 0 ? 1.5 : 1}" stroke-dasharray="${pct === 0 ? '' : '4 4'}" />
        <text x="${chartLeft - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="600" fill="#64748B" font-family="${FONT_STACK}">${pct}%</text>
      `;
    })
    .join('');

  const slotW = chartW / phaseSummaries.length;
  const barW = 112;

  const centers: { x: number; y: number; score: number }[] = [];

  const barsMarkup = phaseSummaries
    .map((ps, idx) => {
      const cx = chartLeft + slotW * idx + slotW / 2;
      const bx = cx - barW / 2;
      const barH = (ps.scorePercent / 100) * chartH;
      const by = chartBottom - barH;
      const targetY = chartBottom - (ps.targetPercent / 100) * chartH;
      const isCurrent = profile.currentPhase === ps.phase;

      centers.push({ x: cx, y: by, score: ps.scorePercent });

      const barColor =
        ps.attemptedTasks === 0
          ? '#CBD5E1'
          : ps.scorePercent >= ps.targetPercent
            ? '#009B6B'
            : ps.scorePercent >= 55
              ? '#0076BD'
              : '#D97706';

      return `
        ${
          isCurrent
            ? `<rect x="${(cx - slotW / 2 + 12).toFixed(1)}" y="${chartTop - 32}" width="${(slotW - 24).toFixed(1)}" height="${chartH + 104}" rx="14" fill="#EBF5FC" stroke="#B8DDF4" stroke-width="1.2" />
               <text x="${cx.toFixed(1)}" y="${chartTop - 15}" text-anchor="middle" font-size="10" font-weight="800" fill="#0076BD" font-family="${FONT_STACK}">AKTUELLES LERNSTADIUM</text>`
            : ''
        }
        <!-- Bar -->
        <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW}" height="${Math.max(4, barH).toFixed(1)}" rx="10" fill="${barColor}" />
        <!-- Target Marker -->
        <line x1="${(bx - 12).toFixed(1)}" y1="${targetY.toFixed(1)}" x2="${(bx + barW + 12).toFixed(1)}" y2="${targetY.toFixed(1)}" stroke="#0F172A" stroke-width="2" stroke-dasharray="5 3" />
        <text x="${(bx + barW + 16).toFixed(1)}" y="${(targetY + 4).toFixed(1)}" font-size="10" font-weight="700" fill="#334155" font-family="${FONT_STACK}">Ziel ${ps.targetPercent}%</text>
        <!-- Score Label -->
        <text x="${cx.toFixed(1)}" y="${(by - 14).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">${ps.attemptedTasks > 0 ? `${ps.scorePercent}%` : 'Offen'}</text>
        <!-- X Labels -->
        <text x="${cx.toFixed(1)}" y="${chartBottom + 24}" text-anchor="middle" font-size="13" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">${escXml(ps.label)}</text>
        <text x="${cx.toFixed(1)}" y="${chartBottom + 42}" text-anchor="middle" font-size="11" fill="#475569" font-family="${FONT_STACK}">${ps.attemptedTasks}/${ps.totalTasks} geprüft · ${ps.masteredTasks} sicher</text>
        <text x="${cx.toFixed(1)}" y="${chartBottom + 58}" text-anchor="middle" font-size="11" font-weight="700" fill="${ps.gapCount > 0 ? '#E2001A' : '#009B6B'}" font-family="${FONT_STACK}">${ps.gapCount > 0 ? `${ps.gapCount} Wissenslücke${ps.gapCount > 1 ? 'n' : ''}` : ps.attemptedTasks > 0 ? 'Keine Lücken' : 'Noch nicht gestartet'}</text>
      `;
    })
    .join('');

  const trendPoints = centers.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  const bgRect = transparentBg
    ? ''
    : `<rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Wissensstand-Entwicklung vor, während und zum Ende der Ausbildung">
  ${bgRect}
  <!-- Header -->
  <rect x="24" y="22" width="${W - 48}" height="70" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />
  <rect x="24" y="22" width="6" height="70" rx="3" fill="#0076BD" />
  <text x="44" y="49" font-size="18" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">Wissensstand-Entwicklung über alle 3 Ausbildungsphasen</text>
  <text x="44" y="72" font-size="12" fill="#475569" font-family="${FONT_STACK}">Azubi: ${escXml(truncate(profile.name, 36))} · Aktuelles Stadium: ${escXml(PHASE_META[profile.currentPhase].label)} · Stand ${formatGermanDate()}</text>

  ${yTicks}
  ${barsMarkup}

  <!-- Subtle Trend Connector -->
  <polyline points="${trendPoints}" fill="none" stroke="#0076BD" stroke-width="2" stroke-opacity="0.45" stroke-dasharray="6 4" />
  ${centers
    .map(
      (c) =>
        `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="#0076BD" stroke-width="2.5" />`
    )
    .join('')}

  <!-- Legend -->
  <g transform="translate(86, ${H - 22})">
    <rect x="0" y="-10" width="12" height="12" rx="3" fill="#009B6B" />
    <text x="18" y="0" font-size="11" fill="#475569" font-family="${FONT_STACK}">Ziel erreicht</text>
    <rect x="108" y="-10" width="12" height="12" rx="3" fill="#0076BD" />
    <text x="126" y="0" font-size="11" fill="#475569" font-family="${FONT_STACK}">Im Aufbau</text>
    <rect x="206" y="-10" width="12" height="12" rx="3" fill="#D97706" />
    <text x="224" y="0" font-size="11" fill="#475569" font-family="${FONT_STACK}">Förderbedarf</text>
    <line x1="322" y1="-4" x2="344" y2="-4" stroke="#0F172A" stroke-width="2" stroke-dasharray="4 2" />
    <text x="352" y="0" font-size="11" fill="#475569" font-family="${FONT_STACK}">Soll-Zielmarke je Phase</text>
  </g>
</svg>`;
}

/**
 * 3. Standalone SVG: Wissens-Detektiv Kompetenz- & Wissenslücken-Matrix
 */
export function generateKnowledgeGapsSvg(
  profile: AzubiProfile,
  diagnostics: TopicDiagnostic[],
  transparentBg = false
): string {
  const rows = diagnostics.slice(0, 10);
  const W = 880;
  const rowH = 44;
  const topOffset = 134;
  const H = Math.max(360, topOffset + rows.length * rowH + 54);

  const rowMarkup = rows
    .map((d, idx) => {
      const y = topOffset + idx * rowH;
      const barX = 365;
      const barW = 245;
      const fillW = Math.round((d.masteryPercent / 100) * barW);

      const statusMeta =
        d.status === 'luecke'
          ? { label: 'Wissenslücke', color: '#E2001A', bg: '#FEF2F2', border: '#FECACA' }
          : d.status === 'ausbaufaehig'
            ? { label: 'Ausbaufähig', color: '#D97706', bg: '#FFFBEB', border: '#FDE68A' }
            : d.status === 'sicher'
              ? { label: 'Sicher', color: '#009B6B', bg: '#ECFDF5', border: '#A7F3D0' }
              : { label: 'Noch offen', color: '#64748B', bg: '#F1F5F9', border: '#CBD5E1' };

      const modeLabel =
        d.mode === 'foerdern' ? 'Fördern' : d.mode === 'fordern' ? 'Fordern' : 'Prüfen';

      return `
        <rect x="24" y="${y}" width="${W - 48}" height="${rowH - 6}" rx="10" fill="${idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF'}" stroke="#E2E8F0" stroke-width="1" />
        <!-- Phase pill -->
        <rect x="34" y="${y + 9}" width="84" height="20" rx="6" fill="${d.relevantForCurrentStage ? '#EBF5FC' : '#F1F5F9'}" />
        <text x="76" y="${y + 23}" text-anchor="middle" font-size="10" font-weight="700" fill="${d.relevantForCurrentStage ? '#0076BD' : '#64748B'}" font-family="${FONT_STACK}">${escXml(PHASE_META[d.phase].shortLabel.replace(' Ausbildung', ''))}</text>
        <!-- Topic Name -->
        <text x="130" y="${y + 23}" font-size="12" font-weight="700" fill="#0F172A" font-family="${FONT_STACK}">${escXml(truncate(d.topic, 30))}</text>
        <!-- Mastery Bar -->
        <rect x="${barX}" y="${y + 13}" width="${barW}" height="12" rx="6" fill="#E2E8F0" />
        ${d.attemptedTasks > 0 ? `<rect x="${barX}" y="${y + 13}" width="${Math.max(8, fillW)}" height="12" rx="6" fill="${statusMeta.color}" />` : ''}
        <text x="${barX + barW + 12}" y="${y + 23}" font-size="12" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">${d.attemptedTasks > 0 ? `${d.masteryPercent}%` : '–'}</text>
        <!-- Status Pill -->
        <rect x="668" y="${y + 8}" width="98" height="22" rx="11" fill="${statusMeta.bg}" stroke="${statusMeta.border}" stroke-width="1" />
        <text x="717" y="${y + 23}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${statusMeta.color}" font-family="${FONT_STACK}">${statusMeta.label}</text>
        <!-- Action Pill -->
        <text x="${W - 38}" y="${y + 23}" text-anchor="end" font-size="11" font-weight="700" fill="#334155" font-family="${FONT_STACK}">${modeLabel}</text>
      `;
    })
    .join('');

  const bgRect = transparentBg
    ? ''
    : `<rect x="0" y="0" width="${W}" height="${H}" rx="18" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Wissens-Detektiv Kompetenz- und Lückenmatrix">
  ${bgRect}
  <!-- Header -->
  <rect x="24" y="22" width="${W - 48}" height="70" rx="14" fill="#F8FAFC" stroke="#E2E8F0" stroke-width="1" />
  <rect x="24" y="22" width="6" height="70" rx="3" fill="#E2001A" />
  <text x="44" y="49" font-size="18" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">Wissens-Detektiv: Kompetenz- &amp; Wissenslücken-Matrix</text>
  <text x="44" y="72" font-size="12" fill="#475569" font-family="${FONT_STACK}">Priorisiert nach Relevanz für „${escXml(PHASE_META[profile.currentPhase].label)}“ · Azubi: ${escXml(truncate(profile.name, 34))} · ${formatGermanDate()}</text>

  <!-- Column Headers -->
  <text x="38" y="120" font-size="10.5" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">PHASE</text>
  <text x="130" y="120" font-size="10.5" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">KOMPETENZBEREICH / MATERIALTHEMA</text>
  <text x="365" y="120" font-size="10.5" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">WISSENSSICHERHEIT</text>
  <text x="676" y="120" font-size="10.5" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">BEFUND</text>
  <text x="${W - 38}" y="120" text-anchor="end" font-size="10.5" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">IMPULS</text>

  ${rowMarkup}

  <text x="26" y="${H - 16}" font-size="10" fill="#94A3B8" font-family="${FONT_STACK}">AzubiKompass · Sokratische Auswertung ohne Aufgabenlösungen · Integrierbar in LMS, HR &amp; Berichte</text>
</svg>`;
}

/**
 * 4. Standalone SVG: Executive Summary Infographic (Kompakter Gesamt-Auswertungsbogen 1200×820)
 */
export function generateExecutiveReportSvg(
  profile: AzubiProfile,
  phaseSummaries: PhaseSummary[],
  diagnostics: TopicDiagnostic[],
  transparentBg = false
): string {
  const W = 1200;
  const H = 820;
  const lp = profile.learningProfile;
  const primary = VESTER_TYPES[lp.primaryType];
  const secondary = VESTER_TYPES[lp.secondaryType];
  const overall = computeOverallReadiness(phaseSummaries);

  const topGaps = diagnostics.filter((d) => d.status === 'luecke' || d.status === 'ausbaufaehig').slice(0, 4);
  const topStrengths = diagnostics.filter((d) => d.status === 'sicher').slice(0, 3);

  // Mini Radar coordinates (left middle card)
  const rcx = 204;
  const rcy = 396;
  const rMax = 68;
  const radarAxes = [
    { type: 'visuell' as const, angle: -Math.PI / 2, lx: rcx, ly: rcy - rMax - 24, anchor: 'middle' },
    { type: 'auditiv' as const, angle: 0, lx: rcx + rMax + 10, ly: rcy - 2, anchor: 'start' },
    { type: 'haptisch' as const, angle: Math.PI / 2, lx: rcx, ly: rcy + rMax + 18, anchor: 'middle' },
    { type: 'kommunikativ' as const, angle: Math.PI, lx: rcx - rMax - 10, ly: rcy - 2, anchor: 'end' },
  ];

  const miniRings = [50, 100]
    .map((pct) => {
      const r = (pct / 100) * rMax;
      const pts = radarAxes
        .map((a) => `${(rcx + Math.cos(a.angle) * r).toFixed(1)},${(rcy + Math.sin(a.angle) * r).toFixed(1)}`)
        .join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#CBD5E1" stroke-width="1" />`;
    })
    .join('');

  const miniPoly = radarAxes
    .map((a) => {
      const r = (Math.max(10, lp.strengths[a.type]) / 100) * rMax;
      return `${(rcx + Math.cos(a.angle) * r).toFixed(1)},${(rcy + Math.sin(a.angle) * r).toFixed(1)}`;
    })
    .join(' ');

  const miniLabels = radarAxes
    .map((a) => {
      const m = VESTER_TYPES[a.type];
      return `<text x="${a.lx.toFixed(1)}" y="${a.ly.toFixed(1)}" text-anchor="${a.anchor}" font-size="11" font-weight="700" fill="${m.color}" font-family="${FONT_STACK}">${escXml(m.shortName.split(' / ')[0])}</text><text x="${a.lx.toFixed(1)}" y="${(a.ly + 14).toFixed(1)}" text-anchor="${a.anchor}" font-size="10.5" font-weight="700" fill="#475569" font-family="${FONT_STACK}">${lp.strengths[a.type]}%</text>`;
    })
    .join('');

  // Phase Bars (right middle card)
  const phaseBars = phaseSummaries
    .map((ps, idx) => {
      const x = 635 + idx * 172;
      const maxBarH = 148;
      const barH = Math.round((ps.scorePercent / 100) * maxBarH);
      const y = 456 - barH;
      const targetY = 456 - Math.round((ps.targetPercent / 100) * maxBarH);
      const color =
        ps.attemptedTasks === 0
          ? '#CBD5E1'
          : ps.scorePercent >= ps.targetPercent
            ? '#009B6B'
            : ps.scorePercent >= 55
              ? '#0076BD'
              : '#D97706';

      return `
        <rect x="${x}" y="${y}" width="84" height="${Math.max(5, barH)}" rx="8" fill="${color}" />
        <line x1="${x - 8}" y1="${targetY}" x2="${x + 92}" y2="${targetY}" stroke="#0F172A" stroke-width="1.8" stroke-dasharray="4 3" />
        <text x="${x + 42}" y="${y - 8}" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">${ps.attemptedTasks > 0 ? `${ps.scorePercent}%` : '–'}</text>
        <text x="${x + 42}" y="478" text-anchor="middle" font-size="12" font-weight="700" fill="#0F172A" font-family="${FONT_STACK}">${escXml(ps.shortLabel)}</text>
        <text x="${x + 42}" y="495" text-anchor="middle" font-size="10.5" fill="${ps.gapCount > 0 ? '#E2001A' : '#009B6B'}" font-family="${FONT_STACK}">${ps.gapCount > 0 ? `${ps.gapCount} Lücke${ps.gapCount > 1 ? 'n' : ''}` : 'Im Plan'}</text>
      `;
    })
    .join('');

  // Bottom Left: Gaps & Förderung
  const gapsList =
    topGaps.length > 0
      ? topGaps
          .map((g, i) => {
            const y = 602 + i * 42;
            return `
              <rect x="46" y="${y}" width="530" height="34" rx="8" fill="${g.status === 'luecke' ? '#FEF2F2' : '#FFFBEB'}" stroke="${g.status === 'luecke' ? '#FECACA' : '#FDE68A'}" stroke-width="1" />
              <text x="60" y="${y + 21}" font-size="12" font-weight="700" fill="#0F172A" font-family="${FONT_STACK}">${escXml(truncate(g.topic, 34))}</text>
              <text x="415" y="${y + 21}" text-anchor="end" font-size="11" font-weight="600" fill="#475569" font-family="${FONT_STACK}">${escXml(PHASE_META[g.phase].shortLabel)}</text>
              <text x="562" y="${y + 21}" text-anchor="end" font-size="11.5" font-weight="800" fill="${g.status === 'luecke' ? '#E2001A' : '#D97706'}" font-family="${FONT_STACK}">${g.masteryPercent}% · Fördern</text>
            `;
          })
          .join('')
      : `<text x="48" y="625" font-size="12" fill="#009B6B" font-weight="600" font-family="${FONT_STACK}">Aktuell keine akuten Wissenslücken im geprüften Bestand.</text>`;

  // Bottom Right: Strengths & Lernbegleiter Empfehlung
  const strengthsList =
    topStrengths.length > 0
      ? topStrengths
          .map((s, i) => {
            const y = 602 + i * 32;
            return `
              <circle cx="640" cy="${y + 11}" r="5" fill="#009B6B" />
              <text x="654" y="${y + 15}" font-size="12" font-weight="700" fill="#0F172A" font-family="${FONT_STACK}">${escXml(truncate(s.topic, 36))} <tspan fill="#009B6B" font-weight="700">(${s.masteryPercent}% · Forder-Challenge)</tspan></text>
            `;
          })
          .join('')
      : `<text x="634" y="618" font-size="12" fill="#64748B" font-family="${FONT_STACK}">Weitere Checks durchführen, um Stärken für Forder-Challenges freizuschalten.</text>`;

  const bgRect = transparentBg
    ? ''
    : `<rect x="0" y="0" width="${W}" height="${H}" rx="20" fill="#F8F9FB" stroke="#E2E8F0" stroke-width="1.5" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="AzubiKompass Gesamtauswertung für ${escXml(profile.name)}">
  ${bgRect}

  <!-- Top Brand Header — SMS group Corporate Design -->
  <rect x="28" y="24" width="${W - 56}" height="88" rx="12" fill="#0B1F33" />
  <rect x="28" y="24" width="8" height="88" rx="4" fill="#0076BD" />
  <rect x="28" y="108" width="${W - 56}" height="4" rx="2" fill="#009B6B" />
  <text x="54" y="60" font-size="23" font-weight="800" fill="#FFFFFF" font-family="${FONT_STACK}">SMS group · AzubiKompass Gesamtauswertung</text>
  <text x="54" y="86" font-size="13" fill="#CBE6F9" font-family="${FONT_STACK}">${escXml(truncate(profile.name, 36))} · ${escXml(truncate(profile.profession, 44))} · ${escXml(truncate(profile.organization, 32))}</text>
  <rect x="${W - 230}" y="44" width="176" height="46" rx="10" fill="#FFFFFF" fill-opacity="0.14" />
  <text x="${W - 142}" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#CBE6F9" font-family="${FONT_STACK}">ERSTELLT AM</text>
  <text x="${W - 142}" y="81" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF" font-family="${FONT_STACK}">${formatGermanDate()}</text>

  <!-- 4 KPI Cards -->
  <g transform="translate(28, 130)">
    <rect x="0" y="0" width="272" height="84" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
    <text x="18" y="28" font-size="11" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">GESAMT-WISSENSSTAND</text>
    <text x="18" y="64" font-size="28" font-weight="800" fill="#0076BD" font-family="${FONT_STACK}">${overall.overallPercent}%</text>
    <text x="108" y="61" font-size="11.5" fill="#475569" font-family="${FONT_STACK}">${overall.totalAttempted}/${overall.totalTasks} geprüft</text>

    <rect x="290" y="0" width="272" height="84" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
    <text x="308" y="28" font-size="11" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">HAUPTLERNTYP (VESTER)</text>
    <text x="308" y="58" font-size="20" font-weight="800" fill="${primary.color}" font-family="${FONT_STACK}">${escXml(primary.shortName.split(' / ')[0])}</text>
    <text x="308" y="75" font-size="11" fill="#475569" font-family="${FONT_STACK}">Zweitkanal: ${escXml(secondary.shortName.split(' / ')[0])} (${lp.strengths[secondary.id]}%)</text>

    <rect x="580" y="0" width="272" height="84" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
    <text x="598" y="28" font-size="11" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">AKTUELLES LERNSTADIUM</text>
    <text x="598" y="58" font-size="18" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">${escXml(PHASE_META[profile.currentPhase].label)}</text>
    <text x="598" y="75" font-size="11" fill="#475569" font-family="${FONT_STACK}">Zielmarke: ${PHASE_META[profile.currentPhase].targetPercent}%</text>

    <rect x="870" y="0" width="274" height="84" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
    <text x="888" y="28" font-size="11" font-weight="700" fill="#64748B" font-family="${FONT_STACK}">WISSENSLÜCKEN (DETEKTIV)</text>
    <text x="888" y="64" font-size="28" font-weight="800" fill="${overall.totalGaps > 0 ? '#E2001A' : '#009B6B'}" font-family="${FONT_STACK}">${overall.totalGaps}</text>
    <text x="936" y="61" font-size="11.5" fill="#475569" font-family="${FONT_STACK}">offene Lücken-Aufgaben</text>
  </g>

  <!-- Middle Left: Vester Radar Card -->
  <rect x="28" y="232" width="562" height="292" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
  <text x="48" y="262" font-size="14" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">1. Lerntypenermittler (4 Lerntypen nach Vester)</text>
  ${miniRings}
  <polygon points="${miniPoly}" fill="#0076BD" fill-opacity="0.22" stroke="#0076BD" stroke-width="2.2" />
  ${miniLabels}
  <!-- Quick Strategy Summary beside Mini Radar -->
  <rect x="372" y="288" width="198" height="212" rx="12" fill="${primary.softBg}" stroke="${primary.borderColor}" stroke-width="1" />
  <text x="386" y="312" font-size="11" font-weight="800" fill="${primary.color}" font-family="${FONT_STACK}">MERKSTRATEGIE</text>
  <text x="386" y="334" font-size="11" fill="#1E293B" font-family="${FONT_STACK}">• ${escXml(truncate(primary.recommendedFormats[0], 26))}</text>
  <text x="386" y="356" font-size="11" fill="#1E293B" font-family="${FONT_STACK}">• ${escXml(truncate(primary.recommendedFormats[1], 26))}</text>
  <text x="386" y="378" font-size="11" fill="#1E293B" font-family="${FONT_STACK}">• ${escXml(truncate(primary.recommendedFormats[2], 26))}</text>
  <text x="386" y="410" font-size="10.5" font-weight="700" fill="#475569" font-family="${FONT_STACK}">WIEDERHOLUNG:</text>
  <text x="386" y="430" font-size="11" fill="#0F172A" font-family="${FONT_STACK}">Tag 1 · Tag 3 · Tag 7 · Tag 21</text>
  <text x="386" y="454" font-size="10.5" fill="#475569" font-family="${FONT_STACK}">Mischtyp: ${lp.isMixedType ? 'Ja' : 'Nein'}</text>
  <text x="386" y="476" font-size="10.5" font-weight="700" fill="#0076BD" font-family="${FONT_STACK}">Sokratisch (ohne Lösungen)</text>

  <!-- Middle Right: 3-Phase Progression Card -->
  <rect x="610" y="232" width="562" height="292" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
  <text x="630" y="262" font-size="14" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">2. Wissensstand-Verlauf (Vor · Während · Ende)</text>
  <line x1="628" y1="456" x2="1148" y2="456" stroke="#CBD5E1" stroke-width="1.5" />
  ${phaseBars}

  <!-- Bottom Left: Priority Gaps (Fördern) -->
  <rect x="28" y="544" width="562" height="236" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
  <text x="48" y="576" font-size="14" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">3. Wissens-Detektiv: Prioritäre Nacharbeit (Fördern)</text>
  ${gapsList}

  <!-- Bottom Right: Strengths (Fordern) & Lernbegleiter -->
  <rect x="610" y="544" width="562" height="236" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
  <text x="630" y="576" font-size="14" font-weight="800" fill="#0F172A" font-family="${FONT_STACK}">4. Lernbegleiter: Stärken fordern &amp; nächste Schritte</text>
  ${strengthsList}
  <rect x="630" y="706" width="522" height="56" rx="10" fill="#EBF5FC" stroke="#B8DDF4" stroke-width="1" />
  <text x="644" y="726" font-size="11" font-weight="800" fill="#005F99" font-family="${FONT_STACK}">LERNBEGLEITER-IMPULS (${escXml(primary.shortName.toUpperCase())}):</text>
  <text x="644" y="746" font-size="11.5" fill="#1E293B" font-family="${FONT_STACK}">${escXml(truncate(primary.longTermStrategies[0], 78))}</text>

  <!-- Footer -->
  <text x="28" y="${H - 14}" font-size="10.5" fill="#64748B" font-family="${FONT_STACK}">AzubiKompass · Lerntypenermittler · Wissens-Detektiv · Lernbegleiter · Schnittstellenfähiger Export (SVG/PNG/JSON)</text>
  <text x="${W - 28}" y="${H - 14}" text-anchor="end" font-size="10.5" font-weight="600" fill="#0076BD" font-family="${FONT_STACK}">Keine Aufgabenlösungen enthalten</text>
</svg>`;
}
