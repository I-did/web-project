import {
  type Choice,
  type MultipleChoiceStepDefinition,
  type NumberField,
  type NumbersStepDefinition,
  type QuestionnaireAnswers,
  type SingleChoiceStepDefinition,
  type StepDefinition,
  type ToggleResult,
} from '@shared/questionnaire/types';
import { isStepVisible, toggleMultipleChoice, validateStepAnswer } from '@shared/questionnaire/validate';

export abstract class Step {
  abstract readonly def: StepDefinition;

  get id() {
    return this.def.id;
  }
  get title() {
    return this.def.title;
  }
  get hint() {
    return this.def.hint;
  }
  get kind() {
    return this.def.kind;
  }

  isVisible(answers: QuestionnaireAnswers): boolean {
    return isStepVisible(this.def, answers);
  }

  validate(answers: QuestionnaireAnswers): string | null {
    return validateStepAnswer(this.def, answers);
  }

  clearAnswer(answers: QuestionnaireAnswers): void {
    delete answers[this.def.id];
  }
}

export class SingleChoiceStep extends Step {
  readonly def: SingleChoiceStepDefinition;

  constructor(def: SingleChoiceStepDefinition) {
    super();
    this.def = def;
  }

  get options(): Choice[] {
    return this.def.options;
  }
}

export class MultipleChoiceStep extends Step {
  readonly def: MultipleChoiceStepDefinition;

  constructor(def: MultipleChoiceStepDefinition) {
    super();
    this.def = def;
  }

  get options(): Choice[] {
    return this.def.options;
  }
  get optional(): boolean {
    return this.def.optional;
  }
  get maxSelected(): number | undefined {
    return this.def.maxSelected;
  }

  toggle(current: string[], value: string): ToggleResult {
    return toggleMultipleChoice(current, value, this.def.maxSelected);
  }
}

export class NumbersStep extends Step {
  readonly def: NumbersStepDefinition;

  constructor(def: NumbersStepDefinition) {
    super();
    this.def = def;
  }

  get fields(): NumberField[] {
    return this.def.fields;
  }

  // ВАЖНО: у numbers-шага ответы лежат по id полей, а не по id шага
  clearAnswer(answers: QuestionnaireAnswers): void {
    for (const field of this.def.fields) delete answers[field.id];
  }
}
