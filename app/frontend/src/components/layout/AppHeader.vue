<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useAppHeader } from '@/features/session/model/useAppHeader';

const { accessToken, logout } = useAppHeader();

const route = useRoute();
const menuOpen = ref(false);

const cabinetLinks = [
  { label: 'Кабинет', to: '/cabinet' },
  { label: 'Питание', to: '/cabinet/nutrition' },
  { label: 'Замеры', to: '/cabinet/measurements' },
  { label: 'Фото-прогресс', to: '/cabinet/photos' },
];

watch(
  () => route.path,
  () => {
    menuOpen.value = false;
  }
);

function handleLogout() {
  menuOpen.value = false;
  logout();
}
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md"
    @keydown.esc="menuOpen = false"
  >
    <div class="mx-auto max-w-7xl px-4 sm:px-6">
      <div class="flex h-[72px] items-center justify-between gap-6">
        <!-- Логотип -->
        <RouterLink to="/" class="group flex shrink-0 items-center gap-3" @click="menuOpen = false">
          <div
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-bold tracking-tight text-white transition-colors group-hover:bg-emerald-800"
            aria-hidden="true"
          >
            ФМ
          </div>

          <span class="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-emerald-700">
            Фитнес-марафон
          </span>
        </RouterLink>

        <!-- Десктопная навигация -->
        <div class="hidden flex-1 items-center justify-end gap-6 lg:flex">
          <!-- Авторизованный пользователь -->
          <template v-if="accessToken">
            <nav class="flex items-center gap-1" aria-label="Разделы личного кабинета">
              <RouterLink
                v-for="link in cabinetLinks"
                :key="link.to"
                :to="link.to"
                class="rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors"
                :class="
                  route.path === link.to
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                "
              >
                {{ link.label }}
              </RouterLink>
            </nav>

            <div class="h-7 w-px bg-slate-200" />

            <button
              type="button"
              class="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              @click="handleLogout"
            >
              Выйти
            </button>
          </template>

          <!-- Неавторизованный пользователь -->
          <template v-else>
            <RouterLink
              to="/login"
              class="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-emerald-700"
            >
              Войти
            </RouterLink>

            <RouterLink
              to="/payment"
              class="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Оформить участие
            </RouterLink>
          </template>
        </div>

        <!-- Кнопка мобильного меню -->
        <button
          type="button"
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50 lg:hidden"
          aria-controls="mobile-menu"
          :aria-expanded="menuOpen"
          :aria-label="menuOpen ? 'Закрыть меню' : 'Открыть меню'"
          @click="menuOpen = !menuOpen"
        >
          <span class="relative block h-4 w-5" aria-hidden="true">
            <span
              class="absolute top-0 left-0 h-0.5 w-5 rounded-full bg-current transition-transform"
              :class="menuOpen ? 'translate-y-[7px] rotate-45' : ''"
            />

            <span
              class="absolute top-[7px] left-0 h-0.5 w-5 rounded-full bg-current transition-opacity"
              :class="menuOpen ? 'opacity-0' : 'opacity-100'"
            />

            <span
              class="absolute bottom-0 left-0 h-0.5 w-5 rounded-full bg-current transition-transform"
              :class="menuOpen ? '-translate-y-[7px] -rotate-45' : ''"
            />
          </span>
        </button>
      </div>

      <!-- Мобильная навигация -->
      <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <nav
          v-if="menuOpen"
          id="mobile-menu"
          class="space-y-2 border-t border-slate-100 pt-4 pb-5 lg:hidden"
          aria-label="Мобильная навигация"
        >
          <!-- Авторизованный пользователь -->
          <template v-if="accessToken">
            <RouterLink
              v-for="link in cabinetLinks"
              :key="link.to"
              :to="link.to"
              class="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors"
              :class="route.path === link.to ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'"
              @click="menuOpen = false"
            >
              {{ link.label }}

              <span v-if="route.path === link.to" class="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            </RouterLink>

            <div class="my-3 border-t border-slate-100" />

            <button
              type="button"
              class="w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              @click="handleLogout"
            >
              Выйти
            </button>
          </template>

          <!-- Неавторизованный пользователь -->
          <template v-else>
            <RouterLink
              to="/login"
              class="block rounded-xl px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              @click="menuOpen = false"
            >
              Войти
            </RouterLink>

            <RouterLink
              to="/payment"
              class="block rounded-xl bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              @click="menuOpen = false"
            >
              Оформить участие
            </RouterLink>
          </template>
        </nav>
      </Transition>
    </div>
  </header>
</template>
