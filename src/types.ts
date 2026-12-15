export type LearningType = 'visuell' | 'auditiv' | 'haptisch' | 'kommunikativ';

export type TrainingPhase = 'vor' | 'waehrend' | 'ende';

export type RelevanceLevel = 'kritisch' | 'wichtig' | 'vertiefend';

export type TaskDifficulty = 'foerdern' | 'standard' | 'fordern';

export type TaskFormat =
  | 'concept_check'
  | 'cloze_context'
  | 'sequence_order'
  | 'transfer_reflection';

export interface VesterQuestion {
  id: string;
  learningType: LearningType;
  situation: string;
  statement: string;
}

export interface VesterTypeMetadata {
  id: LearningType;
  name: string;
  shortName: string;
  subtitle: string;
  color: string;
  softBg: string;
  borderColor: string;
  description: string;
  retentionMechanism: string;
  longTermStrategies: string[];
  recommendedFormats: string[];
  avoidPitfalls: string[];
  spacedRepetitionPlan: {
    dayLabel: string;
    activity: string;
  }[];
}

export interface LearningProfile {
  completed: boolean;
  completedAt?: string;
  answers: Record<string, number>; // 1..5 per question id
  strengths: Record<LearningType, number>; // 0..100 Ausprägung pro Lerntyp
  shares: Record<LearningType, number>; // 0..100 relativer Anteil (Summe 100)
  primaryType: LearningType;
  secondaryType: LearningType;
  isMixedType: boolean;
}

export interface MaterialSection {
  heading: string;
  content: string;
}

export interface LearningMaterial {
  id: string;
  title: string;
  topic: string;
  phase: TrainingPhase;
  relevance: RelevanceLevel;
  sourceType: 'demo' | 'pdf' | 'txt' | 'markdown' | 'manual';
  fileName?: string;
  uploadedAt: string;
  summary: string;
  keyTerms: string[];
  sections: MaterialSection[];
  rawText: string;
}

export interface TaskOption {
  id: string;
  label: string;
}

export interface SocraticGuide {
  thinkQuestion: string;
  materialAnchor: string;
  commonPitfall: string;
  vesterImpulses: Record<LearningType, string>;
}

/**
 * PÄDAGOGISCHES KERNPRINZIP:
 * Aufgaben enthalten KEINE auslesbaren Musterlösungen oder Lösungs-Texte für den Auszubildenden.
 * Die interne Prüfsignatur dient ausschließlich der Rückmeldung „stimmig / Wissenslücke erkannt“,
 * ohne jemals die richtige Antwort offenzulegen.
 */
export interface LearningTask {
  id: string;
  materialId: string;
  topic: string;
  phase: TrainingPhase;
  relevance: RelevanceLevel;
  difficulty: TaskDifficulty;
  format: TaskFormat;
  title: string;
  scenario: string;
  question: string;
  options?: TaskOption[];
  clozeSentence?: string;
  steps?: TaskOption[];
  selfCheckCriteria?: string[];
  /** Interne Prüfsignatur (Hash/Token), wird niemals im UI oder Export angezeigt */
  checkSignature?: string;
  /** Interne Reihenfolgesignatur für Sortieraufgaben, wird niemals angezeigt */
  orderSignature?: string;
  socraticGuide: SocraticGuide;
  challengePrompt: string;
  generatedBy?: 'curated' | 'offline-engine' | 'ai-engine';
}

export interface TaskAttempt {
  taskId: string;
  attempts: number;
  status: 'unanswered' | 'gap_detected' | 'mastered' | 'reflected';
  hintsUsed: number; // 0..3
  lastAttemptAt: string;
  reflectionNote?: string;
  selfConfidence?: 1 | 2 | 3; // 1 = Lücke, 2 = teilweise sicher, 3 = sicher
  challengeCompleted?: boolean;
}

export interface AzubiProfile {
  id: string;
  name: string;
  profession: string;
  organization: string;
  currentPhase: TrainingPhase;
  startYear: string;
  isDemoPreset?: boolean;
  learningProfile: LearningProfile;
  attempts: Record<string, TaskAttempt>;
  studyNotes: Record<string, string>;
  completedActivities: Record<string, boolean>;
}

export interface AiSettings {
  enabled: boolean;
  provider: 'gemini' | 'openai' | 'custom';
  apiKey: string;
  model: string;
  customBaseUrl?: string;
}

export interface TopicDiagnostic {
  topic: string;
  phase: TrainingPhase;
  relevance: RelevanceLevel;
  materialId: string;
  totalTasks: number;
  attemptedTasks: number;
  masteredTasks: number;
  gapTasks: number;
  masteryPercent: number;
  status: 'sicher' | 'ausbaufaehig' | 'luecke' | 'offen';
  relevantForCurrentStage: boolean;
  priorityScore: number;
  mode: 'foerdern' | 'fordern' | 'pruefen';
  keyTerms: string[];
}

export interface PhaseSummary {
  phase: TrainingPhase;
  label: string;
  shortLabel: string;
  description: string;
  targetPercent: number;
  totalTasks: number;
  attemptedTasks: number;
  masteredTasks: number;
  gapCount: number;
  scorePercent: number;
}

export type NavSection =
  | 'dashboard'
  | 'lerntyp'
  | 'material'
  | 'detektiv'
  | 'begleiter'
  | 'auswertung'
  | 'einstellungen';
