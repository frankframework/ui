import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideCheck } from '@lucide/angular';
import { FfTag } from '@frankframework/ui-angular';
import { tag } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  tone: string;
  label: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Tag',
  component: FfTag,
  decorators: [moduleMetadata({ imports: [LucideCheck] })],
  argTypes: { tone: choose(tag.variants.tone), label: text() },
  args: { tone: 'success', label: 'Format valid' },
  render: (args) => ({ props: args, template: `<ff-tag [tone]="tone">{{ label }}</ff-tag>` }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Tones: Story = {
  render: () => ({
    props: { tones: Object.keys(tag.variants.tone) },
    template: `
      <div class="flex flex-wrap items-center gap-2">
        @for (tone of tones; track tone) {
          <ff-tag [tone]="tone">{{ tone }}</ff-tag>
        }
        <ff-tag tone="success"><svg lucideCheck aria-hidden="true"></svg> Format valid</ff-tag>
      </div>`,
  }),
};
