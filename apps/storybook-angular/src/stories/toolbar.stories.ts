import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideMaximize, LucidePlay, LucideRedo, LucideUndo, LucideZoomIn, LucideZoomOut } from '@lucide/angular';
import { FfButton, FfIconButton, FfToolbar, FfToolbarSeparator } from '@frankframework/ui-angular';
import { choose } from '../../../storybook-shared/controls';

interface Args {
  orientation: 'horizontal' | 'vertical';
}

const meta: Meta<Args> = {
  title: 'Actions/Toolbar',
  component: FfToolbar,
  decorators: [
    moduleMetadata({
      imports: [
        FfButton,
        FfIconButton,
        FfToolbarSeparator,
        LucideMaximize,
        LucidePlay,
        LucideRedo,
        LucideUndo,
        LucideZoomIn,
        LucideZoomOut,
      ],
    }),
  ],
  argTypes: { orientation: choose({ horizontal: '', vertical: '' }) },
  args: { orientation: 'horizontal' },
  render: (args) => ({
    props: args,
    template: `
      <div ff-toolbar aria-label="Canvas" [orientation]="orientation">
        <button ff-icon-button label="Zoom in"><svg lucideZoomIn></svg></button>
        <button ff-icon-button label="Zoom out"><svg lucideZoomOut></svg></button>
        <button ff-icon-button label="Fit to screen"><svg lucideMaximize></svg></button>
        <div ff-toolbar-separator></div>
        <button ff-icon-button label="Undo"><svg lucideUndo></svg></button>
        <button ff-icon-button label="Redo" disabled><svg lucideRedo></svg></button>
        <div ff-toolbar-separator></div>
        <button ff-button variant="ghost" size="sm"><svg lucidePlay></svg> Run</button>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Vertical: Story = { args: { orientation: 'vertical' } };
