import { type Meta, type StoryObj } from '@storybook/angular';
import { FfFileDropArea } from '@frankframework/ui-angular';
import { flag, text } from '../../../storybook-shared/controls';

interface Args {
  size: 'large' | 'compact';
  accept: string;
  hint: string;
  error: string;
  multiple: boolean;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Files/File drop area',
  component: FfFileDropArea,
  argTypes: {
    size: { control: 'select', options: ['large', 'compact'] },
    accept: text('File types the browse dialog offers.'),
    hint: text(),
    error: text(),
    multiple: flag(),
    disabled: flag(),
  },
  args: {
    size: 'large',
    accept: '.pem,.crt,.cer,.p12,.pfx',
    hint: 'Supports .pem, .crt, .cer, .p12 and .pfx files',
    error: '',
    multiple: false,
    disabled: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <ff-file-drop-area class="w-120" [size]="size" [accept]="accept" [hint]="hint" [error]="error || null" [multiple]="multiple" [disabled]="disabled" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
