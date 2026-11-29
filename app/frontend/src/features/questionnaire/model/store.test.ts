import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useQuestionnaireStore } from './store';

describe('questionnaire store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.unstubAllGlobals();
  });

  it('стартует на первом шаге', () => {
    const store = useQuestionnaireStore();
    expect(store.current?.id).toBe('goal');
    expect(store.answers).toEqual({});
  });

  it('single choice сохраняет и продвигает', () => {
    const store = useQuestionnaireStore();
    const r = store.applyChoice('weight-loss');
    expect(r).toEqual({ ok: true, advance: true });
    expect(store.answers.goal).toBe('weight-loss');
  });

  it('multiple choice уважает maxSelected', () => {
    const store = useQuestionnaireStore();
    store.setAnswer('goal', 'weight-loss');
    store.setAnswer('gender', 'male');
    store.setAnswer('current_weight', 70);
    store.setAnswer('desired_weight', 65);
    store.setAnswer('height', 175);
    store.setAnswer('age', 30);
    store.setAnswer('training_experience', 'newbie');
    store.setAnswer('daily_activity', 'inactive');

    expect(store.goTo('excluded_categories')).toBe(true);

    expect(store.current?.id).toBe('excluded_categories');
    expect(store.applyChoice('myaso').ok).toBe(true);
    expect(store.applyChoice('ryba').ok).toBe(true);
    expect(store.applyChoice('molochnye-produkty').ok).toBe(false);
  });

  it('pruneInvisibleAnswers чистит скрытые поля при смене пола', () => {
    const store = useQuestionnaireStore();
    store.setAnswer('gender', 'female');
    store.setAnswer('breastfeeding_children', 'y');
    store.setAnswer('gender', 'male');
    expect(store.answers.breastfeeding_children).toBeUndefined();
  });

  it('submit отправляет и сохраняет результат', async () => {
    const mock = {
      success: true,
      nutrition: {
        bmr: 1700,
        tdee: 2040,
        target_calories: 1632,
        macros: { protein_g: 122, fat_g: 45, carbs_g: 184 },
      },
      meals: { breakfast: { dishes: [] } },
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mock),
      })
    );

    const store = useQuestionnaireStore();
    await store.submit();

    expect(store.result?.target_calories).toBe(1632);
    expect(store.result?.meal_plan).toEqual({ breakfast: { dishes: [] } });
    expect(store.loading).toBe(false);
  });

  it('submit кидает ошибку, если бэкенд вернул success:false', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ success: false, error: 'Цель не найдена' }),
      })
    );
    const store = useQuestionnaireStore();
    await expect(store.submit()).rejects.toThrow('Цель не найдена');
  });

  it('submit сбрасывает loading при исключении', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    const store = useQuestionnaireStore();
    await expect(store.submit()).rejects.toThrow('network');
    expect(store.loading).toBe(false);
  });
});
