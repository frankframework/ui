import { Component } from '@angular/core';
import { chartColors, chartOther, chartScale } from '@frankframework/ui-angular';

@Component({
  selector: 'app-chart-colors-section',
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Chart colours</h2>
        <p class="text-body text-secondary">
          Six series in a fixed order, a grey for the rest, and one colour from little to much.
        </p>
      </header>
      <div id="chart-colors" class="flex w-[420px] flex-col gap-3 p-1">
        <div class="flex h-8 gap-0.5">
          @for (size of share; track size) {
            <span [style.flex]="size" [style.background]="colors[$index]"></span>
          }
          <span [style.flex]="5" [style.background]="other"></span>
        </div>
        <div class="flex h-8 gap-0.5">
          @for (color of scale; track color) {
            <span class="flex-1" [style.background]="color"></span>
          }
        </div>
        <svg viewBox="0 0 400 60" class="fill-none stroke-2">
          <path d="M0 50 L100 30 L200 36 L300 14 L400 8" class="stroke-chart-1" />
          <path d="M0 20 L100 26 L200 12 L300 40 L400 44" class="stroke-chart-2" />
        </svg>
      </div>
    </section>
  `,
})
export class ChartColorsSection {
  protected readonly share = [30, 22, 16, 12, 9, 6];
  protected readonly colors = chartColors;
  protected readonly other = chartOther;
  protected readonly scale = chartScale;
}
