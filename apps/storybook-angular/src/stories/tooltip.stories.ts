import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideSettings } from '@lucide/angular';
import { FfIconButton, FfTooltip } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

interface Args {
  tooltip: string;
  placement: 'top' | 'bottom' | 'right';
}

const meta: Meta<Args> = {
  title: 'Menus & dialogs/Tooltip',
  component: FfTooltip,
  decorators: [moduleMetadata({ imports: [FfIconButton, LucideSettings] })],
  argTypes: {
    tooltip: text('The text, shown on hover and keyboard focus.'),
    placement: { control: 'select', options: ['top', 'bottom', 'right'] },
  },
  args: { tooltip: 'Open the settings', placement: 'top' },
  render: (args) => ({
    props: args,
    template: `
      <div class="p-10">
        <button ff-icon-button variant="outline" label="Settings" [ff-tooltip]="tooltip" [placement]="placement">
          <svg lucideSettings></svg>
        </button>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
