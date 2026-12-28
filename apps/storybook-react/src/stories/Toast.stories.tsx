import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Toast, useToast } from '@frankframework/ui-react';
import { toast } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { noop } from './data';
import { withToasts } from './decorators';

/** Shows real toasts in the corner, as an app does with useToast(). */
function ShowToasts() {
  const toasts = useToast();
  return (
    <div className="flex gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toasts.show({
            status: 'success',
            title: 'Configuration applied',
            message: 'Version 1.1.0 is now running on Test.',
          })
        }
      >
        Show a success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toasts.show({ status: 'error', title: 'Deployment failed', message: 'The image could not be pulled.' })
        }
      >
        Show an error toast
      </Button>
    </div>
  );
}

const meta = {
  title: 'React/Feedback/Toast',
  component: Toast,
  argTypes: { status: choose(toast.variants.status), title: text(), message: text() },
  args: {
    status: 'success',
    title: 'Configuration applied',
    message: 'Version 1.1.0 is now running on Test.',
    onClose: noop,
  },
  decorators: [withToasts],
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { status: 'info', title: 'Secret deleted', message: undefined, actionLabel: 'Undo', onAction: noop },
};

export const Statuses: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex w-fit flex-col gap-2">
        <Toast
          status="success"
          title="Configuration applied"
          message="Version 1.1.0 is now running on Test."
          onClose={noop}
        />
        <Toast status="error" title="Deployment failed" message="The image could not be pulled." onClose={noop} />
        <Toast status="warning" title="Certificate expires soon" message="In 12 days, on Acceptance." onClose={noop} />
        <Toast status="info" title="New version available" onClose={noop} />
      </div>
      <ShowToasts />
    </div>
  ),
};
