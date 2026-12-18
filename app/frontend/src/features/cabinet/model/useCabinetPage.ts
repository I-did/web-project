import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useCabinetStore } from '@/features/cabinet/model/store';

export function useCabinetPage() {
  const store = useCabinetStore();
  const router = useRouter();
  const { data, error, loading, resetting } = storeToRefs(store);

  onMounted(() => void store.load());

  return {
    data,
    error,
    loading,
    resetting,
    fmt: (n: unknown) => (typeof n === 'number' ? n.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) : '—'),
    reset: async () => {
      if (!confirm('Вы уверены, что хотите сбросить анкету?')) return;
      if (await store.reset()) await router.push('/questionnaire?reset=1');
    },
  };
}
