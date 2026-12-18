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

    if (fileInput.value) {
      fileInput.value.value = '';
    }
  }
});
</script>

<template>
  <section class="min-h-screen bg-slate-50">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
      <!-- Заголовок страницы -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Фото-прогресс</h1>

        <p class="mt-2 text-slate-500">Сохраняйте фотографии и отслеживайте свои изменения.</p>
      </div>

      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <!-- Загрузка фотографии -->
        <aside class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-2">
          <h2 class="text-lg font-semibold text-slate-900">Новое фото</h2>

          <p class="mt-1 text-sm leading-relaxed text-slate-500">Добавьте фотографию своего прогресса.</p>

          <form class="mt-6 space-y-4" @submit.prevent="upload">
            <!-- Область Drag & Drop -->
            <label
              class="group relative flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors"
              :class="[
                isDragging
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-slate-200 bg-slate-50 hover:border-emerald-400 hover:bg-emerald-50/50',
                loading
                  ? 'cursor-not-allowed opacity-60'
                  : 'focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-600/10',
              ]"
              @dragover.prevent="isDragging = !loading"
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
                class="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-100"
                aria-hidden="true"
              >
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.8">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
                  />
                </svg>
              </span>

              <span class="mt-4 text-sm font-semibold text-emerald-700"> Выберите файл </span>

              <span class="mt-1 text-sm text-slate-500"> или перетащите его сюда </span>

              <span class="mt-3 text-xs text-slate-400"> JPG, PNG, WEBP · до 5 МБ </span>
            </label>

            <!-- Выбранный файл -->
            <div v-if="fileName" class="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p class="text-xs font-medium text-slate-500">Выбранный файл</p>

              <p class="mt-1 truncate text-sm font-medium text-slate-800" :title="fileName">
                {{ fileName }}
              </p>
            </div>

            <!-- Загрузка -->
            <button
              type="submit"
              :disabled="loading || !fileName"
              class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                v-if="loading"
                class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />

              {{ loading ? 'Загрузка…' : 'Сохранить фото' }}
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

        <!-- История фотографий -->
        <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-1">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-lg font-semibold text-slate-900">История фотографий</h2>

            <span class="text-sm text-slate-500"> Фотографий: {{ photos.length }} </span>
          </div>

          <!-- Галерея -->
          <div v-if="photos.length" class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <figure
              v-for="photo in photos"
              :key="photo.id"
              class="overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div class="aspect-[3/4] overflow-hidden bg-slate-100">
                <img
                  v-if="photoUrls[photo.file_id]"
                  :src="photoUrls[photo.file_id]"
                  alt="Фотография прогресса"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-contain"
                />

                <div v-else class="flex h-full items-center justify-center px-4 text-center text-sm text-slate-400">
                  Изображение недоступно
                </div>
              </div>

              <figcaption class="border-t border-slate-100 px-4 py-3">
                <time :datetime="photo.created_at" class="text-sm font-medium text-slate-700">
                  {{
                    new Date(photo.created_at).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  }}
                </time>
              </figcaption>
            </figure>
          </div>

          <!-- Пустая галерея -->
          <div
            v-else
            class="mt-6 flex min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center"
          >
            <h3 class="font-medium text-slate-800">Пока нет фотографий</h3>

            <p class="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
              Добавьте первую фотографию, чтобы начать вести историю своего прогресса.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
