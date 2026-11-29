import type { StepDefinition } from './types';

export const STEPS: StepDefinition[] = [
  {
    kind: 'single',
    id: 'goal',
    title: 'Какая у вас цель?',
    hint: '',
    options: [
      { value: 'weight-loss', label: 'Потеря веса' },
      { value: 'weight-maintaining', label: 'Поддержание веса' },
      { value: 'weight-gain', label: 'Набор мышечной массы' },
    ],
  },
  {
    kind: 'single',
    id: 'gender',
    title: 'Укажите ваш пол',
    hint: '',
    options: [
      { value: 'female', label: 'Женский' },
      { value: 'male', label: 'Мужской' },
    ],
  },
  {
    kind: 'single',
    id: 'breastfeeding_children',
    title: 'Есть ли у вас дети на грудном вскармливании?',
    hint: '',
    options: [
      { value: 'y', label: 'Да' },
      { value: 'n', label: 'Нет' },
    ],
    visibleWhen: (a) => a.gender === 'female',
  },
  {
    kind: 'numbers',
    id: 'body',
    title: 'Расскажите о себе',
    hint: 'Введите параметры в указанных единицах',
    fields: [
      { id: 'current_weight', label: 'Текущий вес', unit: 'кг', min: 40, max: 200, placeholder: '70' },
      { id: 'desired_weight', label: 'Желаемый вес', unit: 'кг', min: 40, max: 200, placeholder: '65' },
      { id: 'height', label: 'Рост', unit: 'см', min: 120, max: 250, placeholder: '170' },
      { id: 'age', label: 'Возраст', unit: 'лет', min: 18, max: 70, placeholder: '30' },
    ],
  },
  {
    kind: 'single',
    id: 'training_experience',
    title: 'Ваш тренировочный опыт',
    hint: 'Как часто вы занимались раньше?',
    options: [
      { value: 'newbie', label: 'Новичок' },
      { value: 'middle', label: 'Иногда тренируюсь' },
      { value: 'expert', label: 'Тренируюсь регулярно' },
    ],
  },
  {
    kind: 'single',
    id: 'daily_activity',
    title: 'Сколько вы двигаетесь?',
    hint: 'Выберите описание, наиболее близкое к обычному дню.',
    options: [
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
        description:
          'Физическая занятость на работе. Тренировки 3–4 раза в неделю. Около 7000–10000 шагов в день.',
      },
    ],
  },
  {
    kind: 'multiple',
    id: 'excluded_categories',
    title: 'Какие продукты исключить?',
    hint: 'Максимум 2 варианта',
    options: [
      { value: 'myaso', label: 'Мясо' },
      { value: 'molochnye-produkty', label: 'Молочные продукты' },
      { value: 'ryba', label: 'Рыба' },
    ],
    optional: true,
    maxSelected: 2,
  },
  {
    kind: 'multiple',
    id: 'excluded_meat_products',
    title: 'Какие мясные продукты исключить?',
    hint: 'Выберите отдельные виды или всю категорию',
    options: [
      { value: 'all', label: 'Мясо полностью' },
      { value: 'govyadina-tyatina', label: 'Говядина/телятина' },
      { value: 'indeyka', label: 'Индейка' },
      { value: 'kuritsa', label: 'Курица' },
      { value: 'subprodukty', label: 'Субпродукты' },
    ],
    optional: false,
    visibleWhen: (a) => Array.isArray(a.excluded_categories) && a.excluded_categories.includes('myaso'),
  },
  {
    kind: 'multiple',
    id: 'excluded_milk_products',
    title: 'Какие молочные продукты исключить?',
    hint: 'Выберите отдельные виды или всю категорию',
    options: [
      { value: 'all', label: 'Молочные продукты полностью' },
      { value: 'yogurt', label: 'Йогурт' },
      { value: 'kefir', label: 'Кефир' },
      { value: 'korovye-moloko', label: 'Коровье молоко' },
      { value: 'tvorog', label: 'Творог' },
    ],
    optional: false,
    visibleWhen: (a) =>
      Array.isArray(a.excluded_categories) && a.excluded_categories.includes('molochnye-produkty'),
  },
  {
    kind: 'multiple',
    id: 'excluded_fish_products',
    title: 'Какую рыбу исключить?',
    hint: 'Выберите отдельные виды или всю категорию',
    options: [
      { value: 'all', label: 'Рыбу полностью' },
      { value: 'ryba-belaya', label: 'Белая рыба' },
      { value: 'ryba-krasnaya', label: 'Красная рыба' },
    ],
    optional: false,
    visibleWhen: (a) => Array.isArray(a.excluded_categories) && a.excluded_categories.includes('ryba'),
  },
];