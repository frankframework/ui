import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideSettings } from '@lucide/angular';
import {
  FfButton,
  FfCheckbox,
  FfFormField,
  FfIconButton,
  FfRadioGroup,
  FfSearch,
  FfSegmentedControl,
  FfSelect,
  FfTextarea,
  FfTextInput,
  FfToggle,
  type ButtonSize,
  type ButtonVariant,
  type IconButtonVariant,
  type SelectOption,
} from '@frankframework/ui-angular';

// Keep this page identical to apps/playground-react: the parity tests compare both.
@Component({
  selector: 'app-root',
  imports: [
    FfButton,
    FfCheckbox,
    FfFormField,
    FfIconButton,
    FfRadioGroup,
    FfSearch,
    FfSegmentedControl,
    FfSelect,
    FfTextarea,
    FfTextInput,
    FfToggle,
    LucideSettings,
    ReactiveFormsModule,
  ],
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
  protected readonly iconVariants: { value: IconButtonVariant; label: string }[] = [
    { value: 'ghost', label: 'Ghost' },
    { value: 'outline', label: 'Outline' },
    { value: 'danger', label: 'Danger' },
    { value: 'primary', label: 'Primary' },
  ];
  protected readonly environments: SelectOption[] = [
    { value: 'test', label: 'Test' },
    { value: 'acceptance', label: 'Acceptance' },
    { value: 'production', label: 'Production' },
  ];
  protected readonly configModes: SelectOption[] = [
    { value: 'select', label: 'Select configuration' },
    { value: 'upload', label: 'Upload configuration' },
  ];
  protected readonly periods: SelectOption[] = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];
  protected readonly period = signal<string | null>('day');
}
