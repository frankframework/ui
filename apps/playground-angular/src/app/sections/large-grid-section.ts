import { Component, computed, signal } from '@angular/core';
import { LucideColumns3 } from '@lucide/angular';
import {
  FfButton,
  FfDataGrid,
  FfMenu,
  FfMenuGroup,
  FfMenuItem,
  FfMenuTrigger,
  type DataGridCellChange,
  type DataGridColumn,
  type GridColumnWidths,
} from '@frankframework/ui-angular';
import { logMessageColumns, logMessages, type LogMessage } from '../../../../playground-shared/messages';

@Component({
  selector: 'app-large-grid-section',
  imports: [FfButton, FfDataGrid, FfMenu, FfMenuGroup, FfMenuItem, FfMenuTrigger, LucideColumns3],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Data grid: columns and many rows</h2>
        <p class="text-body text-secondary">
          Columns get a width by dragging or with Shift and the arrow keys, and a menu chooses which ones show. The
          second grid has 10,000 rows and renders the ones on the screen.
        </p>
      </header>
      <div id="grid-columns" class="flex w-[860px] flex-col items-start gap-3 p-1">
        <button ff-button variant="secondary" ff-menu-trigger [menu]="chooser">
          <svg lucideColumns3></svg> Columns
        </button>
        <ff-data-grid
          aria-label="Latest messages"
          [columns]="columns"
          [rows]="few"
          [hiddenColumns]="hidden()"
          resizable
          [(columnWidths)]="widths"
          class="w-full"
        />
      </div>
      <div id="virtual-grid" class="w-[860px] p-1">
        <ff-data-grid
          aria-label="All messages"
          [columns]="columns"
          [rows]="rows()"
          virtual
          selectionMode="multiple"
          class="max-h-80"
          (cellChange)="change($event)"
        />
      </div>
    </section>
    <ng-template #chooser>
      <div ff-menu>
        <div ff-menu-group label="Show" selectionMode="multiple" [selected]="shown()" (selectedChange)="show($event)">
          @for (column of columns; track column.key) {
            <button ff-menu-item [value]="column.key" [disabled]="column.key === 'id'">{{ column.label }}</button>
          }
        </div>
      </div>
    </ng-template>
  `,
})
export class LargeGridSection {
  protected readonly columns: DataGridColumn<LogMessage>[] = [...logMessageColumns];
  private readonly keys = this.columns.map(({ key }) => key as string);
  protected readonly few = logMessages(3);
  protected readonly rows = signal(logMessages(10_000));
  protected readonly hidden = signal(['size']);
  protected readonly shown = computed(() => this.keys.filter((key) => !this.hidden().includes(key)));
  protected readonly widths = signal<GridColumnWidths>({});

  protected show(shown: readonly string[]): void {
    this.hidden.set(this.keys.filter((key) => !shown.includes(key)));
  }

  protected change({ rowId, column, value }: DataGridCellChange): void {
    this.rows.update((rows) => rows.map((row) => (row.id === rowId ? { ...row, [column]: value } : row)));
  }
}
