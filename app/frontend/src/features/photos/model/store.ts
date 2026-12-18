import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api, type ProgressPhoto } from '@/shared/api/cabinet';

export const usePhotosStore = defineStore('photos', () => {
  const photos = ref<ProgressPhoto[]>([]);
  const error = ref('');
  const success = ref('');
  const loading = ref(false);
  const selected = ref<File | null>(null);
  const formats = ['image/jpeg', 'image/png', 'image/webp'];

  async function load() {
    photos.value = await api<ProgressPhoto[]>('/member-cabinet/photos');
  }

  async function upload() {
    error.value = '';
    success.value = '';

    if (!selected.value) {
      error.value = 'Выбери фотографию';
      return false;
    }

    if (!formats.includes(selected.value.type) || selected.value.size > 5 * 1024 * 1024) {
      error.value = 'Разрешены JPG, PNG или WEBP до 5 МБ';
      return false;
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

      return true;
    } catch (e) {
      error.value = String(e);
      return false;
    } finally {
      loading.value = false;
    }
  }

  return {
    photos,
    error,
    success,
    loading,
    selected,
    formats,
    load,
    upload,
  };
});
