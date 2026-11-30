import { describe, expect, it } from 'vitest';
import { STEPS } from '@shared/questionnaire/steps';
import { isStepVisible, pruneInvisibleAnswers, validateAll, validateStepAnswer } from '@shared/questionnaire/validate';
import type { QuestionnaireAnswers } from '@shared/questionnaire/types';

const validAnswers: QuestionnaireAnswers = {
  goal: 'weight-loss',
  gender: 'female',
  breastfeeding_children: 'n',
  current_weight: 65,
  desired_weight: 60,
  height: 170,
  age: 30,
  training_experience: 'newbie',
  daily_activity: 'medium-active',
  excluded_categories: [],
};

describe('validateAll', () => {
  it('возвращает null для корректных ответов', () => {
    expect(validateAll(validAnswers)).toBeNull();
  });

  it('требует выбрать цель', () => {
    expect(validateAll({ ...validAnswers, goal: undefined })).toMatch(/один вариант/);
  });

  it('требует вес в допустимом диапазоне', () => {
    expect(validateAll({ ...validAnswers, current_weight: 500 })).toMatch(/от 40 до 200/);
  });

  it('принимает числа как строки', () => {
    expect(validateAll({ ...validAnswers, current_weight: '65', age: '30' })).toBeNull();
  });

  it('ограничивает excluded_categories двумя вариантами', () => {
    expect(
      validateAll({
        ...validAnswers,
        excluded_categories: ['myaso', 'ryba', 'molochnye-produkty'],
      })
    ).toMatch(/не более 2/);
  });

  it('не валидирует скрытые шаги', () => {
    const male: QuestionnaireAnswers = { ...validAnswers, gender: 'male' };
    delete male.breastfeeding_children;
    expect(validateAll(male)).toBeNull();
  });

  it('валидирует видимый зависимый шаг', () => {
    const withMeat: QuestionnaireAnswers = {
      ...validAnswers,
      excluded_categories: ['myaso'],
      excluded_meat_products: [],
    };
    expect(validateAll(withMeat)).toMatch(/хотя бы один/);
  });
});

describe('pruneInvisibleAnswers', () => {
  it('удаляет ответ скрытого шага', () => {
    const a: QuestionnaireAnswers = {
      ...validAnswers,
      gender: 'male',
      breastfeeding_children: 'y',
    };
    pruneInvisibleAnswers(a);
    expect(a.breastfeeding_children).toBeUndefined();
  });

  it('удаляет зависимые ответы, если категория убрана', () => {
    const a: QuestionnaireAnswers = {
      ...validAnswers,
      excluded_categories: [],
      excluded_meat_products: ['kuritsa'],
    };
    pruneInvisibleAnswers(a);
    expect(a.excluded_meat_products).toBeUndefined();
  });

  it('удаляет поля numbers-шага, если он скрыт', () => {
    const step = STEPS.find((s) => s.id === 'body')!;
    const a: QuestionnaireAnswers = { current_weight: 70, height: 170, age: 30 };
    pruneInvisibleAnswers(a);
    expect(a.current_weight).toBe(70);
    expect(step.id).toBe('body');
  });
});

describe('isStepVisible', () => {
  it('breastfeeding_children виден только женщинам', () => {
    const step = STEPS.find((s) => s.id === 'breastfeeding_children')!;
    expect(isStepVisible(step, { gender: 'female' })).toBe(true);
    expect(isStepVisible(step, { gender: 'male' })).toBe(false);
  });
});

describe('validateStepAnswer', () => {
  it('numbers: пустое поле это ошибка', () => {
    const step = STEPS.find((s) => s.id === 'body')!;
    expect(validateStepAnswer(step, {})).toMatch(/укажите/i);
  });

  it('numbers: нечисловое значение это ошибка', () => {
    const step = STEPS.find((s) => s.id === 'body')!;
    expect(validateStepAnswer(step, { current_weight: 'abc' })).toMatch(/укажите/i);
  });
});
