import { coerceNumber } from './questionnaire/validate';

export interface NutritionInput {
  goal: string;
  gender: string;
  breastfeeding_children?: string;
  current_weight: number | string;
  height: number | string;
  age: number | string;
  daily_activity: string;
}

export interface Macros {
  protein_g: number;
  fat_g: number;
  carbs_g: number;
}

export interface NutritionResult {
  bmr: number;
  tdee: number;
  target_calories: number;
  macros: Macros;
}

const ACTIVITY_FACTORS = {
  'inactive': 1.2,
  'medium-active': 1.375,
  'high-active': 1.725,
} as const;

const GOAL_FACTORS = {
  'weight-loss': 0.8,
  'weight-maintaining': 1.0,
  'weight-gain': 1.1,
} as const;

export function calculateNutrition(input: NutritionInput): NutritionResult {
  const weight = coerceNumber(input.current_weight);
  const height = coerceNumber(input.height);
  const age = coerceNumber(input.age);

  if (weight === null || height === null || age === null) {
    throw new Error('Некорректные числовые параметры для расчёта КБЖУ');
  }

  const activityFactor = ACTIVITY_FACTORS[input.daily_activity as keyof typeof ACTIVITY_FACTORS];
  const goalFactor = GOAL_FACTORS[input.goal as keyof typeof GOAL_FACTORS];

  if (!activityFactor) throw new Error(`Неизвестная активность: ${input.daily_activity}`);
  if (!goalFactor) throw new Error(`Неизвестная цель: ${input.goal}`);

  let bmr =
    input.gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  if (input.gender === 'female' && input.breastfeeding_children === 'y') {
    bmr += 500;
  }

  const tdee = bmr * activityFactor;
  const targetCalories = tdee * goalFactor;

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    target_calories: Math.round(targetCalories),
    macros: {
      protein_g: Math.round((targetCalories * 0.3) / 4),
      fat_g: Math.round((targetCalories * 0.25) / 9),
      carbs_g: Math.round((targetCalories * 0.45) / 4),
    },
  };
}