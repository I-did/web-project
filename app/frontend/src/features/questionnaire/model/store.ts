import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { MultipleChoiceStep, SingleChoiceStep, type Step } from '@/entities/questionnaire/model/Step';
import type { Answer, QuestionnaireAnswers } from '@/entities/questionnaire/model/types';
import { steps } from '@/entities/questionnaire/model/steps';
import { pruneInvisibleAnswers } from '@shared/questionnaire/validate';
import type { Macros } from '@shared/nutrition';
import { api } from '@/shared/api/cabinet';

export type { QuestionnaireAnswers };
export type { Macros };

export type ChoiceResult = { ok: true; advance: boolean } | { ok: false; error: string };

export interface NutritionResult {
  bmr?: number;
  tdee?: number;
  target_calories?: number;
  macros?: Macros;
  meal_plan?: unknown;
}

export const useQuestionnaireStore = defineStore('questionnaire', () => {
  const answers = ref<QuestionnaireAnswers>({});
  const currentId = ref<string>(steps[0]?.id ?? 'goal');
  const loading = ref(false);
  const result = ref<NutritionResult | null>(null);

  const visible = computed(() => steps.filter((s) => s.isVisible(answers.value)));
  const index = computed(() =>
    Math.max(
      0,
      visible.value.findIndex((s) => s.id === currentId.value)
    )
  );
  const current = computed<Step | undefined>(() => visible.value[index.value]);
  const isLast = computed(() => index.value === visible.value.length - 1);

  function setAnswer(id: string, value: Answer) {
    answers.value[id] = value;
    pruneInvisibleAnswers(answers.value);
  }

  function applyChoice(value: string): ChoiceResult {
    const step = current.value;
    if (!step) return { ok: true, advance: false };

    if (step instanceof SingleChoiceStep) {
      setAnswer(step.id, value);
      return { ok: true, advance: true };
    }
    if (step instanceof MultipleChoiceStep) {
      const raw = answers.value[step.id];
      const previous = Array.isArray(raw) ? raw : [];
      const toggle = step.toggle(previous, value);
      if (!toggle.ok) return { ok: false, error: toggle.error };
      setAnswer(step.id, toggle.value);
      return { ok: true, advance: false };
    }
    return { ok: true, advance: false };
  }

  function validateCurrent(): string | null {
    return current.value?.validate(answers.value) ?? null;
  }

  function goTo(id: string): boolean {
    const step = visible.value.find((s) => s.id === id);
    if (!step) return false;
    currentId.value = step.id;
    return true;
  }

  function next(): boolean {
    if (!current.value || isLast.value) return false;
    const nextStep = visible.value[index.value + 1];
    if (nextStep) currentId.value = nextStep.id;
    return true;
  }

  function back() {
    if (index.value <= 0) return;
    const prevStep = visible.value[index.value - 1];
    if (prevStep) currentId.value = prevStep.id;
  }

  async function submit() {
    loading.value = true;
    result.value = null;
    try {
      const data = await api<{ success: boolean; error?: string; nutrition: NutritionResult; meals: unknown }>(
        '/calc-nutrition/submit',
        {
          method: 'POST',
          body: JSON.stringify({ answers: answers.value }),
        }
      );

      if (data?.success === false) {
        throw new Error(data?.error ?? 'Не удалось получить план питания');
      }

      result.value = {
        ...data.nutrition,
        meal_plan: data.meals,
      };
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    answers.value = {};
    currentId.value = steps[0]?.id ?? 'goal';
    result.value = null;
  }

  return {
    reset,
    answers,
    loading,
    result,
    visible,
    index,
    current,
    isLast,
    setAnswer,
    applyChoice,
    validateCurrent,
    goTo,
    next,
    back,
    submit,
  };
});
