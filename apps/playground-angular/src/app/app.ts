import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  LucideActivity,
  LucideExternalLink,
  LucideFileCode,
  LucideKeyRound,
  LucideLayers,
  LucideLayoutGrid,
  LucideLogOut,
  LucidePlus,
  LucideShieldCheck,
  LucideSlidersHorizontal,
  LucideArrowRight,
  LucideCheck,
  LucideChevronDown,
  LucideDownload,
  LucideInbox,
  LucideRotateCcw,
  LucideSettings,
  LucideTrash,
  LucideUpload,
  LucideCopy,
  LucideMaximize,
  LucidePencil,
  LucidePlay,
  LucideRedo,
  LucideUndo,
  LucideZoomIn,
  LucideZoomOut,
} from '@lucide/angular';
import {
  FfContainer,
  FfDivider,
  FfGrid,
  FfPageSection,
  FfPanel,
  FfStack,
  FfAppLayout,
  FfAppLogo,
  FfAppRail,
  FfBreadcrumb,
  FfBreadcrumbItem,
  FfBreadcrumbLink,
  FfNavItem,
  FfPageHeader,
  FfRailItem,
  FfSidebar,
  FfSidebarApp,
  FfSidebarBack,
  FfSidebarDivider,
  FfSidebarNav,
  FfSidebarToggle,
  environmentOrder,
  FfEnvChip,
  FfEnvStripe,
  FfEnvSummary,
  FfEnvSwitcher,
  FfEnvVersion,
  type EnvChipSize,
  type Environment as DtapEnvironment,
  FfCard,
  FfCheckMark,
  FfFilterToolbar,
  FfKeyValue,
  FfKeyValueList,
  FfPagination,
  FfTab,
  FfTable,
  FfTableCell,
  FfTableContainer,
  FfTableHeaderCell,
  FfTableHeaderRow,
  FfTableRow,
  FfTabList,
  FfTabPanel,
  FfTabs,
  type SortDirection,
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
  FfCombobox,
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
  announce,
  FfAccordion,
  FfContextMenu,
  FfDisclosure,
  FfToolbar,
  FfToolbarSeparator,
  FfTree,
  FfDataGrid,
  type DataGridColumn,
  type DataGridCellChange,
  type TreeNode,
  FfTagGroup,
  type TagItem,
  FfNumberField,
  FfSlider,
  FfSplitView,
  FfPaneLayout,
  FfDocumentTabs,
  FfDocumentTabIcon,
  type DocumentTab,
  FfPane,
  FfPaneMain,
  FfPaneHeader,
  FfPaneToggle,
  FfReorderList,
  FfCommandPalette,
  FfCalendar,
  FfDatePicker,
  FfTimeField,
  FfFeed,
  FfFeedItem,
} from '@frankframework/ui-angular';
import { CodeSection } from './sections/code-section';
import { DisplaySection } from './sections/display-section';
import { InputGroupSection } from './sections/input-group-section';
import { MultiSelectSection } from './sections/multi-select-section';
import { DrawerSection } from './sections/drawer-section';
import { MenuSection } from './sections/menu-section';
import { DateFieldsSection } from './sections/date-fields-section';
import { LargeGridSection } from './sections/large-grid-section';
import { StepsSection } from './sections/steps-section';
import { ChartColorsSection } from './sections/chart-colors-section';

type Environment = 'test' | 'acceptance' | 'production';
/** A value per environment: text, `null` when missing, `undefined` when the environment does not use it. */
interface Secret {
  name: string;
  values: Record<Environment, string | null | undefined>;
}

