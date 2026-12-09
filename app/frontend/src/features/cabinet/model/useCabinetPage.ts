import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useCabinetStore } from '@/features/cabinet/model/store';
export function useCabinetPage() {
  const store = useCabinetStore();
  const router = useRouter();
  const { data, error, loading, resetting } = storeToRefs(store);
  const fmt = (n: unknown) => (typeof n === 'number' ? n.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) : '—');
  onMounted(() => {
    void store.load();
  });
  async function reset() {
    if (!confirm('Удалить ответы анкеты, расчёт КБЖУ и подобранный план? История замеров и фотографии останутся.'))
      return;
    if (await store.reset()) await router.push('/questionnaire?reset=1');
  }
  return { data, error, loading, resetting, fmt, reset };
}
