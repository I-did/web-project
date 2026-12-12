import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api, setToken } from '@/shared/api/cabinet';
export const useLoginStore = defineStore('login', () => {
  const email = ref('');
  const password = ref('');
  const message = ref('');
  const loading = ref(false);
  async function login() {
    loading.value = true;
    message.value = '';
    try {
      const result = await api<{ data: { access_token: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.value, password: password.value }),
      });
      setToken(result.data.access_token);
      return true;
    } catch (error) {
      message.value = error instanceof Error ? error.message : 'Ошибка входа';
      return false;
    } finally {
      loading.value = false;
    }
  }
  return { email, password, message, loading, login };
});
