<script setup lang="ts">
import { ref } from 'vue';
import { api } from '@/shared/api/cabinet';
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
</script>
<template>
  <section class="mx-auto max-w-lg space-y-5 px-4 py-12">
    <h1 class="text-3xl font-bold">Оформление участия</h1>
    <p class="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
      Учебная демонстрация оплаты. CloudPayments не подключён, деньги не списываются, уведомление не является
      подтверждением оплаты.
    </p>
    <form class="space-y-4 rounded-2xl bg-white p-6 shadow-sm" @submit.prevent="submit">
      <label class="block"
        >ФИО
        <input v-model.trim="name" class="mt-1 w-full rounded-lg border p-3" minlength="3" maxlength="180" required
      /></label>
      <label class="block"
        >E-mail <input v-model.trim="email" class="mt-1 w-full rounded-lg border p-3" type="email" required
      /></label>
      <button :disabled="loading" class="rounded-lg bg-emerald-700 px-5 py-3 text-white">
        {{ loading ? 'Отправляем...' : 'Демонстрация оформления' }}
      </button>
      <p v-if="error" role="alert" class="text-red-700">{{ error }}</p>
      <p v-if="result" role="status" class="text-emerald-800">{{ result }}</p>
    </form>
  </section>
</template>
