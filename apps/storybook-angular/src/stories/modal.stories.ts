import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfFormField, FfModal, FfSelect, FfTextInput, type SelectOption } from '@frankframework/ui-angular';
import { modal } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const environments: SelectOption[] = [
  { value: 'test', label: 'Test' },
  { value: 'acceptance', label: 'Acceptance' },
  { value: 'production', label: 'Production' },
];

interface Args {
  title: string;
  subtitle: string;
  layout: string;
  open: boolean;
}

const meta: Meta<Args> = {
  title: 'Menus & dialogs/Modal',
  component: FfModal,
  decorators: [moduleMetadata({ imports: [FfButton, FfFormField, FfSelect, FfTextInput] })],
  argTypes: { title: text(), subtitle: text(), layout: choose(modal.variants.layout) },
  args: {
    title: 'Add certificate',
    subtitle: 'Upload a certificate for one environment. It is used for outgoing connections.',
    layout: 'form',
    open: false,
  },
  render: (args) => ({
    props: { ...args, environments },
    template: `
      <button ff-button variant="secondary" (click)="open = true">Add certificate</button>
      <ff-modal [(open)]="open" [title]="title" [subtitle]="subtitle" [layout]="layout">
        <ff-form-field label="Environment" required>
          <ff-select [options]="environments" placeholder="Choose an environment" />
        </ff-form-field>
        <ff-form-field label="Alias" help="How the certificate is referred to in configurations.">
          <input ff-input placeholder="partner-api" />
        </ff-form-field>
        <ng-container footer>
          <button ff-button variant="secondary" (click)="open = false">Cancel</button>
          <button ff-button (click)="open = false">Add certificate</button>
        </ng-container>
      </ff-modal>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Destructive: Story = {
  args: { title: 'Delete version 1.1.0?', subtitle: '', layout: 'confirm' },
  render: (args) => ({
    props: args,
    template: `
      <button ff-button variant="danger-outline" (click)="open = true">Delete version</button>
      <ff-modal [(open)]="open" [title]="title" [layout]="layout" role="alertdialog">
        This removes the version and its history. It cannot be undone.
        <ng-container footer>
          <button ff-button variant="secondary" (click)="open = false">Cancel</button>
          <button ff-button variant="danger" (click)="open = false">Delete</button>
        </ng-container>
      </ff-modal>`,
  }),
};
