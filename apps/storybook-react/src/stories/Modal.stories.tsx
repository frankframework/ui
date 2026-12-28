import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, FormField, Modal, Select, TextInput, type ModalProps } from '@frankframework/ui-react';
import { modal } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { environments } from './data';

/** A form in a modal, opened from a button. */
function AddCertificate({ title, subtitle, layout }: Pick<ModalProps, 'title' | 'subtitle' | 'layout'>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Add certificate
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title={title}
        subtitle={subtitle}
        layout={layout}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Add certificate</Button>
          </>
        }
      >
        <FormField label="Environment" required>
          <Select options={environments} placeholder="Choose an environment" />
        </FormField>
        <FormField label="Alias" help="How the certificate is referred to in configurations.">
          <TextInput placeholder="partner-api" />
        </FormField>
      </Modal>
    </>
  );
}

/** A confirmation of something that cannot be undone. */
function DeleteVersion() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger-outline" onClick={() => setOpen(true)}>
        Delete version
      </Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        title="Delete version 1.1.0?"
        layout="confirm"
        role="alertdialog"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        This removes the version and its history. It cannot be undone.
      </Modal>
    </>
  );
}

const meta: Meta<typeof Modal> = {
  title: 'React/Menus & dialogs/Modal',
  component: Modal,
  argTypes: { title: text(), subtitle: text(), layout: choose(modal.variants.layout) },
  args: {
    title: 'Add certificate',
    subtitle: 'Upload a certificate for one environment. It is used for outgoing connections.',
    layout: 'form',
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  render: ({ title, subtitle, layout }) => <AddCertificate title={title} subtitle={subtitle} layout={layout} />,
};

export const Destructive: Story = { render: () => <DeleteVersion /> };