// Keep this page identical to apps/playground-react: the parity tests compare both.
@Component({
  selector: 'app-root',
  imports: [
    CodeSection,
    DisplaySection,
    InputGroupSection,
    MultiSelectSection,
    DrawerSection,
    MenuSection,
    DateFieldsSection,
    LargeGridSection,
    StepsSection,
    ChartColorsSection,
    FfContainer,
    FfDivider,
    FfGrid,
    FfPageSection,
    FfPanel,
    FfStack,
    FfAppLayout,
    FfAppLogo,
    FfAppRail,
    FfBreadcrumb,
    FfBreadcrumbItem,
    FfBreadcrumbLink,
    FfNavItem,
    FfPageHeader,
    FfRailItem,
    FfSidebar,
    FfSidebarApp,
    FfSidebarBack,
    FfSidebarDivider,
    FfSidebarNav,
    FfSidebarToggle,
    LucideActivity,
    LucideExternalLink,
    LucideFileCode,
    LucideKeyRound,
    LucideLayers,
    LucideLayoutGrid,
    LucideLogOut,
    LucidePlus,
    LucideShieldCheck,
    LucideSlidersHorizontal,
    FfEnvChip,
    FfEnvStripe,
    FfEnvSummary,
    FfEnvSwitcher,
    FfEnvVersion,
    FfCard,
    FfCheckMark,
    FfFilterToolbar,
    FfKeyValue,
    FfKeyValueList,
    FfPagination,
    FfTab,
    FfTable,
    FfTableCell,
    FfTableContainer,
    FfTableHeaderCell,
    FfTableHeaderRow,
    FfTableRow,
    FfTabList,
    FfTabPanel,
    FfTabs,
    FfAccordion,
    FfContextMenu,
    FfDisclosure,
    FfToolbar,
    FfToolbarSeparator,
    FfTree,
    FfDataGrid,
    FfTagGroup,
    FfNumberField,
    FfSlider,
    FfSplitView,
    FfPaneLayout,
    FfDocumentTabs,
    FfDocumentTabIcon,
    FfPane,
    FfPaneMain,
    FfPaneHeader,
    FfPaneToggle,
    FfReorderList,
    FfCommandPalette,
    FfCalendar,
    FfDatePicker,
    FfTimeField,
    FfFeed,
    FfFeedItem,
    LucideCopy,
    LucideMaximize,
    LucidePencil,
    LucidePlay,
    LucideRedo,
    LucideUndo,
    LucideZoomIn,
    LucideZoomOut,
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
    FfCombobox,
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
  protected readonly applications: SelectOption[] = [
    { value: 'bewaarbrug', label: 'Bewaarbrug' },
    { value: 'documenten2archief', label: 'Documenten2Archief' },
    { value: 'frank-console', label: 'Frank!Console' },
    { value: 'frank-flow', label: 'Frank!Flow' },
    { value: 'ipaas-dat', label: 'iPaaS DAT' },
    { value: 'ladybug', label: 'Ladybug' },
    { value: 'legacy-app', label: 'Legacy app', disabled: true },
    { value: 'zaakbrug', label: 'ZaakBrug' },
  ];
  protected readonly application = signal<string | null>(null);
  protected readonly createdName = new FormControl({ value: 'frank-app', disabled: true });
  protected readonly iconVariants: { value: IconButtonVariant; label: string }[] = [
    { value: 'ghost', label: 'Ghost' },
    { value: 'outline', label: 'Outline' },
    { value: 'danger', label: 'Danger' },
    { value: 'primary', label: 'Primary' },
  ];
  protected readonly environments: { value: Environment; label: string }[] = [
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
      status: 'error',
      title: 'Certificate expired',
      detail: 'The Acceptance certificate for ipaas-dat expired yesterday.',
    },
    { status: 'warning', title: 'Replicas not ready', detail: 'Two of three replicas on Test are not ready.' },
    { status: 'warning', title: 'RAM near limit', detail: 'Production uses 88% of its memory.' },
  ];

  protected readonly secrets: Secret[] = [
    { name: 'db-password', values: { test: 'x', acceptance: null, production: null } },
    { name: 'api-key', values: { test: 'x', acceptance: 'x', production: null } },
    { name: 'smtp-user', values: { test: 'x', acceptance: 'x', production: 'x' } },
    { name: 'legacy-token', values: { test: 'x', acceptance: null, production: undefined } },
  ];
  protected readonly environmentFilters: SelectOption[] = [
    { value: 'all', label: 'All environments' },
    ...this.environments,
  ];
  protected readonly query = signal('');
  protected readonly environmentFilter = signal<string | null>('all');
  protected readonly updated = signal<string | null>('24h');
  protected readonly nameSort = signal<SortDirection>('ascending');
  protected readonly shownSecrets = computed(() => {
    const query = this.query().trim().toLowerCase();
    const environment = this.environmentFilter() as Environment | 'all';
    const direction = this.nameSort() === 'descending' ? -1 : 1;
    return this.secrets
      .filter((secret) => secret.name.includes(query))
      .filter((secret) => environment === 'all' || typeof secret.values[environment] === 'string')
      .sort((a, b) => a.name.localeCompare(b.name) * direction);
  });
  protected readonly page = signal(1);
  protected readonly tab = signal('overview');
  protected readonly announce = announce;
  protected readonly accordionOpen = signal(['network']);
  protected readonly adapterTree: TreeNode[] = [
    {
      id: 'orders',
      label: 'Orders',
      children: [
        { id: 'orders-receive', label: 'Receive order' },
        { id: 'orders-validate', label: 'Validate order' },
        { id: 'orders-store', label: 'Store order', disabled: true },
      ],
    },
    {
      id: 'invoices',
      label: 'Invoices',
      children: [
        { id: 'invoices-pdf', label: 'Create PDF', children: [{ id: 'invoices-template', label: 'Template' }] },
        { id: 'invoices-send', label: 'Send invoice' },
      ],
    },
    { id: 'archive', label: 'Archive' },
  ];
  protected readonly adapter = signal<string | undefined>('orders-validate');
  protected readonly propertyColumns: DataGridColumn<{ id: string; name: string; value: string; source: string }>[] = [
    { key: 'name', label: 'Name', sortable: true, kind: 'mono' },
    { key: 'value', label: 'Value', editable: true },
    { key: 'source', label: 'Source', sortable: true, kind: 'muted' },
  ];
  protected readonly denseRows = [
    { id: 'pool', name: 'pool.size', value: '10', source: 'Test' },
    { id: 'cache', name: 'cache.enabled', value: 'true', source: 'Test' },
  ];
  protected readonly properties = signal([
    { id: 'timeout', name: 'jdbc.timeout', value: '30', source: 'Application' },
    { id: 'retries', name: 'http.retries', value: '3', source: 'Environment' },
    { id: 'queue', name: 'jms.queue', value: 'orders.in', source: 'Configuration' },
    { id: 'loglevel', name: 'log.level', value: 'INFO', source: 'Application' },
  ]);

  protected changeProperty({ rowId, column, value }: DataGridCellChange): void {
    this.properties.update((all) => all.map((p) => (p.id === rowId ? { ...p, [column]: value } : p)));
  }

  protected readonly files = signal<DocumentTab[]>([
    {
      id: 'configurations/Archive/Configuration.xml',
      label: 'Configuration.xml',
      description: 'configurations/Archive/Configuration.xml',
    },
    {
      id: 'configurations/Archive/ArchiveDocuments.xml',
      label: 'ArchiveDocuments.xml',
      description: 'configurations/Archive/ArchiveDocuments.xml',
    },
    {
      id: 'configurations/Archive/DeployableUnit.properties',
      label: 'DeployableUnit.properties',
      description: 'configurations/Archive/DeployableUnit.properties',
    },
    {
      id: 'configurations/Archive/Stub4testtool.xsl',
      label: 'Stub4testtool.xsl',
      description: 'configurations/Archive/Stub4testtool.xsl',
    },
    { id: 'configurations/Archive/Schema.xsd', label: 'Schema.xsd', description: 'configurations/Archive/Schema.xsd' },
  ]);
  protected readonly file = signal(this.files()[0].id);

  protected closeFile(id: string): void {
    this.files.update((open) => open.filter((tab) => tab.id !== id));
  }

  protected readonly pipeline = signal([
    { id: 'validate', label: 'Validate input' },
    { id: 'transform', label: 'Transform to XML' },
    { id: 'enrich', label: 'Enrich customer' },
    { id: 'send', label: 'Send to queue' },
  ]);

  protected readonly paletteOpen = signal(false);
  protected readonly paletteCommands = [
    { id: 'adapters', label: 'Go to adapters', group: 'Navigation' },
    { id: 'configurations', label: 'Go to configurations', group: 'Navigation' },
    { id: 'logs', label: 'Go to logs', group: 'Navigation', keywords: ['logging'] },
    { id: 'reload', label: 'Reload configuration', group: 'Actions', shortcut: 'Ctrl+R' },
    { id: 'preferences', label: 'Preferences', group: 'Actions', keywords: ['settings'] },
    { id: 'export', label: 'Export logs', group: 'Actions', disabled: true },
  ];

  protected readonly allActivity = [
    { id: 'a1', title: 'Orders 1.4.2 deployed to Test', when: '09:12' },
    { id: 'a2', title: 'Invoices adapter restarted', when: '09:05' },
    { id: 'a3', title: 'Certificate for Acceptance renewed', when: '08:47' },
    { id: 'a4', title: 'Customers 2.0.0 deployed to Production', when: '08:30' },
    { id: 'a5', title: 'Nightly backup finished', when: '03:00' },
    { id: 'a6', title: 'Maintenance window ended', when: '04:00' },
    { id: 'a7', title: 'Payments adapter paused', when: 'Yesterday 17:20' },
    { id: 'a8', title: 'Orders 1.4.1 deployed to Test', when: 'Yesterday 15:02' },
  ];
  protected readonly activity = signal(this.allActivity.slice(0, 5));
  protected readonly activityTitle = (event: { title: string }) => event.title;

  protected readonly statusFilters: TagItem[] = [
    { id: 'healthy', label: 'Healthy' },
    { id: 'attention', label: 'Needs attention' },
    { id: 'failed', label: 'Failed' },
    { id: 'nothing', label: 'Nothing deployed', disabled: true },
  ];
  protected readonly statusFilter = signal(['healthy']);
  protected readonly labels = signal<TagItem[]>([
    { id: 'api', label: 'api' },
    { id: 'orders', label: 'orders' },
    { id: 'deprecated', label: 'deprecated' },
    { id: 'internal', label: 'internal' },
  ]);

  protected dropLabels(ids: string[]): void {
    this.labels.set(this.labels().filter((label) => !ids.includes(label.id)));
  }

  /** Check: has a value, cross: missing, dash: not used there. */
  protected hasValue(secret: Secret, environment: Environment): boolean | null {
    const value = secret.values[environment];
    return value === undefined ? null : value !== null;
  }

  protected readonly environmentOrder = environmentOrder;
  protected readonly copyEnvironments: DtapEnvironment[] = ['test', 'acc', 'prod'];
  protected readonly envChipSizes: EnvChipSize[] = ['sm', 'md'];
  protected readonly environment = signal<DtapEnvironment | null>('test');

  protected readonly certificateOpen = signal(false);
  protected readonly restartOpen = signal(false);
  protected readonly deleteOpen = signal(false);

  private readonly toasts = inject(FfToasts);

  protected chose(action: string): void {
    this.toasts.show({ status: 'info', title: `Chose: ${action}` });
  }

  protected deleteSecret(): void {
    const onAction = () => this.toasts.show({ status: 'success', title: 'Secret restored' });
    this.toasts.show({ title: 'Secret deleted', action: { label: 'Undo', onAction } });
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
