<script setup lang="ts">
import { usePhotosPage } from '@/features/photos/model/usePhotosPage';
const { photos, photoUrls, error, success, loading, choose, upload } = usePhotosPage();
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
