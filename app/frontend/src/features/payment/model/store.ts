import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '@/shared/api/cabinet';
export const usePaymentStore = defineStore('payment-demo', () => {
  const name = ref('');
  const email = ref('');
  const loading = ref(false);
  const error = ref('');
  const result = ref('');
  async function submit() {
    loading.value = true;
    error.value = '';
    result.value = '';
    try {
      const response = await api<{ request_id: number; status: string }>('/member-cabinet/payment-demo', {
        method: 'POST',
        body: JSON.stringify({ full_name: name.value, email: email.value }),
      });
      result.value = `Заявка №${response.request_id} отправлена менеджеру. Оплата не списывалась и доступ ещё не выдан.`;
    } catch (e) {
      error.value = String(e);
    } finally {
      loading.value = false;
    }
  }
  return { name, email, loading, error, result, submit };
});
