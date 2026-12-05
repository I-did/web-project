<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, type Profile } from '@/shared/api/cabinet';
const router = useRouter();
const data = ref<Profile | null>(null);
const error = ref('');
const resetting = ref(false);
onMounted(async () => {
  try {
    data.value = await api<Profile>('/member-cabinet/me');
  } catch (e) {
    error.value = String(e);
  }
});
async function reset() {
  if (!confirm('Удалить ответы анкеты, расчёт КБЖУ и подобранный план? История замеров и фотографии останутся.'))
    return;
  resetting.value = true;
  try {
    await api('/member-cabinet/reset-questionnaire', { method: 'POST' });
    await router.push('/questionnaire?reset=1');
  } catch (e) {
    error.value = String(e);
  } finally {
    resetting.value = false;
  }
}
const fmt = (n: unknown) => (typeof n === 'number' ? n.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) : '—');
</script>
<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-10">
    <h1 class="text-3xl font-bold">Личный кабинет</h1>
    <p v-if="error" role="alert" class="text-red-700">{{ error }}</p>
    <div v-if="data" class="space-y-6">
      <div class="rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="text-xl font-semibold">
          {{ [data.user.first_name, data.user.last_name].filter(Boolean).join(' ') || data.user.email }}
        </h2>
        <p class="text-slate-600">{{ data.user.email }}</p>
      </div>
      <template v-if="data.profile">
        <div class="grid gap-4 sm:grid-cols-3">
          <article class="rounded-2xl bg-white p-5 shadow-sm">
            <h2 class="font-semibold">Начальный вес</h2>
            <p class="mt-2 text-2xl">{{ fmt(Number(data.profile.answers.current_weight)) }} кг</p>
          </article>
          <article class="rounded-2xl bg-white p-5 shadow-sm">
            <h2 class="font-semibold">Целевой вес</h2>
            <p class="mt-2 text-2xl">{{ fmt(Number(data.profile.answers.desired_weight)) }} кг</p>
          </article>
          <article class="rounded-2xl bg-white p-5 shadow-sm">
            <h2 class="font-semibold">Суточная калорийность</h2>
            <p class="mt-2 text-2xl">{{ fmt(data.profile.nutrition.target_calories) }} ккал</p>
          </article>
        </div>
        <div class="rounded-2xl bg-white p-6 shadow-sm">
          <h2 class="text-xl font-semibold">Норма БЖУ</h2>
          <p class="mt-3">
            Белки: {{ fmt(data.profile.nutrition.macros.protein_g) }} г · Жиры:
            {{ fmt(data.profile.nutrition.macros.fat_g) }} г · Углеводы:
            {{ fmt(data.profile.nutrition.macros.carbs_g) }} г
          </p>
        </div>
        <RouterLink class="inline-block rounded-lg bg-emerald-700 px-5 py-3 text-white" to="/cabinet/nutrition"
          >Мой план питания</RouterLink
        >
      </template>
      <div v-else class="rounded-2xl bg-white p-6">
        <p>Анкета ещё не заполнена.</p>
        <RouterLink class="text-emerald-700 underline" to="/questionnaire">Пройти анкету</RouterLink>
      </div>
      <nav class="flex flex-wrap gap-4">
        <RouterLink class="text-emerald-700 underline" to="/cabinet/measurements">Вес и замеры</RouterLink
        ><RouterLink class="text-emerald-700 underline" to="/cabinet/photos">Фото-прогресс</RouterLink>
      </nav>
      <button
        :disabled="resetting"
        class="rounded-lg border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50"
        @click="reset"
      >
        Сбросить анкету
      </button>
    </div>
  </section>
</template>
