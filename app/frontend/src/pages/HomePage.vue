<script setup lang="ts">
import { useSessionStore } from '@/features/session/model/store';

const session = useSessionStore();

const steps = [
  {
    number: '01',
    title: 'Заполните анкету',
    description: 'Укажите свою цель, параметры тела, уровень активности и пищевые предпочтения.',
  },
  {
    number: '02',
    title: 'Получите план питания',
    description: 'Система рассчитает индивидуальные показатели и подберёт блюда на четыре недели.',
  },
  {
    number: '03',
    title: 'Отслеживайте прогресс',
    description: 'Сохраняйте замеры тела и фотографии, просматривайте историю и динамику показателей.',
  },
];

const exampleMeals = [
  {
    type: 'Завтрак',
    name: 'Овсяные панкейки с ягодами',
  },
  {
    type: 'Обед',
    name: 'Куриный плов',
  },
  {
    type: 'Ужин',
    name: 'Рис с тофу и овощами',
  },
];
</script>

<template>
  <div class="bg-slate-50">
    <main class="mx-auto max-w-7xl px-4 sm:px-6">
      <!-- Первый экран -->
      <section
        class="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16 lg:py-24"
      >
        <!-- Ценностное предложение -->
        <div>
          <h1 class="text-4xl leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Персональный план
            <span class="text-emerald-700"> питания на 28 дней </span>
          </h1>

          <p class="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Организуйте своё питание без ежедневного поиска блюд. Получите персональный календарь с рецептами и
            отслеживайте прогресс в одном личном кабинете.
          </p>

          <!-- Кнопки -->
          <div class="mt-8 flex flex-col gap-3 sm:flex-row">
            <template v-if="session.isAuthenticated">
              <RouterLink
                to="/cabinet"
                class="inline-flex items-center justify-center gap-5 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                Открыть личный кабинет
                <span aria-hidden="true">→</span>
              </RouterLink>

              <RouterLink
                to="/questionnaire"
                class="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700"
              >
                Перейти к анкете
              </RouterLink>
            </template>

            <template v-else>
              <RouterLink
                to="/payment"
                class="inline-flex items-center justify-center gap-5 rounded-xl bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                Оформить участие
                <span aria-hidden="true">→</span>
              </RouterLink>

              <RouterLink
                to="/login"
                class="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700"
              >
                Войти в кабинет
              </RouterLink>
            </template>
          </div>

          <!-- Характеристики программы -->
          <div class="mt-10 flex flex-wrap items-start gap-x-8 gap-y-5 border-t border-slate-200 pt-6 sm:gap-x-10">
            <div>
              <p class="text-2xl font-bold tracking-tight text-slate-900">28</p>

              <p class="mt-1 text-sm text-slate-500">дней программы</p>
            </div>

            <div>
              <p class="text-2xl font-bold tracking-tight text-slate-900">261</p>

              <p class="mt-1 text-sm text-slate-500">вариант приёма пищи</p>
            </div>

            <div>
              <p class="text-2xl font-bold tracking-tight text-slate-900">5</p>

              <p class="mt-1 text-sm text-slate-500">слотов меню в день</p>
            </div>
          </div>
        </div>

        <!-- Визуальный пример личного кабинета -->
        <div
          class="flex items-center justify-center rounded-3xl border border-emerald-100 bg-emerald-50 p-4 sm:p-8 lg:p-10"
        >
          <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-xs font-medium text-emerald-700">Пример меню</p>

                <h2 class="mt-1 text-xl font-bold tracking-tight text-slate-900">План питания</h2>
              </div>

              <span class="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-slate-500">
                Неделя 1
              </span>
            </div>

            <!-- Пример календаря -->
            <div class="mt-5 grid grid-cols-7 gap-1.5">
              <div
                v-for="n in 7"
                :key="n"
                class="rounded-lg border py-3 text-center text-sm font-medium tabular-nums"
                :class="
                  n === 1
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-100 bg-slate-50 text-slate-600'
                "
              >
                {{ n }}
              </div>
            </div>

            <div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <h3 class="font-semibold text-slate-900">День 1</h3>

              <span class="text-xs text-slate-500"> Пример карточек </span>
            </div>

            <!-- Примеры блюд -->
            <div class="mt-3 space-y-3">
              <article v-for="meal in exampleMeals" :key="meal.type" class="rounded-xl border border-slate-200 p-4">
                <div class="flex items-center gap-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />

                  <p class="text-xs font-medium text-emerald-700">
                    {{ meal.type }}
                  </p>
                </div>

                <h4 class="mt-2 text-sm leading-snug font-semibold text-slate-900">
                  {{ meal.name }}
                </h4>

                <p class="mt-1.5 text-xs text-slate-500">Рецепт и ингредиенты</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <!-- Как это работает -->
      <section class="border-t border-slate-200 py-12 sm:py-16 lg:py-20">
        <div class="mb-8">
          <h2 class="text-3xl font-bold tracking-tight text-slate-900">Как это работает</h2>
        </div>

        <div class="grid gap-4 md:grid-cols-3 lg:gap-6">
          <article
            v-for="step in steps"
            :key="step.number"
            class="rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-emerald-300 sm:p-7"
          >
            <div
              class="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-lg font-semibold tabular-nums text-emerald-700"
            >
              {{ step.number }}
            </div>

            <h3 class="mt-6 text-xl font-semibold tracking-tight text-slate-900">
              {{ step.title }}
            </h3>

            <p class="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {{ step.description }}
            </p>
          </article>
        </div>
      </section>
    </main>
  </div>
</template>
