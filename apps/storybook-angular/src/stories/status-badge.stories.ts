import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular';
import { FfStatusBadge } from '@frankframework/ui-angular';
import { statusBadge, statuses } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

type Args = FfStatusBadge;

const meta: Meta<Args> = {
  title: 'Feedback/Status badge',
  component: FfStatusBadge,
  argTypes: {
    status: choose(statuses),
    size: choose(statusBadge.variants.size),
    label: text('Replaces the status name.'),
  },
  args: { status: 'healthy', size: 'sm' },
  render: (args) => ({ props: args, template: `<ff-status-badge ${argsToTemplate(args)} />` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Statuses: Story = {
  render: () => ({
    props: { statuses: Object.keys(statuses), sizes: Object.keys(statusBadge.variants.size) },
    template: `
      <div class="flex flex-col gap-4">
        @for (size of sizes; track size) {
          <div class="flex flex-wrap items-center gap-2">
            @for (status of statuses; track status) {
              <ff-status-badge [status]="status" [size]="size" />
            }
          </div>
        }
      </div>`,
  }),
};
