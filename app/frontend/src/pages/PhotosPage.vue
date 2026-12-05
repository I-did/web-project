<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { api, apiBase, accessToken, type ProgressPhoto } from '@/shared/api/cabinet';
const photos = ref<ProgressPhoto[]>([]);
const photoUrls = ref<Record<string, string>>({});
const error = ref('');
const success = ref('');
const loading = ref(false);
const selected = ref<File | null>(null);
const formats = ['image/jpeg', 'image/png', 'image/webp'];
function choose(event: Event) {
  selected.value = (event.target as HTMLInputElement).files?.[0] ?? null;
}
async function load() {
  photos.value = await api<ProgressPhoto[]>('/member-cabinet/photos');
  for (const [key, url] of Object.entries(photoUrls.value)) {
    URL.revokeObjectURL(url);
    delete photoUrls.value[key];
  }
  for (const photo of photos.value) {
    try {
      const response = await fetch(`${apiBase}/assets/${encodeURIComponent(photo.file_id)}`, {
        headers: { Authorization: `Bearer ${accessToken.value}` },
      });
      if (response.ok) photoUrls.value[photo.file_id] = URL.createObjectURL(await response.blob());
    } catch {
      /* Нет доступа к конкретному файлу — не показываем изображение. */
    }
  }
}
onBeforeUnmount(() => Object.values(photoUrls.value).forEach((url) => URL.revokeObjectURL(url)));
onMounted(async () => {
  try {
    await load();
  } catch (e) {
    error.value = String(e);
  }
});
async function upload() {
  error.value = '';
  success.value = '';
  if (!selected.value) {
    error.value = 'Выбери фотографию';
    return;
  }
  if (!formats.includes(selected.value.type) || selected.value.size > 5 * 1024 * 1024) {
    error.value = 'Разрешены JPG, PNG или WEBP до 5 МБ';
    return;
  }
  loading.value = true;
  try {
    const body = new FormData();
    body.append('file', selected.value);
    const data = await api<{ data: { id: string } }>('/files', { method: 'POST', body });
    await api('/member-cabinet/photos', { method: 'POST', body: JSON.stringify({ file_id: data.data.id }) });
    success.value = 'Фотография добавлена';
    await load();
    selected.value = null;
  } catch (e) {
    error.value = String(e);
  } finally {
    loading.value = false;
  }
}
// Токен передаётся только в заголовке запроса, не в URL картинки.
</script>
<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-10">
    <h1 class="text-3xl font-bold">Фото-прогресс</h1>
    <p class="text-slate-600">Загрузка необязательна. Принимаются JPG, PNG и WEBP размером до 5 МБ.</p>
    <form class="rounded-2xl bg-white p-6 shadow-sm" @submit.prevent="upload">
      <label class="block"
        >Выбрать файл <input type="file" accept="image/jpeg,image/png,image/webp" class="mt-3 block" @change="choose"
      /></label>
      <button :disabled="loading" class="mt-4 rounded-lg bg-emerald-700 px-5 py-3 text-white">
        Добавить фотографию
      </button>
      <p v-if="error" role="alert" class="mt-3 text-red-700">{{ error }}</p>
      <p v-if="success" role="status" class="mt-3 text-emerald-700">{{ success }}</p>
    </form>
    <div class="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      <figure v-for="photo in photos" :key="photo.id" class="overflow-hidden rounded-2xl bg-white p-3 shadow-sm">
        <img
          v-if="photoUrls[photo.file_id]"
          :src="photoUrls[photo.file_id]"
          alt="Фотография прогресса"
          class="h-60 w-full rounded-xl object-contain"
        />
        <figcaption class="mt-2 text-sm text-slate-600">
          {{ new Date(photo.created_at).toLocaleDateString('ru-RU') }}
        </figcaption>
      </figure>
    </div>
  </section>
</template>
