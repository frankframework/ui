import { Component, inject } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfToast, FfToaster, FfToasts } from '@frankframework/ui-angular';
import { toast } from '@frankframework/ui-styles/internal';
import { choose, flag, text } from '../../../storybook-shared/controls';

/** Buttons that show toasts the way an app does: through FfToasts, in the toaster. */
@Component({
  selector: 'story-toast-buttons',
  imports: [FfButton, FfToaster],
  template: `
    <div class="flex gap-3">
      <button ff-button variant="secondary" (click)="success()">Show a success toast</button>
      <button ff-button variant="secondary" (click)="error()">Show an error toast</button>
    </div>
    <ff-toaster />
  `,
})
class ToastButtons {
  private readonly toasts = inject(FfToasts);

  protected success(): void {
    this.toasts.show({
      status: 'success',
      title: 'Configuration applied',
      message: 'Version 1.1.0 is now running on Test.',
    });
  }

  protected error(): void {
    this.toasts.show({ status: 'error', title: 'Deployment failed', message: 'The image could not be pulled.' });
  }
}

interface Args {
  status: string;
  title: string;
  message: string;
  closable: boolean;
  actionLabel?: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Toast',
  component: FfToast,
  decorators: [moduleMetadata({ imports: [ToastButtons] })],
  argTypes: {
    status: choose(toast.variants.status),
    title: text(),
    message: text(),
    closable: flag('Shows the close button.'),
  },
  args: {
    status: 'success',
    title: 'Configuration applied',
    message: 'Version 1.1.0 is now running on Test.',
    closable: true,
  },
  render: (args) => ({
    props: args,
    template: `<ff-toast [status]="status" [title]="title" [message]="message" [closable]="closable" [actionLabel]="actionLabel" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithAction: Story = {
  args: { status: 'info', title: 'Secret deleted', message: undefined, actionLabel: 'Undo' },
};

export const Statuses: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-6">
        <div class="flex w-fit flex-col gap-2">
          <ff-toast status="success" title="Configuration applied" message="Version 1.1.0 is now running on Test." />
          <ff-toast status="error" title="Deployment failed" message="The image could not be pulled." />
          <ff-toast status="warning" title="Certificate expires soon" message="In 12 days, on Acceptance." />
          <ff-toast status="info" title="New version available" />
        </div>
        <story-toast-buttons />
      </div>`,
  }),
};
