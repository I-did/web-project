<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30 py-12 px-4 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-6xl space-y-20">
      <section class="text-center">
        <h1 class="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">Фитнес-марафон</h1>
        <p class="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
          Сервис помогает рассчитать суточную норму калорий, белков, жиров и углеводов и получить план питания по вашим
          данным.
        </p>
        <div class="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <RouterLink
            to="/questionnaire"
            class="inline-flex items-center rounded-full bg-emerald-600 px-8 py-3.5 text-base font-semibold text-white shadow-md transition-all hover:bg-emerald-700 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >Перейти к анкете</RouterLink
          >
          <RouterLink to="/payment" class="rounded-full border border-emerald-700 px-8 py-3.5 text-emerald-800"
            >Оформить участие</RouterLink
          >
        </div>
      </section>

      <section>
        <h2 class="mb-12 text-center text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Как это работает
        </h2>
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <article
            class="group relative rounded-2xl border border-slate-200/60 bg-white/80 p-8 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
          >
            <div
              class="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl font-bold text-emerald-700"
            >
              1
            </div>
            <h3 class="text-xl font-semibold text-slate-900">Анкета</h3>
            <p class="mt-3 leading-relaxed text-slate-600">
              Укажите цель, параметры тела, активность и пищевые ограничения.
            </p>
          </article>

          <article
            class="group relative rounded-2xl border border-slate-200/60 bg-white/80 p-8 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
          >
            <div
              class="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl font-bold text-emerald-700"
            >
              2
            </div>
            <h3 class="text-xl font-semibold text-slate-900">Расчет</h3>
            <p class="mt-3 leading-relaxed text-slate-600">Сервер рассчитывает КБЖУ по ответам анкеты.</p>
          </article>

          <article
            class="group relative rounded-2xl border border-slate-200/60 bg-white/80 p-8 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
          >
            <div
              class="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-2xl font-bold text-emerald-700"
            >
              3
            </div>
            <h3 class="text-xl font-semibold text-slate-900">План питания</h3>
            <p class="mt-3 leading-relaxed text-slate-600">В личном кабинете будет доступен план на четыре недели.</p>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>
