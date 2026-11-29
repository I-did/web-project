import { STEPS } from '@shared/questionnaire/steps';
import type { StepDefinition } from '@shared/questionnaire/types';
import { MultipleChoiceStep, NumbersStep, SingleChoiceStep, type Step } from './Step';

function toStep(def: StepDefinition): Step {
  switch (def.kind) {
    case 'single':
      return new SingleChoiceStep(def);
    case 'multiple':
      return new MultipleChoiceStep(def);
    case 'numbers':
      return new NumbersStep(def);
  }
}

export const steps: Step[] = STEPS.map(toStep);
