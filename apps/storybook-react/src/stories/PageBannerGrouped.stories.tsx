import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageBannerGrouped } from '@frankframework/ui-react';
import { pageBannerGrouped } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';
import { inBox } from './decorators';
import { issues } from './data';

const meta = {
  title: 'React/Feedback/Grouped banner',
  component: PageBannerGrouped,
  argTypes: { status: choose(pageBannerGrouped.variants.tone), title: text(), summary: text() },
  args: { title: '3 issues need attention', summary: '1 error · 2 warnings', issues },
  decorators: [inBox('w-[800px]')],
} satisfies Meta<typeof PageBannerGrouped>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
