import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfFilterToolbar, FfSearch, FfSelect, type SelectOption } from '@frankframework/ui-angular';

const environmentFilters: SelectOption[] = [
  { value: 'all', label: 'All environments' },
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];
const ranges: SelectOption[] = [
  { value: '15m', label: 'Last 15 minutes' },
  { value: '1h', label: 'Last hour' },
  { value: '24h', label: 'Last 24 hours' },
  { value: '7d', label: 'Last 7 days', disabled: true },
];

const meta: Meta = {
  title: 'Data display/Filter toolbar',
  component: FfFilterToolbar,
  decorators: [moduleMetadata({ imports: [FfSearch, FfSelect] })],
  render: () => ({
    props: { environmentFilters, ranges, query: '', environment: 'all', updated: '24h' },
    template: `
      <ff-filter-toolbar>
        <ff-search placeholder="Search secrets…" aria-label="Search secrets" [(value)]="query" />
        <ff-select aria-label="Environment" [options]="environmentFilters" [(value)]="environment" />
        <ff-select aria-label="Time range" [options]="ranges" [(value)]="updated" />
      </ff-filter-toolbar>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
