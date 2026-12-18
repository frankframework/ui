import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  LucideArrowRight,
  LucideCheck,
  LucideChevronDown,
  LucideDownload,
  LucideInbox,
  LucideRotateCcw,
  LucideSettings,
  LucideTrash,
  LucideUpload,
} from '@lucide/angular';
import {
  FfButton,
  FfMenu,
  FfMenuItem,
  FfMenuSeparator,
  FfMenuTrigger,
  FfModal,
  FfPopoverTrigger,
  FfTooltip,
  FfEmptyState,
  FfFileDropArea,
  FfFileRow,
  FfFileTypeTag,
  FfPageBanner,
  FfPageBannerGrouped,
  FfProgressMeter,
  FfSpinner,
  FfStatusBadge,
  FfTag,
  FfToast,
  FfToaster,
  FfToasts,
  type BannerIssue,
  type Status,
  type StatusBadgeSize,
  type TagTone,
  type ToastStatus,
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
    FfMenu,
    FfMenuItem,
    FfMenuSeparator,
    FfMenuTrigger,
    FfModal,
    FfPopoverTrigger,
    FfTooltip,
    LucideChevronDown,
    LucideDownload,
    LucideRotateCcw,
    LucideTrash,
    FfEmptyState,
    FfFileDropArea,
    FfFileRow,
    FfFileTypeTag,
    FfPageBanner,
    FfPageBannerGrouped,
    FfProgressMeter,
    FfSpinner,
    FfStatusBadge,
    FfTag,
    FfToast,
    FfToaster,
    LucideArrowRight,
    LucideCheck,
    LucideInbox,
    LucideUpload,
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
  protected readonly statuses: Status[] = [
    'healthy',
    'needs-attention',
    'starting-up',
    'failed',
    'nothing-deployed',
    'not-ready',
    'starting',
  ];
  protected readonly badgeSizes: StatusBadgeSize[] = ['sm', 'md'];
  protected readonly tagTones: TagTone[] = ['neutral', 'success', 'warning', 'error', 'info', 'indigo', 'brand'];
  protected readonly issues: BannerIssue[] = [
    {
      severity: 'error',
      title: 'Certificate expired',
      detail: 'The Acceptance certificate for ipaas-dat expired yesterday.',
    },
    { severity: 'warning', title: 'Replicas not ready', detail: 'Two of three replicas on Test are not ready.' },
    { severity: 'warning', title: 'RAM near limit', detail: 'Production uses 88% of its memory.' },
  ];

  protected readonly certificateOpen = signal(false);
  protected readonly restartOpen = signal(false);
  protected readonly deleteOpen = signal(false);

  private readonly toasts = inject(FfToasts);

  protected chose(action: string): void {
    this.toasts.show({ status: 'info', title: `Chose: ${action}` });
  }

  protected showToast(status: ToastStatus): void {
    if (status === 'error')
      this.toasts.show({ status, title: 'Deployment failed', message: 'The image could not be pulled.' });
    else this.toasts.show({ status, title: 'Configuration applied', message: 'Version 1.1.0 is now running on Test.' });
  }

  protected received(files: File[]): void {
    this.toasts.show({ status: 'info', title: `Received ${files.map((file) => file.name).join(', ')}` });
  }
}
