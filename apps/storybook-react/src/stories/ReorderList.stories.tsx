import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReorderList } from '@frankframework/ui-react';
import { pipeline } from '../../../storybook-shared/data';

function List() {
  const [items, setItems] = useState(pipeline);
  return <ReorderList aria-label="Pipeline" className="w-80" items={items} onReorder={setItems} />;
}

const meta = {
  title: 'React/Data display/Reorder list',
  component: List,
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
