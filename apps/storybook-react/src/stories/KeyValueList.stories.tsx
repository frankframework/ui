import type { Meta, StoryObj } from '@storybook/react-vite';
import { KeyValue, KeyValueList, Tag } from '@frankframework/ui-react';
import { inBox } from './decorators';

const meta = {
  title: 'React/Data display/Key-value list',
  component: KeyValueList,
  decorators: [inBox('w-[400px]')],
  render: (args) => (
    <KeyValueList {...args}>
      <KeyValue label="Framework">
        10.3 <Tag tone="success">Latest</Tag>
      </KeyValue>
      <KeyValue label="Configuration">1.1.0</KeyValue>
      <KeyValue label="Serial number" mono>
        5E6D546932FB5EB3D3D8
      </KeyValue>
    </KeyValueList>
  ),
} satisfies Meta<typeof KeyValueList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
