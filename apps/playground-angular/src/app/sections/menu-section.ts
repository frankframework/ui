import { Component, computed, signal } from '@angular/core';
import { LucideChevronDown, LucideDownload } from '@lucide/angular';
import {
  FfButton,
  FfMenu,
  FfMenuGroup,
  FfMenuItem,
  FfMenuSeparator,
  FfMenuTrigger,
  FfSubmenu,
} from '@frankframework/ui-angular';

@Component({
  selector: 'app-menu-section',
  imports: [
    FfButton,
    FfMenu,
    FfMenuGroup,
    FfMenuItem,
    FfMenuSeparator,
    FfMenuTrigger,
    FfSubmenu,
    LucideChevronDown,
    LucideDownload,
  ],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Menus with groups, checks and submenus</h2>
        <p class="text-body text-secondary">
          Items under a heading, items that are on or off, a menu inside a menu, and the keys that do the same.
        </p>
      </header>
      <div id="menus" class="flex w-fit items-center gap-3 p-1">
        <button ff-button variant="secondary" ff-menu-trigger [menu]="file">File <svg lucideChevronDown></svg></button>
        <button ff-button variant="secondary" ff-menu-trigger [menu]="view">View <svg lucideChevronDown></svg></button>
        <p class="text-body text-secondary">{{ summary() }}</p>
      </div>
    </section>

    <ng-template #file>
      <div ff-menu>
        <button ff-menu-item shortcut="Ctrl+S" (triggered)="last.set('save')">Save</button>
        <button ff-menu-item ff-submenu [menu]="formats"><svg lucideDownload></svg> Export as</button>
        <button ff-menu-item ff-submenu [menu]="formats" disabled>Import</button>
        <div ff-menu-separator></div>
        <button ff-menu-item shortcut="Ctrl+W" (triggered)="last.set('close')">Close</button>
      </div>
    </ng-template>
    <ng-template #formats>
      <div ff-menu>
        <button ff-menu-item (triggered)="last.set('csv')">CSV</button>
        <button ff-menu-item (triggered)="last.set('json')">JSON</button>
      </div>
    </ng-template>
    <ng-template #view>
      <div ff-menu>
        <div ff-menu-group label="Columns" selectionMode="multiple" [(selected)]="columns">
          <button ff-menu-item value="name" disabled>Name</button>
          <button ff-menu-item value="state">State</button>
          <button ff-menu-item value="version">Version</button>
        </div>
        <div ff-menu-separator></div>
        <div ff-menu-group label="Density" selectionMode="single" [(selected)]="density">
          <button ff-menu-item value="compact">Compact</button>
          <button ff-menu-item value="comfortable">Comfortable</button>
        </div>
      </div>
    </ng-template>
  `,
})
export class MenuSection {
  protected readonly columns = signal<readonly string[]>(['name', 'state']);
  protected readonly density = signal<readonly string[]>(['compact']);
  protected readonly last = signal('Nothing chosen yet');
  protected readonly summary = computed(() => `${this.last()}; ${this.columns().join(', ')}; ${this.density()[0]}`);
}
