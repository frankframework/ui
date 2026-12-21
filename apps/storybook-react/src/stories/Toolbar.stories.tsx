import type { Meta, StoryObj } from '@storybook/react-vite';
import { Maximize, Play, Redo, Undo, ZoomIn, ZoomOut } from 'lucide-react';
import { Button, IconButton, Toolbar, ToolbarSeparator } from '@frankframework/ui-react';
import { choose } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Actions/Toolbar',
  component: Toolbar,
  argTypes: { orientation: choose({ horizontal: '', vertical: '' }) },
  args: { 'aria-label': 'Canvas', orientation: 'horizontal' },
  render: (args) => (
    <Toolbar {...args}>
      <IconButton label="Zoom in">
        <ZoomIn />
      </IconButton>
      <IconButton label="Zoom out">
        <ZoomOut />
      </IconButton>
      <IconButton label="Fit to screen">
        <Maximize />
      </IconButton>
      <ToolbarSeparator />
      <IconButton label="Undo">
        <Undo />
      </IconButton>
      <IconButton label="Redo" disabled>
        <Redo />
      </IconButton>
      <ToolbarSeparator />
      <Button variant="ghost" size="sm">
        <Play /> Run
      </Button>
    </Toolbar>
  ),
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical' } };
