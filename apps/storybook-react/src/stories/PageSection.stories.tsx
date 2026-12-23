import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { Button, Container, PageSection, Panel } from '@frankframework/ui-react';
import { pageSection } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Layout/Page section',
  component: PageSection,
  argTypes: { title: text(), description: text(), background: choose(pageSection.variants.background) },
  args: { title: 'Environments', description: 'Where this application runs.', background: 'none' },
  render: (args) => (
    <PageSection
      {...args}
      actions={
        <Button variant="secondary">
          <Plus />
          Add environment
        </Button>
      }
    >
      <Panel>Test, Acceptance and Production.</Panel>
    </PageSection>
  ),
} satisfies Meta<typeof PageSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBackground: Story = {
  args: { title: undefined, description: undefined, background: 'subtle' },
  parameters: { layout: 'fullscreen' },
  render: (args) => (
    <PageSection {...args}>
      <Container size="narrow" className="flex flex-col gap-2">
        <h2 className="text-title-section">Full width</h2>
        <p className="text-body text-secondary">
          A section with a background runs from edge to edge; a narrow container inside keeps its text at a width that
          reads well.
        </p>
      </Container>
    </PageSection>
  ),
};
