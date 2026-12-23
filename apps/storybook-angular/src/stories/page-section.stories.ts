import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { LucidePlus } from '@lucide/angular';
import { FfButton, FfContainer, FfPageSection, FfPanel } from '@frankframework/ui-angular';
import { pageSection } from '@frankframework/ui-styles/internal';
import { choose, text } from '../../../storybook-shared/controls';

interface Args {
  title: string;
  description: string;
  background: string;
}

const meta: Meta<Args> = {
  title: 'Layout/Page section',
  component: FfPageSection,
  decorators: [moduleMetadata({ imports: [FfButton, FfContainer, FfPanel, LucidePlus] })],
  argTypes: { title: text('The h2.'), description: text(), background: choose(pageSection.variants.background) },
  args: { title: 'Environments', description: 'Where this application runs.', background: 'none' },
  render: (args) => ({
    props: args,
    template: `
      <section ff-page-section [title]="title" [description]="description" [background]="background">
        <button ff-button variant="secondary" section-actions><svg lucidePlus></svg>Add environment</button>
        <div ff-panel>Test, Acceptance and Production.</div>
      </section>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const WithBackground: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `
      <section ff-page-section background="subtle">
        <div ff-container size="narrow" class="flex flex-col gap-2">
          <h2 class="text-title-section">Full width</h2>
          <p class="text-body text-secondary">
            A section with a background runs from edge to edge; a narrow container inside keeps its text at a width
            that reads well.
          </p>
        </div>
      </section>`,
  }),
};
