import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tag, type TagTone } from '@frankframework/ui-react';
import { tag } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Feedback/Tag',
  component: Tag,
  argTypes: { tone: choose(tag.variants.tone), children: text() },
  args: { tone: 'neutral', children: 'Latest' },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-2">
      {(Object.keys(tag.variants.tone) as TagTone[]).map((tone) => (
        <Tag key={tone} {...args} tone={tone}>
          {tone}
        </Tag>
      ))}
    </div>
  ),
};
