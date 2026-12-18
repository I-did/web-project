<script setup lang="ts">
import { useNutritionPage } from '@/features/nutrition/model/useNutritionPage';

const { plan, error, loading, week, day, weeks, weekDays, selected, chooseWeek, getIngredients, ingredientLabel } =
  useNutritionPage();

const formatCalories = (value: number) => Math.round(value).toLocaleString('ru-RU');
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
    <!-- Заголовок страницы -->
    <header class="mb-8">
      <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Мой план питания</h1>

      <p class="mt-2 text-sm text-slate-500 sm:text-base">Персональное меню на 28 дней</p>
    </header>

    <!-- Загрузка -->
    <div
      v-if="loading"
      role="status"
      class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-slate-500"
    >
      <span
        class="h-5 w-5 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-600"
        aria-hidden="true"
      />
      Загружаем меню…
    </div>

    <!-- Ошибка -->
    <div v-else-if="error" role="alert" class="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
      {{ error }}
    </div>

    <template v-else-if="plan && selected">
      <div class="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <!-- Боковая навигация -->
        <aside class="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
          <h2 class="text-lg font-semibold tracking-tight text-slate-900">Календарь питания</h2>

          <!-- Выбор недели -->
          <nav class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2" aria-label="Недели питания">
            <button
              v-for="n in weeks"
              :key="n"
              type="button"
              class="rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors"
              :class="
                week === n
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50'
              "
              :aria-pressed="week === n"
              @click="chooseWeek(n)"
            >
              Неделя {{ n }}
            </button>
          </nav>

          <div class="my-5 border-t border-slate-100" />

          <!-- Выбор дня -->
          <nav class="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-1" aria-label="Дни питания">
            <button
              v-for="item in weekDays"
              :key="item.day"
              type="button"
              class="flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm transition-all lg:justify-between"
              :class="
                day === item.day
                  ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-800'
                  : 'border-transparent bg-slate-50 text-slate-600 hover:bg-slate-100 lg:bg-transparent'
              "
              :aria-pressed="day === item.day"
              @click="day = item.day"
            >
              <span>День {{ item.day }}</span>

              <span
                v-if="day === item.day"
                class="hidden h-2 w-2 rounded-full bg-emerald-600 lg:block"
                aria-hidden="true"
              />
            </button>
          </nav>
        </aside>

        <!-- Основной контент -->
        <div class="min-w-0 space-y-6">
          <!-- Сводка дня -->
          <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div class="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p class="text-sm font-medium text-emerald-700">Неделя {{ selected.week }} из {{ weeks.length }}</p>

                <h2 class="mt-1 text-3xl font-bold tracking-tight text-slate-900">День {{ selected.day }}</h2>
              </div>

              <!-- Калорийность -->
              <div class="grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-slate-50 px-4 py-3">
                  <p class="text-xs font-medium text-slate-500">По меню</p>

                  <p class="mt-1 text-xl font-bold tabular-nums text-slate-900">
                    {{ formatCalories(selected.total_calories) }}
                    <span class="text-xs font-normal text-slate-500">ккал</span>
                  </p>
                </div>

                <div class="rounded-xl bg-emerald-50 px-4 py-3">
                  <p class="text-xs font-medium text-emerald-700">Расчётная цель</p>

                  <p class="mt-1 text-xl font-bold tabular-nums text-emerald-800">
                    {{ formatCalories(selected.target_calories) }}
                    <span class="text-xs font-normal">ккал</span>
                  </p>
                </div>
              </div>
            </div>

            <div
              v-if="selected.warnings.length"
              role="status"
              class="border-t border-amber-100 bg-amber-50 px-6 py-3 text-sm text-amber-800"
            >
              Для некоторых приёмов пищи не удалось подобрать блюда.
            </div>
          </div>

          <!-- Приёмы пищи -->
          <div class="space-y-4">
            <section
              v-for="slot in selected.slots"
              :key="`${selected.day}-${slot.key}`"
              class="overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div class="grid md:grid-cols-[180px_minmax(0,1fr)]">
                <!-- Информация о приёме пищи -->
                <div class="border-b border-slate-100 bg-slate-50/80 p-5 md:border-r md:border-b-0">
                  <h3 class="text-lg font-semibold tracking-tight text-slate-900">
                    {{ slot.label }}
                  </h3>

                  <div v-if="slot.dishes.length" class="mt-3 text-xl font-semibold tabular-nums text-slate-800">
                    {{ formatCalories(slot.calories) }}
                    <span class="text-sm font-normal text-slate-500"> ккал </span>
                  </div>

                  <p v-else class="mt-3 text-sm text-slate-500">Нет блюд</p>

                  <p class="mt-1 text-xs text-slate-500">Цель ≈ {{ formatCalories(slot.target_calories) }} ккал</p>
                </div>

                <!-- Содержимое приёма пищи -->
                <div class="min-w-0 p-4 sm:p-5">
                  <div
                    v-if="slot.warning"
                    class="mb-3 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-800"
                  >
                    {{ slot.warning }}
                  </div>

                  <div
                    v-if="slot.dishes.length"
                    class="grid gap-3"
                    :class="slot.dishes.length > 1 ? 'xl:grid-cols-2' : 'grid-cols-1'"
                  >
                    <!-- Карточка блюда -->
                    <article
                      v-for="dish in slot.dishes"
                      :key="dish.id"
                      class="min-w-0 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-200"
                    >
                      <div class="flex items-start justify-between gap-4">
                        <h4 class="text-base leading-snug font-semibold break-words text-slate-900">
                          {{ dish.name }}
                        </h4>

                        <span
                          class="shrink-0 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-600"
                        >
                          {{ formatCalories(dish.calories) }} ккал
                        </span>
                      </div>

                      <!-- Раскрываемый рецепт -->
                      <details v-if="dish.ingredients || dish.recipe" class="group mt-4 border-t border-slate-100 pt-3">
                        <summary
                          class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-900 [&::-webkit-details-marker]:hidden"
                        >
                          <span>Рецепт и ингредиенты</span>

                          <span
                            class="mr-1 h-2 w-2 shrink-0 rotate-45 border-r border-b border-current transition-transform group-open:rotate-[225deg]"
                            aria-hidden="true"
                          />
                        </summary>

                        <div class="mt-4 space-y-4">
                          <!-- Ингредиенты -->
                          <div v-if="getIngredients(dish.ingredients).length">
                            <h5 class="mb-2 text-sm font-semibold text-slate-900">Ингредиенты</h5>

                            <ul class="overflow-hidden rounded-lg bg-slate-50">
                              <li
                                v-for="(ingredient, idx) in getIngredients(dish.ingredients)"
                                :key="idx"
                                class="flex items-center gap-3 border-b border-slate-100 px-3 py-2.5 text-sm text-slate-600 last:border-b-0"
                              >
                                <span class="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />

                                {{ ingredientLabel(ingredient) }}
                              </li>
                            </ul>
                          </div>

                          <!-- Способ приготовления -->
                          <div v-if="dish.recipe">
                            <h5 class="mb-2 text-sm font-semibold text-slate-900">Приготовление</h5>

                            <p class="text-sm leading-relaxed whitespace-pre-wrap text-slate-600">
                              {{ dish.recipe }}
                            </p>
                          </div>
                        </div>
                      </details>
                    </article>
                  </div>

                  <p v-else-if="!slot.warning" class="py-3 text-sm text-slate-500">Подходящие блюда не найдены.</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="rounded-2xl border border-slate-200 bg-white p-6 text-slate-500">
      План питания пока недоступен.
    </div>
  </section>
</template>
