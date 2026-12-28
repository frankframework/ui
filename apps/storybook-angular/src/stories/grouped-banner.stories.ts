import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPageBannerGrouped, type BannerIssue } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

const issues: BannerIssue[] = [
  {
    status: 'error',
    title: 'Certificate expired',
    detail: 'The Acceptance certificate for ipaas-dat expired yesterday.',
  },
  { status: 'warning', title: 'Replicas not ready', detail: 'Two of three replicas on Test are not ready.' },
  { status: 'warning', title: 'RAM near limit', detail: 'Production uses 88% of its memory.' },
];

interface Args {
  status: 'error' | 'warning';
  title: string;
  summary: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Grouped banner',
  component: FfPageBannerGrouped,
  argTypes: { status: { control: 'select', options: ['error', 'warning'] }, title: text(), summary: text() },
  args: { status: 'error', title: '3 issues need attention', summary: '1 error · 2 warnings' },
  render: (args) => ({
    props: { ...args, issues },
    template: `<ff-page-banner-grouped class="w-200" [status]="status" [title]="title" [summary]="summary" [issues]="issues" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
