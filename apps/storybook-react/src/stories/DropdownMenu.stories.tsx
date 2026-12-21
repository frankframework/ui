import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronDown, Download, RotateCcw, Trash } from 'lucide-react';
import { Button, DropdownMenu, MenuItem, MenuSeparator } from '@frankframework/ui-react';

const meta = {
  title: 'React/Menus & dialogs/Dropdown menu',
  component: DropdownMenu,
  args: {
    trigger: (
      <Button variant="secondary">
        Version actions <ChevronDown />
      </Button>
    ),
    children: null,
  },
  render: (args) => (
    <DropdownMenu {...args}>
      <MenuItem id="restore-test" icon={<RotateCcw />}>
        Restore to Test
      </MenuItem>
      <MenuItem id="restore-acceptance" icon={<RotateCcw />}>
        Restore to Acceptance
      </MenuItem>
      <MenuItem id="restore-production" icon={<RotateCcw />} disabled>
        Restore to Production
      </MenuItem>
      <MenuItem id="download" icon={<Download />}>
        Download configuration
      </MenuItem>
      <MenuSeparator />
      <MenuItem id="delete" icon={<Trash />} destructive>
        Delete version
      </MenuItem>
    </DropdownMenu>
  ),
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
