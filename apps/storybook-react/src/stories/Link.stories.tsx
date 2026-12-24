import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link } from '@frankframework/ui-react';

const meta = {
  title: 'React/Text & code/Link',
  component: Link,
  args: { href: 'https://frankdoc.frankframework.org', external: true, children: 'Frank!Doc' },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
