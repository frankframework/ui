import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfContainer, FfPanel } from '@frankframework/ui-angular';
import { container } from '@frankframework/ui-styles/internal';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  size: string;
}

const meta: Meta<Args> = {
  title: 'Layout/Container',
  component: FfContainer,
  parameters: { layout: 'fullscreen' },
  decorators: [moduleMetadata({ imports: [FfPanel] })],
  argTypes: { size: choose(container.variants.size, 'The widest the content gets.') },
  args: { size: 'default' },
  render: (args) => ({
    props: args,
    template: `
      <div class="bg-subtle py-4">
        <div ff-container [size]="size"><div ff-panel>Content, centred with room on the sides.</div></div>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => ({
    props: { sizes: Object.keys(container.variants.size) },
    template: `
      <div class="flex flex-col gap-2 bg-subtle py-4">
        @for (size of sizes; track size) {
          <div ff-container [size]="size"><div ff-panel padding="sm">{{ size }}</div></div>
        }
      </div>`,
  }),
};
