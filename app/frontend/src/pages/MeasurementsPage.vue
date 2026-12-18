<script setup lang="ts">
import { useMeasurementsPage } from '@/features/measurements/model/useMeasurementsPage';

const { records, series, form, saving, error, success, graphPoints, canvas, formatDate, save } = useMeasurementsPage();

const measurementFields = [
  { key: 'weight', label: 'Вес', unit: 'кг' },
  { key: 'waist', label: 'Талия', unit: 'см' },
  { key: 'hips', label: 'Бёдра', unit: 'см' },
  { key: 'chest', label: 'Грудь', unit: 'см' },
] as const;
</script>

<template>
  <section class="min-h-screen bg-slate-50">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
      <!-- Заголовок страницы -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Вес и параметры тела</h1>

        <p class="mt-2 text-slate-500">Отслеживайте изменения и сохраняйте историю своих замеров.</p>
      </div>

      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <!-- Форма добавления замера -->
        <aside class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-2">
          <h2 class="text-lg font-semibold text-slate-900">Новый замер</h2>

          <p class="mt-1 text-sm leading-relaxed text-slate-500">Укажите актуальные параметры тела.</p>

          <form class="mt-6 space-y-5" @submit.prevent="save">
            <!-- Дата замера -->
            <label class="block">
              <span class="text-sm font-medium text-slate-700"> Дата замера </span>

              <input
                v-model="form.measured_at"
                type="date"
                required
                class="mt-2 block w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10"
              />
            </label>

            <!-- Параметры тела -->
            <div class="grid grid-cols-2 gap-4">
              <label v-for="field in measurementFields" :key="field.key" class="block min-w-0">
                <span class="text-sm font-medium text-slate-700"> {{ field.label }}, {{ field.unit }} </span>

                <input
                  v-model="form[field.key]"
                  type="number"
                  min="0.01"
                  max="500"
                  step="0.01"
                  inputmode="decimal"
                  placeholder="—"
                  class="mt-2 block w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10"
                />
              </label>
            </div>

            <!-- Сохранение -->
            <button
              type="submit"
              :disabled="saving"
              class="flex w-full items-center justify-center rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {{ saving ? 'Сохранение…' : 'Сохранить замер' }}
            </button>

            <!-- Сообщения -->
            <p
              v-if="error"
              role="alert"
              class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {{ error }}
            </p>

            <p
              v-if="success"
              role="status"
              class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {{ success }}
            </p>
          </form>
        </aside>

        <!-- График -->
        <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-1">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">Динамика замеров</h2>

            <p class="mt-1 text-sm text-slate-500">Выберите показатель, чтобы увидеть его изменения.</p>
          </div>

          <!-- Переключатель показателей -->
          <div
            class="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-4"
            role="group"
            aria-label="Показатель графика"
          >
            <button
              v-for="field in measurementFields"
              :key="field.key"
              type="button"
              :aria-pressed="series === field.key"
              class="rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              :class="
                series === field.key
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              "
              @click="series = field.key"
            >
              {{ field.label }}
            </button>
          </div>

          <!-- Область графика -->
          <div class="mt-6">
            <div
              v-if="graphPoints.length < 2"
              class="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center"
            >
              <h3 class="font-medium text-slate-800">Пока недостаточно данных</h3>

              <p class="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
                Добавьте хотя бы два замера выбранного показателя, чтобы увидеть график изменений.
              </p>
            </div>

            <canvas
              v-show="graphPoints.length >= 2"
              ref="canvas"
              width="750"
              height="260"
              class="h-auto w-full"
              role="img"
              aria-label="График изменения выбранного показателя
                          по последовательности замеров"
            />
          </div>
        </div>
      </div>

      <!-- История замеров -->
      <div class="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
          <h2 class="text-lg font-semibold text-slate-900">История замеров</h2>

          <span class="text-sm text-slate-500"> Записей: {{ records.length }} </span>
        </div>

        <div v-if="records.length" class="overflow-x-auto">
          <table class="w-full whitespace-nowrap text-left text-sm">
            <thead class="border-y border-slate-200 bg-slate-50">
              <tr>
                <th scope="col" class="px-5 py-3.5 font-medium text-slate-500 sm:px-6">Дата</th>

                <th
                  v-for="field in measurementFields"
                  :key="field.key"
                  scope="col"
                  class="px-5 py-3.5 font-medium text-slate-500"
                >
                  {{ field.label }}, {{ field.unit }}
                </th>
              </tr>
            </thead>

            <tbody class="divide-y divide-slate-100">
              <tr v-for="record in records" :key="record.id" class="transition-colors hover:bg-slate-50">
                <td class="px-5 py-4 font-medium text-slate-900 sm:px-6">
                  {{ formatDate(record.measured_at) }}
                </td>

                <td v-for="field in measurementFields" :key="field.key" class="px-5 py-4 tabular-nums text-slate-700">
                  {{ record[field.key] ?? '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="border-t border-slate-100 px-6 py-12 text-center">
          <h3 class="font-medium text-slate-800">У вас пока нет замеров</h3>

          <p class="mt-2 text-sm text-slate-500">Сохраните первый замер, чтобы начать вести историю.</p>
        </div>
      </div>
    </div>
  </section>
</template>
