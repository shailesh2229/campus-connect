// Simple server-rendered charts (no chart library needed).
// One colour per chart, labels in text colour, value shown on hover and in the label.

export function HorizontalBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="text-sm text-slate-500">No data yet.</p>;
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[7rem_1fr_2rem] items-center gap-3 text-sm" title={`${d.label}: ${d.value}`}>
          <span className="truncate text-slate-600">{d.label}</span>
          <span className="h-3 rounded-full bg-slate-100">
            <span
              className="block h-3 rounded-full bg-indigo-500"
              style={{ width: `${Math.max(4, (d.value / max) * 100)}%` }}
            />
          </span>
          <span className="text-right font-semibold tabular-nums text-slate-800">{d.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function ColumnChart({ data, label }: { data: { label: string; value: number }[]; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <figure>
      <figcaption className="sr-only">
        {label}: {total} in total
      </figcaption>
      <div className="flex h-40 items-end gap-1.5 border-b border-slate-200">
        {data.map((d) => (
          <div key={d.label} className="group relative flex h-full flex-1 items-end" title={`${d.label}: ${d.value}`}>
            <div
              className="w-full rounded-t bg-sky-500 transition group-hover:bg-sky-600"
              style={{ height: d.value ? `${(d.value / max) * 100}%` : "2px", opacity: d.value ? 1 : 0.35 }}
            />
            <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[11px] text-white group-hover:block">
              {d.label}: {d.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
        <span>{data[0]?.label}</span>
        <span>{data.at(-1)?.label}</span>
      </div>
    </figure>
  );
}
