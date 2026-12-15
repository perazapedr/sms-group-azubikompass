import { PHASE_META, PHASE_ORDER } from '../data/vesterModel';
import {
  AzubiProfile,
  LearningMaterial,
  LearningTask,
  PhaseSummary,
  RelevanceLevel,
  TopicDiagnostic,
  TrainingPhase,
} from '../types';

const PHASE_INDEX: Record<TrainingPhase, number> = {
  vor: 0,
  waehrend: 1,
  ende: 2,
};

const RELEVANCE_WEIGHT: Record<RelevanceLevel, number> = {
  kritisch: 3,
  wichtig: 2,
  vertiefend: 1,
};

export function isRelevantForStage(
  itemPhase: TrainingPhase,
  currentPhase: TrainingPhase
): boolean {
  // Alles aus der aktuellen Phase sowie noch offene Grundlagen aus vorherigen Phasen ist relevant
  return PHASE_INDEX[itemPhase] <= PHASE_INDEX[currentPhase];
}

export function computeTopicDiagnostics(
  profile: AzubiProfile,
  materials: LearningMaterial[],
  tasks: LearningTask[]
): TopicDiagnostic[] {
  const materialById = new Map(materials.map((m) => [m.id, m]));
  const grouped = new Map<string, LearningTask[]>();

  for (const task of tasks) {
    const key = `${task.phase}::${task.topic}`;
    const list = grouped.get(key) ?? [];
    list.push(task);
    grouped.set(key, list);
  }

  // Auch Materialien ohne Aufgaben erfassen, damit sie sichtbar bleiben
  for (const mat of materials) {
    const key = `${mat.phase}::${mat.topic}`;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
  }

  const diagnostics: TopicDiagnostic[] = [];

  for (const [key, topicTasks] of grouped.entries()) {
    const [phaseStr, topic] = key.split('::');
    const phase = phaseStr as TrainingPhase;
    const primaryMat =
      (topicTasks[0] ? materialById.get(topicTasks[0].materialId) : undefined) ??
      materials.find((m) => m.phase === phase && m.topic === topic);

    const relevance: RelevanceLevel =
      topicTasks[0]?.relevance ?? primaryMat?.relevance ?? 'wichtig';

    let attemptedTasks = 0;
    let masteredTasks = 0;
    let gapTasks = 0;
    let scoreAccumulator = 0;

    for (const task of topicTasks) {
      const attempt = profile.attempts[task.id];
      if (!attempt || attempt.status === 'unanswered') continue;
      attemptedTasks += 1;

      if (attempt.status === 'mastered') {
        masteredTasks += 1;
        // Wenn viele Hilfestufen benötigt wurden, leicht moderaterer Sicherheitswert
        const penalty = Math.min(attempt.hintsUsed * 6, 18);
        scoreAccumulator += Math.max(78, 100 - penalty);
      } else if (attempt.status === 'reflected') {
        if (attempt.selfConfidence === 3) {
          masteredTasks += 1;
          scoreAccumulator += 90;
        } else if (attempt.selfConfidence === 2) {
          scoreAccumulator += 62;
        } else {
          gapTasks += 1;
          scoreAccumulator += 30;
        }
      } else if (attempt.status === 'gap_detected') {
        gapTasks += 1;
        scoreAccumulator += 25;
      }
    }

    const totalTasks = topicTasks.length;
    const masteryPercent =
      attemptedTasks > 0 ? Math.round(scoreAccumulator / attemptedTasks) : 0;

    let status: TopicDiagnostic['status'] = 'offen';
    if (attemptedTasks === 0) {
      status = 'offen';
    } else if (gapTasks > 0 || masteryPercent < 60) {
      status = 'luecke';
    } else if (masteryPercent < 82 || attemptedTasks < totalTasks) {
      status = 'ausbaufaehig';
    } else {
      status = 'sicher';
    }

    const relevantForCurrentStage = isRelevantForStage(phase, profile.currentPhase);
    const stageBoost =
      phase === profile.currentPhase ? 40 : relevantForCurrentStage ? 25 : 5;
    const statusBoost =
      status === 'luecke' ? 45 : status === 'ausbaufaehig' ? 22 : status === 'offen' ? 15 : 0;
    const priorityScore = stageBoost + statusBoost + RELEVANCE_WEIGHT[relevance] * 8;

    const mode: TopicDiagnostic['mode'] =
      status === 'luecke' || status === 'ausbaufaehig'
        ? 'foerdern'
        : status === 'sicher'
          ? 'fordern'
          : 'pruefen';

    diagnostics.push({
      topic,
      phase,
      relevance,
      materialId: primaryMat?.id ?? topicTasks[0]?.materialId ?? '',
      totalTasks,
      attemptedTasks,
      masteredTasks,
      gapTasks,
      masteryPercent,
      status,
      relevantForCurrentStage,
      priorityScore,
      mode,
      keyTerms: primaryMat?.keyTerms ?? [],
    });
  }

  return diagnostics.sort((a, b) => b.priorityScore - a.priorityScore);
}

