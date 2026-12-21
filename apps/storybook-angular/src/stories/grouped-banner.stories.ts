import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPageBannerGrouped, type BannerIssue } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

const issues: BannerIssue[] = [
  {
    severity: 'error',
    title: 'Certificate expired',
    detail: 'The Acceptance certificate for ipaas-dat expired yesterday.',
  },
  { severity: 'warning', title: 'Replicas not ready', detail: 'Two of three replicas on Test are not ready.' },
  { severity: 'warning', title: 'RAM near limit', detail: 'Production uses 88% of its memory.' },
];

interface Args {
  tone: 'error' | 'warning';
  title: string;
  summary: string;
}

const meta: Meta<Args> = {
  title: 'Feedback/Grouped banner',
  component: FfPageBannerGrouped,
  argTypes: { tone: { control: 'select', options: ['error', 'warning'] }, title: text(), summary: text() },
  args: { tone: 'error', title: '3 issues need attention', summary: '1 error · 2 warnings' },
  render: (args) => ({
    props: { ...args, issues },
    template: `<ff-page-banner-grouped class="w-200" [tone]="tone" [title]="title" [summary]="summary" [issues]="issues" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
