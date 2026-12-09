import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, todayLocal } from '@/shared/api/cabinet';
import type { Measurement } from '@/entities/measurement/model/types';

export type MeasurementSeries = keyof Pick<Measurement, 'weight' | 'waist' | 'hips' | 'chest'>;

export const useMeasurementsStore = defineStore('measurements', () => {
  const records = ref<Measurement[]>([]);
  const series = ref<MeasurementSeries>('weight');
  const form = ref({ measured_at: todayLocal(), weight: '', waist: '', hips: '', chest: '' });
  const saving = ref(false);
  const loading = ref(false);
  const error = ref('');
  const success = ref('');
  const graphPoints = computed(() => records.value.filter((record) => record[series.value] != null));

  function resetMessages() {
    error.value = '';
    success.value = '';
  }

  async function load() {
    loading.value = true;
    try {
      records.value = await api<Measurement[]>('/member-cabinet/measurements');
    } catch (e) {
      error.value = String(e);
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function save() {
    resetMessages();
    saving.value = true;
    try {
      await api('/member-cabinet/measurements', { method: 'POST', body: JSON.stringify(form.value) });
      success.value = 'Замер сохранён';
      form.value = { ...form.value, weight: '', waist: '', hips: '', chest: '' };
      await load();
    } catch (e) {
      error.value = String(e);
    } finally {
      saving.value = false;
    }
  }

  return { records, series, form, saving, loading, error, success, graphPoints, load, save, resetMessages };
});
