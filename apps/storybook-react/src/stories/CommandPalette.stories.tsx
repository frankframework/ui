import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, CommandPalette } from '@frankframework/ui-react';
import { paletteCommands } from '../../../storybook-shared/data';

function Palette() {
  const [open, setOpen] = useState(false);
  const [ran, setRan] = useState('');
  return (
    <div className="flex items-center gap-3">
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Command palette (Ctrl+K)
      </Button>
      {ran && <span className="text-body text-secondary">Ran: {ran}</span>}
      <CommandPalette commands={paletteCommands} open={open} onOpenChange={setOpen} onAction={(c) => setRan(c.label)} />
    </div>
  );
}

const meta = {
  title: 'React/Menus & dialogs/Command palette',
  component: Palette,
} satisfies Meta<typeof Palette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
