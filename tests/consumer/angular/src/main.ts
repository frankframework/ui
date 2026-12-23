import { Component, provideZonelessChangeDetection } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { bootstrapApplication } from '@angular/platform-browser';
import { themeStore } from '@frankframework/ui-styles';
import {
  FfButton,
  FfDataGrid,
  FfDataGridCell,
  FfDatePicker,
  FfFormField,
  FfTextInput,
  provideFfMessages,
  type DataGridColumn,
} from '@frankframework/ui-angular';

@Component({
  selector: 'app-root',
  imports: [FfButton, FfDataGrid, FfDataGridCell, FfDatePicker, FfFormField, FfTextInput, ReactiveFormsModule],
  template: `
    <ff-form-field label="Name"><input ff-input value="my-app" /></ff-form-field>
    <ff-form-field label="Start"><ff-date-picker [formControl]="start" /></ff-form-field>
    <ff-data-grid aria-label="Adapters" [columns]="columns" [rows]="rows">
      <ng-template ff-data-grid-cell="name" [cellOf]="rows" let-row>{{ row.name.toUpperCase() }}</ng-template>
    </ff-data-grid>
    <button ff-button (click)="dark()">Dark</button>
  `,
})
class App {
  protected readonly start = new FormControl<string | null>(null);
  protected readonly rows = [{ id: '1', name: 'Orders' }];
  protected readonly columns: DataGridColumn<(typeof this.rows)[number]>[] = [{ key: 'name', label: 'Name' }];
  protected readonly dark = () => themeStore().setPreference('dark');
}

bootstrapApplication(App, {
  providers: [provideZonelessChangeDetection(), provideFfMessages({ close: 'Sluiten' })],
}).catch((error: unknown) => console.error(error));
