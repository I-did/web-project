import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { MultipleChoiceStep, NumbersStep, SingleChoiceStep } from '@/entities/questionnaire/model/Step';
import { useQuestionnaireStore } from '@/features/questionnaire/model/store';

export function useQuestionnairePage() {
  const store = useQuestionnaireStore();
  const router = useRouter();
  const route = useRoute();
  if (route.query.reset === '1') store.reset();
  const error = ref('');
  const submissionError = ref('');

  const current = computed(() => store.current);
  const progress = computed(() => Math.round(((store.index + 1) / store.visible.length) * 100));

  const stepLabel = computed(() => `Шаг ${store.index + 1} из ${store.visible.length}`);
  const stepNumber = computed(() => String(store.index + 1).padStart(2, '0'));
  const isMultiple = computed(() => current.value instanceof MultipleChoiceStep);
  const showContinue = computed(() => current.value != null && !(current.value instanceof SingleChoiceStep));

  const numberFields = computed(() => (current.value instanceof NumbersStep ? current.value.fields : []));

  const choiceOptions = computed(() => {
    const step = current.value;
    return step instanceof SingleChoiceStep || step instanceof MultipleChoiceStep ? step.options : [];
  });

  function isSelected(value: string): boolean {
    const step = current.value;
    if (!step) return false;
    const answer = store.answers[step.id];
    return Array.isArray(answer) ? answer.includes(value) : answer === value;
  }

  function fieldValue(id: string): string | number {
    const value = store.answers[id];
    return typeof value === 'string' || typeof value === 'number' ? value : '';
  }

  function updateField(id: string, value: string | number) {
    error.value = '';
    store.setAnswer(id, value === '' ? undefined : value);
  }

  function choose(value: string) {
    error.value = '';
    const result = store.applyChoice(value);
    if (!result.ok) {
      error.value = result.error;
      return;
    }
    if (result.advance) void next();
  }

  function back() {
    error.value = '';
    submissionError.value = '';
    store.back();
  }

  async function next() {
    const message = store.validateCurrent();

    if (message) {
      error.value = message;
      return;
    }

    error.value = '';
    if (!store.isLast) {
      store.next();
      return;
    }

    submissionError.value = '';
    try {
      await store.submit();
      await router.push('/cabinet');
    } catch (e) {
      submissionError.value = e instanceof Error ? e.message : 'Не удалось сохранить анкету';
    }
  }

  return {
    loading: computed(() => store.loading),
    error,
    submissionError,
    current,
    progress,
    stepLabel,
    stepNumber,
    isMultiple,
    showContinue,
    numberFields,
    choiceOptions,
    isSelected,
    fieldValue,
    updateField,
    choose,
    back,
    next,
  };
}
