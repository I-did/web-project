import { defineEndpoint } from '@directus/extensions-sdk';
import { validateAll, pruneInvisibleAnswers } from '../../../../shared/questionnaire/validate';
import type { QuestionnaireAnswers } from '../../../../shared/questionnaire/types';
import { calculateNutrition } from '../../../../shared/nutrition';

const NAME_TO_SLUG: Record<string, string> = {
  'Мясо': 'myaso',
  'Молочные продукты': 'molochnye-produkty',
  'Рыба': 'ryba',
  'Говядина/телятина': 'govyadina-tyatina',
  'Индейка': 'indeyka',
  'Курица': 'kuritsa',
  'Субпродукты': 'subprodukty',
  'Рыба белая': 'ryba-belaya',
  'Рыба красная': 'ryba-krasnaya',
  'Йогурт': 'yogurt',
  'Кефир': 'kefir',
  'Коровье молоко': 'korovye-moloko',
  'Творог': 'tvorog',
};

const MEAL_TYPES = [
  {
    slug: 'breakfast',
    label: 'Завтрак',
    ratio: 0.25,
    limit: 28
  },
  {
    slug: 'lunch',
    label: 'Обед',
    ratio: 0.30,
    limit: 28
  },
  {
    slug: 'dinner',
    label: 'Ужин',
    ratio: 0.25,
    limit: 28
  },
  {
    slug: 'snack',
    label: 'Перекус 1',
    ratio: 0.10,
    limit: 28
  },
  {
    slug: 'snack2',
    label: 'Перекус 2',
    ratio: 0.10,
    limit: 28
  },
] as const;

export default defineEndpoint((router, context) => {
  router.post('/submit', async (req, res) => {
    try {
      const answers: QuestionnaireAnswers = req.body?.answers ?? req.body ?? {};

      pruneInvisibleAnswers(answers);
      const validationError = validateAll(answers);
      if (validationError) {
        return res.status(400).json({ success: false, error: validationError });
      }

      const nutrition = calculateNutrition({
        goal: String(answers.goal),
        gender: String(answers.gender),
        breastfeeding_children: answers.breastfeeding_children as string | undefined,
        current_weight: answers.current_weight as number | string,
        height: answers.height as number | string,
        age: answers.age as number | string,
        daily_activity: String(answers.daily_activity),
      });

      const { services, getSchema } = context;
      const { ItemsService } = services;
      const schema = await getSchema();

      const dishesService = new ItemsService('dishes', { schema, accountability: null });
      const typesService = new ItemsService('dish_types', { schema, accountability: null });
      const targetsService = new ItemsService('dish_targets', { schema, accountability: null });
      const categoriesService = new ItemsService('dish_categories', { schema, accountability: null });

      const targetRows = await targetsService.readByQuery({
        filter: { slug: { _eq: answers.goal as string } },
        fields: ['id'],
        limit: 1,
      });

      if (!targetRows.length) {
        return res.status(400).json({ success: false, error: `Цель "${answers.goal}" не найдена` });
      }

      const targetId = targetRows[0]?.id;

      const allCategories = await categoriesService.readByQuery({
        fields: ['id', 'name', 'slug', 'parent'],
        limit: -1,
      });

      const findCategories = (slug: string) => {
        return allCategories.filter(
          (c: any) => c.slug === slug || NAME_TO_SLUG[c.name] === slug
        );
      }

      const excludedIds = new Set<number>();

      const excludedCategories = Array.isArray(answers.excluded_categories)
        ? (answers.excluded_categories as string[])
        : [];
      for (const slug of excludedCategories) {
        for (const parent of findCategories(slug)) {
          excludedIds.add(parent.id);
          for (const child of allCategories.filter((c: any) => c.parent === parent.id)) {
            excludedIds.add(child.id);
          }
        }
      }

      const productSlugs = [
        ...(Array.isArray(answers.excluded_meat_products) ? (answers.excluded_meat_products as string[]) : []),
        ...(Array.isArray(answers.excluded_milk_products) ? (answers.excluded_milk_products as string[]) : []),
        ...(Array.isArray(answers.excluded_fish_products) ? (answers.excluded_fish_products as string[]) : []),
      ];

      for (const slug of productSlugs) {
        if (slug === 'all') continue;
        for (const cat of findCategories(slug)) excludedIds.add(cat.id);
      }

      const meals: Record<string, unknown> = {};
      for (const meal of MEAL_TYPES) {
        const typeRows = await typesService.readByQuery({
          filter: { slug: { _eq: meal.slug } },
          fields: ['id'],
          limit: 1,
        });

        if (!typeRows.length) {
          meals[meal.slug] = {
            label: meal.label,
            available: 0,
            dishes: [],
            error: `Тип "${meal.slug}" не найден`,
          };
          continue;
        }

        const typeId = typeRows[0]?.id;
        const targetMealCal = nutrition.target_calories * meal.ratio;
        const minCal = Math.floor(targetMealCal * 0.9);
        const maxCal = Math.ceil(targetMealCal * 1.1);

        const filters: any[] = [
          { status: { _eq: 'published' } },
          { calories: { _between: [minCal, maxCal] } },
          { dish_types:   { _some: { dish_types_id:   { _eq: typeId   } } } },
          { dish_targets: { _some: { dish_targets_id: { _eq: targetId } } } },
        ];

        if (excludedIds.size > 0) {
          filters.push({
            dish_categories: { _none: { dish_categories_id: { _in: [...excludedIds] } } },
          });
        }

        const dishes = await dishesService.readByQuery({
          filter: { _and: filters },
          limit: meal.limit,
          fields: ['id', 'name', 'slug', 'calories', 'recipe', 'ingredients'],
        });

        meals[meal.slug] = {
          label: meal.label,
          target_calories: Math.round(targetMealCal),
          calorie_range: [minCal, maxCal],
          available: dishes.length,
          dishes,
        };
      }

      return res.status(200).json({ success: true, nutrition, meals });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });
});