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
import { text } from '../../../storybook-shared/controls';

interface Args {
  label?: string;
}

const meta: Meta<Args> = {
  title: 'Data display/Filter toolbar',
  component: FfFilterToolbar,
  decorators: [moduleMetadata({ imports: [FfSearch, FfSelect] })],
  argTypes: { label: text('The name of the toolbar for screen readers. Default: Filters.') },
  render: (args) => ({
    props: { ...args, environmentFilters, ranges, query: '', environment: 'all', updated: '24h' },
    template: `
      <ff-filter-toolbar [label]="label">
        <ff-search placeholder="Search secrets…" aria-label="Search secrets" [(value)]="query" />
        <ff-select aria-label="Environment" [options]="environmentFilters" [(value)]="environment" />
        <ff-select aria-label="Time range" [options]="ranges" [(value)]="updated" />
      </ff-filter-toolbar>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
