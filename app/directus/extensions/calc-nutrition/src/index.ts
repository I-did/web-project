import { defineEndpoint } from '@directus/extensions-sdk';
import { validateAll, pruneInvisibleAnswers } from '../../../../shared/questionnaire/validate';
import type { QuestionnaireAnswers } from '../../../../shared/questionnaire/types';
import { calculateNutrition } from '../../../../shared/nutrition';
import { ensureCabinetSchema } from '../../../../shared/cabinet/schema';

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

// На старых выгрузках справочников slug отсутствует, поэтому поддерживаем поиск по имени.
const GOAL_NAMES: Record<string, string> = {
  'weight-loss': 'Снижение веса',
  'weight-gain': 'Набор массы',
  'weight-maintaining': 'Поддержание веса',
};

// Дополнительная защита на случай, когда у мясного блюда не заполнены категории.
const MEAT_WORDS = /мяс|говяд|телят|свин|куриц|курин|индей|баран|ягнят|утин|утк|гусин|гус[ья]|кролик|переп[её]л|бекон|ветчин|колбас|сосиск|фарш|печен[ьи]/i;

function containsExcludedMeat(dish: { name?: string; ingredients?: unknown }): boolean {
  const ingredients = typeof dish.ingredients === 'string'
    ? dish.ingredients
    : JSON.stringify(dish.ingredients ?? '');
  return MEAT_WORDS.test(`${dish.name ?? ''} ${ingredients}`);
}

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
      const userId = req.accountability?.user;
      if (!userId) return res.status(401).json({ success: false, error: 'Сначала войдите в личный кабинет' });
      const answers: QuestionnaireAnswers = structuredClone(req.body?.answers ?? req.body ?? {});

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
        filter: { _or: [
          { slug: { _eq: String(answers.goal) } },
          { name: { _eq: GOAL_NAMES[String(answers.goal)] ?? '' } },
        ] },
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
          filter: { _or: [
            { slug: { _eq: meal.slug } },
            { name: { _eq: meal.label } },
          ] },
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

        const fields = ['id', 'name', 'slug', 'calories', 'recipe', 'ingredients'];
        const excludeMeat = excludedCategories.includes('myaso');
        // Категории в учебной базе заполнены не у всех блюд. При исключении
        // мяса дополнительно проверяем названия и ингредиенты.
        const rawDishes = await dishesService.readByQuery({
          filter: { _and: filters },
          limit: -1,
          fields,
        });
        const dishes = (excludeMeat
          ? rawDishes.filter((dish: any) => !containsExcludedMeat(dish))
          : rawDishes).slice(0, meal.limit);

        // Если для приёма пищи нет отдельного блюда в заданном диапазоне
        // калорийности, подбираем пару разных блюд того же типа.
        // Фильтры цели и исключённых продуктов сохраняются.
        const combinations: { dishes: unknown[]; total_calories: number }[] = [];
        if (dishes.length === 0 && ['breakfast', 'lunch', 'dinner'].includes(meal.slug)) {
          const candidateFilters = filters.filter((f: any) => !('calories' in f));
          const rawCandidates = await dishesService.readByQuery({
            filter: { _and: candidateFilters },
            limit: -1,
            fields,
          });
          const candidates = (excludeMeat
            ? rawCandidates.filter((dish: any) => !containsExcludedMeat(dish))
            : rawCandidates).filter((dish: any) => Number(dish.calories) > 0);
          const pairs: { dishes: unknown[]; total_calories: number; deviation: number }[] = [];
          for (let i = 0; i < candidates.length; i++) {
            for (let j = i + 1; j < candidates.length; j++) {
              const first = candidates[i]!;
              const second = candidates[j]!;
              const total = Number(first.calories) + Number(second.calories);
              if (total >= minCal && total <= maxCal) {
                pairs.push({
                  dishes: [first, second],
                  total_calories: total,
                  deviation: Math.abs(total - targetMealCal),
                });
              }
            }
          }
          pairs.sort((a, b) => a.deviation - b.deviation);
          combinations.push(...pairs.slice(0, 3).map(({ dishes, total_calories }) => ({
            dishes, total_calories,
          })));
        }

        meals[meal.slug] = {
          label: meal.label,
          target_calories: Math.round(targetMealCal),
          calorie_range: [minCal, maxCal],
          available: dishes.length + combinations.length,
          dishes,
          combinations,
        };
      }

      // Сохраняем единый снимок анкеты, КБЖУ и подобранных блюд конкретного пользователя.
      await ensureCabinetSchema(context.database);
      await context.database('kbzhu_profiles').insert({
        user_id: userId, answers: JSON.stringify(answers), nutrition: JSON.stringify(nutrition),
        meals: JSON.stringify(meals), updated_at: new Date(),
      }).onConflict('user_id').merge(['answers', 'nutrition', 'meals', 'updated_at']);
      return res.status(200).json({ success: true, nutrition, meals });
    } catch (error: any) {
      return res.status(500).json({ success: false, error: error.message });
    }
  });
});