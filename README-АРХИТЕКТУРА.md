# Рефакторинг Vue по эталону анкеты — 09.12.2026

Источник: `web-project-09-12-2026.zip`.

## Что сделано

Эталонные `pages/QuestionnairePage.vue`, `features/questionnaire/model/useQuestionnairePage.ts`, `features/questionnaire/model/store.ts`, `entities/questionnaire/model/Step.ts` **не изменены**.

Каждая страница с состоянием приведена к принципу:

`pages/*.vue → features/<feature>/model/use*Page.ts → features/<feature>/model/store.ts → shared/api/cabinet.ts`.

| Представление                     | Composable (UI, маршрутизация, реактивность)         | Pinia store (состояние, API, действия) |
| --------------------------------- | ---------------------------------------------------- | -------------------------------------- |
| `pages/MeasurementsPage.vue`      | `features/measurements/model/useMeasurementsPage.ts` | `features/measurements/model/store.ts` |
| `pages/CabinetPage.vue`           | `features/cabinet/model/useCabinetPage.ts`           | `features/cabinet/model/store.ts`      |
| `pages/LoginPage.vue`             | `features/login/model/useLoginPage.ts`               | `features/login/model/store.ts`        |
| `pages/NutritionPage.vue`         | `features/nutrition/model/useNutritionPage.ts`       | `features/nutrition/model/store.ts`    |
| `pages/PaymentPage.vue`           | `features/payment/model/usePaymentPage.ts`           | `features/payment/model/store.ts`      |
| `pages/PhotosPage.vue`            | `features/photos/model/usePhotosPage.ts`             | `features/photos/model/store.ts`       |
| `components/layout/AppHeader.vue` | `features/session/model/useAppHeader.ts`             | `features/session/model/store.ts`      |

`pages/HomePage.vue`, `pages/NotFound.vue` и статические компоненты без бизнес-логики оставлены без пустых store/composable. `App.vue` остался layout-контейнером. Компоненты `shared/ui` не переписывались: они и так служат представлением и обработкой UI-событий.

## Что где находится — Measurements

1. `features/measurements/model/store.ts` — `records`, `series`, `form`, `saving`, `loading`, `error`, `success`, computed `graphPoints`, actions `load`, `save`, `resetMessages`. Store не использует роутер, DOM или canvas.
2. `features/measurements/model/useMeasurementsPage.ts` — `storeToRefs()`, `formatDate()`, DOM-ref `canvas`, watcher с `nextTick()` и `draw()`. Canvas оставлен здесь, потому что единственное место использования — страница замеров; `shared/lib/chart` пока был бы лишней абстракцией.
3. `pages/MeasurementsPage.vue` — только импорт composable, деструктуризация и **исходная разметка без изменений**.
4. `entities/measurement/model/types.ts` — тип `Measurement` с исходными публичными полями. В `shared/api/cabinet.ts` оставлен `export type { Measurement } ...` для обратной совместимости, так что менять остальные импорты не требуется. Новый store импортирует тип прямо из entities.

## Гарантии и границы

- Шаблоны **всех** 9 страниц `.vue` побайтно совпадают с исходными `<template>`; `AppHeader.vue` также сохранил шаблон.
- Все классы Tailwind, тексты, атрибуты полей (min/max/step/required), маршруты, API-адреса, поля Measurement и формат запросов сохранены.
- Логика текущего календаря и анкеты не менялась.
- UI-функции (canvas, `URL.createObjectURL`, `URL.revokeObjectURL`, обработчик выбора `File`, `confirm`, `router.push`) находятся в composables; store отвечает за состояние и запросы.
- Загрузка фото сознательно **не исправлялась**: её предыдущее поведение и ограничения сохранены в рамках задачи структурного рефакторинга.
- Паттерн Template Method для Measurement **не добавлялся**.

## Проверки

На извлечённом исходном проекте выполнено:

```bash
cd app/frontend
node node_modules/vue-tsc/bin/vue-tsc.js --noEmit -p tsconfig.app.json
```

**Результат:** ошибок типизации нет.

**Vite build здесь не проверен:** исходный архив содержит Windows-версии `node_modules`, в Linux-среде отсутствует нативная библиотека `rolldown-binding.linux-x64-gnu.node`. Это несовместимость платформенных зависимостей архива, а не диагностированная ошибка кода.

На компьютере разработчика рекомендуется:

```bash
cd app/frontend
npm run type-check
npm run build
cd ../..
npm run lint
```

Также вручную проверить вход/выход, анкету, кабинет, календарь, замеры, демонстрационную оплату и фото-прогресс. Это **не подтверждённые в этой среде** интеграционные проверки.

## Установка

**Вариант 1:** распаковать ZIP-патч в корень `web-project` с заменой совпадающих файлов, предварительно сохранив изменения в Git.

**Вариант 2:** использовать полную исходную структуру без `node_modules` из второго архива и установить зависимости привычным `npm ci`.

Перед копированием в командную ветку убедитесь, что никто не изменил те же `.vue` файлы после исходного архива от 09.12.2026.

Коммит: `refactor: вынесена логика страниц в Pinia store и composables`.
