import { defineStore } from 'pinia';
import { computed } from 'vue';
import { accessToken, setToken } from '@/shared/api/cabinet';

export const useSessionStore = defineStore('session', () => {
  const isAuthenticated = computed(() => Boolean(accessToken.value));
  function logout() {
    setToken('');
  }
  return { isAuthenticated, logout };
});
