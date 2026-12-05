import { defineEndpoint } from '@directus/extensions-sdk';
import nodemailer from 'nodemailer';
import { ensureCabinetSchema } from '../../../../shared/cabinet/schema';
import { buildPlan28, type MealPool } from '../../../../shared/cabinet/plan';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const numberField = (v: unknown) => v == null || v === '' ? null : Number(v);

export default defineEndpoint((router, { database }) => {
  // Все запросы личного кабинета выполняются под авторизованным пользователем Directus.
  router.use(async (req, res, next) => {
    if (req.path === '/payment-demo') return next();
    if (!req.accountability?.user) return res.status(401).json({ error: 'Требуется вход в личный кабинет' });
    try { await ensureCabinetSchema(database); next(); }
    catch (error) { next(error); }
  });

  router.get('/me', async (req, res, next) => {
    try {
      const userId = req.accountability!.user;
      const user = await database('directus_users').select('id', 'email', 'first_name', 'last_name').where({ id: userId }).first();
      const profile = await database('kbzhu_profiles').where({ user_id: userId }).first();
      return res.json({ user, profile: profile ?? null });
    } catch (error) { next(error); }
  });

  // Детерминированный 28-дневный план из сохранённых вариантов пользователя.
  // Не изменяет сохранённый результат и не требует миграции таблиц.
  router.get('/plan', async (req, res, next) => {
    try {
      const userId = req.accountability!.user;
      const profile = await database('kbzhu_profiles').where({ user_id: userId }).first();
      if (!profile) return res.status(404).json({ error: 'Сначала заполните анкету' });
      const meals = typeof profile.meals === 'string' ? JSON.parse(profile.meals) : profile.meals;
      if (!meals || typeof meals !== 'object' || Array.isArray(meals)) {
        return res.status(422).json({ error: 'Подбор блюд отсутствует. Пройдите анкету ещё раз.' });
      }
      return res.json(buildPlan28(meals as Record<string, MealPool>));
    } catch (error) { next(error); }
  });

  router.get('/measurements', async (req, res, next) => {
    try {
      const rows = await database('kbzhu_measurements').where({ user_id: req.accountability!.user })
        .orderBy('measured_at', 'asc').orderBy('id', 'asc');
      res.json(rows);
    } catch (error) { next(error); }
  });

  router.post('/measurements', async (req, res, next) => {
    try {
      const date = String(req.body?.measured_at ?? '');
      const actual = new Date(`${date}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(actual.getTime()) || actual.toISOString().slice(0, 10) !== date) {
        return res.status(400).json({ error: 'Некорректная дата замера' });
      }
      const fields = ['weight', 'waist', 'hips', 'chest'] as const;
      const input: Record<string, number | null> = {};
      for (const field of fields) {
        const value = numberField(req.body?.[field]);
        if (value !== null && (!Number.isFinite(value) || value <= 0 || value > 500)) {
          return res.status(400).json({ error: `Некорректное значение: ${field}` });
        }
        input[field] = value;
      }
      if (fields.every((field) => input[field] === null)) return res.status(400).json({ error: 'Заполни хотя бы один показатель' });
      // На текущей итерации несколько записей за один день разрешены.
      const [row] = await database('kbzhu_measurements').insert({
        user_id: req.accountability!.user, measured_at: date, ...input,
      }).returning('*');
      res.status(201).json(row);
    } catch (error) { next(error); }
  });

  router.get('/photos', async (req, res, next) => {
    try {
      const rows = await database('kbzhu_progress_photos').where({ user_id: req.accountability!.user })
        .orderBy('created_at', 'desc');
      res.json(rows);
    } catch (error) { next(error); }
  });

  router.post('/photos', async (req, res, next) => {
    try {
      const userId = req.accountability!.user;
      const fileId = String(req.body?.file_id ?? '');
      if (!/^[\da-f-]{36}$/i.test(fileId)) return res.status(400).json({ error: 'Некорректный ID файла' });
      const file = await database('directus_files').where({ id: fileId, uploaded_by: userId }).first();
      if (!file) return res.status(403).json({ error: 'Файл не принадлежит пользователю' });
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || Number(file.filesize) > MAX_PHOTO_BYTES) {
        return res.status(400).json({ error: 'Разрешены JPG, PNG, WEBP до 5 МБ' });
      }
      const [row] = await database('kbzhu_progress_photos').insert({ user_id: userId, file_id: fileId })
        .onConflict(['user_id', 'file_id']).ignore().returning('*');
      res.status(201).json(row ?? { file_id: fileId });
    } catch (error) { next(error); }
  });

  router.post('/reset-questionnaire', async (req, res, next) => {
    try {
      await database('kbzhu_profiles').where({ user_id: req.accountability!.user }).delete();
      // История замеров и фотографии сохраняются: сбрасывается именно анкета.
      res.json({ success: true });
    } catch (error) { next(error); }
  });

  // Демонстрация заявки на оплату. Ни оплаты, ни выдачи доступа этот маршрут НЕ подтверждает.
  router.post('/payment-demo', async (req, res, next) => {
    try {
      const name = String(req.body?.full_name ?? '').trim();
      const email = String(req.body?.email ?? '').trim();
      if (name.length < 3 || name.length > 180 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        return res.status(400).json({ error: 'Укажи ФИО и корректный e-mail' });
      }
      const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, MANAGER_EMAIL } = process.env;
      if (!SMTP_HOST || !SMTP_FROM || !MANAGER_EMAIL) return res.status(503).json({ error: 'Демонстрационная SMTP-отправка не настроена' });
      await ensureCabinetSchema(database);
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: Number(SMTP_PORT || 587) === 465,
        ...(SMTP_USER && SMTP_PASSWORD ? { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } } : {}),
      });
      await transporter.sendMail({ from: SMTP_FROM, to: MANAGER_EMAIL,
        subject: 'КБЖУ: демонстрационная заявка (оплата НЕ подтверждена)',
        text: `Демонстрационный сценарий оформления заказа. Оплата не подтверждена.\nФИО: ${name}\nE-mail: ${email}`,
      });
      const [row] = await database('kbzhu_payment_demo_requests').insert({ full_name: name, email }).returning('id');
      res.status(202).json({ request_id: row.id, status: 'demo_unverified' });
    } catch (error) { next(error); }
  });
});
