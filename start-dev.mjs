import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { existsSync, copyFileSync } from 'node:fs';

const root = fileURLToPath(new URL('./', import.meta.url));
const frontend = join(root, 'app', 'frontend');
const isWindows = process.platform === 'win32';

function run(command, args, cwd = root) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    shell: isWindows && command === 'npm',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      `Ошибка выполнения команды: ${command} ${args.join(' ')}`,
    );
  }
}

try {
  // 1. Проверяем доступность Docker
  console.log('\n[1/5] Проверка Docker...');
  run('docker', ['info', '--format', '{{.ServerVersion}}']);
  run('docker', ['compose', 'version']);

  // 2. Запускаем все серверные сервисы
  console.log('\n[2/5] Запуск Docker Compose...');
  run('docker', ['compose', 'up', '-d']);

  // 3. Ожидаем завершения заполнения БД
  console.log('\n[3/5] Ожидание завершения импорта данных...');
  run('docker', ['compose', 'wait', 'seed']);

  // 4. Подготавливаем фронтенд
  console.log('\n[4/5] Установка зависимостей фронтенда...');

  const env = join(frontend, '.env');
  const envExample = join(frontend, '.env.example');

  if (!existsSync(env) && existsSync(envExample)) {
    copyFileSync(envExample, env);
    console.log('Создан файл .env');
  }

  run('npm', ['ci', '--include=dev'], frontend);

  console.log('\n[5/5] Запуск фронтенда...');

  await startFrontend();
} catch (error) {
  console.error('\nОшибка запуска проекта:');
  console.error(error.message);

  process.exitCode = 1;
}

async function startFrontend() {
  const child = spawn(
    'npm',
    ['run', 'dev', '--', '--port', '5173', '--strictPort'],
    {
      cwd: frontend,
      stdio: 'inherit',
      shell: isWindows,
    },
  );

  const stopped = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', resolve);
  });

  async function waitForFrontend() {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (child.exitCode !== null || child.signalCode !== null) {
        return false;
      }

      try {
        const response = await fetch('http://localhost:5173', {
          signal: AbortSignal.timeout(1000),
        });

        if (response.ok) return true;
      } catch {
        // Vite ещё запускается.
      }

      await delay(250);
    }

    return false;
  }

  const ready = await Promise.race([
    waitForFrontend(),
    stopped.then(() => false),
  ]);

  if (ready) {
    await delay(500);

    if (child.exitCode === null && child.signalCode === null) {
      console.log(`
========================================
  Фитнес-марафон запущен!

  Frontend: http://localhost:5173
  Directus: http://localhost:8055/admin
========================================
      `);
    }
  }

  const exitCode = await stopped;

  if (exitCode !== 0 && exitCode !== 130 && exitCode !== null) {
    throw new Error(`Vite завершился с кодом ${exitCode}`);
  }
}