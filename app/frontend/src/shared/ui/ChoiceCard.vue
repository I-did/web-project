<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
  selected: boolean;
  multiple?: boolean;
  disabled?: boolean;
}>();

defineEmits<{ select: [] }>();
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :aria-pressed="selected"
    class="group flex w-full cursor-pointer items-start gap-4 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/10 disabled:cursor-not-allowed disabled:opacity-60"
    :class="
      selected
        ? 'border-emerald-700 bg-emerald-50'
        : 'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/50'
    "
    @click="$emit('select')"
  >
    <!-- Чекбокс только для множественного выбора -->
    <span
      v-if="multiple"
      aria-hidden="true"
      class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors"
      :class="selected ? 'border-emerald-700 bg-emerald-700 text-white' : 'border-slate-300 bg-white'"
    >
      <span v-if="selected" class="text-xs font-bold"> ✓ </span>
    </span>

    <!-- Текст варианта -->
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="text-sm font-medium leading-6 text-slate-900 sm:text-base">
        {{ title }}
      </span>

      <span v-if="description" class="mt-1 text-sm leading-relaxed text-slate-500">
        {{ description }}
      </span>
    </span>
  </button>
</template>
