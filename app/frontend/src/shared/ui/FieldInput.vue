<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    label: string;
    id: string;
    type?: string;
    placeholder?: string;
    min?: number;
    max?: number;
    unit?: string;
    autocomplete?: string;
    required?: boolean;
  }>(),
  { type: 'text', placeholder: '', min: undefined, max: undefined, unit: '', autocomplete: '' }
);
const emit = defineEmits<{ 'update:modelValue': [value: string | number] }>();
function update(event: Event) {
  const raw = (event.target as HTMLInputElement).value;
  emit('update:modelValue', props.type === 'number' && raw !== '' ? Number(raw) : raw);
}
</script>

<template>
  <label class="block" :for="id">
    <span class="mb-1.5 block text-sm font-medium text-slate-700">
      {{ label }} <span v-if="required" class="text-emerald-600" aria-hidden="true">*</span>
    </span>
    <span class="relative block">
      <input
        :id="id"
        :value="modelValue"
        :type="type"
        :placeholder="placeholder"
        :min="min"
        :max="max"
        :autocomplete="autocomplete"
        :required="required"
        class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        :class="{ 'pr-14': unit }"
        @input="update"
      />
      <span v-if="unit" class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
        {{ unit }}
      </span>
    </span>
  </label>
</template>
