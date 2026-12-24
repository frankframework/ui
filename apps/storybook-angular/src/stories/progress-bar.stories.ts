import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfProgressBar } from '@frankframework/ui-angular';
import { progressBar } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta: Meta = {
  title: 'Feedback/Progress bar',
  component: FfProgressBar,
  decorators: [moduleMetadata({ imports: [FfProgressBar] })],
  argTypes: {
    label: text(),
    value: { control: { type: 'range', min: 0, max: 100 } },
    tone: choose(progressBar.variants.tone),
  },
  args: { label: 'Uploading configuration', value: 45, tone: 'action' },
  render: (args) => ({
    props: args,
    template: `<div class="w-80"><ff-progress-bar [label]="label" [value]="value" [tone]="tone" /></div>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};

export const Tones: Story = {
  render: () => ({
    template: `<div class="w-80"><div class="flex flex-col gap-4"><ff-progress-bar label="Uploading configuration" [value]="45" /><ff-progress-bar label="Checking files" [value]="100" valueText="Done, 8 files" tone="success" /><ff-progress-bar label="Restoring backup" [value]="62" valueText="Failed at 62%" tone="error" /></div></div>`,
  }),
};

export const Indeterminate: Story = {
  render: () => ({
    template: `<div class="w-80"><ff-progress-bar label="Deploying to Test" /></div>`,
  }),
};
