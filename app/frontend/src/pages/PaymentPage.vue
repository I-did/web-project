<script setup lang="ts">
import { usePaymentPage } from '@/features/payment/model/usePaymentPage';

const { name, email, loading, error, result, submit } = usePaymentPage();

const features = [
  'Персональный план питания на 28 дней',
  'Рецепты и списки ингредиентов',
  'Дневник веса и параметров тела',
  'Графики динамики замеров',
  'Фото-прогресс',
  'Личный кабинет участника',
];
</script>

<template>
  <section class="min-h-screen bg-slate-50">
    <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-12">
      <!-- Заголовок страницы -->
      <header class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Оформление участия</h1>

        <p class="mt-2 text-slate-500">Присоединяйтесь к 28-дневному фитнес-марафону.</p>
      </header>

      <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <!-- Информация о заказе -->
        <aside class="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-2">
          <h2 class="text-lg font-semibold text-slate-900">Ваш заказ</h2>

          <!-- Программа марафона -->
          <div class="mt-5 rounded-xl bg-emerald-50 p-5">
            <p class="text-sm font-medium text-emerald-800">Фитнес-марафон</p>

            <p class="mt-2 text-3xl font-bold tracking-tight text-emerald-950">28 дней</p>
          </div>

          <!-- Что входит в программу -->
          <ul class="mt-6 space-y-3">
            <li v-for="feature in features" :key="feature" class="flex items-start gap-3 text-sm text-slate-700">
              <span
                aria-hidden="true"
                class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700"
              >
                ✓
              </span>

              <span>{{ feature }}</span>
            </li>
          </ul>

          <!-- Итоговая стоимость -->
          <div class="mt-6 border-t border-slate-200 pt-5">
            <div class="flex items-center justify-between gap-4">
              <span class="text-sm font-medium text-slate-500"> Итого </span>

              <span class="text-3xl font-bold tracking-tight text-slate-900"> 1 499 ₽ </span>
            </div>

            <p class="mt-2 text-sm text-slate-500">Единовременная оплата участия</p>
          </div>
        </aside>

        <!-- Форма оформления -->
        <div class="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:order-1">
          <h2 class="text-xl font-semibold tracking-tight text-slate-900">Контактные данные</h2>

          <p class="mt-2 text-sm leading-relaxed text-slate-500">Укажите данные для оформления участия в марафоне.</p>

          <form class="mt-8 space-y-6" @submit.prevent="submit">
            <!-- ФИО -->
            <label class="block">
              <span class="text-sm font-medium text-slate-700"> Фамилия, имя, отчество </span>

              <input
                v-model.trim="name"
                type="text"
                autocomplete="name"
                minlength="3"
                maxlength="180"
                placeholder="Иванов Иван Иванович"
                required
                :disabled="loading"
                class="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10 disabled:opacity-60"
              />
            </label>

            <!-- E-mail -->
            <label class="block">
              <span class="text-sm font-medium text-slate-700"> Электронная почта </span>

              <input
                v-model.trim="email"
                type="email"
                autocomplete="email"
                maxlength="254"
                placeholder="example@mail.ru"
                required
                :disabled="loading"
                class="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10 disabled:opacity-60"
              />

              <span class="mt-2 block text-xs leading-relaxed text-slate-500">
                Укажите почту, на которую будет направлена информация об участии.
              </span>
            </label>

            <!-- Кнопка оформления -->
            <button
              type="submit"
              :disabled="loading"
              class="flex w-full items-center justify-center gap-3 rounded-xl bg-emerald-700 px-5 py-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                v-if="loading"
                class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />

              {{ loading ? 'Оформляем участие…' : 'Оформить участие' }}
            </button>

            <!-- Ошибка -->
            <p
              v-if="error"
              role="alert"
              class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {{ error }}
            </p>

            <!-- Успешная отправка -->
            <div
              v-if="result && !error"
              role="status"
              class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4"
            >
              <p class="text-sm font-semibold text-emerald-800">Заявка успешно отправлена</p>

              <p class="mt-1 text-sm leading-relaxed text-emerald-700">Данные переданы для оформления участия.</p>
            </div>

            <!-- Статус платежной системы -->
            <!-- <div class="rounded-xl bg-slate-50 px-4 py-3.5">
              <p class="text-xs leading-relaxed text-slate-500">
                Демонстрационный режим. При оформлении заявки
                денежные средства не списываются.
              </p>
            </div> -->
          </form>
        </div>
      </div>
    </div>
  </section>
</template>
