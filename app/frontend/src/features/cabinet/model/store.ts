import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api, type Profile } from '@/shared/api/cabinet';

export const useCabinetStore = defineStore('cabinet', () => {
  const data = ref<Profile | null>(null);
  const error = ref('');
  const loading = ref(false);
  const resetting = ref(false);

  return {
    data,
    error,
    loading,
    resetting,
    load: async () => {
      loading.value = true;

      try {
        data.value = await api<Profile>('/member-cabinet/me');
      } catch (e) {
        error.value = String(e);
      } finally {
        loading.value = false;
      }
    },
    reset: async () => {
      resetting.value = true;

      try {
        await api('/member-cabinet/reset-questionnaire', { method: 'POST' });
        return true;
      } catch (e) {
        error.value = String(e);
        return false;
      } finally {
        resetting.value = false;
      }
    },
  };
});
