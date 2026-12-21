import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucidePlus } from '@lucide/angular';
import { FfBreadcrumb, FfBreadcrumbItem, FfBreadcrumbLink, FfButton, FfPageHeader } from '@frankframework/ui-angular';
import { text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  description: string;
}

const meta: Meta<Args> = {
  title: 'App shell/Page header',
  component: FfPageHeader,
  decorators: [moduleMetadata({ imports: [FfBreadcrumb, FfBreadcrumbItem, FfBreadcrumbLink, FfButton, LucidePlus] })],
  argTypes: { title: text('The page title, the h1.'), description: text() },
  args: { title: 'Applications', description: '2 applications' },
  render: (args) => ({
    props: args,
    template: `
      <ff-page-header [title]="title" [description]="description">
        <button header-actions ff-button><svg lucidePlus></svg>Create application</button>
      </ff-page-header>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithBreadcrumb: Story = {
  args: { title: 'Documenten2Archief', description: 'Frank!Framework' },
  render: (args) => ({
    props: args,
    template: `
      <ff-page-header [title]="title" [description]="description">
        <nav ff-breadcrumb>
          <li ff-breadcrumb-item><a ff-breadcrumb-link href="#">Applications</a></li>
          <li ff-breadcrumb-item current>Documenten2Archief</li>
        </nav>
      </ff-page-header>`,
  }),
};
