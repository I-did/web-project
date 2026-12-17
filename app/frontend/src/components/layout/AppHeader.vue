<script setup lang="ts">
import { useAppHeader } from '@/features/session/model/useAppHeader';
const { accessToken, logout } = useAppHeader();
</script>
<template>
  <header
    class="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-md supports-[backdrop-filter]:bg-white/60"
  >
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <RouterLink
        to="/"
        class="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 transition-colors hover:text-emerald-700"
        >Фитнес-марафон</RouterLink
      >
      <nav class="flex flex-wrap items-center gap-8 text-base">
        <RouterLink to="/payment" class="text-emerald-800 hover:underline">Оформить участие</RouterLink>
        <RouterLink v-if="accessToken" to="/cabinet" class="text-emerald-800 hover:underline">Кабинет</RouterLink>
        <RouterLink v-if="!accessToken" to="/login" class="text-emerald-800 hover:underline">Войти</RouterLink>
        <button v-else class="text-slate-600 hover:underline" @click="logout">Выйти</button>
      </nav>
    </div>
  </header>
</template>
