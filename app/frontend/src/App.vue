<script setup lang="ts">
import AppFooter from './components/layout/AppFooter.vue';
import AppHeader from './components/layout/AppHeader.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
    <AppHeader />

    <main id="main-content" class="flex-1">
      <RouterView />
    </main>

    <AppFooter />
  </div>
</template>
