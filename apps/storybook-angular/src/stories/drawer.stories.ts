import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfButton, FfDrawer, FfFormField, FfTextInput } from '@frankframework/ui-angular';
import { drawer } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  subtitle: string;
  side: string;
  size: string;
  open: boolean;
}

const meta: Meta<Args> = {
  title: 'Menus & dialogs/Drawer',
  component: FfDrawer,
  decorators: [moduleMetadata({ imports: [FfButton, FfFormField, FfTextInput] })],
  argTypes: {
    title: text(),
    subtitle: text(),
    side: choose(drawer.variants.side),
    size: choose(drawer.variants.size),
  },
  args: {
    title: 'Adapter settings',
    subtitle: 'They apply after a restart.',
    side: 'end',
    size: 'md',
    open: false,
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <button ff-button variant="secondary" (click)="open = true">Adapter settings</button>
      <ff-drawer [(open)]="open" [title]="title" [subtitle]="subtitle" [side]="side" [size]="size">
        <ff-form-field label="Description">
          <input ff-input value="Sends orders to the warehouse" />
        </ff-form-field>
        <ng-container footer>
          <button ff-button variant="secondary" (click)="open = false">Cancel</button>
          <button ff-button (click)="open = false">Save</button>
        </ng-container>
      </ff-drawer>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Start: Story = { args: { side: 'start' } };
