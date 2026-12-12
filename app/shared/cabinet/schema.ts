// Таблицы данных участников отделены от системных таблиц Directus.
// Для проекта с PostgreSQL. В промышленной среде схему следует оформлять миграциями.
type Database = {
  raw: (sql: string, values?: unknown[]) => Promise<unknown>;
};

let ready: Promise<void> | undefined;
export function ensureCabinetSchema(database: Database): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await database.raw(`CREATE TABLE IF NOT EXISTS kbzhu_profiles (
        user_id uuid PRIMARY KEY REFERENCES directus_users(id) ON DELETE CASCADE,
        answers jsonb NOT NULL DEFAULT '{}'::jsonb,
        nutrition jsonb,
        meals jsonb,
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
      await database.raw(`CREATE TABLE IF NOT EXISTS kbzhu_measurements (
        id bigserial PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES directus_users(id) ON DELETE CASCADE,
        measured_at date NOT NULL,
        weight numeric(7,2),
        waist numeric(7,2),
        hips numeric(7,2),
        chest numeric(7,2),
        created_at timestamptz NOT NULL DEFAULT now(),
        CHECK (weight IS NOT NULL OR waist IS NOT NULL OR hips IS NOT NULL OR chest IS NOT NULL)
      )`);
      await database.raw(
        'CREATE INDEX IF NOT EXISTS kbzhu_measurements_user_idx ON kbzhu_measurements(user_id, measured_at)'
      );
      await database.raw(`CREATE TABLE IF NOT EXISTS kbzhu_progress_photos (
        id bigserial PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES directus_users(id) ON DELETE CASCADE,
        file_id uuid NOT NULL REFERENCES directus_files(id) ON DELETE CASCADE,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (user_id, file_id)
      )`);
      await database.raw(`CREATE TABLE IF NOT EXISTS kbzhu_payment_demo_requests (
        id bigserial PRIMARY KEY,
        full_name varchar(180) NOT NULL,
        email varchar(254) NOT NULL,
        status varchar(32) NOT NULL DEFAULT 'demo_unverified',
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
    })().catch((err) => {
      ready = undefined;
      throw err;
    });
  }
  return ready;
}
