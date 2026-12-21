import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, Disclosure } from '@frankframework/ui-react';
import { flag } from '../../../storybook-shared/controls';

const meta = {
  title: 'React/Data display/Accordion',
  component: Accordion,
  argTypes: { multiple: flag('More than one open at a time.') },
  args: { multiple: false, defaultExpanded: ['network'] },
  render: (args) => (
    <Accordion {...args}>
      <Disclosure value="general" title="General">
        <p>Name, description and owner of the application.</p>
      </Disclosure>
      <Disclosure value="network" title="Network">
        <p>Ports, ingress and the allowed origins.</p>
      </Disclosure>
      <Disclosure value="advanced" title="Advanced" disabled>
        <p>Only for administrators.</p>
      </Disclosure>
    </Accordion>
  ),
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Multiple: Story = { args: { multiple: true, defaultExpanded: ['general', 'network'] } };
