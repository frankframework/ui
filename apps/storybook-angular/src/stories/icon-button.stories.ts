import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideSettings } from '@lucide/angular';
import { FfIconButton } from '@frankframework/ui-angular';
import { iconButton } from '@frankframework/ui-styles/internal';
import { choose, flag, text } from '../../../storybook-shared/controls';

type Args = FfIconButton & { disabled: boolean };

const meta: Meta<Args> = {
  title: 'Actions/Icon button',
  component: FfIconButton,
  decorators: [moduleMetadata({ imports: [LucideSettings] })],
  argTypes: {
    variant: choose(iconButton.variants.variant),
    size: choose(iconButton.variants.size),
    label: text('Name for screen readers; there is no visible text.'),
    disabled: flag(),
  },
  args: { variant: 'ghost', size: 'md', label: 'Settings', disabled: false },
  render: (args) => ({
    props: args,
    template: `<button ff-icon-button ${argsToTemplate(args)}><svg lucideSettings></svg></button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => ({
    props: { ...args, variants: Object.keys(iconButton.variants.variant) },
    template: `
      <div class="flex items-center gap-3">
        @for (variant of variants; track variant) {
          <button ff-icon-button [variant]="variant" [size]="size" [label]="label" [disabled]="disabled">
            <svg lucideSettings></svg>
          </button>
        }
      </div>`,
  }),
};
