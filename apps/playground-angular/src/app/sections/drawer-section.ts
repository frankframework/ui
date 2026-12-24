import { Component, signal } from '@angular/core';
import { FfButton, FfDrawer, FfFormField, FfKeyValue, FfKeyValueList, FfTextInput } from '@frankframework/ui-angular';

@Component({
  selector: 'app-drawer-section',
  imports: [FfButton, FfDrawer, FfFormField, FfKeyValue, FfKeyValueList, FfTextInput],
  host: { class: 'contents' },
  template: `
    <section class="flex flex-col gap-4">
      <header class="flex flex-col gap-1">
        <h2 class="font-heading text-title-section">Drawer</h2>
        <p class="text-body text-secondary">
          A dialog along the side of the window, for details or a long form. It behaves like a modal.
        </p>
      </header>
      <div id="drawers" class="flex w-fit gap-3 p-1">
        <button ff-button variant="secondary" (click)="details.set(true)">Message details</button>
        <button ff-button variant="secondary" (click)="settings.set(true)">Adapter settings</button>
      </div>
      <ff-drawer [(open)]="details" title="Message 4f2a" size="sm">
        <dl ff-key-value-list>
          <div ff-key-value label="Adapter">Orders</div>
          <div ff-key-value label="Receiver">OrdersFromQueue</div>
        </dl>
      </ff-drawer>
      <ff-drawer
        [(open)]="settings"
        side="start"
        title="Adapter settings"
        subtitle="They apply after a restart."
        [dismissable]="false"
      >
        <ff-form-field label="Description">
          <input ff-input value="Sends orders to the warehouse" />
        </ff-form-field>
        <ng-container footer>
          <button ff-button variant="secondary" (click)="settings.set(false)">Cancel</button>
          <button ff-button (click)="settings.set(false)">Save</button>
        </ng-container>
      </ff-drawer>
    </section>
  `,
})
export class DrawerSection {
  protected readonly details = signal(false);
  protected readonly settings = signal(false);
}
