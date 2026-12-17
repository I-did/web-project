<script setup lang="ts">
import { ref, watch } from 'vue';
import { usePhotosPage } from '@/features/photos/model/usePhotosPage';

const { photos, photoUrls, error, success, loading, choose, upload } = usePhotosPage();

const fileInput = ref<HTMLInputElement | null>(null);
const fileName = ref<string | null>(null);
const isDragging = ref(false);

function onFileChange(event: Event) {
  choose(event);
  const input = event.target as HTMLInputElement;
  fileName.value = input.files?.[0]?.name ?? null;
}

function onDrop(event: DragEvent) {
  event.preventDefault();

  isDragging.value = false;

  if (loading.value) return;

  const files = event.dataTransfer?.files;
  if (!files?.length || !fileInput.value || !files[0]) return;

  const dt = new DataTransfer();
  dt.items.add(files[0]);
  fileInput.value.files = dt.files;
  fileInput.value.dispatchEvent(new Event('change', { bubbles: true }));
}

watch(success, (v) => {
  if (v) {
    fileName.value = null;
    if (fileInput.value) fileInput.value.value = '';
  }
});
</script>

<template>
  <section class="mx-auto max-w-5xl space-y-6 px-4 py-10">
    <h1 class="text-3xl font-bold tracking-tight text-slate-900">Фото-прогресс</h1>

    <form class="rounded-2xl bg-white p-6 shadow-sm" @submit.prevent="upload">
      <label
        class="group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors"
        :class="
          isDragging
            ? 'border-emerald-500 bg-emerald-50/60'
            : 'border-slate-300 bg-slate-50/60 hover:border-emerald-400 hover:bg-emerald-50/40 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20'
        "
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop="onDrop"
      >
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          class="sr-only"
          :disabled="loading"
          @change="onFileChange"
        />

        <span
          class="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100"
        >
          <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
            />
          </svg>
        </span>

        <p class="mt-4 text-sm font-medium text-slate-700">
          <span class="text-emerald-700">Выберите файл</span> или перетащите сюда
        </p>
        <p class="mt-1 text-xs text-slate-500">JPG, PNG или WEBP · до 5 МБ</p>

        <p
          v-if="fileName"
          class="mt-4 max-w-full truncate rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm"
          :title="fileName"
        >
          {{ fileName }}
        </p>
      </label>

      <div class="mt-5 flex items-center justify-end">
        <button
          type="submit"
          :disabled="loading || !fileName"
          class="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            v-if="loading"
            class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            aria-hidden="true"
          ></span>
          Отправить фото
        </button>
      </div>

      <p
        v-if="error"
        role="alert"
        class="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        {{ error }}
      </p>
      <p
        v-if="success"
        role="status"
        class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
      >
        {{ success }}
      </p>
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
