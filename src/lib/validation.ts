import { LearningTask } from '../types';

/**
 * Erzeugt eine nicht direkt lesbare interne Prüfsignatur für Multiple-Choice-,
 * Lückentext- und Reihenfolge-Aufgaben. Es werden keine Klartext-Lösungen
 * im UI oder in Exporten bereitgestellt.
 */
export function encodeCheckSignature(taskId: string, token: string): string {
  const input = `${taskId}::${token.trim().toLowerCase()}::ak-v1`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `sig_${(hash >>> 0).toString(36)}`;
}

export function verifyOptionSelection(task: LearningTask, selectedOptionId: string): boolean {
  if (!task.checkSignature) return false;
  return encodeCheckSignature(task.id, selectedOptionId) === task.checkSignature;
}

export function encodeOrderSignature(taskId: string, orderedStepIds: string[]): string {
  return encodeCheckSignature(taskId, orderedStepIds.join('>'));
}

export function verifySequenceOrder(task: LearningTask, orderedStepIds: string[]): boolean {
  if (!task.orderSignature) return false;
  return encodeOrderSignature(task.id, orderedStepIds) === task.orderSignature;
}
