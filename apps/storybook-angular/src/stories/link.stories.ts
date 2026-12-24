import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfLink } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Text & code/Link',
  component: FfLink,
  decorators: [moduleMetadata({ imports: [FfLink] })],
  render: () => ({ template: `<a ff-link href="https://frankdoc.frankframework.org" external>Frank!Doc</a>` }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
