import { chartColors, chartOther, chartScale } from '@frankframework/ui-react';

const share = [30, 22, 16, 12, 9, 6];

export function ChartColorsSection() {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="font-heading text-title-section">Chart colours</h2>
        <p className="text-body text-secondary">
          Six series in a fixed order, a grey for the rest, and one colour from little to much.
        </p>
      </header>
      <div id="chart-colors" className="flex w-[420px] flex-col gap-3 p-1">
        <div className="flex h-8 gap-0.5">
          {share.map((size, index) => (
            <span key={size} style={{ flex: size, background: chartColors[index] }} />
          ))}
          <span style={{ flex: 5, background: chartOther }} />
        </div>
        <div className="flex h-8 gap-0.5">
          {chartScale.map((color) => (
            <span key={color} className="flex-1" style={{ background: color }} />
          ))}
        </div>
        <svg viewBox="0 0 400 60" className="fill-none stroke-2">
          <path d="M0 50 L100 30 L200 36 L300 14 L400 8" className="stroke-chart-1" />
          <path d="M0 20 L100 26 L200 12 L300 40 L400 44" className="stroke-chart-2" />
        </svg>
      </div>
    </section>
  );
}
