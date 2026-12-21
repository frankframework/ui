import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucideInbox, LucideUpload } from '@lucide/angular';
import { FfButton, FfEmptyState } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  description: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Empty state',
  component: FfEmptyState,
  decorators: [moduleMetadata({ imports: [FfButton, LucideInbox, LucideUpload] })],
  argTypes: { title: text(), description: text() },
  args: {
    title: 'No configuration yet',
    description: 'Upload a .jar to Test. From there you promote it to Acceptance and Production.',
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="w-120 rounded-lg border border-default bg-surface">
        <ff-empty-state [title]="title" [description]="description">
          <svg lucideInbox></svg>
          <button ff-button><svg lucideUpload></svg> Upload configuration</button>
        </ff-empty-state>
      </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
