import { useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import { useSessionStore } from '@/features/session/model/store';

export function useAppHeader() {
  const store = useSessionStore();
  const router = useRouter();
  const { isAuthenticated } = storeToRefs(store);
  function logout() {
    store.logout();
    void router.push('/login');
  }
  return { accessToken: isAuthenticated, logout };
}
