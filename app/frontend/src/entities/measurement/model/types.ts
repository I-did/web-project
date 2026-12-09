/** Публичная модель замера; имена полей совпадают с API Directus. */
export type Measurement = {
  id: number;
  measured_at: string;
  weight: number | null;
  waist: number | null;
  hips: number | null;
  chest: number | null;
};
