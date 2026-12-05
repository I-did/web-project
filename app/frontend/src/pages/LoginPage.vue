<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api, setToken } from '@/shared/api/cabinet';
const router = useRouter();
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
    await router.push('/cabinet');
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'Ошибка входа';
  } finally {
    loading.value = false;
  }
}
</script>
<template>
  <section class="mx-auto max-w-md px-4 py-12">
    <h1 class="text-3xl font-bold">Вход в личный кабинет</h1>
    <p class="mt-3 text-slate-600">Используйте учётную запись, выданную менеджером.</p>
    <form class="mt-7 space-y-4 rounded-2xl bg-white p-6 shadow-sm" @submit.prevent="login">
      <label class="block"
        >E-mail
        <input
          v-model.trim="email"
          class="mt-1 w-full rounded-lg border p-3"
          type="email"
          autocomplete="email"
          required
      /></label>
      <label class="block"
        >Пароль
        <input
          v-model="password"
          class="mt-1 w-full rounded-lg border p-3"
          type="password"
          autocomplete="current-password"
          required
      /></label>
      <p v-if="message" role="alert" class="text-red-700">{{ message }}</p>
      <button class="rounded-lg bg-emerald-700 px-5 py-3 text-white disabled:opacity-50" :disabled="loading">
        {{ loading ? 'Вход...' : 'Войти' }}
      </button>
    </form>
  </section>
</template>
