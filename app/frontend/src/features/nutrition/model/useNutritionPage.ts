import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useNutritionStore } from '@/features/nutrition/model/store';
import type { Dish, Ingredient } from '@/shared/api/cabinet';
export function useNutritionPage() {
  const store = useNutritionStore();
  const { plan, error, loading, week, day, weekDays, selected } = storeToRefs(store);
  const { weeks, chooseWeek } = store;
  function getIngredients(value: Dish['ingredients']): Ingredient[] {
    if (!value) return [];
    try {
      const parsed: unknown = typeof value === 'string' ? JSON.parse(value) : value;
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is Ingredient => typeof item === 'object' && item !== null && typeof item.name === 'string'
      );
    } catch {
      return [];
    }
  }
  function ingredientLabel(ingredient: Ingredient): string {
    const quantity = ingredient.amount == null ? '' : ` — ${ingredient.amount}`;
    const unit = ingredient.units ?? ingredient.unit ?? '';
    return `${ingredient.name}${quantity}${unit ? ` ${unit}` : ''}`;
  }
  onMounted(() => {
    void store.load();
  });
  return { plan, error, loading, week, day, weeks, weekDays, selected, chooseWeek, getIngredients, ingredientLabel };
}
