import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Drawer, FormField, TextInput, type DrawerProps } from '@frankframework/ui-react';
import { drawer } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

/** Opened from a button. */
function Settings(props: Partial<DrawerProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Adapter settings
      </Button>
      <Drawer
        title="Adapter settings"
        {...props}
        open={open}
        onOpenChange={setOpen}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </>
        }
      >
        <FormField label="Description">
          <TextInput defaultValue="Sends orders to the warehouse" />
        </FormField>
      </Drawer>
    </>
  );
}

const meta: Meta<typeof Drawer> = {
  title: 'React/Menus & dialogs/Drawer',
  component: Drawer,
  argTypes: {
    title: text(),
    subtitle: text(),
    side: choose(drawer.variants.side),
    size: choose(drawer.variants.size),
  },
  args: { title: 'Adapter settings', subtitle: 'They apply after a restart.', side: 'end', size: 'md' },
  render: (args) => <Settings {...args} />,
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const Default: Story = {};

export const Start: Story = { args: { side: 'start' } };
