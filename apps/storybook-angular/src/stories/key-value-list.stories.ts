import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfKeyValue, FfKeyValueList, FfTag } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'Data display/Key-value list',
  component: FfKeyValueList,
  decorators: [moduleMetadata({ imports: [FfKeyValue, FfTag] })],
  render: () => ({
    template: `
      <dl ff-key-value-list class="w-110">
        <div ff-key-value label="Framework">10.3 <ff-tag tone="success">Latest</ff-tag></div>
        <div ff-key-value label="Configuration">1.1.0</div>
        <div ff-key-value label="Serial number" mono>5E6D546932FB5EB3D3D8</div>
      </dl>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
