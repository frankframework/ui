import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { Breadcrumb, BreadcrumbItem, Button, PageHeader } from '@frankframework/ui-react';
import { text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/App shell/Page header',
  component: PageHeader,
  argTypes: { title: text(), description: text() },
  args: {
    title: 'Applications',
    description: '2 applications',
    actions: (
      <Button>
        <Plus />
        Create application
      </Button>
    ),
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBreadcrumb: Story = {
  args: {
    title: 'Documenten2Archief',
    description: 'Frank!Framework',
    actions: undefined,
    breadcrumb: (
      <Breadcrumb>
        <BreadcrumbItem href="#">Applications</BreadcrumbItem>
        <BreadcrumbItem>Documenten2Archief</BreadcrumbItem>
      </Breadcrumb>
    ),
  },
};
