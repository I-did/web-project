<script setup lang="ts">
import { computed } from 'vue';
import { useCabinetPage } from '@/features/cabinet/model/useCabinetPage';

const { data, error, resetting, fmt, reset } = useCabinetPage();

const displayName = computed(() => {
  const user = data.value?.user;

  return [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim() || user?.email || 'Участник';
});

const initials = computed(() =>
  displayName.value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
);
</script>

<template>
  <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
    <!-- Шапка личного кабинета -->
    <header class="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Личный кабинет</h1>

        <p class="mt-2 text-sm text-slate-500 sm:text-base">Ваш план питания и история прогресса</p>
      </div>

      <!-- Информация об участнике -->
      <div v-if="data" class="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700"
        >
          {{ initials }}
        </div>

        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-slate-900">
            {{ displayName }}
          </p>

          <p class="truncate text-xs text-slate-500">
            {{ data.user.email }}
          </p>
        </div>
      </div>
    </header>

    <!-- Ошибка -->
    <div v-if="error" role="alert" class="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      {{ error }}
    </div>

    <!-- Загрузка -->
    <div
      v-if="!data && !error"
      role="status"
      class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500"
    >
      <span
        class="h-5 w-5 animate-spin rounded-full border-2 border-emerald-100 border-t-emerald-600"
        aria-hidden="true"
      />

      Загружаем личный кабинет…
    </div>

    <template v-if="data">
      <!-- Основной макет -->
      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <!-- Левая колонка: параметры -->
        <div class="min-w-0 space-y-6">
          <template v-if="data.profile">
            <!-- Параметры участника -->
            <section class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 class="text-xl font-semibold tracking-tight text-slate-900">Параметры участника</h2>

              <div class="mt-5 grid grid-cols-2 gap-3">
                <!-- Начальный вес -->
                <article class="rounded-xl bg-slate-50 p-4 sm:p-5">
                  <p class="text-sm font-medium text-slate-500">Начальный вес</p>

                  <p class="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                    {{ fmt(Number(data.profile.answers.current_weight)) }}

                    <span class="text-sm font-normal text-slate-500"> кг </span>
                  </p>
                </article>

                <!-- Целевой вес -->
                <article class="rounded-xl bg-slate-50 p-4 sm:p-5">
                  <p class="text-sm font-medium text-slate-500">Целевой вес</p>

                  <p class="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                    {{ fmt(Number(data.profile.answers.desired_weight)) }}

                    <span class="text-sm font-normal text-slate-500"> кг </span>
                  </p>
                </article>

                <!-- Калорийность -->
                <article class="col-span-2 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
                  <p class="text-sm font-medium text-emerald-700">Расчётная суточная калорийность</p>

                  <p class="mt-3 text-4xl font-bold tracking-tight tabular-nums text-emerald-800">
                    {{ fmt(data.profile.nutrition.target_calories) }}

                    <span class="text-base font-normal text-emerald-700"> ккал </span>
                  </p>
                </article>
              </div>
            </section>

            <!-- Показатели БЖУ -->
            <section class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 class="text-xl font-semibold tracking-tight text-slate-900">Суточные показатели БЖУ</h2>

              <div class="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                <article class="rounded-xl bg-slate-50 p-3 sm:p-4">
                  <p class="text-xs font-medium text-slate-500 sm:text-sm">Белки</p>

                  <p class="mt-2 text-2xl font-bold tabular-nums text-slate-900">
                    {{ fmt(data.profile.nutrition.macros.protein_g) }}

                    <span class="text-xs font-normal text-slate-500">г</span>
                  </p>
                </article>

                <article class="rounded-xl bg-slate-50 p-3 sm:p-4">
                  <p class="text-xs font-medium text-slate-500 sm:text-sm">Жиры</p>

                  <p class="mt-2 text-2xl font-bold tabular-nums text-slate-900">
                    {{ fmt(data.profile.nutrition.macros.fat_g) }}

                    <span class="text-xs font-normal text-slate-500">г</span>
                  </p>
                </article>

                <article class="rounded-xl bg-slate-50 p-3 sm:p-4">
                  <p class="text-xs font-medium text-slate-500 sm:text-sm">Углеводы</p>

                  <p class="mt-2 text-2xl font-bold tabular-nums text-slate-900">
                    {{ fmt(data.profile.nutrition.macros.carbs_g) }}

                    <span class="text-xs font-normal text-slate-500">г</span>
                  </p>
                </article>
              </div>
            </section>

            <!-- Управление анкетой -->
            <section
              class="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div class="min-w-0">
                <h3 class="font-semibold text-slate-900">Изменить параметры анкеты</h3>

                <p class="mt-1 text-sm leading-relaxed text-slate-500">История замеров и фотографий сохранится.</p>
              </div>

              <button
                type="button"
                :disabled="resetting"
                class="shrink-0 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                @click="reset"
              >
                {{ resetting ? 'Сбрасываем…' : 'Сбросить анкету' }}
              </button>
            </section>
          </template>

          <!-- Незавершённая анкета -->
          <section v-else class="rounded-2xl border border-emerald-100 bg-emerald-50 p-6 sm:p-8">
            <h2 class="text-2xl font-bold tracking-tight text-slate-900">Создайте свой план питания</h2>

            <p class="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
              Заполните анкету, чтобы получить персональный календарь питания на четыре недели.
            </p>

            <RouterLink
              to="/questionnaire"
              class="mt-6 inline-flex items-center gap-5 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-800"
            >
              Пройти анкету
              <span aria-hidden="true">→</span>
            </RouterLink>
          </section>
        </div>

        <!-- Правая колонка: разделы кабинета -->
        <nav class="space-y-4" aria-label="Разделы личного кабинета">
          <!-- Главный раздел: питание -->
          <RouterLink
            v-if="data.profile"
            to="/cabinet/nutrition"
            class="group block rounded-2xl bg-emerald-700 p-6 text-white transition-colors hover:bg-emerald-800"
          >
            <p class="text-sm font-medium text-emerald-200">28 дней · 4 недели</p>

            <h2 class="mt-3 text-2xl font-bold tracking-tight">Мой план питания</h2>

            <p class="mt-2 text-sm leading-relaxed text-emerald-100">Персональное меню, рецепты и ингредиенты.</p>

            <div class="mt-6 flex items-center justify-between border-t border-white/20 pt-4">
              <span class="text-sm font-medium"> Открыть меню </span>

              <span aria-hidden="true" class="text-xl transition-transform group-hover:translate-x-1"> → </span>
            </div>
          </RouterLink>

          <!-- Вес и параметры тела -->
          <RouterLink
            to="/cabinet/measurements"
            class="group block rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-300"
          >
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="text-lg font-semibold tracking-tight text-slate-900">Вес и параметры тела</h2>

                <p class="mt-2 text-sm leading-relaxed text-slate-500">
                  Добавляйте замеры и отслеживайте динамику показателей.
                </p>
              </div>

              <span
                aria-hidden="true"
                class="shrink-0 text-xl text-emerald-700 transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </RouterLink>

          <!-- Фото-прогресс -->
          <RouterLink
            to="/cabinet/photos"
            class="group block rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-300"
          >
            <div class="flex items-start justify-between gap-4">
              <div>
                <h2 class="text-lg font-semibold tracking-tight text-slate-900">Фото-прогресс</h2>

                <p class="mt-2 text-sm leading-relaxed text-slate-500">
                  Загружайте фотографии и просматривайте историю.
                </p>
              </div>

              <span
                aria-hidden="true"
                class="shrink-0 text-xl text-emerald-700 transition-transform group-hover:translate-x-1"
              >
                →
              </span>
            </div>
          </RouterLink>
        </nav>
      </div>
    </template>
  </section>
</template>
