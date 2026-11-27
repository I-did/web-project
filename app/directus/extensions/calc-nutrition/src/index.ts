import { defineEndpoint } from '@directus/extensions-sdk';

export default defineEndpoint((router, context) => {
  router.get('/hello', (req, res) => {
    res.json({ message: 'Hello from Directus GET endpoint!' });
  });

  router.post('/submit', async (req, res) => {
    try {
	
			const answers = req.body.answers || req.body;
      const {
        goal, gender, breastfeeding_children,
        current_weight, height, age, daily_activity,
        excluded_categories = [],
        excluded_meat_products = [],
        excluded_milk_products = [],
        excluded_fish_products = [],
      } = answers;

			let bmr: number;
			if (gender === 'male') {
				bmr = 10 * current_weight + 6.25 * height - 5 * age + 5;
			} else {
				bmr = 10 * current_weight + 6.25 * height - 5 * age - 161;
			}

			if (gender === 'female' && breastfeeding_children === 'y') {
				bmr += 500;
			}

			const activityFactors = {
				'inactive': 1.2,
				'medium-active': 1.375,
				'high-active': 1.725,
			};

			const activityFactor = activityFactors[daily_activity as keyof typeof activityFactors];

			const goalFactors = {
				'weight-loss': 0.8,
				'weight-maintaining': 1.0,
				'weight-gain': 1.1,
			};

			const goalFactor = goalFactors[goal as keyof typeof goalFactors];

			const tdee = bmr * activityFactor;
			const targetCalories = tdee * goalFactor;

			const macros = {
        protein_g: (targetCalories * 0.30) / 4,
        fat_g: (targetCalories * 0.25) / 9,
        carbs_g: (targetCalories * 0.45) / 4,
      };

			const { services, getSchema } = context;
const { ItemsService } = services;
const schema = await getSchema();

const dishesService = new ItemsService('dishes', { schema, accountability: null });
const typesService = new ItemsService('dish_types', { schema, accountability: null });
const targetsService = new ItemsService('dish_targets', { schema, accountability: null });
const categoriesService = new ItemsService('dish_categories', { schema, accountability: null });

// --- 1. Получаем ID цели один раз ---
const targetRows = await targetsService.readByQuery({
  filter: { slug: { _eq: goal } },
  fields: ['id'],
  limit: 1,
});
if (!targetRows.length) {
  return res.status(400).json({ success: false, error: `Цель "${goal}" не найдена` });
}
const targetId = targetRows[0].id;

// --- 2. Загружаем все категории для исключений (с fallback по имени) ---
const allCategories = await categoriesService.readByQuery({
  fields: ['id', 'name', 'slug', 'parent'],
  limit: -1,
});

const nameToSlug = {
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

function findCategories(slug) {
  return allCategories.filter(
    (c) => c.slug === slug || nameToSlug[c.name] === slug
  );
}

const excludedIds = new Set();
for (const slug of excluded_categories) {
  for (const parent of findCategories(slug)) {
    excludedIds.add(parent.id);
    for (const child of allCategories.filter((c) => c.parent === parent.id)) {
      excludedIds.add(child.id);
    }
  }
}
for (const slug of [
  ...excluded_meat_products,
  ...excluded_milk_products,
  ...excluded_fish_products,
]) {
  if (slug === 'all') continue;
  for (const cat of findCategories(slug)) excludedIds.add(cat.id);
}

// --- 3. Приёмы пищи (включая snack2) ---
const mealTypes = [
  { slug: 'breakfast', label: 'Завтрак',   ratio: 0.25, limit: 28 },
  { slug: 'lunch',     label: 'Обед',      ratio: 0.30, limit: 28 },
  { slug: 'dinner',    label: 'Ужин',      ratio: 0.25, limit: 28 },
  { slug: 'snack',     label: 'Перекус 1', ratio: 0.10, limit: 28 },
  { slug: 'snack2',    label: 'Перекус 2', ratio: 0.10, limit: 28 },
];

	const meals = {};
	const queries = [];

	for (const meal of mealTypes) {
		// --- 3a. Получаем ID типа приёма по slug ---
		const typeRows = await typesService.readByQuery({
			filter: { slug: { _eq: meal.slug } },
			fields: ['id'],
			limit: 1,
		});

		if (!typeRows.length) {
			// Типа нет в справочнике — просто пропускаем, не роняем весь эндпоинт
			meals[meal.slug] = { label: meal.label, available: 0, dishes: [], error: `Тип "${meal.slug}" не найден` };
			continue;
		}
		const typeId = typeRows[0].id;

		const targetMealCal = targetCalories * meal.ratio;
		const minCal = Math.floor(targetMealCal * 0.9);
		const maxCal = Math.ceil(targetMealCal * 1.1);

		const filters = [
			{ status: { _eq: 'published' } },
			{ calories: { _between: [minCal, maxCal] } },
			{ dish_types:   { _some: { dish_types_id:   { _eq: typeId   } } } },
			{ dish_targets: { _some: { dish_targets_id: { _eq: targetId } } } },
		];

		if (excludedIds.size > 0) {
			filters.push({
				dish_categories: {
					_none: { dish_categories_id: { _in: [...excludedIds] } },
				},
			});
		}

		const dishes = await dishesService.readByQuery({
			filter: { _and: filters },
			limit: meal.limit,
			fields: ['id', 'name', 'slug', 'calories', 'recipe', 'ingredients'],
		});

		queries.push({
			filters
		});

		meals[meal.slug] = {
			label: meal.label,
			target_calories: Math.round(targetMealCal),
			calorie_range: [minCal, maxCal],
			available: dishes.length,
			dishes,
		};
	}

      res.status(200).json({
        success: true,
        nutrition: { bmr, tdee, target_calories: targetCalories, macros },
        meals,
				targetRows,
				targetId,
				allCategories,
				queries
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
});