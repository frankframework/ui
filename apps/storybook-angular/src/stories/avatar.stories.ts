import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfAvatar } from '@frankframework/ui-angular';
import { avatar } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Data display/Avatar',
  component: FfAvatar,
  decorators: [moduleMetadata({ imports: [FfAvatar] })],
  argTypes: {
    name: text(),
    src: text('Address of the picture.'),
    size: choose(avatar.variants.size),
  },
  args: { name: 'Frank de Vries', size: 'md' },
  render: (args) => ({ props: args, template: `<ff-avatar [name]="name" [size]="size" />` }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => ({
    template: `<div class="flex items-center gap-2"><ff-avatar name="Frank de Vries" size="sm" /><ff-avatar name="Frank de Vries" /><ff-avatar name="Frank de Vries" size="lg" /></div>`,
  }),
};
