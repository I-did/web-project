import { onBeforeUnmount, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { apiBase, accessToken } from '@/shared/api/cabinet';
import { usePhotosStore } from '@/features/photos/model/store';

export function usePhotosPage() {
  const store = usePhotosStore();
  const { photos, error, success, loading, selected } = storeToRefs(store);
  const photoUrls = ref<Record<string, string>>({});
  function choose(event: Event) {
    selected.value = (event.target as HTMLInputElement).files?.[0] ?? null;
  }
  function revokeUrls() {
    for (const [key, url] of Object.entries(photoUrls.value)) {
      URL.revokeObjectURL(url);
      delete photoUrls.value[key];
    }
  }
  async function loadImages() {
    revokeUrls();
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
  async function load() {
    try {
      await store.load();
      await loadImages();
    } catch (e) {
      error.value = String(e);
    }
  }
  async function upload() {
    if (await store.upload()) await loadImages();
  }
  onMounted(() => {
    void load();
  });
  onBeforeUnmount(revokeUrls);
  return { photos, photoUrls, error, success, loading, selected, choose, upload };
}
