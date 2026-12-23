import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfGrid, FfPanel } from '@frankframework/ui-angular';
import { grid } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  columns: string;
  gap: string;
  minColumnWidth: string;
}

const items = ['Test', 'Acceptance', 'Production', 'Development', 'Sandbox', 'Staging'];

const meta: Meta<Args> = {
  title: 'Layout/Grid',
  component: FfGrid,
  decorators: [moduleMetadata({ imports: [FfPanel] })],
  argTypes: {
    columns: choose(
      grid.variants.columns,
      '`auto` fits as many as there is room for; a number shrinks on narrow screens.',
    ),
    gap: choose(grid.variants.gap),
    minColumnWidth: text('With `auto` columns: the narrowest a column may get.'),
  },
  args: { columns: 'auto', gap: 'md', minColumnWidth: '12rem' },
  render: (args) => ({
    props: { ...args, items },
    template: `
      <div ff-grid [columns]="columns" [gap]="gap" [minColumnWidth]="minColumnWidth">
        @for (item of items; track item) {
          <div ff-panel padding="sm">{{ item }}</div>
        }
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Columns: Story = {
  render: () => ({
    props: { items, columns: ['2', '3', '4'] },
    template: `
      <div class="flex flex-col gap-6">
        @for (count of columns; track count) {
          <div ff-grid [columns]="count" gap="sm">
            @for (item of items; track item) {
              <div ff-panel padding="sm">{{ item }}</div>
            }
          </div>
        }
      </div>`,
  }),
};
