import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileRow } from '@frankframework/ui-react';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';
import { noop } from './data';

const states = { valid: true, invalid: true, current: true };

const meta = {
  title: 'React/Files/File row',
  component: FileRow,
  argTypes: { state: choose(states), name: text(), meta: text() },
  args: { name: 'documenten2archief-1.2.0.jar', meta: '24.3 MB', state: 'valid', onAction: noop },
  decorators: [inBox('w-[480px]')],
} satisfies Meta<typeof FileRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Statuses: Story = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <FileRow {...args} name="documenten2archief-1.2.0.jar" meta="24.3 MB" state="valid" />
      <FileRow {...args} name="documenten2archief-1.2.0.zip" meta="24.3 MB" state="invalid" />
      <FileRow {...args} name="documenten2archief-1.1.0.jar" meta="Uploaded 7 Aug 2026" state="current" />
    </div>
  ),
};
