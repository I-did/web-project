<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { api, type Dish, type Ingredient, type Plan28 } from '@/shared/api/cabinet';

const plan = ref<Plan28 | null>(null);
const error = ref('');
const loading = ref(true);
const week = ref(1);
const day = ref(1);
const weeks = [1, 2, 3, 4];
const weekDays = computed(() => plan.value?.days.filter((item) => item.week === week.value) ?? []);
const selected = computed(() => plan.value?.days.find((item) => item.day === day.value));

function chooseWeek(value: number) {
  week.value = value;
  day.value = (value - 1) * 7 + 1;
}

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

onMounted(async () => {
  try {
    plan.value = await api<Plan28>('/member-cabinet/plan');
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-10">
    <h1 class="text-3xl font-bold">Мой план питания на 28 дней</h1>
    <p class="mt-2 text-slate-600">Четыре недели меню из подходящих блюд. Блюда подобраны по анкете и норме калорий.</p>

    <p v-if="loading" role="status" class="mt-5 text-slate-600">Загружаем меню…</p>
    <p v-else-if="error" role="alert" class="mt-5 text-red-700">{{ error }}</p>

    <template v-else-if="plan && selected">
      <nav class="mt-7 flex flex-wrap gap-2" aria-label="Недели питания">
        <button
          v-for="n in weeks"
          :key="n"
          type="button"
          class="rounded-lg border px-4 py-2"
          :class="
            week === n ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300 bg-white text-slate-700'
          "
          :aria-pressed="week === n"
          @click="chooseWeek(n)"
        >
          Неделя {{ n }}
        </button>
      </nav>

      <nav class="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7" aria-label="Дни недели">
        <button
          v-for="item in weekDays"
          :key="item.day"
          type="button"
          class="rounded-lg border px-2 py-3 text-center"
          :class="
            day === item.day
              ? 'border-emerald-700 bg-emerald-50 font-semibold text-emerald-800'
              : 'border-slate-200 bg-white'
          "
          :aria-pressed="day === item.day"
          @click="day = item.day"
        >
          День {{ item.day }}
        </button>
      </nav>

      <div class="mt-6 rounded-2xl bg-white p-5 shadow-sm">
        <h2 class="text-xl font-semibold">День {{ selected.day }} · Неделя {{ selected.week }}</h2>
        <p class="mt-2 text-slate-600">
          По меню: {{ Math.round(selected.total_calories) }} ккал · Цель: ≈
          {{ Math.round(selected.target_calories) }} ккал
        </p>
        <p v-if="selected.warnings.length" class="mt-2 text-amber-700" role="status">
          Для некоторых приёмов пищи не удалось подобрать блюда. Проверь ограничения анкеты и доступный каталог.
        </p>
      </div>

      <div v-for="slot in selected.slots" :key="slot.key" class="mt-6">
        <h3 class="text-xl font-semibold">
          {{ slot.label }}
          <span class="text-sm font-normal text-slate-500"
            >{{ slot.calories ? `${Math.round(slot.calories)} ккал` : 'нет блюд' }} · цель ≈
            {{ Math.round(slot.target_calories) }} ккал</span
          >
        </h3>
        <p v-if="slot.warning" class="mt-2 text-amber-700">{{ slot.warning }}</p>
        <div v-if="slot.dishes.length" class="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <article v-for="dish in slot.dishes" :key="dish.id" class="rounded-2xl bg-white p-5 shadow-sm">
            <h4 class="font-semibold">{{ dish.name }}</h4>
            <p class="mt-1 text-slate-600">{{ dish.calories }} ккал</p>
            <details v-if="dish.ingredients || dish.recipe" class="mt-3">
              <summary class="cursor-pointer text-emerald-700">Рецепт и ингредиенты</summary>
              <template v-if="getIngredients(dish.ingredients).length">
                <h5 class="mt-3 font-semibold">Ингредиенты</h5>
                <ul class="mt-1 list-disc pl-5 text-sm">
                  <li v-for="(ingredient, idx) in getIngredients(dish.ingredients)" :key="idx">
                    {{ ingredientLabel(ingredient) }}
                  </li>
                </ul>
              </template>
              <p v-if="dish.recipe" class="mt-3 whitespace-pre-wrap text-sm">{{ dish.recipe }}</p>
            </details>
          </article>
        </div>
      </div>
    </template>
  </section>
</template>
