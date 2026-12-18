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

function submitStep() {
  if (loading.value || !showContinue.value) return;

  void next();
}
</script>

<template>
  <section class="bg-slate-50 px-4 py-10 sm:px-6 lg:py-12">
    <div class="mx-auto max-w-2xl">
      <!-- Заголовок страницы -->
      <header class="mb-8">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Персональная анкета</h1>

        <p class="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
          Ответьте на вопросы для формирования персонального плана питания.
        </p>
      </header>

      <!-- Карточка анкеты -->
      <form
        v-if="current"
        class="overflow-hidden rounded-2xl border border-slate-200 bg-white"
        novalidate
        @submit.prevent="submitStep"
      >
        <!-- Индикатор прогресса -->
        <div class="border-b border-slate-100 px-5 py-5 sm:px-8">
          <div class="flex items-center justify-between gap-4">
            <span class="text-sm font-medium text-slate-700">
              {{ stepLabel }}
            </span>
          </div>

          <div
            class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Текущий шаг анкеты"
            :aria-valuenow="progress"
            :aria-valuetext="stepLabel"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="h-full rounded-full bg-emerald-700 transition-all duration-300"
              :style="{ width: progress + '%' }"
            />
          </div>
        </div>

        <!-- Содержимое текущего шага -->
        <div :key="current.id" class="p-5 sm:p-8">
          <h2 id="question-title" class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {{ current.title }}
          </h2>

          <p v-if="current.hint" class="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
            {{ current.hint }}
          </p>

          <p v-else-if="!showContinue" class="mt-2 text-sm text-slate-500">Выберите один вариант.</p>

          <fieldset class="mt-6 min-w-0" :disabled="loading" aria-labelledby="question-title">
            <!-- Числовые поля -->
            <div v-if="numberFields.length" class="grid gap-5 sm:grid-cols-2">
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

            <!-- Варианты ответа -->
            <div v-else class="flex flex-col gap-3">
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
          </fieldset>

          <!-- Ошибки -->
          <div v-if="error || submissionError" class="mt-6 space-y-3">
            <StatusMessage v-if="error" type="error">
              {{ error }}
            </StatusMessage>

            <StatusMessage v-if="submissionError" type="error">
              {{ submissionError }}
            </StatusMessage>
          </div>
        </div>

        <!-- Навигация -->
        <div
          v-if="stepNumber !== '01' || showContinue"
          class="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/50 px-5 py-5 sm:px-8"
        >
          <BaseButton v-if="stepNumber !== '01'" type="button" variant="secondary" :disabled="loading" @click="back">
            Назад
          </BaseButton>

          <BaseButton v-if="showContinue" :loading="loading" class="ml-auto" type="submit">
            {{ loading ? 'Формируем план…' : 'Продолжить' }}
          </BaseButton>
        </div>
      </form>
    </div>
  </section>
</template>
