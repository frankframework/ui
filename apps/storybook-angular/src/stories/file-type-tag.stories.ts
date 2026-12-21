import { type Meta, type StoryObj } from '@storybook/angular';
import { FfFileTypeTag } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

interface Args {
  label: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/File type tag',
  component: FfFileTypeTag,
  argTypes: { label: text('The file extension.') },
  args: { label: 'jar' },
  render: (args) => ({ props: args, template: `<ff-file-type-tag>{{ label }}</ff-file-type-tag>` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
