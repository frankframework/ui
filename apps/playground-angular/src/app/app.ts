import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  FfButton,
  FfFormField,
  FfSelect,
  FfTextarea,
  FfTextInput,
  type ButtonSize,
  type ButtonVariant,
  type SelectOption,
} from '@frankframework/ui-angular';

// Keep this page identical to apps/playground-react: the parity tests compare both.
@Component({
  selector: 'app-root',
  imports: [FfButton, FfFormField, FfSelect, FfTextarea, FfTextInput, ReactiveFormsModule],
  templateUrl: './app.html',
})
export class App {
  protected readonly variants: { value: ButtonVariant; label: string }[] = [
    { value: 'primary', label: 'Primary' },
    { value: 'secondary', label: 'Secondary' },
    { value: 'ghost', label: 'Ghost' },
    { value: 'danger', label: 'Danger' },
    { value: 'danger-outline', label: 'Danger outline' },
  ];
  protected readonly sizes: ButtonSize[] = ['sm', 'md', 'lg'];
  protected readonly ranges: SelectOption[] = [
    { value: '15m', label: 'Last 15 minutes' },
    { value: '1h', label: 'Last hour' },
    { value: '24h', label: 'Last 24 hours' },
    { value: '7d', label: 'Last 7 days', disabled: true },
  ];
  protected readonly range = signal<string | null>('15m');
  protected readonly createdName = new FormControl({ value: 'frank-app', disabled: true });
}
