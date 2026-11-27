<script setup lang="ts">
defineProps<{ title: string; description?: string; selected: boolean; multiple?: boolean; disabled?: boolean }>();
defineEmits<{ select: [] }>();
</script>

<template>
  <button
    type="button"
    class="cursor-pointer group flex w-full items-center gap-4 rounded-2xl border-2 px-4 py-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    :class="
      selected
        ? 'border-emerald-500 bg-emerald-50 shadow-sm'
        : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
    "
    :disabled="disabled"
    :aria-pressed="selected"
    @click="$emit('select')"
  >
    <span class="flex flex-1 flex-col">
      <strong class="text-[15px] font-semibold text-slate-900">{{ title }}</strong>
      <small v-if="description" class="mt-0.5 text-sm leading-snug text-slate-500">{{ description }}</small>
    </span>
    <span class="text-lg text-slate-300 transition-colors group-hover:text-emerald-400" aria-hidden="true">&gt;</span>
  </button>
</template>
