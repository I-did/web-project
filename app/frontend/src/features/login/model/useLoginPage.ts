import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useLoginStore } from '@/features/login/model/store';
export function useLoginPage() {
  const store = useLoginStore();
  const router = useRouter();
  const { email, password, message, loading } = storeToRefs(store);
  async function login() {
    if (await store.login()) await router.push('/cabinet');
  }
  return { email, password, message, loading, login };
}