export function computePhaseSummaries(
  profile: AzubiProfile,
  tasks: LearningTask[]
): PhaseSummary[] {
  return PHASE_ORDER.map((phase) => {
    const phaseTasks = tasks.filter((t) => t.phase === phase);
    let attemptedTasks = 0;
    let masteredTasks = 0;
    let gapCount = 0;
    let scoreSum = 0;

    for (const task of phaseTasks) {
      const attempt = profile.attempts[task.id];
      if (!attempt || attempt.status === 'unanswered') continue;
      attemptedTasks += 1;

      if (attempt.status === 'mastered') {
        masteredTasks += 1;
        scoreSum += Math.max(78, 100 - Math.min(attempt.hintsUsed * 6, 18));
      } else if (attempt.status === 'reflected') {
        if (attempt.selfConfidence === 3) {
          masteredTasks += 1;
          scoreSum += 90;
        } else if (attempt.selfConfidence === 2) {
          scoreSum += 62;
        } else {
          gapCount += 1;
          scoreSum += 30;
        }
      } else if (attempt.status === 'gap_detected') {
        gapCount += 1;
        scoreSum += 25;
      }
    }

    // Wissensstand berücksichtigt Abdeckung und Sicherheit:
    // Wenn Aufgaben bearbeitet wurden, kombinieren wir Treffersicherheit & Fortschritt fair
    const accuracyAvg = attemptedTasks > 0 ? scoreSum / attemptedTasks : 0;
    const coverageRatio = phaseTasks.length > 0 ? attemptedTasks / phaseTasks.length : 0;
    // Gewichteter Wissensstand: bei 100% Abdeckung = volle Genauigkeit, bei Teilabdeckung sanft skaliert
    const scorePercent =
      attemptedTasks === 0
        ? 0
        : Math.round(accuracyAvg * (0.65 + 0.35 * coverageRatio));

    return {
      phase,
      label: PHASE_META[phase].label,
      shortLabel: PHASE_META[phase].shortLabel,
      description: PHASE_META[phase].description,
      targetPercent: PHASE_META[phase].targetPercent,
      totalTasks: phaseTasks.length,
      attemptedTasks,
      masteredTasks,
      gapCount,
      scorePercent,
    };
  });
}

export function computeOverallReadiness(phaseSummaries: PhaseSummary[]): {
  overallPercent: number;
  totalGaps: number;
  totalAttempted: number;
  totalTasks: number;
  totalMastered: number;
} {
  const totalTasks = phaseSummaries.reduce((acc, p) => acc + p.totalTasks, 0);
  const totalAttempted = phaseSummaries.reduce((acc, p) => acc + p.attemptedTasks, 0);
  const totalMastered = phaseSummaries.reduce((acc, p) => acc + p.masteredTasks, 0);
  const totalGaps = phaseSummaries.reduce((acc, p) => acc + p.gapCount, 0);
  const activePhases = phaseSummaries.filter((p) => p.attemptedTasks > 0);
  const overallPercent =
    activePhases.length > 0
      ? Math.round(
          activePhases.reduce((acc, p) => acc + p.scorePercent, 0) / activePhases.length
        )
      : 0;

  return {
    overallPercent,
    totalGaps,
    totalAttempted,
    totalTasks,
    totalMastered,
  };
}
