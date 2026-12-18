import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, type Plan28 } from '@/shared/api/cabinet';

export const useNutritionStore = defineStore('nutrition-plan', () => {
  const plan = ref<Plan28 | null>(null);
  const error = ref('');
  const loading = ref(true);
  const week = ref(1);
  const day = ref(1);
  const weeks = [1, 2, 3, 4];
  const weekDays = computed(() => plan.value?.days.filter((item) => item.week === week.value) ?? []);
  const selected = computed(() => plan.value?.days.find((item) => item.day === day.value));
  function chooseWeek(value: number) {
    week.value = value;
    day.value = (value - 1) * 7 + 1;
  }

  async function load() {
    loading.value = true;
    error.value = '';
    plan.value = null;
    try {
      plan.value = await api<Plan28>('/member-cabinet/plan');
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e);
    } finally {
      loading.value = false;
    }
  }

  return { plan, error, loading, week, day, weeks, weekDays, selected, chooseWeek, load };
});
