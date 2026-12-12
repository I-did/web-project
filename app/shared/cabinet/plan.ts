// Чистый генератор календаря: не знает о Directus, пользователях, БД или HTTP.
// Использует ТОЛЬКО уже отфильтрованные варианты из расчёта КБЖУ.
export type PlanDish = {
  id: string | number;
  name: string;
  calories: number;
  recipe?: string;
  ingredients?: unknown;
};

export type MealPool = {
  label: string;
  target_calories?: number;
  dishes?: PlanDish[];
  combinations?: { dishes: PlanDish[]; total_calories: number }[];
  error?: string;
};

export type PlanSlot = {
  key: string;
  label: string;
  target_calories: number;
  calories: number;
  dishes: PlanDish[];
  warning?: string;
};

export type PlanDay = {
  day: number;
  week: number;
  slots: PlanSlot[];
  total_calories: number;
  target_calories: number;
  warnings: string[];
};

export type Plan28 = { days: PlanDay[]; days_count: number; weeks_count: number };

const ORDER = ['breakfast', 'lunch', 'dinner', 'snack', 'snack2'] as const;

export function buildPlan28(meals: Record<string, MealPool>): Plan28 {
  const days: PlanDay[] = [];
  for (let dayIndex = 0; dayIndex < 28; dayIndex++) {
    const slots: PlanSlot[] = [];
    for (let slotIndex = 0; slotIndex < ORDER.length; slotIndex++) {
      const key = ORDER[slotIndex]!;
      const pool = meals[key];
      const target = Number(pool?.target_calories) || 0;
      // Одиночные блюда и пары уже прошли проверку цели/исключённых продуктов.
      const singles = (pool?.dishes ?? [])
        .filter((dish) => Number(dish.calories) > 0)
        .map((dish) => ({ dishes: [dish], calories: Number(dish.calories) }));
      const pairs = (pool?.combinations ?? [])
        .filter((combo) => combo.dishes.length >= 2 && combo.dishes.every((dish) => Number(dish.calories) > 0))
        .map((combo) => ({
          dishes: combo.dishes,
          calories: combo.dishes.reduce((sum, dish) => sum + Number(dish.calories), 0),
        }));
      const options = [...singles, ...pairs];
      // Последовательное циклическое чередование: одна анкета = один и тот же план.
      // Для второго перекуса смещаем вариант относительно первого, если это возможно.
      const offset = key === 'snack2' ? 1 : 0;
      const chosen = options.length ? options[(dayIndex + offset) % options.length] : undefined;
      slots.push({
        key,
        label: pool?.label ?? key,
        target_calories: target,
        calories: chosen?.calories ?? 0,
        dishes: chosen?.dishes ?? [],
        ...(!chosen
          ? { warning: pool?.error || 'Нет подходящих блюд: требуется расширить каталог или изменить правила подбора' }
          : {}),
      });
    }
    days.push({
      day: dayIndex + 1,
      week: Math.floor(dayIndex / 7) + 1,
      slots,
      total_calories: slots.reduce((sum, slot) => sum + slot.calories, 0),
      target_calories: slots.reduce((sum, slot) => sum + slot.target_calories, 0),
      warnings: slots.filter((slot) => slot.warning).map((slot) => `${slot.label}: ${slot.warning}`),
    });
  }
  return { days, days_count: 28, weeks_count: 4 };
}
