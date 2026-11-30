// Первоначальное заполнение справочников и блюд из JSON-файлов проекта.
// Скрипт безопасно запускать повторно: существующие записи и связи не дублируются.
import { readFile } from 'node:fs/promises';

const baseUrl = (process.env.DIRECTUS_URL ?? 'http://directus:8055').replace(/\/$/, '');
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const dataDir = '/seed-data';
const DIRECTUS_URL = process.env.DIRECTUS_URL;

if (!adminEmail || !adminPassword) {
  throw new Error('Не заданы ADMIN_EMAIL или ADMIN_PASSWORD');
}

function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function login() {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });

  if (!response.ok) {
    throw new Error(`Не удалось войти в Directus: HTTP ${response.status} ${await response.text()}`);
  }

  const payload = await response.json();
  if (!payload.data?.access_token) throw new Error('Directus не вернул access_token');
  return payload.data.access_token;
}

async function waitForDirectus() {
  const url = `${DIRECTUS_URL}/server/ping`;

  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      const response = await fetch(url);

      if (response.ok) {
        console.log('Directus доступен');
        return;
      }

      console.log(`Ожидание Directus: HTTP ${response.status}`);
    } catch (error) {
      console.log('Directus пока недоступен');
    }

    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  throw new Error('Directus не стал доступен за 120 секунд');
}

let token;
async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path}: HTTP ${response.status}: ${(await response.text()).slice(0, 800)}`);
  }
  return response.status === 204 ? null : response.json();
}

async function readJson(filename) {
  const data = JSON.parse(await readFile(`${dataDir}/${filename}`, 'utf8'));
  if (!Array.isArray(data)) throw new Error(`${filename}: ожидается массив JSON`);
  return data;
}

async function getAll(collection, fields) {
  const result = [];
  const limit = 100;
  let offset = 0;
  while (true) {
    const query = new URLSearchParams({ fields: fields.join(','), limit: String(limit), offset: String(offset) });
    const response = await api(`/items/${collection}?${query}`);
    const batch = response.data;
    if (!Array.isArray(batch)) throw new Error(`Некорректный ответ коллекции ${collection}`);
    result.push(...batch);
    if (batch.length < limit) return result;
    offset += limit;
  }
}

async function seedById(collection, filename) {
  const rows = await readJson(filename);
  const existing = new Set((await getAll(collection, ['id'])).map((row) => String(row.id)));
  for (const row of rows) {
    if (!Number.isInteger(row.id)) throw new Error(`${filename}: запись без числового id`);
    if (existing.has(String(row.id))) continue;
    // Связь parent создаётся после заполнения категорий.
    const payload = collection === 'dish_categories' ? { ...row, parent: null } : row;
    await api(`/items/${collection}`, { method: 'POST', body: payload });
    existing.add(String(row.id));
  }
  console.log(`${collection}: ${rows.length} записей в исходном файле`);
  return rows;
}

async function setCategoryParents(categories) {
  const current = new Map((await getAll('dish_categories', ['id', 'parent'])).map((row) => [String(row.id), row]));
  for (const row of categories) {
    if (row.parent == null) continue;
    const existing = current.get(String(row.id));
    if (!existing) throw new Error(`Не найдена категория ${row.id}`);
    const parentId = typeof existing.parent === 'object' ? existing.parent?.id : existing.parent;
    if (String(parentId) === String(row.parent)) continue;
    await api(`/items/dish_categories/${row.id}`, { method: 'PATCH', body: { parent: row.parent } });
  }
}

function dishKey(row) {
  return JSON.stringify([row.name, row.calories, row.recipe ?? null]);
}

function linkedIds(dish, field, relatedField) {
  return [...new Set((dish[field] ?? []).map((item) => {
    const value = item?.[relatedField];
    return typeof value === 'object' ? value?.id : value;
  }).filter((id) => Number.isInteger(id)))];
}

async function seedDishes() {
  const source = await readJson('dishes.json');
  const existingDishes = new Map((await getAll('dishes', ['id', 'name', 'calories', 'recipe']))
    .map((row) => [dishKey(row), row.id]));
  const junctions = [
    ['dish_types', 'dishes_dish_types', 'dish_types_id'],
    ['dish_targets', 'dishes_dish_targets', 'dish_targets_id'],
    ['dish_categories', 'dishes_dish_categories', 'dish_categories_id'],
  ];
  const links = new Map();
  for (const [, collection, relatedField] of junctions) {
    const existing = new Set((await getAll(collection, ['dishes_id', relatedField]))
      .map((row) => `${row.dishes_id}:${row[relatedField]}`));
    links.set(collection, existing);
  }

  for (const dish of source) {
    let id = existingDishes.get(dishKey(dish));
    if (id === undefined) {
      const { dish_types, dish_targets, dish_categories, ...fields } = dish;
      const response = await api('/items/dishes', { method: 'POST', body: fields });
      id = response.data?.id;
      if (id === undefined) throw new Error(`Не получен id блюда: ${dish.name}`);
      existingDishes.set(dishKey(dish), id);
    }
    for (const [field, junction, relatedField] of junctions) {
      for (const relatedId of linkedIds(dish, field, relatedField)) {
        const key = `${id}:${relatedId}`;
        if (links.get(junction).has(key)) continue;
        await api(`/items/${junction}`, {
          method: 'POST',
          body: { dishes_id: id, [relatedField]: relatedId },
        });
        links.get(junction).add(key);
      }
    }
  }
  console.log(`dishes: обработано ${source.length} блюд и их связи`);
}

async function main() {
  await waitForDirectus();
  token = await login();
  console.log('Directus доступен. Импорт данных:');
  await seedById('dish_targets', 'dish_targets 20261029-202533.json');
  await seedById('dish_types', 'dish_types 20261029-202538.json');
  const categories = await seedById('dish_categories', 'dish_categories.json');
  await setCategoryParents(categories);
  // Блюда идут последними — после справочников, на которые они ссылаются.
  await seedDishes();
  console.log('Импорт завершён успешно.');
}

main().catch((error) => {
  console.error('Ошибка импорта:', error);
  process.exitCode = 1;
});
