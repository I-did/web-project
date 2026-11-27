import type {
  MultipleChoiceConfig,
  ToggleResult,
  Choice,
  NumberField,
  QuestionnaireAnswers,
  Visibility,
} from './types';

export abstract class Step {
  public readonly id: string;
  public readonly title: string;
  public readonly hint: string;
  protected readonly visibleWhen?: Visibility;

  constructor(id: string, title: string, hint: string, visibleWhen?: Visibility) {
    this.id = id;
    this.title = title;
    this.hint = hint;
    this.visibleWhen = visibleWhen;
  }

  abstract readonly kind: 'single' | 'multiple' | 'numbers';

  isVisible(answers: QuestionnaireAnswers): boolean {
    return this.visibleWhen ? this.visibleWhen(answers) : true;
  }

  abstract validate(answers: QuestionnaireAnswers): string | null;
  abstract clearAnswer(answers: QuestionnaireAnswers): void;
}

export class SingleChoiceStep extends Step {
  readonly kind = 'single' as const;

  constructor(
    id: string,
    title: string,
    hint: string,
    public readonly options: Choice[],
    visibleWhen?: Visibility
  ) {
    super(id, title, hint, visibleWhen);
  }

  validate(answers: QuestionnaireAnswers): string | null {
    const value = answers[this.id];
    return typeof value === 'string' && value ? null : 'Выберите один вариант.';
  }

  clearAnswer(answers: QuestionnaireAnswers): void {
    delete answers[this.id];
  }
}

export class MultipleChoiceStep extends Step {
  readonly kind = 'multiple' as const;
  readonly optional: boolean;
  readonly maxSelected?: number;

  constructor(
    id: string,
    title: string,
    hint: string,
    public readonly options: Choice[],
    config: MultipleChoiceConfig = {}
  ) {
    super(id, title, hint, config.visibleWhen);
    this.optional = config.optional ?? false;
    this.maxSelected = config.maxSelected;
  }

  toggle(current: string[], value: string): ToggleResult {
    const next =
      value === 'all'
        ? ['all']
        : current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current.filter((v) => v !== 'all'), value];

    if (this.maxSelected && next.length > this.maxSelected) {
      return { ok: false, error: `Можно выбрать не более ${this.maxSelected} вариантов.` };
    }
    return { ok: true, value: next };
  }

  validate(answers: QuestionnaireAnswers): string | null {
    const value = answers[this.id];
    if (this.optional && (!Array.isArray(value) || value.length === 0)) return null;
    if (!Array.isArray(value) || value.length === 0) return 'Выберите хотя бы один вариант.';
    if (this.maxSelected && value.length > this.maxSelected) {
      return `Можно выбрать не более ${this.maxSelected} вариантов.`;
    }
    return null;
  }

  clearAnswer(answers: QuestionnaireAnswers): void {
    delete answers[this.id];
  }
}

export class NumbersStep extends Step {
  readonly kind = 'numbers' as const;

  constructor(
    id: string,
    title: string,
    hint: string,
    public readonly fields: NumberField[]
  ) {
    super(id, title, hint);
  }

  validate(answers: QuestionnaireAnswers): string | null {
    for (const field of this.fields) {
      const value = answers[field.id];
      if (value === undefined || value === '') {
        return `Укажите "${field.label.toLowerCase()}".`;
      }
      if (typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max) {
        return `${field.label}: допустимое значение от ${field.min} до ${field.max} ${field.unit}.`;
      }
    }
    return null;
  }

  clearAnswer(answers: QuestionnaireAnswers): void {
    for (const field of this.fields) delete answers[field.id];
  }
}
