import { STEPS } from './steps';
import type { QuestionnaireAnswers, StepDefinition, ToggleResult } from './types';

export function isStepVisible(step: StepDefinition, answers: QuestionnaireAnswers): boolean {
  return step.visibleWhen ? step.visibleWhen(answers) : true;
}

export function coerceNumber(value: unknown): number | null {

  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  if (typeof value === 'string' && value.trim() !== '') {
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  }

  return null;
}

export function validateStepAnswer(
  step: StepDefinition,
  answers: QuestionnaireAnswers,
): string | null {

  if (step.kind === 'single') {
    const value = answers[step.id];
    return typeof value === 'string' && value ? null : 'Выберите один вариант.';
  }

  if (step.kind === 'multiple') {
    const value = answers[step.id];

    if (step.optional && (!Array.isArray(value) || value.length === 0)) return null;

    if (!Array.isArray(value) || value.length === 0) return 'Выберите хотя бы один вариант.';

    if (step.maxSelected && value.length > step.maxSelected) {
      return `Можно выбрать не более ${step.maxSelected} вариантов.`;
    }

    return null;
  }

  for (const field of step.fields) {

    const num = coerceNumber(answers[field.id]);
    if (num === null) {
      return `Укажите "${field.label.toLowerCase()}".`;
    }

    if (num < field.min || num > field.max) {
      return `${field.label}: допустимое значение от ${field.min} до ${field.max} ${field.unit}.`;
    }
  }

  return null;
}

export function validateAll(answers: QuestionnaireAnswers): string | null {

  for (const step of STEPS) {
    if (!isStepVisible(step, answers)) continue;
    const error = validateStepAnswer(step, answers);
    if (error) return error;
  }

  return null;
}

export function pruneInvisibleAnswers(answers: QuestionnaireAnswers): void {

  for (const step of STEPS) {
    if (isStepVisible(step, answers)) continue;
    if (step.kind === 'numbers') {
      for (const field of step.fields) delete answers[field.id];
    } else {
      delete answers[step.id];
    }
  }

}

export function toggleMultipleChoice(
  current: string[],
  value: string,
  maxSelected?: number,
): ToggleResult {
  const next =
    value === 'all'
      ? ['all']
      : current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current.filter((v) => v !== 'all'), value];

  if (maxSelected && next.length > maxSelected) {
    return { ok: false, error: `Можно выбрать не более ${maxSelected} вариантов.` };
  }
  
  return { ok: true, value: next };
}