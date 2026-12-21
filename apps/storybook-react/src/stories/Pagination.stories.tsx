import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from '@frankframework/ui-react';

const meta = {
  title: 'React/Data display/Pagination',
  component: Pagination,
  argTypes: { pageSize: { control: 'number' }, total: { control: 'number' } },
  args: { defaultPage: 1, pageSize: 25, total: 312 },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
