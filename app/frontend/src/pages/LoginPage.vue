<script setup lang="ts">
import { ref } from 'vue';
import { useLoginPage } from '@/features/login/model/useLoginPage';

const { email, password, message, loading, login } = useLoginPage();

const showPassword = ref(false);
</script>

<template>
  <section class="bg-slate-50 px-4 py-12 sm:px-6 lg:py-16">
    <div class="mx-auto max-w-md">
      <!-- Заголовок страницы -->
      <header class="mb-8 text-center">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Вход в личный кабинет</h1>

        <p class="mt-3 text-sm leading-relaxed text-slate-500">Войдите, чтобы продолжить участие в марафоне.</p>
      </header>

      <!-- Карточка авторизации -->
      <div class="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <form class="space-y-5" @submit.prevent="login">
          <!-- Электронная почта -->
          <label class="block">
            <span class="text-sm font-medium text-slate-700"> Электронная почта </span>

            <input
              v-model.trim="email"
              type="email"
              autocomplete="email"
              placeholder="example@mail.ru"
              required
              :disabled="loading"
              class="mt-2 block w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10 disabled:opacity-60"
            />
          </label>

          <!-- Пароль -->
          <div>
            <label for="login-password" class="text-sm font-medium text-slate-700"> Пароль </label>

            <div class="relative mt-2">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="Введите пароль"
                required
                :disabled="loading"
                class="block w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-4 pr-24 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/10 disabled:opacity-60"
              />

              <button
                type="button"
                class="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-4 text-xs font-medium text-slate-500 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Скрыть' : 'Показать' }}
              </button>
            </div>
          </div>

          <!-- Ошибка авторизации -->
          <p
            v-if="message"
            role="alert"
            class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700"
          >
            {{ message }}
          </p>

          <!-- Кнопка входа -->
          <button
            type="submit"
            :disabled="loading"
            class="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              v-if="loading"
              class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />

            {{ loading ? 'Выполняется вход…' : 'Войти' }}
          </button>
        </form>

        <!-- Переход к оформлению участия -->
        <div class="mt-6 border-t border-slate-200 pt-6 text-center">
          <p class="text-sm text-slate-500">Ещё не участвуете в марафоне?</p>

          <RouterLink
            to="/payment"
            class="mt-2 inline-block text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-900 hover:underline"
          >
            Оформить участие
          </RouterLink>
        </div>
      </div>

      <!-- Информация о доступе -->
      <p class="mt-6 text-center text-xs leading-relaxed text-slate-500">
        Для входа используйте учётную запись, выданную менеджером.
      </p>
    </div>
  </section>
</template>
