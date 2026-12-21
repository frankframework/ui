import { type Meta, type StoryObj } from '@storybook/angular';
import { FfFileRow } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

interface Args {
  name: string;
  meta: string;
  state: 'valid' | 'invalid' | 'current';
}

const meta: Meta<Args> = {
  title: 'Files/File row',
  component: FfFileRow,
  argTypes: { name: text(), meta: text(), state: { control: 'select', options: ['valid', 'invalid', 'current'] } },
  args: { name: 'documenten2archief-1.2.0.jar', meta: '24.3 MB', state: 'valid' },
  render: (args) => ({
    props: args,
    template: `<ff-file-row class="w-120" [name]="name" [meta]="meta" [state]="state" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Statuses: Story = {
  render: () => ({
    template: `
      <div class="flex w-120 flex-col gap-3">
        <ff-file-row name="documenten2archief-1.2.0.jar" meta="24.3 MB" state="valid" />
        <ff-file-row name="documenten2archief-1.2.0.zip" meta="24.3 MB" state="invalid" />
        <ff-file-row name="documenten2archief-1.1.0.jar" meta="Uploaded 7 Aug 2026" state="current" />
      </div>`,
  }),
};
