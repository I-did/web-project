<script setup lang="ts">
import { usePaymentPage } from '@/features/payment/model/usePaymentPage';
const { name, email, loading, error, result, submit } = usePaymentPage();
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
