import { describe, expect, it } from 'vitest';
import { calculateNutrition, type NutritionInput } from '@shared/nutrition';

const base: NutritionInput = {
  goal: 'weight-maintaining',
  gender: 'male',
  current_weight: 70,
  height: 175,
  age: 30,
  daily_activity: 'inactive',
};

describe('calculateNutrition', () => {
  it('рассчитывает BMR для мужчины', () => {
    const r = calculateNutrition(base);
    // 10*70 + 6.25*175 - 5*30 + 5 = ~1649
    expect(r.bmr).toBe(1649);
  });

  it('рассчитывает BMR для женщины', () => {
    const r = calculateNutrition({ ...base, gender: 'female' });
    // 10*70 + 6.25*175 - 5*30 - 161 = ~ 1483
    expect(r.bmr).toBe(1483);
  });

  it('добавляет +500 ккал при грудном вскармливании', () => {
    const female = calculateNutrition({ ...base, gender: 'female' });
    const bf = calculateNutrition({ ...base, gender: 'female', breastfeeding_children: 'y' });
    expect(bf.bmr - female.bmr).toBe(500);
  });

  it('применяет коэффициент активности', () => {
    const inactive = calculateNutrition(base);
    const high = calculateNutrition({ ...base, daily_activity: 'high-active' });
    expect(high.tdee).toBeGreaterThan(inactive.tdee);
  });

  it('применяет коэффициент цели', () => {
    const loss = calculateNutrition({ ...base, goal: 'weight-loss' });
    const gain = calculateNutrition({ ...base, goal: 'weight-gain' });
    expect(gain.target_calories).toBeGreaterThan(loss.target_calories);
  });

  it('макросы суммируются примерно в target_calories', () => {
    const r = calculateNutrition(base);
    const kcal = r.macros.protein_g * 4 + r.macros.fat_g * 9 + r.macros.carbs_g * 4;
    expect(Math.abs(kcal - r.target_calories)).toBeLessThan(5);
  });

  it('кидает ошибку при неизвестной цели', () => {
    expect(() => calculateNutrition({ ...base, goal: 'unknown' })).toThrow();
  });

  it('кидает ошибку при неизвестной активности', () => {
    expect(() => calculateNutrition({ ...base, daily_activity: 'unknown' })).toThrow();
  });
});
