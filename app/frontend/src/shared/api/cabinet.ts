import { ref } from 'vue';

export const apiBase = import.meta.env.VITE_DIRECTUS_URL || 'http://localhost:8055';
const TOKEN_KEY = 'kbzhu_access_token';
export const accessToken = ref(typeof sessionStorage === 'undefined' ? '' : sessionStorage.getItem(TOKEN_KEY) || '');

export function setToken(value: string) {
  accessToken.value = value;
  if (typeof sessionStorage !== 'undefined') {
    if (value) sessionStorage.setItem(TOKEN_KEY, value);
    else sessionStorage.removeItem(TOKEN_KEY);
  }
}
// eslint-disable-next-line no-undef
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (accessToken.value) headers.set('Authorization', `Bearer ${accessToken.value}`);
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${apiBase}${path}`, { ...init, headers });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.error || data?.errors?.[0]?.message || `Ошибка HTTP ${response.status}`;
    throw new Error(typeof message === 'string' ? message : 'Не удалось выполнить запрос');
  }
  return data as T;
}

export type Nutrition = {
  bmr: number;
  tdee: number;
  target_calories: number;
  macros: { protein_g: number; fat_g: number; carbs_g: number };
};
export type Ingredient = { name: string; amount?: number | string; units?: string; unit?: string };
export type Dish = {
  id: string | number;
  name: string;
  calories: number;
  recipe?: string;
  ingredients?: string | Ingredient[];
};
export type Meal = {
  label: string;
  target_calories?: number;
  available?: number;
  dishes?: Dish[];
  combinations?: { dishes: Dish[]; total_calories: number }[];
  error?: string;
};
export type PlanSlot = {
  key: string;
  label: string;
  target_calories: number;
  calories: number;
  dishes: Dish[];
  warning?: string;
};
export type PlanDay = {
  day: number;
  week: number;
  slots: PlanSlot[];
  total_calories: number;
  target_calories: number;
  warnings: string[];
};
export type Plan28 = { days: PlanDay[]; days_count: number; weeks_count: number };
export type Profile = {
  user: { id: string; first_name: string; last_name: string; email: string };
  profile: null | {
    answers: Record<string, unknown>;
    nutrition: Nutrition;
    meals: Record<string, Meal>;
    updated_at: string;
  };
};
export type Measurement = {
  id: number;
  measured_at: string;
  weight: number | null;
  waist: number | null;
  hips: number | null;
  chest: number | null;
};
export type ProgressPhoto = { id: number; file_id: string; created_at: string };

export function todayLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
