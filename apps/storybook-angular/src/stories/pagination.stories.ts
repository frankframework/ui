import { type Meta, type StoryObj } from '@storybook/angular';
import { FfPagination } from '@frankframework/ui-angular';

interface Args {
  page: number;
  pageSize: number;
  total: number;
}

const meta: Meta<Args> = {
  title: 'Data display/Pagination',
  component: FfPagination,
  argTypes: {
    page: { control: { type: 'number', min: 1 } },
    pageSize: { control: { type: 'number', min: 1 }, description: 'Rows per page.' },
    total: { control: { type: 'number', min: 0 }, description: 'Rows in all.' },
  },
  args: { page: 1, pageSize: 25, total: 312 },
  render: (args) => ({
    props: args,
    template: `<ff-pagination [(page)]="page" [pageSize]="pageSize" [total]="total" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
