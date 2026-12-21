import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Pencil, Trash } from 'lucide-react';
import { ContextMenu, MenuItem, MenuSeparator } from '@frankframework/ui-react';

const meta = {
  title: 'React/Menus & dialogs/Context menu',
  component: ContextMenu,
  args: {
    'aria-label': 'Actions for Orders',
    menu: (
      <>
        <MenuItem id="rename" icon={<Pencil />}>
          Rename
        </MenuItem>
        <MenuItem id="duplicate" icon={<Copy />}>
          Duplicate
        </MenuItem>
        <MenuSeparator />
        <MenuItem id="delete" icon={<Trash />} destructive>
          Delete
        </MenuItem>
      </>
    ),
    children: (
      <div
        tabIndex={0}
        className="w-fit rounded-md border border-dashed border-strong px-4 py-2 text-body text-secondary outline-focus focus-visible:outline-2"
      >
        Right-click: Orders
      </div>
    ),
  },
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
