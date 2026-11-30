export type MultipleChoiceConfig = {
  optional?: boolean;
  maxSelected?: number;
  visibleWhen?: Visibility;
};

export type ToggleResult = { ok: true; value: string[] } | { ok: false; error: string };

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

export type Answer = string | string[] | number | undefined;
export type QuestionnaireAnswers = Record<string, Answer>;
export type Visibility = (answers: QuestionnaireAnswers) => boolean;
