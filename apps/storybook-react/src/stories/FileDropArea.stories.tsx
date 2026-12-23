import type { Meta, StoryObj } from '@storybook/react-vite';
import { FileDropArea } from '@frankframework/ui-react';
import { fileDropArea } from '@frankframework/ui-styles/internal';
import { choose, flag, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';
import { noop } from './data';

const meta = {
  title: 'React/Files/File drop area',
  component: FileDropArea,
  argTypes: {
    size: choose(fileDropArea.variants.size),
    accept: text('File types, as for <input type="file">.'),
    hint: text(),
    error: text(),
    multiple: flag(),
    disabled: flag(),
  },
  args: {
    size: 'large',
    accept: '.pem,.crt,.cer,.p12,.pfx',
    hint: 'Supports .pem, .crt, .cer, .p12 and .pfx files',
    multiple: false,
    disabled: false,
    onFiles: noop,
  },
  decorators: [inBox('w-[480px]')],
} satisfies Meta<typeof FileDropArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
