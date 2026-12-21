import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Popover } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Menus & dialogs/Popover',
  component: Popover,
  argTypes: { 'aria-label': text('The name of the popover for screen readers.') },
  args: {
    trigger: <Button variant="secondary">Details</Button>,
    'aria-label': 'Deployment details',
    children: (
      <>
        <p className="text-body-strong">Version 1.2.0</p>
        <p className="text-body-small text-secondary">Deployed to Test on 7 Aug 2026 by Frank.</p>
      </>
    ),
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
