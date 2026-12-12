import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPlan28 } from '../app/shared/cabinet/plan.ts';

const makeDish = (id, calories) => ({ id, name: `Блюдо ${id}`, calories });
function pools() {
  return Object.fromEntries(
    ['breakfast', 'lunch', 'dinner', 'snack', 'snack2'].map((key) => [
      key,
      {
        label: key,
        target_calories: 300,
        dishes: [makeDish(key + '1', 300), makeDish(key + '2', 310)],
      },
    ])
  );
}

test('28 дней, 4 недели и 5 приёмов каждый день', () => {
  const plan = buildPlan28(pools());
  assert.equal(plan.days.length, 28);
  assert.equal(plan.weeks_count, 4);
  assert.ok(plan.days.every((day) => day.slots.length === 5));
  assert.equal(plan.days[27].week, 4);
});

test('стабильный результат без случайного изменения меню', () => {
  assert.deepEqual(buildPlan28(pools()), buildPlan28(pools()));
});

test('чередуются доступные варианты', () => {
  const plan = buildPlan28(pools());
  assert.notEqual(plan.days[0].slots[0].dishes[0].id, plan.days[1].slots[0].dishes[0].id);
});

test('пары блюд остаются парой в выбранном приёме', () => {
  const p = pools();
  p.lunch.dishes = [];
  p.lunch.combinations = [{ dishes: [makeDish('a', 120), makeDish('b', 180)], total_calories: 300 }];
  const slot = buildPlan28(p).days[0].slots[1];
  assert.equal(slot.dishes.length, 2);
  assert.equal(slot.calories, 300);
});

test('если блюд нет, показывается предупреждение, но не чужая категория', () => {
  const p = pools();
  p.dinner.dishes = [];
  const result = buildPlan28(p);
  assert.equal(result.days[0].slots[2].dishes.length, 0);
  assert.ok(result.days[0].warnings.length > 0);
});

test('расчёт дневных калорий суммирует фактически выбранные блюда', () => {
  const day = buildPlan28(pools()).days[0];
  assert.equal(
    day.total_calories,
    day.slots.reduce((sum, s) => sum + s.calories, 0)
  );
});
