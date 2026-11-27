import { MultipleChoiceStep, NumbersStep, SingleChoiceStep, type Step } from './Step';
import type { QuestionnaireAnswers } from './types';

export const steps: Step[] = [
  new SingleChoiceStep('goal', 'Какая у вас цель?', '', [
    {
      value: 'weight-loss',
      label: 'Потеря веса',
    },
    {
      value: 'weight-maintaining',
      label: 'Поддержание веса',
    },
    {
      value: 'weight-gain',
      label: 'Набор мышечной массы',
    },
  ]),
  new SingleChoiceStep('gender', 'Укажите ваш пол', '', [
    {
      value: 'female',
      label: 'Женский',
    },
    {
      value: 'male',
      label: 'Мужской',
    },
  ]),
  new SingleChoiceStep(
    'breastfeeding_children',
    'Есть ли у вас дети на грудном вскармливании?',
    '',
    [
      {
        value: 'y',
        label: 'Да',
      },
      {
        value: 'n',
        label: 'Нет',
      },
    ],
    (answers) => answers.gender === 'female'
  ),
  new NumbersStep('body', 'Расскажите о себе', 'Введите параметры в указанных единицах', [
    {
      id: 'current_weight',
      label: 'Текущий вес',
      unit: 'кг',
      min: 40,
      max: 200,
      placeholder: '70',
    },
    {
      id: 'desired_weight',
      label: 'Желаемый вес',
      unit: 'кг',
      min: 40,
      max: 200,
      placeholder: '65',
    },
    {
      id: 'height',
      label: 'Рост',
      unit: 'см',
      min: 120,
      max: 250,
      placeholder: '170',
    },
    {
      id: 'age',
      label: 'Возраст',
      unit: 'лет',
      min: 18,
      max: 70,
      placeholder: '30',
    },
  ]),
  new SingleChoiceStep('training_experience', 'Ваш тренировочный опыт', 'Как часто вы занимались раньше?', [
    {
      value: 'newbie',
      label: 'Новичок',
    },
    {
      value: 'middle',
      label: 'Иногда тренируюсь',
    },
    {
      value: 'expert',
      label: 'Тренируюсь регулярно',
    },
  ]),
  new SingleChoiceStep(
    'daily_activity',
    'Сколько вы двигаетесь?',
    'Выберите описание, наиболее близкое к обычному дню.',
    [
      {
        value: 'inactive',
        label: 'Сидячий, малоподвижный',
        description:
          'Без физических нагрузок, передвижения на транспорте, сидячий образ жизни. Около 2000–3000 шагов в день.',
      },
      {
        value: 'medium-active',
        label: 'Тренируюсь регулярно',
        description:
          'Умеренные физические нагрузки на работе или в целом, сидячий образ жизни, но периодически занимающийся спортом 2–3 раза в неделю. Около 4000–6000 шагов в день.',
      },
      {
        value: 'high-active',
        label: 'Высокая активность',
        description: 'Физическая занятость на работе. Тренировки 3–4 раза в неделю. Около 7000–10000 шагов в день.',
      },
    ]
  ),
  new MultipleChoiceStep(
    'excluded_categories',
    'Какие продукты исключить?',
    'Максимум 2 варианта',
    [
      {
        value: 'myaso',
        label: 'Мясо',
      },
      {
        value: 'molochnye-produkty',
        label: 'Молочные продукты',
      },
      {
        value: 'ryba',
        label: 'Рыба',
      },
    ],
    {
      optional: true,
      maxSelected: 2,
    }
  ),
  new MultipleChoiceStep(
    'excluded_meat_products',
    'Какие мясные продукты исключить?',
    'Выберите отдельные виды или всю категорию',
    [
      {
        value: 'all',
        label: 'Мясо полностью',
      },
      {
        value: 'govyadina-tyatina',
        label: 'Говядина/телятина',
      },
      {
        value: 'indeyka',
        label: 'Индейка',
      },
      {
        value: 'kuritsa',
        label: 'Курица',
      },
      {
        value: 'subprodukty',
        label: 'Субпродукты',
      },
    ],
    { visibleWhen: (a) => Array.isArray(a.excluded_categories) && a.excluded_categories.includes('myaso') }
  ),
  new MultipleChoiceStep(
    'excluded_milk_products',
    'Какие молочные продукты исключить?',
    'Выберите отдельные виды или всю категорию',
    [
      {
        value: 'all',
        label: 'Молочные продукты полностью',
      },
      {
        value: 'yogurt',
        label: 'Йогурт',
      },
      {
        value: 'kefir',
        label: 'Кефир',
      },
      {
        value: 'korovye-moloko',
        label: 'Коровье молоко',
      },
      {
        value: 'tvorog',
        label: 'Творог',
      },
    ],
    { visibleWhen: (a) => Array.isArray(a.excluded_categories) && a.excluded_categories.includes('molochnye-produkty') }
  ),
  new MultipleChoiceStep(
    'excluded_fish_products',
    'Какую рыбу исключить?',
    'Выберите отдельные виды или всю категорию',
    [
      {
        value: 'all',
        label: 'Рыбу полностью',
      },
      {
        value: 'ryba-belaya',
        label: 'Белая рыба',
      },
      {
        value: 'ryba-krasnaya',
        label: 'Красная рыба',
      },
    ],
    { visibleWhen: (a) => Array.isArray(a.excluded_categories) && a.excluded_categories.includes('ryba') }
  ),
];

/**
 * Удаляет ответы невидимых шагов. Единственное место, где описана
 * каскадная очистка — и она следует из isVisible, а не из побочных if'ов.
 */
export function pruneInvisibleAnswers(answers: QuestionnaireAnswers): void {
  for (const step of steps) {
    if (!step.isVisible(answers)) step.clearAnswer(answers);
  }
}
