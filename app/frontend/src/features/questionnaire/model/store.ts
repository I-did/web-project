import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { MultipleChoiceStep, SingleChoiceStep } from '@/entities/questionnaire/model/Step';
import { type QuestionnaireAnswers, type Answer } from '@/entities/questionnaire/model/types';
import { steps, pruneInvisibleAnswers } from '@/entities/questionnaire/model/steps';

export type { QuestionnaireAnswers };

export type ChoiceResult = { ok: true; advance: boolean } | { ok: false; error: string };

export interface Macros {
  proteins: number;
  fats: number;
  carbs: number;
}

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
  const current = computed(() => visible.value[index.value]);
  const isLast = computed(() => index.value === visible.value.length - 1);

  function setAnswer(id: string, value: Answer) {
    answers.value[id] = value;
    pruneInvisibleAnswers(answers.value);
  }

  /** Применяет клик по варианту. Возвращает, нужно ли автоматически идти дальше. */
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
    // loading.value = true;

    loading.value = true;
    // result.value = null; // сбрасываем предыдущий результат

    try {
      const response = await fetch('http://localhost:8055/calc-nutrition/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(answers.value),
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      console.log(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      loading.value = false;
    }
  }

  return {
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
    next,
    back,
    submit,
  };
});
