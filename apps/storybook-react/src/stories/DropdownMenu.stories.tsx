import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronDown, Download, RotateCcw, Trash } from 'lucide-react';
import { Button, DropdownMenu, MenuGroup, MenuItem, MenuSeparator, Submenu } from '@frankframework/ui-react';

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

export const WithSubmenu: Story = {
  render: () => (
    <DropdownMenu
      trigger={
        <Button variant="secondary">
          File <ChevronDown />
        </Button>
      }
    >
      <MenuItem id="save" shortcut="Ctrl+S">
        Save
      </MenuItem>
      <Submenu id="export" label="Export as" icon={<Download />}>
        <MenuItem id="csv">CSV</MenuItem>
        <MenuItem id="json">JSON</MenuItem>
      </Submenu>
    </DropdownMenu>
  ),
};

function ViewMenu() {
  const [columns, setColumns] = useState(['name']);
  const [density, setDensity] = useState(['compact']);
  return (
    <DropdownMenu
      trigger={
        <Button variant="secondary">
          View <ChevronDown />
        </Button>
      }
    >
      <MenuGroup label="Columns" selectionMode="multiple" selected={columns} onSelectedChange={setColumns}>
        <MenuItem id="name">Name</MenuItem>
        <MenuItem id="state">State</MenuItem>
      </MenuGroup>
      <MenuSeparator />
      <MenuGroup label="Density" selectionMode="single" selected={density} onSelectedChange={setDensity}>
        <MenuItem id="compact">Compact</MenuItem>
        <MenuItem id="comfortable">Comfortable</MenuItem>
      </MenuGroup>
    </DropdownMenu>
  );
}

export const Checkable: Story = { render: () => <ViewMenu /> };
