import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Card, KeyValue, KeyValueList, Tag } from '@frankframework/ui-react';
import { flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';

const meta = {
  title: 'React/Data display/Card',
  component: Card,
  argTypes: { title: text(), meta: text(), description: text(), flush: flag() },
  args: { title: 'Versions', meta: 'Updated 9 Oct 2026', flush: false },
  decorators: [inBox('w-[440px]')],
  render: (args) => (
    <Card {...args}>
      <KeyValueList>
        <KeyValue label="Framework">
          10.3 <Tag tone="success">Latest</Tag>
        </KeyValue>
        <KeyValue label="Configuration">1.1.0</KeyValue>
        <KeyValue label="Serial number" mono>
          5E6D546932FB5EB3D3D8
        </KeyValue>
      </KeyValueList>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { title: 'Configuration', meta: undefined },
  render: (args) => (
    <Card
      {...args}
      action={
        <Button variant="secondary" size="sm">
          Edit
        </Button>
      }
      footer={
        <>
          <Button>Apply configuration</Button>
          <Button variant="secondary">Manage configurations</Button>
        </>
      }
    >
      <p className="text-body text-secondary">documenten2archief 1.1.0 runs on Test and Acceptance.</p>
    </Card>
  ),
};

export const Flush: Story = {
  args: { title: 'Versions', meta: undefined, description: 'Content edge to edge, below a line.', flush: true },
};
