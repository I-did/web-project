import { nextTick, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useMeasurementsStore } from '@/features/measurements/model/store';

export function useMeasurementsPage() {
  const store = useMeasurementsStore();
  const { records, series, form, saving, loading, error, success, graphPoints } = storeToRefs(store);
  const canvas = ref<HTMLCanvasElement | null>(null);

  function formatDate(value: string) {
    if (!value) return '—';
    const [year, month, day] = value.slice(0, 10).split('-');
    return `${day}.${month}.${year}`;
  }

  // Canvas используется только здесь — отдельный shared composable пока не нужен.
  function draw() {
    const el = canvas.value;
    if (!el) return;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const width = el.width;
    const height = el.height;
    ctx.clearRect(0, 0, width, height);
    const values = graphPoints.value.map((p) => Number(p[series.value]));
    if (values.length < 2) return;
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const span = Math.max(hi - lo, 1);
    ctx.strokeStyle = '#047857';
    ctx.lineWidth = 3;
    ctx.beginPath();
    values.forEach((v, index) => {
      const x = 35 + ((width - 70) * index) / (values.length - 1);
      const y = height - 35 - ((height - 70) * (v - lo)) / span;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = '#047857';
    values.forEach((v, index) => {
      const x = 35 + ((width - 70) * index) / (values.length - 1);
      const y = height - 35 - ((height - 70) * (v - lo)) / span;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#334155';
    ctx.font = '12px sans-serif';
    ctx.fillText(String(hi), 4, 22);
    ctx.fillText(String(lo), 4, height - 24);
  }

  watch([graphPoints, series], async () => {
    await nextTick();
    draw();
  });
  onMounted(async () => {
    try {
      await store.load();
      draw();
    } catch {
      /* Сообщение ошибки записано store.load(). */
    }
  });

  return {
    records,
    series,
    form,
    saving,
    loading,
    error,
    success,
    graphPoints,
    canvas,
    draw,
    formatDate,
    load: store.load,
    save: store.save,
    resetMessages: store.resetMessages,
  };
}
