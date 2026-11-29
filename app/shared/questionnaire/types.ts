export type Answer = string | string[] | number | undefined;
export type QuestionnaireAnswers = Record<string, Answer>;
export type Visibility = (answers: QuestionnaireAnswers) => boolean;

export type ToggleResult =
  | { ok: true; value: string[] }
  | { ok: false; error: string };

export type Choice = {
  value: string;
  label: string;
  description?: string;
};

export type NumberField = {
  id: string;
  label: string;
  min: number;
  max: number;
  unit: string;
  placeholder: string;
};

export type MultipleChoiceConfig = {
  optional?: boolean;
  maxSelected?: number;
  visibleWhen?: Visibility;
};

export type SingleChoiceStepDefinition = {
  kind: 'single';
  id: string;
  title: string;
  hint: string;
  options: Choice[];
  visibleWhen?: Visibility;
}

export type MultipleChoiceStepDefinition = {
  kind: 'multiple';
  id: string;
  title: string;
  hint: string;
  options: Choice[];
  optional: boolean;
  maxSelected?: number;
  visibleWhen?: Visibility;
}

export type NumbersStepDefinition = {
  kind: 'numbers';
  id: string;
  title: string;
  hint: string;
  fields: NumberField[];
  visibleWhen?: Visibility;
}

export type StepDefinition =
  | SingleChoiceStepDefinition
  | MultipleChoiceStepDefinition
  | NumbersStepDefinition;