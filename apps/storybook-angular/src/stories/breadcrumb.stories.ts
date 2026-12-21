import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfBreadcrumb, FfBreadcrumbItem, FfBreadcrumbLink } from '@frankframework/ui-angular';

const meta: Meta = {
  title: 'App shell/Breadcrumb',
  component: FfBreadcrumb,
  decorators: [moduleMetadata({ imports: [FfBreadcrumbItem, FfBreadcrumbLink] })],
  render: () => ({
    template: `
      <nav ff-breadcrumb>
        <li ff-breadcrumb-item><a ff-breadcrumb-link href="#">Applications</a></li>
        <li ff-breadcrumb-item><a ff-breadcrumb-link href="#">Documenten2Archief</a></li>
        <li ff-breadcrumb-item current>Test</li>
      </nav>`,
  }),
};

export default meta;
type Story = StoryObj;

export const Default: Story = {};
