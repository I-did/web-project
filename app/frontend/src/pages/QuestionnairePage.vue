<script setup lang="ts">
import { useQuestionnairePage } from '@/features/questionnaire/model/useQuestionnairePage';
import ChoiceCard from '@/shared/ui/ChoiceCard.vue';
import FieldInput from '@/shared/ui/FieldInput.vue';
import BaseButton from '@/shared/ui/BaseButton.vue';
import StatusMessage from '@/shared/ui/StatusMessage.vue';

const {
  loading,
  error,
  submissionError,
  current,
  progress,
  stepLabel,
  stepNumber,
  isMultiple,
  showContinue,
  numberFields,
  choiceOptions,
  isSelected,
  fieldValue,
  updateField,
  choose,
  back,
  next,
} = useQuestionnairePage();
</script>

<template>
  <section class="py-10 sm:py-16">
    <div class="mx-auto max-w-2xl px-4 sm:px-6">
      <div class="mb-6">
        <div class="mb-2 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
          <span>Прогресс</span>
          <span>{{ stepLabel }}</span>
        </div>
        <div
          class="h-2 w-full overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          :aria-valuenow="progress"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div
            class="h-full rounded-full bg-emerald-500 transition-all duration-300"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
      </div>

      <div
        v-if="current"
        class="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-lg shadow-slate-200/40 sm:p-8 lg:p-10"
      >
        <span class="text-xs font-semibold uppercase tracking-widest text-emerald-600">Шаг {{ stepNumber }}</span>
        <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{{ current.title }}</h1>
        <p class="mt-2 leading-relaxed text-slate-600">{{ current.hint }}</p>

        <div v-if="numberFields.length" class="mt-6 grid gap-4 sm:grid-cols-2">
          <FieldInput
            v-for="field in numberFields"
            :id="field.id"
            :key="field.id"
            :label="field.label"
            type="number"
            required
            :model-value="fieldValue(field.id)"
            :placeholder="field.placeholder"
            :min="field.min"
            :max="field.max"
            :unit="field.unit"
            @update:model-value="(value) => updateField(field.id, value)"
          />
        </div>

        <div v-else class="mt-6 flex flex-col gap-3">
          <ChoiceCard
            v-for="option in choiceOptions"
            :key="option.value"
            :title="option.label"
            :description="option.description"
            :selected="isSelected(option.value)"
            :multiple="isMultiple"
            :disabled="loading"
            @select="choose(option.value)"
          />
        </div>

        <div v-if="error || submissionError" class="mt-5 flex flex-col gap-2">
          <StatusMessage v-if="error" type="error">{{ error }}</StatusMessage>
          <StatusMessage v-if="submissionError" type="error">{{ submissionError }}</StatusMessage>
        </div>

        <div class="mt-8 flex items-center justify-between gap-4 border-t border-slate-100 pt-6">
          <button
            v-if="stepNumber !== '01'"
            class="cursor-pointer text-sm font-medium text-slate-500 transition-colors hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="loading"
            @click="back"
          >
            Назад
          </button>

          <BaseButton v-if="showContinue" :loading="loading" @click="next">Продолжить</BaseButton>
        </div>
      </div>
    </div>
  </section>
</template>
