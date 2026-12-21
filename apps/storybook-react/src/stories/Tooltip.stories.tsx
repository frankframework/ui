import type { Meta, StoryObj } from '@storybook/react-vite';
import { Settings } from 'lucide-react';
import { IconButton, Tooltip } from '@frankframework/ui-react';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Menus & dialogs/Tooltip',
  component: Tooltip,
  argTypes: { content: text(), placement: choose({ top: true, bottom: true, right: true }) },
  args: {
    content: 'Open the settings',
    placement: 'top',
    children: (
      <IconButton variant="outline" label="Settings">
        <Settings />
      </IconButton>
    ),
  },
  // Room for the tooltip above the button.
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
