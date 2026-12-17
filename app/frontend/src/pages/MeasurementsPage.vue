<script setup lang="ts">
import { useMeasurementsPage } from '@/features/measurements/model/useMeasurementsPage';
const { records, series, form, saving, error, success, graphPoints, canvas, formatDate, save } = useMeasurementsPage();
</script>
<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-10">
    <h1 class="text-3xl font-bold">Вес и параметры тела</h1>
    <!-- <p class="text-slate-600">Записи можно добавлять несколько раз в день — ограничение пока не включено.</p> -->
    <form class="grid gap-4 rounded-2xl bg-white p-6 shadow-sm sm:grid-cols-2" @submit.prevent="save">
      <label
        >Дата замера <input v-model="form.measured_at" type="date" required class="mt-1 w-full rounded-lg border p-3"
      /></label>
      <label
        >Вес, кг
        <input
          v-model="form.weight"
          type="number"
          min="0.01"
          max="500"
          step="0.01"
          class="mt-1 w-full rounded-lg border p-3"
      /></label>
      <label
        >Талия, см
        <input
          v-model="form.waist"
          type="number"
          min="0.01"
          max="500"
          step="0.01"
          class="mt-1 w-full rounded-lg border p-3"
      /></label>
      <label
        >Бедра, см
        <input
          v-model="form.hips"
          type="number"
          min="0.01"
          max="500"
          step="0.01"
          class="mt-1 w-full rounded-lg border p-3"
      /></label>
      <label
        >Грудь, см
        <input
          v-model="form.chest"
          type="number"
          min="0.01"
          max="500"
          step="0.01"
          class="mt-1 w-full rounded-lg border p-3"
      /></label>
      <div class="flex items-end">
        <button :disabled="saving" class="rounded-lg bg-emerald-700 px-5 py-3 text-white">Сохранить</button>
      </div>
      <p v-if="error" role="alert" class="text-red-700 sm:col-span-2">{{ error }}</p>
      <p v-if="success" role="status" class="text-emerald-700 sm:col-span-2">{{ success }}</p>
    </form>
    <div class="rounded-2xl bg-white p-6 shadow-sm">
      <h2 class="text-xl font-semibold">График замеров</h2>
      <label class="mt-4 block"
        >Показатель
        <select v-model="series" class="ml-2 rounded border p-2">
          <option value="weight">Вес</option>
          <option value="waist">Талия</option>
          <option value="hips">Бедра</option>
          <option value="chest">Грудь</option>
        </select></label
      >
      <p v-if="graphPoints.length < 2" class="mt-3 text-slate-600">
        Для графика нужно хотя бы два замера выбранного показателя.
      </p>
      <canvas
        v-show="graphPoints.length >= 2"
        ref="canvas"
        width="750"
        height="260"
        class="mt-4 h-auto w-full"
        role="img"
        aria-label="График изменения выбранного показателя по последовательности замеров"
      />
      <div class="mt-3 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr>
              <th class="p-2">Дата</th>
              <th class="p-2">Вес</th>
              <th class="p-2">Талия</th>
              <th class="p-2">Бедра</th>
              <th class="p-2">Грудь</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in records" :key="r.id" class="border-t">
              <td class="p-2">{{ formatDate(r.measured_at) }}</td>
              <td class="p-2">{{ r.weight ?? '—' }}</td>
              <td class="p-2">{{ r.waist ?? '—' }}</td>
              <td class="p-2">{{ r.hips ?? '—' }}</td>
              <td class="p-2">{{ r.chest ?? '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
