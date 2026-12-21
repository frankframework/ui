import type { Meta, StoryObj } from '@storybook/react-vite';
import { Breadcrumb, BreadcrumbItem } from '@frankframework/ui-react';

const meta = {
  title: 'React/App shell/Breadcrumb',
  component: Breadcrumb,
  args: {
    children: (
      <>
        <BreadcrumbItem href="#">Applications</BreadcrumbItem>
        <BreadcrumbItem href="#">Documenten2Archief</BreadcrumbItem>
        <BreadcrumbItem>Test</BreadcrumbItem>
      </>
    ),
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
