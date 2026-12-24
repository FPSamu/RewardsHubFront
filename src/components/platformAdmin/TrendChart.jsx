import { useId, useState } from 'react';
import { formatSeriesDay, METRICS } from './labels';
import { Select } from './parts';

const W = 720;
const H = 200;

/** Tope del eje: 1, 2 o 5 por una potencia de 10, para que se lea fácil. */
const niceMax = (max) => {
  if (max <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= max);
};

/** Una métrica a la vez, dibujada en SVG como TimeSeriesSection. */
export const TrendChart = ({ days, metrics, controls }) => {
  const [key, setKey] = useState(metrics[0]);
  const [index, setIndex] = useState(null);
  const hintId = useId();
  const metric = METRICS[key];

  const values = days.map((d) => d[key]);
  const total = values.reduce((sum, v) => sum + v, 0);
  const top = niceMax(Math.max(...values));
  const x = (i) => (i / (days.length - 1)) * W;
  const y = (v) => H - (v / top) * H;
  const line = values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const selected = index !== null && index < days.length ? index : null;

  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setIndex(Math.round(ratio * (days.length - 1)));
  };
  const onKey = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setIndex((i) => Math.min(days.length - 1, Math.max(0, (i ?? days.length - 1) + step)));
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <Select label="Métrica" value={key} onChange={setKey} options={metrics.map((m) => [m, METRICS[m].label])} />
        {controls}
      </div>

      <p className="text-[26px] font-bold tabular-nums text-neutral-950">
        {metric.format(metric.average ? total / days.length : total)}
      </p>
      <p id={hintId} className="mb-4 text-[14px] text-neutral-600">
        {metric.average ? 'Promedio por día' : 'Total'}, últimos {days.length} días. {metric.hint}
      </p>

      <div className="relative ml-1">
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${metric.label} por día`}
          aria-describedby={hintId}
          aria-valuemin={1}
          aria-valuemax={days.length}
          aria-valuenow={(selected ?? days.length - 1) + 1}
          aria-valuetext={`${formatSeriesDay(days[selected ?? days.length - 1].date)}: ${metric.format(values[selected ?? days.length - 1])}`}
          onPointerMove={move}
          onPointerDown={move}
          // Con el dedo, el dato se queda al levantarlo
          onPointerLeave={(e) => e.pointerType === 'mouse' && setIndex(null)}
          onBlur={() => setIndex(null)}
          onKeyDown={onKey}
          className="relative h-[200px] touch-pan-y rounded-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950"
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="block h-full w-full overflow-visible">
            {[0, H / 2, H].map((at) => (
              <line key={at} x1="0" x2={W} y1={at} y2={at} className="stroke-neutral-200" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={`${line} L${W},${H} L0,${H} Z`} className="fill-neutral-100" opacity="0.7" />
            <path d={line} fill="none" className="stroke-neutral-800" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="absolute left-0 top-1 bg-white/80 pr-1 text-[12px] tabular-nums text-neutral-600">{metric.format(top)}</span>
          {selected !== null && (
            <>
              <span className="pointer-events-none absolute inset-y-0 w-px bg-neutral-400" style={{ left: `${(x(selected) / W) * 100}%` }} />
              <span
                className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-neutral-950 ring-2 ring-white"
                style={{ left: `${(x(selected) / W) * 100}%`, top: `${(y(values[selected]) / H) * 100}%` }}
              />
              {/* Se desplaza según la posición para no salirse por los lados */}
              <span
                className="pointer-events-none absolute -top-2 whitespace-nowrap rounded-sm bg-neutral-950 px-2.5 py-1.5 text-[13px] tabular-nums text-white"
                style={{ left: `${(x(selected) / W) * 100}%`, transform: `translate(-${(x(selected) / W) * 100}%, -100%)` }}
              >
                <strong>{metric.format(values[selected])}</strong> {formatSeriesDay(days[selected].date)}
              </span>
            </>
          )}
        </div>
        <div className="mt-1.5 flex justify-between text-[12px] tabular-nums text-neutral-600">
          <span>{formatSeriesDay(days[0].date)}</span>
          <span>{formatSeriesDay(days[days.length - 1].date)}, hoy</span>
        </div>
      </div>

      <details className="mt-3 text-[14px]">
        <summary className="inline-flex min-h-[44px] cursor-pointer items-center font-semibold text-neutral-800 underline underline-offset-2">Ver como tabla</summary>
        <div className="max-h-72 overflow-y-auto">
          <table className="w-full tabular-nums">
            <thead><tr className="text-left text-neutral-600"><th className="py-1 font-normal">Día</th><th className="py-1 text-right font-normal">{metric.label}</th></tr></thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date} className="border-t border-neutral-100"><td className="py-1">{formatSeriesDay(d.date)}</td><td className="py-1 text-right">{metric.format(d[key])}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};
