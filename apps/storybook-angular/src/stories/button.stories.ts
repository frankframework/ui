import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideUpload } from '@lucide/angular';
import { FfButton } from '@frankframework/ui-angular';
import { button } from '@frankframework/ui-styles/internal';
import { choose, flag } from '../../../storybook-shared/controls';

type Args = FfButton & { label: string; disabled: boolean };

const meta: Meta<Args> = {
  title: 'Actions/Button',
  component: FfButton,
  decorators: [moduleMetadata({ imports: [LucideUpload] })],
  argTypes: {
    variant: choose(button.variants.variant),
    size: choose(button.variants.size),
    loading: flag('Shows a spinner and ignores clicks.'),
    disabled: flag(),
  },
  args: { label: 'Deploy', variant: 'primary', size: 'md', loading: false, disabled: false },
  render: ({ label, ...args }) => ({
    props: args,
    template: `<button ff-button ${argsToTemplate(args)}>${label}</button>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: { variant: 'secondary' },
  render: (args) => ({
    props: args,
    template: `<button ff-button ${argsToTemplate(args, { exclude: ['label'] })}><svg lucideUpload></svg> Upload</button>`,
  }),
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ff-button href="#" [variant]="variant" [size]="size">New instance</a>`,
  }),
};

export const Variants: Story = {
  render: (args) => ({
    props: { ...args, variants: Object.keys(button.variants.variant) },
    template: `
      <div class="flex flex-wrap gap-3">
        @for (variant of variants; track variant) {
          <button ff-button [variant]="variant" [size]="size" [loading]="loading" [disabled]="disabled">{{ variant }}</button>
        }
      </div>`,
  }),
};
