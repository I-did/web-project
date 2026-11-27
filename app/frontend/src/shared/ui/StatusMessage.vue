<script setup lang="ts">
withDefaults(defineProps<{ type?: 'error' | 'info' | 'success' }>(), { type: 'info' });
</script>

<template>
  <div
    class="rounded-xl border px-4 py-3 text-sm"
    :class="{
      'border-red-200 bg-red-50 text-red-700': type === 'error',
      'border-slate-200 bg-slate-50 text-slate-700': type === 'info',
      'border-emerald-200 bg-emerald-50 text-emerald-700': type === 'success',
    }"
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <slot />
  </div>
</template>
