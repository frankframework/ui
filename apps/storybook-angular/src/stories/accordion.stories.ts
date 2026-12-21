import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { FfAccordion, FfDisclosure } from '@frankframework/ui-angular';
import { flag } from '../../../storybook-shared/controls';

interface Args {
  multiple: boolean;
  expanded: string[];
}

const meta: Meta<Args> = {
  title: 'Data display/Accordion',
  component: FfAccordion,
  decorators: [moduleMetadata({ imports: [FfDisclosure] })],
  argTypes: { multiple: flag('More than one open at a time.') },
  args: { multiple: false, expanded: ['network'] },
  render: (args) => ({
    props: args,
    template: `
      <ff-accordion [multiple]="multiple" [(expanded)]="expanded">
        <ff-disclosure value="general" title="General"><p>Name, description and owner of the application.</p></ff-disclosure>
        <ff-disclosure value="network" title="Network"><p>Ports, ingress and the allowed origins.</p></ff-disclosure>
        <ff-disclosure value="advanced" title="Advanced" disabled><p>Only for administrators.</p></ff-disclosure>
      </ff-accordion>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};

export const Multiple: Story = { args: { multiple: true, expanded: ['general', 'network'] } };
